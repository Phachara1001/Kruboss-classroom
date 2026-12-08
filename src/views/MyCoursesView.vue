<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { BookOpen, Star, Clock, ChevronRight, Lock, X, ChevronLeft, Users, Wrench, Award, CheckCircle2, AlertCircle, FileText, Eye, Sparkles } from '@lucide/vue'
import { useRouter, useRoute } from 'vue-router'
import { courses } from '../data/courses'
import { API_BASE_URL } from '@/config/api'
import StudentRankCard from '@/components/StudentRankCard.vue'
import { fetchAllCourseData, submissionsStore, courseAssignments, gradesStore } from '../data/gradesStore'
import { authUser } from '../data/authStore'
import { studentsList, isStudentInCourse, isStudent, isTeacherUser } from '../data/studentsStore'
import { getStudentTestRecord, fetchTestAttempts } from '@/data/questionBankStore'
import { fetchGameScores } from '@/data/gameScoresStore'
import PreTestModal from '@/components/PreTestModal.vue'

const router = useRouter()
const route = useRoute()

const course = computed(() => courses.find(c => c.id === route.params.id) || courses[0])

const isTeacher = computed(() => isTeacherUser(authUser.value))

// Teacher preview toggle to simulate Student View
const isPreviewingStudent = ref(false)
const selectedPreviewStudentId = ref('')

const effectiveIsTeacher = computed(() => {
  if (isPreviewingStudent.value) return false
  return isTeacher.value
})

const currentStudentId = computed(() => authUser.value?.studentId || authUser.value?.id)

const courseStudents = computed(() => {
  return studentsList.value.filter(s => isStudent(s) && isStudentInCourse(s, course.value?.id))
})

const effectiveStudentId = computed(() => {
  if (isPreviewingStudent.value) {
    if (selectedPreviewStudentId.value) return selectedPreviewStudentId.value
    return courseStudents.value[0]?.studentId || courseStudents.value[0]?.id || currentStudentId.value || ''
  }
  return currentStudentId.value
})

const getTopicAssignment = (topic) => {
  if (!topic?.weekNumber) return null
  const assignments = courseAssignments[course.value?.id] || []
  return assignments.find(a => a.week === topic.weekNumber || a.id === `asm-${topic.weekNumber}`) || null
}

const getAssignmentSubmissionStats = (topic) => {
  const assignment = getTopicAssignment(topic)
  const total = courseStudents.value.length || 0
  if (!assignment) return { count: 0, total, percent: 0 }

  const asmId = assignment.id || `asm-${topic.weekNumber}`
  let count = 0
  courseStudents.value.forEach(s => {
    const sId = s.studentId || s.id
    const hasSub = !!submissionsStore.value?.[`${course.value?.id}_${sId}_${asmId}`]
    const gradeRec = gradesStore.value?.[`${course.value?.id}_${sId}`]
    const hasScore = gradeRec?.assignments && gradeRec.assignments[asmId] !== undefined && gradeRec.assignments[asmId] !== null && gradeRec.assignments[asmId] !== ''
    if (hasSub || hasScore) {
      count++
    }
  })
  const percent = total > 0 ? Math.round((count / total) * 100) : 0
  return { count, total, percent }
}

const getSubmissionStatus = (topic) => {
  const assignment = getTopicAssignment(topic)
  const asmId = assignment ? assignment.id : `asm-${topic.weekNumber}`

  const sId = effectiveStudentId.value
  let sub = null
  if (sId) {
    const key1 = `${course.value?.id}_${sId}_${asmId}`
    sub = submissionsStore.value?.[key1]
    if (!sub && authUser.value?.id && authUser.value.id !== sId) {
      const key2 = `${course.value?.id}_${authUser.value.id}_${asmId}`
      sub = submissionsStore.value?.[key2]
    }
  }

  // Check if graded
  let score = null
  let isGraded = false
  if (sId) {
    const gradeKey1 = `${course.value?.id}_${sId}`
    const gradeRec = gradesStore.value?.[gradeKey1] || (authUser.value?.id ? gradesStore.value?.[`${course.value?.id}_${authUser.value.id}`] : null)
    if (gradeRec?.assignments && gradeRec.assignments[asmId] !== undefined && gradeRec.assignments[asmId] !== null && gradeRec.assignments[asmId] !== '') {
      score = Number(gradeRec.assignments[asmId])
      isGraded = true
    }
  }

  if (assignment || sub || isGraded) {
    return {
      hasAssignment: true,
      isSubmitted: !!sub || isGraded,
      submittedAt: sub?.submittedAt || (isGraded ? 'บันทึกคะแนนแล้ว' : null),
      isGraded,
      score,
      maxScore: assignment?.maxScore || 10,
      assignmentTitle: assignment?.title || `ใบงานสัปดาห์ที่ ${topic.weekNumber}`
    }
  }

  if (isGuideTopic(topic)) {
    return {
      hasAssignment: false,
      isExam: false,
      isGuide: true
    }
  }

  const isExam = isExamTopic(topic)
  return {
    hasAssignment: false,
    isExam,
    isGuide: false
  }
}

const isGuideTopic = (topic) => {
  return topic?.examType === 'midterm_guide' || topic?.id === 'แนวข้อสอบกลางภาค'
}

const isExamTopic = (topic) => {
  if (isGuideTopic(topic)) return false
  return topic?.examType === 'midterm' || topic?.examType === 'final' || topic?.id === 'สอบกลางภาค' || topic?.id === 'สอบปลายภาค' || topic?.id?.includes('สอบ')
}

const iotMidtermOpen = ref(null)
const midtermReviewOpen = ref(null)

const isIotMidtermCard = (topic) => {
  return course.value?.id === '21901-2007' && topic?.examType === 'midterm'
}

const isMidtermReviewCard = (topic) => {
  return ['31901-2007', '31901-2012'].includes(course.value?.id) && topic?.examType === 'midterm'
}

const fetchIotMidtermStatus = async (courseId) => {
  if (courseId !== '21901-2007') {
    iotMidtermOpen.value = null
  } else {
    try {
      const res = await fetch(`${API_BASE_URL}/exam/21901-2007/midterm/status?_t=${Date.now()}`)
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.success) {
        iotMidtermOpen.value = Boolean(data.isOpen)
      } else {
        iotMidtermOpen.value = null
      }
    } catch {
      iotMidtermOpen.value = null
    }
  }

  if (['31901-2007', '31901-2012'].includes(courseId)) {
    try {
      const res = await fetch(`${API_BASE_URL}/exam-review/${courseId}/midterm/status?_t=${Date.now()}`)
      const data = await res.json().catch(() => ({}))
      if (res.ok && data?.success) {
        midtermReviewOpen.value = Boolean(data.isOpen)
      } else {
        midtermReviewOpen.value = null
      }
    } catch {
      midtermReviewOpen.value = null
    }
  } else {
    midtermReviewOpen.value = null
  }
}

const getTopicBadgeLabel = (topic) => {
  if (isGuideTopic(topic)) return 'แนวข้อสอบกลางภาค'
  if (topic?.examType === 'midterm' || topic?.id === 'สอบกลางภาค') return 'สอบกลางภาค'
  if (topic?.examType === 'final' || topic?.id === 'สอบปลายภาค') return 'สอบปลายภาค'
  return topic?.id || ''
}

const loadCourseTestRecords = async (courseId) => {
  if (!courseId) return
  const currentCourse = courses.find(c => c.id === courseId)
  if (!currentCourse || !Array.isArray(currentCourse.topics)) return
  const openWeeks = currentCourse.topics.filter(t => t.isOpen && t.weekNumber).map(t => t.weekNumber)
  try {
    await Promise.all(
      openWeeks.map(w => Promise.all([
        fetchTestAttempts(courseId, w),
        fetchGameScores(courseId, w)
      ]))
    )
  } catch (err) {
    console.warn('Error loading course test records from DB:', err)
  }
}

onMounted(() => {
  if (course.value?.id) {
    fetchAllCourseData(course.value.id)
    loadCourseTestRecords(course.value.id)
    fetchIotMidtermStatus(course.value.id)
  }
})

watch(() => route.params.id, (newId) => {
  if (newId) {
    fetchAllCourseData(newId)
    loadCourseTestRecords(newId)
    fetchIotMidtermStatus(newId)
  }
})

const showModal = ref(false)
const selectedTopic = ref(null)
const showPreTestModal = ref(false)
const targetTopicForPreTest = ref(null)
const pendingHashAfterPreTest = ref('')

watch(showModal, (isOpen) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = isOpen ? 'hidden' : ''
  }
})

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})

const handleTopicClick = (topic, hash = '') => {
  if (topic.isOpen) {
    // If student user, check if pre-test has been completed
    if (!effectiveIsTeacher.value && !topic.noPrePostTest) {
      const studentId = effectiveStudentId.value
      const preRec = getStudentTestRecord(course.value.id, topic.weekNumber, studentId, 'pre')
      if (!preRec) {
        pendingHashAfterPreTest.value = hash || ''
        targetTopicForPreTest.value = topic
        showPreTestModal.value = true
        return
      }
    }
    router.push({
      path: topic.routePath || `/course/${course.value.id}/week/${topic.weekNumber}`,
      hash: hash || undefined
    })
  } else {
    selectedTopic.value = topic
    showModal.value = true
  }
}

const openPreTestModal = (topic, e) => {
  if (e) e.stopPropagation()
  pendingHashAfterPreTest.value = ''
  targetTopicForPreTest.value = topic
  showPreTestModal.value = true
}

const openGameCenterSection = (topic, e) => {
  if (e) e.stopPropagation()
  if (!topic?.isOpen) {
    selectedTopic.value = topic
    showModal.value = true
    return
  }
  router.push({
    path: `/course/${course.value.id}/week/${topic.weekNumber}`,
    hash: '#game-center-section'
  })
}

const onPreTestProceed = () => {
  if (targetTopicForPreTest.value) {
    const weekNum = targetTopicForPreTest.value.weekNumber
    const hash = pendingHashAfterPreTest.value || undefined
    pendingHashAfterPreTest.value = ''
    showPreTestModal.value = false
    router.push({
      path: `/course/${course.value.id}/week/${weekNum}`,
      hash
    })
  }
}

const getTopicTestStatus = (topic) => {
  const courseId = course.value?.id
  const week = topic?.weekNumber
  const sId = effectiveStudentId.value
  const altId = !isPreviewingStudent.value && authUser.value?.id && authUser.value.id !== sId ? authUser.value.id : null

  const pre = sId
    ? getStudentTestRecord(courseId, week, sId, 'pre') || (altId ? getStudentTestRecord(courseId, week, altId, 'pre') : null)
    : null
  const post = sId
    ? getStudentTestRecord(courseId, week, sId, 'post') || (altId ? getStudentTestRecord(courseId, week, altId, 'post') : null)
    : null

  return {
    preDone: !!pre,
    preScore: pre?.score ?? null,
    preMax: pre?.maxScore || 10,
    postDone: !!post,
    postScore: post?.score ?? null,
    postMax: post?.maxScore || 10
  }
}

const getClassTestStats = (topic, type = 'pre') => {
  const courseId = course.value?.id
  const week = topic?.weekNumber
  const total = courseStudents.value.length || 0
  if (!courseId || !week) return { count: 0, total }

  let count = 0
  courseStudents.value.forEach((s) => {
    const sId = s.studentId || s.id
    if (sId && getStudentTestRecord(courseId, week, sId, type)) {
      count++
    }
  })
  return { count, total }
}

const closeModal = () => {
  showModal.value = false
  setTimeout(() => selectedTopic.value = null, 300)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <button @click="router.push('/courses')" class="flex items-center text-sm font-bold mb-4 hover:underline"
          :class="course.theme.bgText">
          <ChevronLeft class="w-4 h-4 mr-1" /> กลับไปหน้ารวมวิชา
        </button>
        <h2 :class="['text-3xl font-black mb-2', course.theme.text]">บทเรียนทั้งหมด ({{ course.topics.length }} หัวข้อ)
        </h2>
        <div class="flex flex-wrap items-center gap-2">
          <p :class="['font-medium text-lg', course.theme.bgText]">รหัสวิชา {{ course.code }} {{ course.name }}</p>
          <span v-if="course.level" :class="['px-2.5 py-0.5 rounded-md text-xs font-bold shadow-xs border border-current/20', course.theme.badgeBg, course.theme.badgeText]">
            ห้อง {{ course.level }}
          </span>
          <span v-if="course.credits" :class="['px-2.5 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200']">
            {{ course.credits }}
          </span>
        </div>
        <p v-if="course.description" class="text-gray-600 text-sm mt-2 max-w-3xl leading-relaxed">
          {{ course.description }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
        <button @click="router.push(`/gradebook?courseId=${course.id}`)"
          class="flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-2.5 rounded-xl text-stone-800 bg-white border border-stone-300 font-bold transition-all shadow-xs hover:shadow-md hover:bg-stone-50 cursor-pointer">
          <Award class="w-4 h-4 text-emerald-600" />
          สมุดคะแนนและเช็คชื่อ
        </button>
        <button @click="router.push(`/course/${course.id}/tools`)"
          :class="['flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:brightness-110 cursor-pointer', course.theme.titleBg]">
          <Wrench class="w-4 h-4" />
          เครื่องมือเรียน
        </button>
        <button @click="router.push(`/course/${course.id}/classmates`)"
          :class="['flex-1 sm:flex-none justify-center flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 hover:brightness-110 cursor-pointer', course.theme.titleBg]">
          <Users class="w-4 h-4" />
          เพื่อนร่วมชั้น
        </button>
      </div>
    </div>

    <!-- Teacher Preview Role Switcher Bar -->
    <div v-if="isTeacher" class="bg-indigo-50/80 border border-indigo-200/90 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
      <div class="flex items-center gap-2.5 text-indigo-950 font-bold text-sm">
        <div class="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
          <Eye class="w-4 h-4" />
        </div>
        <div>
          <span class="block leading-tight font-black">โหมดแสดงผล (Role View Preview)</span>
          <span class="text-xs font-normal text-indigo-700">
            {{ isPreviewingStudent ? 'ขณะนี้จำลองมุมมองของนักเรียน: สามารถตรวจสอบจุดแสดงสถานะการส่งงานของนักศึกษาได้ทันที' : 'ขณะนี้อยู่ในมุมมองอาจารย์: แสดงสถิติจำนวนนักศึกษาที่ส่งงานในแต่ละหัวข้อ' }}
          </span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button 
          @click="isPreviewingStudent = !isPreviewingStudent" 
          :class="[
            'px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer',
            isPreviewingStudent 
              ? 'bg-emerald-600 text-white hover:bg-emerald-700 ring-2 ring-emerald-300' 
              : 'bg-white text-stone-800 border border-stone-300 hover:bg-stone-50'
          ]">
          <Eye class="w-3.5 h-3.5" />
          <span>{{ isPreviewingStudent ? 'กำลังดูมุมมองนักเรียน ✓' : 'สลับดูมุมมองนักเรียน' }}</span>
        </button>

        <div v-if="isPreviewingStudent && courseStudents.length > 0" class="flex items-center gap-1.5 bg-white border border-stone-300 rounded-xl px-2.5 py-1.5 shadow-2xs">
          <span class="text-[11px] text-stone-500 font-medium">ดูเป็น:</span>
          <select v-model="selectedPreviewStudentId" class="text-xs font-bold text-stone-800 bg-transparent focus:outline-none cursor-pointer">
            <option v-for="s in courseStudents" :key="s.studentId" :value="s.studentId">
              {{ s.studentId }} - {{ s.name }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Student Rank Tier Card -->
    <StudentRankCard 
      :course-id="course.id" 
      :course-name="course.name" 
      :preview-student-id="effectiveStudentId"
      :is-student-view="isPreviewingStudent || !isTeacher"
    />

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
      <div v-for="topic in course.topics" :key="topic.id" @click="handleTopicClick(topic)" :class="[
        'rounded-2xl shadow-sm border overflow-hidden transition-all duration-300 group cursor-pointer flex flex-col block',
        topic.isOpen ? `bg-white ${course.theme.border} hover:shadow-xl hover:-translate-y-1 ${course.theme.hoverBorder}` : 'bg-gray-50 border-gray-200 hover:bg-gray-100 opacity-90'
      ]">
        <!-- Topic Header/Image -->
        <div class="h-32 w-full relative" :class="topic.isOpen ? topic.image : (effectiveIsTeacher ? 'bg-gray-400 grayscale' : 'bg-gradient-to-br from-slate-700 via-gray-800 to-zinc-900')">
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>

          <!-- Status Badge -->
          <div class="absolute top-4 right-4">
            <div v-if="topic.isOpen"
              class="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shadow-lg border border-white/30 group-hover:scale-110 transition-transform">
              <Star class="w-5 h-5" />
            </div>
            <div v-else
              class="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white/70 shadow-inner border border-white/10">
              <Lock class="w-5 h-5" />
            </div>
          </div>

          <div class="absolute bottom-4 left-4 right-4 text-white flex items-center justify-between gap-2">
            <span :class="[
              'px-3 py-1 backdrop-blur-md rounded-lg text-sm font-bold border border-white/20 shadow-sm shrink-0 inline-flex items-center gap-1.5',
              isGuideTopic(topic) ? 'bg-amber-600/90' : (isExamTopic(topic) ? 'bg-red-600/80' : 'bg-black/40')
            ]">
              <FileText v-if="isGuideTopic(topic)" class="w-4 h-4 text-amber-100 shrink-0" />
              <Star v-else-if="isExamTopic(topic)" class="w-4 h-4 fill-amber-300 text-amber-300 shrink-0" />
              <span>{{ getTopicBadgeLabel(topic) }}</span>
            </span>

            <!-- Top Banner Indicator: Student View (Only show for open topics to avoid spoilers) -->
            <div v-if="!effectiveIsTeacher && topic.isOpen && getSubmissionStatus(topic).hasAssignment">
              <span v-if="getSubmissionStatus(topic).isSubmitted && getSubmissionStatus(topic).isGraded"
                class="px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-600/90 text-white backdrop-blur-md border border-emerald-400/50 shadow-md flex items-center gap-1.5">
                <CheckCircle2 class="w-3.5 h-3.5 text-white" />
                <span>ส่งแล้ว ({{ getSubmissionStatus(topic).score }}/{{ getSubmissionStatus(topic).maxScore }})</span>
              </span>
              <span v-else-if="getSubmissionStatus(topic).isSubmitted"
                class="px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-500/90 text-white backdrop-blur-md border border-emerald-400/50 shadow-md flex items-center gap-1.5">
                <CheckCircle2 class="w-3.5 h-3.5 text-white" />
                <span>ส่งงานแล้ว</span>
              </span>
              <span v-else
                class="px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500/95 text-white backdrop-blur-md border border-amber-300/60 shadow-md flex items-center gap-1.5 animate-pulse">
                <AlertCircle class="w-3.5 h-3.5 text-white" />
                <span>ยังไม่ส่งงาน</span>
              </span>
            </div>

            <!-- Top Banner Indicator: Teacher View -->
            <div v-else-if="effectiveIsTeacher && getSubmissionStatus(topic).hasAssignment">
              <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-600/90 text-white backdrop-blur-md border border-indigo-400/40 shadow-sm flex items-center gap-1.5">
                <FileText class="w-3.5 h-3.5 text-indigo-200" />
                <span>ส่งแล้ว {{ getAssignmentSubmissionStats(topic).count }}/{{ getAssignmentSubmissionStats(topic).total }} คน</span>
              </span>
            </div>
          </div>
        </div>

        <!-- Topic Info -->
        <div class="p-6 flex-1 flex flex-col">
          <h3
            :class="['font-bold text-xl leading-snug mb-3 line-clamp-2 transition-colors', topic.isOpen ? 'text-gray-900 ' + course.theme.bgText.replace('text-', 'group-hover:text-') : 'text-gray-600']">
            {{ (!effectiveIsTeacher && !topic.isOpen) ? 'เนื้อหาถัดไป' : topic.name }}
          </h3>

          <div class="mt-auto">
            <div class="flex justify-between items-center mb-5 gap-2">
              <span
                :class="['text-sm font-bold uppercase tracking-wider', topic.isOpen ? course.theme.bgText : 'text-gray-500']">{{
                topic.status }}</span>

              <!-- Detailed Assignment Status Badge: Student View -->
              <div v-if="!effectiveIsTeacher">
                <template v-if="topic.isOpen && getSubmissionStatus(topic).hasAssignment">
                  <!-- Case 1: Submitted & Graded -->
                  <div v-if="getSubmissionStatus(topic).isSubmitted && getSubmissionStatus(topic).isGraded"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs"
                    title="ส่งแล้วและได้รับการตรวจแล้ว">
                    <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                    <span>ส่งแล้ว</span>
                    <span class="px-1.5 py-0.2 rounded-md bg-emerald-200/70 text-emerald-900 font-mono text-[11px]">
                      {{ getSubmissionStatus(topic).score }}/{{ getSubmissionStatus(topic).maxScore }}
                    </span>
                  </div>

                  <!-- Case 2: Submitted & Waiting for Review -->
                  <div v-else-if="getSubmissionStatus(topic).isSubmitted"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs"
                    title="คุณส่งงานนี้แล้ว กำลังรออาจารย์ตรวจ">
                    <CheckCircle2 class="w-3.5 h-3.5 text-emerald-600" />
                    <span>ส่งงานแล้ว</span>
                    <span class="text-[10px] text-emerald-600/80 font-normal">(รอตรวจ)</span>
                  </div>

                  <!-- Case 3: Not Submitted (Topic Open) -->
                  <div v-else
                    class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs"
                    title="มีใบงานแต่ยังไม่ได้ส่ง">
                    <AlertCircle class="w-3.5 h-3.5 text-amber-600" />
                    <span>ยังไม่ส่งงาน</span>
                  </div>
                </template>

                <!-- No Assignment or Locked in Student View -->
                <div v-else class="text-xs text-stone-400 font-medium">
                  <span v-if="topic.isOpen && getSubmissionStatus(topic).isGuide" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                    เอกสารแนวข้อสอบ
                  </span>
                  <span v-else-if="topic.isOpen && isIotMidtermCard(topic) && iotMidtermOpen === true"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    กำลังเปิดสอบ
                  </span>
                  <span v-else-if="topic.isOpen && isIotMidtermCard(topic) && iotMidtermOpen === false"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                    <Lock class="w-3 h-3" /> รอครูเปิดสอบ
                  </span>
                  <span v-else-if="topic.isOpen && isMidtermReviewCard(topic) && midtermReviewOpen === true"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    เปิดเฉลยแล้ว
                  </span>
                  <span v-else-if="topic.isOpen && isMidtermReviewCard(topic) && midtermReviewOpen === false"
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                    <Lock class="w-3 h-3" /> รอครูเปิดเฉลย
                  </span>
                  <span v-else-if="topic.isOpen && getSubmissionStatus(topic).isExam" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 text-[11px] font-bold border border-rose-200">
                    สอบเก็บคะแนน
                  </span>
                  <span v-else-if="topic.isOpen" class="text-stone-400 text-[11px]">
                    ไม่มีใบงาน
                  </span>
                  <span v-else class="text-stone-400 text-[11px] flex items-center gap-1">
                    <Lock class="w-3 h-3" /> รอเปิดเรียน
                  </span>
                </div>
              </div>

              <!-- Teacher View: Informative badge -->
              <div v-else-if="effectiveIsTeacher && getSubmissionStatus(topic).hasAssignment">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Users class="w-3.5 h-3.5 text-indigo-500" />
                  <span>ส่งแล้ว {{ getAssignmentSubmissionStats(topic).count }}/{{ getAssignmentSubmissionStats(topic).total }} คน</span>
                </span>
              </div>
              <div v-else-if="effectiveIsTeacher && isIotMidtermCard(topic) && iotMidtermOpen !== null">
                <span v-if="iotMidtermOpen" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  กำลังเปิดสอบ
                </span>
                <span v-else class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Lock class="w-3.5 h-3.5 text-amber-600" /> รอครูเปิดสอบ
                </span>
              </div>
              <div v-else-if="effectiveIsTeacher && isMidtermReviewCard(topic) && midtermReviewOpen !== null">
                <span v-if="midtermReviewOpen" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  เปิดเฉลยแล้ว
                </span>
                <span v-else class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Lock class="w-3.5 h-3.5 text-amber-600" /> รอครูเปิดเฉลย
                </span>
              </div>
            </div>

            <!-- Test Status Row (Pre & Post Tests in clear Thai) -->
            <div v-if="topic.isOpen && !topic.noPrePostTest" class="flex flex-wrap items-center gap-2 mb-3">
              <template v-if="!effectiveIsTeacher">
                <!-- แบบทดสอบก่อนเรียน -->
                <button
                  type="button"
                  @click.stop="openPreTestModal(topic, $event)"
                  class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  :class="getTopicTestStatus(topic).preDone
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-300'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'"
                  :title="getTopicTestStatus(topic).preDone ? 'ทำแบบทดสอบก่อนเรียนแล้ว (คลิกเพื่อดูคะแนนหรือทบทวน)' : 'คลิกเพื่อทำแบบทดสอบก่อนเรียน'"
                >
                  <CheckCircle2 v-if="getTopicTestStatus(topic).preDone" class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <AlertCircle v-else class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>แบบทดสอบก่อนเรียน</span>
                  <span class="text-[11px] font-extrabold">
                    {{ getTopicTestStatus(topic).preDone ? `• ทำแล้ว (${getTopicTestStatus(topic).preScore}/${getTopicTestStatus(topic).preMax})` : '• ยังไม่ได้ทำ' }}
                  </span>
                </button>

                <!-- แบบทดสอบหลังเรียน -->
                <button
                  type="button"
                  @click.stop="openGameCenterSection(topic, $event)"
                  class="px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  :class="getTopicTestStatus(topic).postDone
                    ? 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-300'
                    : 'bg-stone-100 hover:bg-stone-200 text-stone-600 border-stone-300'"
                  :title="getTopicTestStatus(topic).postDone ? 'ทำแบบทดสอบหลังเรียนแล้ว (คลิกเพื่อไปยังส่วนมินิเกมและแบบทดสอบหลังเรียน)' : 'ยังไม่ได้ทำแบบทดสอบหลังเรียน (คลิกเพื่อไปยังส่วนมินิเกมในบทเรียน)'"
                >
                  <CheckCircle2 v-if="getTopicTestStatus(topic).postDone" class="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <Clock v-else class="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span>แบบทดสอบหลังเรียน</span>
                  <span class="text-[11px] font-extrabold">
                    {{ getTopicTestStatus(topic).postDone ? `• ทำแล้ว (${getTopicTestStatus(topic).postScore}/${getTopicTestStatus(topic).postMax})` : '• ยังไม่ได้ทำ' }}
                  </span>
                </button>
              </template>

              <!-- Teacher View Test Completion Stats -->
              <template v-else>
                <button
                  type="button"
                  @click.stop="openPreTestModal(topic, $event)"
                  class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  title="เปิดดูข้อสอบแบบทดสอบก่อนเรียน"
                >
                  <Sparkles class="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>แบบทดสอบก่อนเรียน ({{ getClassTestStats(topic, 'pre').count }}/{{ getClassTestStats(topic, 'pre').total }} คน)</span>
                </button>
                <button
                  type="button"
                  @click.stop="openGameCenterSection(topic, $event)"
                  class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  title="เข้าสู่ส่วนมินิเกมและแบบทดสอบหลังเรียน"
                >
                  <Award class="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>แบบทดสอบหลังเรียน ({{ getClassTestStats(topic, 'post').count }}/{{ getClassTestStats(topic, 'post').total }} คน)</span>
                </button>
              </template>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="flex items-center gap-1.5 text-gray-500 text-sm font-medium">
                  <Clock class="w-4 h-4" /> 3 ชม.
                </span>
              </div>
              <div
                :class="['font-bold flex items-center gap-1 text-sm px-4 py-2 rounded-xl transition-colors',
                  topic.isOpen ? `${course.theme.buttonBg} ${course.theme.buttonText} ${course.theme.buttonHoverBg} group-hover:text-white` : 'bg-gray-200 text-gray-500']">
                {{ topic.isOpen ? (topic.progress === 100 ? 'ทบทวนเนื้อหา' : 'เข้าเรียน') : 'ยังไม่เปิดให้เรียน' }}
                <ChevronRight v-if="topic.isOpen" class="w-4 h-4" />
                <Lock v-else class="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal for Locked Topics (Teleported to body for global viewport centering) -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div class="fixed inset-0 bg-black/60 backdrop-blur-sm" @click="closeModal"></div>

          <div class="modal-content relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden z-10 my-auto">
            <div class="h-2 bg-red-500 w-full"></div>
            <button @click="closeModal"
              class="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors bg-gray-100 p-2 rounded-full hover:bg-gray-200">
              <X class="w-5 h-5" />
            </button>

            <div class="p-8 text-center flex flex-col items-center">
              <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 animate-pulse-glow">
                <Lock class="w-8 h-8 text-red-500 animate-wiggle" />
              </div>
              
              <template v-if="!effectiveIsTeacher">
                <h3 class="text-xl font-black text-gray-900 mb-1">เนื้อหายังไม่เปิดให้เข้าเรียน</h3>
                <p class="text-purple-900 font-bold text-base mb-3 leading-snug">
                  {{ selectedTopic?.id }}: เนื้อหาถัดไป
                </p>
                <div class="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-4 text-center">
                  <p class="text-xs text-gray-600 leading-relaxed">
                    เนื้อหาการเรียนรู้ในหัวข้อนี้จะเปิดให้เข้าเรียนตามกำหนดการสอนในคาบเรียน รอติดตามเร็วๆ นี้
                  </p>
                </div>
              </template>
              <template v-else>
                <span v-if="selectedTopic?.phase" class="px-3 py-1 bg-purple-50 text-purple-700 font-bold rounded-full text-xs mb-3 border border-purple-100">
                  {{ selectedTopic.phase }}
                </span>
                <h3 class="text-xl font-black text-gray-900 mb-1">เนื้อหายังไม่เปิดให้เข้าเรียน</h3>
                <p class="text-purple-900 font-bold text-base mb-3 leading-snug">
                  {{ selectedTopic?.id }}: {{ selectedTopic?.name }}
                </p>
                <div v-if="selectedTopic?.desc" class="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 mb-4 text-left">
                  <span class="text-[11px] font-bold text-gray-400 block mb-1 uppercase tracking-wider">เนื้อหาที่จะได้เรียนรู้</span>
                  <p class="text-xs text-gray-600 leading-relaxed">{{ selectedTopic.desc }}</p>
                </div>
              </template>

              <p class="text-xs text-gray-400 mb-6">
                ระบบจะเปิดให้เข้าเรียนตามกำหนดการสอนของรายวิชา
              </p>
              <button @click="closeModal"
                class="w-full py-3.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-lg shadow-gray-900/20 text-sm cursor-pointer active:scale-95 transition-all">
                รับทราบ กลับสู่หน้ารายวิชา
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Pre-test Modal for Students before starting a topic -->
    <PreTestModal
      :is-open="showPreTestModal"
      :course-id="course?.id || ''"
      :week="targetTopicForPreTest?.weekNumber || 1"
      :topic-title="targetTopicForPreTest?.name || targetTopicForPreTest?.title || ''"
      :can-skip="false"
      @close="showPreTestModal = false"
      @proceed="onPreTestProceed"
    />
  </div>
</template>

<style scoped>
/* Modal Transition Styles */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* Modal Content Bounce Animation */
.modal-enter-active .modal-content {
  animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.modal-leave-active .modal-content {
  animation: bounceOut 0.3s ease-in forwards;
}

@keyframes bounceIn {
  0% {
    opacity: 0;
    transform: scale(0.8) translateY(30px);
  }

  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@keyframes bounceOut {
  0% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }

  100% {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
}

/* Continuous Lock Animations */
@keyframes wiggle {

  0%,
  100% {
    transform: rotate(-8deg) scale(1);
  }

  50% {
    transform: rotate(8deg) scale(1.1);
  }
}

.animate-wiggle {
  animation: wiggle 1.5s ease-in-out infinite;
}

@keyframes pulseGlow {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.3);
  }

  70% {
    box-shadow: 0 0 0 15px rgba(239, 68, 68, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

.animate-pulse-glow {
  animation: pulseGlow 2s infinite;
}
</style>
