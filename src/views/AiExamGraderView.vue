<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Sparkles,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Settings2,
  Eye,
  EyeOff,
  Trash2,
  Play,
  Square,
  RotateCcw,
  Save,
  KeyRound,
  ChevronDown,
  ChevronUp,
  Database,
  BarChart3,
  SlidersHorizontal,
  UserCheck,
  RefreshCw,
  Calculator
} from '@lucide/vue'

import { API_BASE_URL } from '@/config/api'
import { courses } from '@/data/courses'
import { authUser, getAuthHeaders } from '@/data/authStore'
import {
  studentsList,
  fetchStudents,
  isStudent,
  isStudentInCourse
} from '@/data/studentsStore'
import {
  saveMidtermBreakdown
} from '@/data/gradesStore'

const route = useRoute()
const router = useRouter()

// AI Config & Settings (API Key kept strictly in memory for session, never in localStorage)
const hasServerApiKey = ref(false)
const isLoadingConfig = ref(true)
const showSettings = ref(false)
const showApiKeyInput = ref(false)
const customApiKey = ref('')
const availableModels = ref([
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.1-pro',
  'gemini-2.5-flash',
  'gemini-2.5-pro'
])
const selectedModel = ref('gemini-3.5-flash-lite')
const isRefreshingModels = ref(false)
const modelFetchNote = ref('')
const strictness = ref('standard')
const extraInstruction = ref('')

// Grading Mode & Custom Settings
const gradingMode = ref('31901-2007') // '31901-2007' | '31901-2012' | 'custom'
const customTitle = ref('')
const customMaxScore = ref(20)
const customTargetCourseId = ref('')
const customRubricText = ref('')
const answerKeyFile = ref(null)

// Queue State (1 PDF = 1 Student)
const queueItems = ref([])
const selectedQueueId = ref('')
const isDragging = ref(false)
const fileInputRef = ref(null)
const answerKeyInputRef = ref(null)
const isRunningBatch = ref(false)
const stopBatchRequested = ref(false)
const isBatchSaving = ref(false)
const globalMessage = ref('')
const globalError = ref('')
const showPdfPreview = ref(false)

const effectiveTargetCourseId = computed(() => {
  if (gradingMode.value === '31901-2007' || gradingMode.value === '31901-2012') {
    return gradingMode.value
  }
  return customTargetCourseId.value || ''
})

const hasAnyApiKey = computed(() => {
  return hasServerApiKey.value || Boolean(customApiKey.value.trim())
})

const rosterStudents = computed(() => {
  const cId = effectiveTargetCourseId.value
  return studentsList.value
    .filter((s) => {
      if (!isStudent(s)) return false
      if (cId) return isStudentInCourse(s, cId)
      return true
    })
    .sort((a, b) => String(a.studentId || '').localeCompare(String(b.studentId || ''), 'th'))
})

const selectedItem = computed(() => {
  return queueItems.value.find((it) => it.uid === selectedQueueId.value) || null
})

const pendingCount = computed(() => {
  return queueItems.value.filter((it) => it.status === 'pending' || it.status === 'error').length
})

const gradedCount = computed(() => {
  return queueItems.value.filter((it) => it.status === 'graded' || it.status === 'saved').length
})

const savedCount = computed(() => {
  return queueItems.value.filter((it) => it.status === 'saved').length
})

const batchProgressText = computed(() => {
  const activeIdx = queueItems.value.findIndex((it) => it.status === 'grading')
  if (activeIdx === -1) return ''
  return `กำลังตรวจไฟล์ที่ ${activeIdx + 1} / ${queueItems.value.length}`
})

const preMatchFromFilename = (filename) => {
  const lower = String(filename || '').toLowerCase()
  if (!lower) return ''
  const found = rosterStudents.value.find((s) => {
    const sId = String(s.studentId || '').trim().toLowerCase()
    return sId.length >= 4 && lower.includes(sId)
  })
  return found ? found.studentId : ''
}

const makeQueueItem = (file) => {
  const uid = `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const previewUrl = URL.createObjectURL(file)
  const isPdf = String(file.type || '').toLowerCase().includes('pdf') ||
    String(file.name || '').toLowerCase().endsWith('.pdf')
  return {
    uid,
    file,
    filename: file.name,
    fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
    previewUrl,
    isPdf,
    status: 'pending', // 'pending' | 'grading' | 'graded' | 'saved' | 'error'
    errorMsg: '',
    modelUsed: '',
    durationMs: 0,
    matchedStudentId: preMatchFromFilename(file.name),
    detectedStudentId: '',
    detectedStudentName: '',
    matchConfidence: 'medium',
    isTwoPart: gradingMode.value !== 'custom',
    maxScore: gradingMode.value !== 'custom' ? 20 : Number(customMaxScore.value) || 20,
    part1Score: 0,
    part2Score: 0,
    manualNetOverride: false,
    finalScore: 0,
    overallFeedback: '',
    handwritingWarning: '',
    items: [],
    saveFeedback: ''
  }
}

const addFilesToQueue = (fileList) => {
  globalError.value = ''
  globalMessage.value = ''
  const files = Array.from(fileList || [])
  if (files.length === 0) return

  const rejected = []
  const added = []

  for (const f of files) {
    const ext = String(f.name || '').split('.').pop().toLowerCase()
    const mime = String(f.type || '').toLowerCase()
    const okType = ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext) ||
      mime.includes('pdf') || mime.startsWith('image/')
    if (!okType) {
      rejected.push(`${f.name} (รองรับเฉพาะ PDF/รูปภาพ)`)
      continue
    }
    if (f.size > 20 * 1024 * 1024) {
      rejected.push(`${f.name} (ขนาดเกิน 20 MB)`)
      continue
    }
    const item = makeQueueItem(f)
    queueItems.value.push(item)
    added.push(item)
  }

  if (added.length > 0 && !selectedQueueId.value) {
    selectedQueueId.value = added[0].uid
  } else if (added.length > 0 && queueItems.value.length === added.length) {
    selectedQueueId.value = added[0].uid
  }

  if (rejected.length > 0) {
    globalError.value = `บางไฟล์ไม่สามารถเพิ่มได้: ${rejected.join(', ')}`
  }
}

const onFilePickerChange = (e) => {
  addFilesToQueue(e.target?.files)
  if (e.target) e.target.value = ''
}

const onDropFiles = (e) => {
  isDragging.value = false
  addFilesToQueue(e.dataTransfer?.files)
}

const onAnswerKeyFileChange = (e) => {
  const f = e.target?.files?.[0] || null
  answerKeyFile.value = f
  if (e.target) e.target.value = ''
}

const removeQueueItem = (uid) => {
  const idx = queueItems.value.findIndex((it) => it.uid === uid)
  if (idx === -1) return
  const target = queueItems.value[idx]
  if (target.previewUrl) URL.revokeObjectURL(target.previewUrl)
  queueItems.value.splice(idx, 1)
  if (selectedQueueId.value === uid) {
    selectedQueueId.value = queueItems.value[0]?.uid || ''
  }
}

const clearAllQueue = () => {
  if (isRunningBatch.value) return
  queueItems.value.forEach((it) => {
    if (it.previewUrl) URL.revokeObjectURL(it.previewUrl)
  })
  queueItems.value = []
  selectedQueueId.value = ''
  globalMessage.value = ''
  globalError.value = ''
}

const clampVal = (val, max) => {
  const n = Number(val)
  if (!Number.isFinite(n)) return 0
  return Math.min(max, Math.max(0, Math.round(n * 10) / 10))
}

const gradeSingleItem = async (item) => {
  if (!item || !item.file) return false

  item.status = 'grading'
  item.errorMsg = ''
  item.saveFeedback = ''

  const fd = new FormData()
  fd.append('examPdf', item.file)
  fd.append('mode', gradingMode.value)
  fd.append('model', selectedModel.value)
  fd.append('strictness', strictness.value)
  fd.append('extraInstruction', extraInstruction.value.trim())

  if (gradingMode.value === 'custom') {
    fd.append('customTitle', customTitle.value.trim())
    fd.append('customMaxScore', String(Number(customMaxScore.value) || 20))
    fd.append('targetCourseId', customTargetCourseId.value || '')
    fd.append('customRubricText', customRubricText.value.trim())
    if (answerKeyFile.value) {
      fd.append('answerKeyFile', answerKeyFile.value)
    }
  }

  const token = localStorage.getItem('auth_token')
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (customApiKey.value.trim()) {
    headers['X-Gemini-Api-Key'] = customApiKey.value.trim()
  }

  try {
    const res = await fetch(`${API_BASE_URL}/ai-grader/grade-pdf`, {
      method: 'POST',
      headers,
      body: fd
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data?.success) {
      item.status = 'error'
      item.errorMsg = data?.message || 'AI ไม่สามารถตรวจไฟล์นี้ได้'
      return false
    }

    const r = data.result || {}
    item.status = 'graded'
    item.modelUsed = data.modelUsed || selectedModel.value
    if (item.modelUsed && !availableModels.value.includes(item.modelUsed)) {
      availableModels.value.unshift(item.modelUsed)
    }
    item.durationMs = Number(data.durationMs || 0)
    item.detectedStudentId = r.detectedStudentId || ''
    item.detectedStudentName = r.detectedStudentName || ''
    item.matchConfidence = r.matchConfidence || 'medium'
    item.isTwoPart = Boolean(r.isTwoPart)
    item.maxScore = Number(r.maxScore || 20)
    item.part1Score = r.part1Score !== null && r.part1Score !== undefined ? clampVal(r.part1Score, 20) : 0
    item.part2Score = r.part2Score !== null && r.part2Score !== undefined ? clampVal(r.part2Score, 20) : 0
    item.manualNetOverride = false
    item.finalScore = clampVal(r.finalScore, item.maxScore)
    item.overallFeedback = r.overallFeedback || ''
    item.handwritingWarning = r.handwritingWarning || ''
    item.items = Array.isArray(r.items) ? r.items : []

    if (data.matchedStudent?.studentId) {
      item.matchedStudentId = data.matchedStudent.studentId
    }
    return true
  } catch {
    item.status = 'error'
    item.errorMsg = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ AI Grader ได้'
    return false
  }
}

const runBatchGrading = async () => {
  if (isRunningBatch.value) return
  globalError.value = ''
  globalMessage.value = ''

  if (!hasAnyApiKey.value) {
    showSettings.value = true
    globalError.value = 'ยังไม่ได้ตั้งค่า Gemini API Key กรุณากรอกคีย์ในช่องตั้งค่า AI ด้านบน หรือใส่ใน backend/.env'
    return
  }

  const targets = queueItems.value.filter((it) => it.status === 'pending' || it.status === 'error')
  if (targets.length === 0) {
    globalError.value = 'ไม่มีไฟล์ที่รอตรวจในคิว'
    return
  }

  isRunningBatch.value = true
  stopBatchRequested.value = false

  let okCount = 0
  for (const item of targets) {
    if (stopBatchRequested.value) break
    selectedQueueId.value = item.uid
    const ok = await gradeSingleItem(item)
    if (ok) okCount++
  }

  isRunningBatch.value = false
  stopBatchRequested.value = false
  globalMessage.value = `ตรวจข้อสอบด้วย AI เสร็จสิ้น ${okCount} / ${targets.length} ไฟล์`
}

const requestStopBatch = () => {
  stopBatchRequested.value = true
}

const onItemPartScoreChange = (item, partNo, rawVal) => {
  const val = clampVal(rawVal, 20)
  if (partNo === 1) item.part1Score = val
  else item.part2Score = val
  if (!item.manualNetOverride) {
    item.finalScore = clampVal((item.part1Score + item.part2Score) / 2, 20)
  }
  if (item.status === 'saved') item.status = 'graded'
}

const onItemFinalScoreChange = (item, rawVal) => {
  item.manualNetOverride = true
  item.finalScore = clampVal(rawVal, item.maxScore || 20)
  if (item.status === 'saved') item.status = 'graded'
}

const onItemRowScoreChange = (item, rowIdx, rawVal) => {
  const row = item.items?.[rowIdx]
  if (!row) return
  const cap = Number(row.maxScore) > 0 ? Number(row.maxScore) : item.maxScore || 20
  row.earnedScore = clampVal(rawVal, cap)
  if (item.status === 'saved') item.status = 'graded'
}

const recalculateItemFromBreakdown = (item) => {
  if (!item || !Array.isArray(item.items) || item.items.length === 0) return

  if (item.isTwoPart) {
    let sum1 = 0
    let sum2 = 0
    item.items.forEach((row) => {
      const pText = String(row.part || '')
      if (pText.includes('2')) {
        sum2 += Number(row.earnedScore || 0)
      } else {
        sum1 += Number(row.earnedScore || 0)
      }
    })
    item.part1Score = clampVal(sum1, 20)
    item.part2Score = clampVal(sum2, 20)
    item.manualNetOverride = false
    item.finalScore = clampVal((item.part1Score + item.part2Score) / 2, 20)
  } else {
    const total = item.items.reduce((acc, row) => acc + Number(row.earnedScore || 0), 0)
    item.finalScore = clampVal(total, item.maxScore || 20)
  }
  if (item.status === 'saved') item.status = 'graded'
}

const saveSingleItemToGradebook = async (item) => {
  const courseId = effectiveTargetCourseId.value
  if (!courseId) {
    item.saveFeedback = 'กรุณาเลือกรายวิชาที่ต้องการผูกคะแนนก่อนบันทึก'
    return false
  }
  if (!item.matchedStudentId) {
    item.saveFeedback = 'กรุณาเลือกนักศึกษาที่ต้องการบันทึกคะแนน'
    return false
  }

  const finalVal = clampVal(item.finalScore, item.maxScore || 20)
  const breakdownData = {
    part1: item.isTwoPart ? clampVal(item.part1Score, 20) : null,
    part2: item.isTwoPart ? clampVal(item.part2Score, 20) : null,
    manualOverride: Boolean(item.manualNetOverride),
    finalScore: finalVal,
    note: String(item.overallFeedback || '').trim(),
    aiGraded: true,
    modelUsed: item.modelUsed || selectedModel.value,
    gradedAt: new Date().toISOString(),
    gradedBy: `${authUser.value?.name || 'teacher'} (AI Assisted)`
  }

  const res = await saveMidtermBreakdown(
    courseId,
    item.matchedStudentId,
    '_midtermReview',
    breakdownData,
    finalVal
  )

  if (res.ok) {
    item.status = 'saved'
    item.saveFeedback = 'บันทึกคะแนนลงสมุดพกแล้ว'
    return true
  } else {
    item.saveFeedback = res.error || 'เกิดข้อผิดพลาดในการบันทึกคะแนน'
    return false
  }
}

const saveAllGradedItems = async () => {
  if (isBatchSaving.value) return
  globalError.value = ''
  globalMessage.value = ''

  const courseId = effectiveTargetCourseId.value
  if (!courseId) {
    globalError.value = 'กรุณาเลือกรายวิชาที่จะบันทึกคะแนนลงสมุดพก'
    return
  }

  const targets = queueItems.value.filter(
    (it) => it.status === 'graded' && Boolean(it.matchedStudentId)
  )
  if (targets.length === 0) {
    globalError.value = 'ไม่มีรายการที่ตรวจเสร็จและจับคู่นักศึกษาแล้ว'
    return
  }

  isBatchSaving.value = true
  let saved = 0
  for (const item of targets) {
    const ok = await saveSingleItemToGradebook(item)
    if (ok) saved++
  }
  isBatchSaving.value = false
  globalMessage.value = `บันทึกคะแนนลงสมุดพกเรียบร้อยแล้ว ${saved} / ${targets.length} คน`
}

const getStudentLabel = (studentId) => {
  if (!studentId) return 'ยังไม่ระบุนักศึกษา'
  const s = studentsList.value.find((st) => (st.studentId || st.id) === studentId)
  return s ? `${s.studentId} • ${s.name}` : studentId
}

const statusBadgeClass = (status) => {
  if (status === 'saved') return 'bg-indigo-100 text-indigo-800 border-indigo-200'
  if (status === 'graded') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (status === 'grading') return 'bg-amber-100 text-amber-800 border-amber-200 animate-pulse'
  if (status === 'error') return 'bg-rose-100 text-rose-800 border-rose-200'
  return 'bg-slate-100 text-slate-600 border-slate-200'
}

const statusBadgeText = (status) => {
  if (status === 'saved') return 'บันทึกแล้ว'
  if (status === 'graded') return 'ตรวจแล้ว'
  if (status === 'grading') return 'กำลังตรวจ...'
  if (status === 'error') return 'ผิดพลาด'
  return 'รอตรวจ'
}

const itemRowStatusClass = (st) => {
  if (st === 'correct') return 'bg-emerald-100 text-emerald-800 border-emerald-200'
  if (st === 'partial') return 'bg-amber-100 text-amber-800 border-amber-200'
  if (st === 'blank') return 'bg-slate-100 text-slate-600 border-slate-200'
  return 'bg-rose-100 text-rose-800 border-rose-200'
}

const itemRowStatusLabel = (st) => {
  if (st === 'correct') return 'ถูก'
  if (st === 'partial') return 'บางส่วน'
  if (st === 'blank') return 'ไม่ตอบ'
  return 'ผิด'
}

const refreshAvailableModels = async () => {
  if (isRefreshingModels.value) return
  isRefreshingModels.value = true
  modelFetchNote.value = ''

  const headers = { ...getAuthHeaders() }
  if (customApiKey.value.trim()) {
    headers['X-Gemini-Api-Key'] = customApiKey.value.trim()
  }

  try {
    const res = await fetch(`${API_BASE_URL}/ai-grader/models`, { headers })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.success) {
      modelFetchNote.value = data?.message || 'ไม่สามารถดึงรายการโมเดลล่าสุดได้'
      return
    }
    if (Array.isArray(data.models) && data.models.length > 0) {
      availableModels.value = data.models
      if (!availableModels.value.includes(selectedModel.value)) {
        selectedModel.value = data.defaultModel && availableModels.value.includes(data.defaultModel)
          ? data.defaultModel
          : availableModels.value[0]
      }
      modelFetchNote.value = data.source === 'live'
        ? `ดึงรายการโมเดลล่าสุดแล้ว (${data.models.length} โมเดล)`
        : `ใช้รายการโมเดลเริ่มต้น (${data.models.length} โมเดล)`
    }
  } catch {
    modelFetchNote.value = 'เชื่อมต่อเซิร์ฟเวอร์เพื่อดึงโมเดลไม่สำเร็จ'
  } finally {
    isRefreshingModels.value = false
  }
}

const fetchAiGraderConfig = async () => {
  isLoadingConfig.value = true
  try {
    const res = await fetch(`${API_BASE_URL}/ai-grader/config`, {
      headers: getAuthHeaders()
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data?.success) {
      hasServerApiKey.value = Boolean(data.hasServerApiKey)
      if (Array.isArray(data.models) && data.models.length > 0) {
        availableModels.value = data.models
      }
      if (data.defaultModel) {
        selectedModel.value = data.defaultModel
      }
      if (!hasServerApiKey.value) {
        showSettings.value = true
      }
    }
  } catch {
    // Silent fallback
  } finally {
    isLoadingConfig.value = false
  }
}

watch(
  () => route.query.courseId,
  (qCourse) => {
    if (qCourse === '31901-2007' || qCourse === '31901-2012') {
      gradingMode.value = qCourse
    }
  },
  { immediate: true }
)

onMounted(async () => {
  const tasks = [fetchAiGraderConfig()]
  if (studentsList.value.length === 0) {
    tasks.push(fetchStudents())
  }
  await Promise.all(tasks)
})

onUnmounted(() => {
  queueItems.value.forEach((it) => {
    if (it.previewUrl) URL.revokeObjectURL(it.previewUrl)
  })
})
</script>

<template>
  <div class="w-full space-y-6 pb-14 px-4 md:px-8">

    <!-- =================================================================== -->
    <!-- HEADER BANNER & API KEY STATUS                                      -->
    <!-- =================================================================== -->
    <div class="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-500/30 relative overflow-hidden">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-2 max-w-3xl">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-500/25 text-indigo-200 border border-indigo-400/40 inline-flex items-center gap-1.5">
              <Sparkles class="w-3.5 h-3.5 text-amber-300" />
              <span>AI Exam Assistant • Google Gemini</span>
            </span>

            <span v-if="isLoadingConfig"
              class="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-slate-300 border border-white/15">
              กำลังตรวจสอบสถานะ API Key...
            </span>
            <span v-else-if="hasServerApiKey"
              class="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 inline-flex items-center gap-1.5">
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>พร้อมใช้งาน (ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์แล้ว)</span>
            </span>
            <span v-else-if="customApiKey.trim()"
              class="px-3 py-1 rounded-full text-xs font-extrabold bg-sky-500/20 text-sky-200 border border-sky-400/40 inline-flex items-center gap-1.5">
              <KeyRound class="w-3.5 h-3.5" />
              <span>ใช้ Gemini API Key เฉพาะเซสชันนี้</span>
            </span>
            <span v-else
              class="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-200 border border-amber-400/40 inline-flex items-center gap-1.5">
              <AlertTriangle class="w-3.5 h-3.5" />
              <span>ยังไม่ได้ใส่ Gemini API Key</span>
            </span>
          </div>

          <h1 class="text-2xl sm:text-3xl font-black tracking-tight">
            ระบบตรวจข้อสอบ PDF ด้วย AI (Gemini Exam Grader)
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
            อัปโหลดไฟล์ PDF ข้อสอบสแกน (1 ไฟล์ต่อนักศึกษา 1 คน) ให้ AI อ่านลายมือ ตรวจเทียบเฉลย จับคู่ชื่อ-รหัส
            และให้ครูกดตรวจสอบก่อนบันทึกคะแนนลงสมุดพกทันที
          </p>
        </div>

        <button type="button" @click="showSettings = !showSettings"
          class="px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold bg-white/10 hover:bg-white/20 text-white border border-white/20 inline-flex items-center gap-2 self-start lg:self-center cursor-pointer transition-colors shrink-0">
          <Settings2 class="w-4 h-4 text-amber-300" />
          <span>{{ showSettings ? 'ซ่อนการตั้งค่า AI' : 'ตั้งค่าโมเดล / API Key' }}</span>
          <ChevronUp v-if="showSettings" class="w-4 h-4" />
          <ChevronDown v-else class="w-4 h-4" />
        </button>
      </div>

      <!-- Collapsible AI Settings Drawer -->
      <div v-if="showSettings" class="mt-6 pt-5 border-t border-white/15 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
        <div class="md:col-span-3">
          <div class="flex items-center justify-between gap-2 mb-1">
            <label class="font-bold text-slate-300">โมเดล Gemini</label>
            <button type="button" @click="refreshAvailableModels" :disabled="isRefreshingModels"
              class="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-300 hover:text-indigo-200 disabled:opacity-50 cursor-pointer">
              <RefreshCw class="w-3 h-3" :class="{ 'animate-spin': isRefreshingModels }" />
              <span>{{ isRefreshingModels ? 'กำลังดึง...' : 'ดึงโมเดลล่าสุด' }}</span>
            </button>
          </div>
          <select v-model="selectedModel"
            class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option v-for="m in availableModels" :key="m" :value="m">{{ m }}</option>
          </select>
          <p v-if="modelFetchNote" class="mt-1 text-[11px] text-slate-300">{{ modelFetchNote }}</p>
        </div>

        <div class="md:col-span-4">
          <label class="block font-bold text-slate-300 mb-1">ระดับความเข้มงวดในการให้คะแนน</label>
          <select v-model="strictness"
            class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="standard">มาตรฐานตามเกณฑ์ตรวจ (แนะนำ)</option>
            <option value="lenient">อนุโลม เน้นความเข้าใจหลักการ</option>
            <option value="strict">เข้มงวดตามไวยากรณ์และเงื่อนไข</option>
          </select>
        </div>

        <div class="md:col-span-5">
          <label class="block font-bold text-slate-300 mb-1">
            Gemini API Key (ไม่บังคับหากตั้งใน backend/.env แล้ว — เก็บเฉพาะในแท็บนี้เท่านั้น)
          </label>
          <div class="relative">
            <input v-model="customApiKey" :type="showApiKeyInput ? 'text' : 'password'"
              placeholder="วาง AIza... ที่นี่เพื่อใช้งานชั่วคราว"
              class="w-full pl-3 pr-10 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            <button type="button" @click="showApiKeyInput = !showApiKeyInput"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer">
              <EyeOff v-if="showApiKeyInput" class="w-4 h-4" />
              <Eye v-else class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="md:col-span-12">
          <label class="block font-bold text-slate-300 mb-1">คำสั่งหรือเกณฑ์เพิ่มเติมถึง AI (ถ้ามี)</label>
          <input v-model="extraInstruction" type="text"
            placeholder="เช่น หากนักศึกษาเขียนสลับคำแต่ความหมายถูกต้องให้คะแนนเต็ม, ให้ตรวจเฉพาะส่วนที่ 2 เป็นหลัก..."
            class="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-600 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- STEP 1 : GRADING MODE & ANSWER KEY SELECTION                        -->
    <!-- =================================================================== -->
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
      <div class="flex items-center gap-2">
        <SlidersHorizontal class="w-4 h-4 text-indigo-600" />
        <h2 class="text-base sm:text-lg font-black text-slate-900">1. เลือกรายวิชาและชุดเฉลยอ้างอิง</h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button type="button" @click="gradingMode = '31901-2007'"
          class="text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-start gap-3"
          :class="gradingMode === '31901-2007'
            ? 'border-emerald-500 bg-emerald-50/70 shadow-xs'
            : 'border-slate-200 hover:border-slate-300 bg-white'">
          <div class="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
            <Database class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-extrabold text-emerald-800">31901-2007 • ปวส.1/1</div>
            <div class="text-sm font-black text-slate-900">เทคโนโลยีการจัดการฐานข้อมูล</div>
            <div class="text-xs text-slate-600 mt-1">ใช้เฉลยกลางภาคจากระบบ (ออกแบบ 4 ตาราง + SQL 14 ข้อ)</div>
          </div>
        </button>

        <button type="button" @click="gradingMode = '31901-2012'"
          class="text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-start gap-3"
          :class="gradingMode === '31901-2012'
            ? 'border-sky-500 bg-sky-50/70 shadow-xs'
            : 'border-slate-200 hover:border-slate-300 bg-white'">
          <div class="p-2.5 rounded-xl bg-sky-100 text-sky-700 shrink-0">
            <BarChart3 class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-extrabold text-sky-800">31901-2012 • ปวส.1/1</div>
            <div class="text-sm font-black text-slate-900">การวิเคราะห์และนำเสนอข้อมูล</div>
            <div class="text-xs text-slate-600 mt-1">ใช้เฉลยกลางภาคจากระบบ (ทฤษฎี + คุณภาพข้อมูล + Excel 14 ข้อ)</div>
          </div>
        </button>

        <button type="button" @click="gradingMode = 'custom'"
          class="text-left rounded-2xl p-4 border-2 transition-all cursor-pointer flex items-start gap-3"
          :class="gradingMode === 'custom'
            ? 'border-indigo-500 bg-indigo-50/70 shadow-xs'
            : 'border-slate-200 hover:border-slate-300 bg-white'">
          <div class="p-2.5 rounded-xl bg-indigo-100 text-indigo-700 shrink-0">
            <FileText class="w-5 h-5" />
          </div>
          <div>
            <div class="text-xs font-extrabold text-indigo-800">กำหนดเอง (ทุกวิชา)</div>
            <div class="text-sm font-black text-slate-900">พิมพ์หรือแนบเฉลยเอง</div>
            <div class="text-xs text-slate-600 mt-1">รองรับการพิมพ์เฉลย ระบุคะแนนเต็ม หรือแนบไฟล์เฉลย PDF/TXT</div>
          </div>
        </button>
      </div>

      <!-- Custom Rubric Inputs -->
      <div v-if="gradingMode === 'custom'"
        class="rounded-2xl bg-slate-50 border border-indigo-200 p-4 sm:p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          <div class="sm:col-span-5">
            <label class="block font-bold text-slate-700 mb-1">ชื่อชุดข้อสอบ</label>
            <input v-model="customTitle" type="text" placeholder="เช่น สอบกลางภาควิชา..."
              class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div class="sm:col-span-3">
            <label class="block font-bold text-slate-700 mb-1">คะแนนเต็ม</label>
            <input v-model.number="customMaxScore" type="number" min="1" max="100"
              class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div class="sm:col-span-4">
            <label class="block font-bold text-slate-700 mb-1">ผูกกับรายวิชาในสมุดพก (ถ้ามี)</label>
            <select v-model="customTargetCourseId"
              class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">ไม่ผูกกับสมุดพก (ดูผลอย่างเดียว)</option>
              <option v-for="c in courses" :key="c.id" :value="c.id">{{ c.code }} - {{ c.name }}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
          <div class="lg:col-span-8">
            <label class="block font-bold text-slate-700 mb-1">เฉลยและเกณฑ์การให้คะแนน</label>
            <textarea v-model="customRubricText" rows="4"
              placeholder="วางข้อความโจทย์ เฉลย และคะแนนแต่ละข้อที่นี่..."
              class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
          </div>

          <div class="lg:col-span-4 flex flex-col justify-between">
            <div>
              <label class="block font-bold text-slate-700 mb-1">แนบไฟล์เฉลยเพิ่มเติม (PDF / TXT / รูปภาพ)</label>
              <input ref="answerKeyInputRef" type="file" accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
                class="hidden" @change="onAnswerKeyFileChange" />
              <div class="flex flex-col gap-2">
                <button type="button" @click="answerKeyInputRef?.click()"
                  class="px-3.5 py-2.5 rounded-xl border border-dashed border-indigo-400 bg-white hover:bg-indigo-50 text-indigo-700 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload class="w-4 h-4" />
                  <span>{{ answerKeyFile ? 'เปลี่ยนไฟล์เฉลย' : 'เลือกไฟล์เฉลยอ้างอิง' }}</span>
                </button>
                <div v-if="answerKeyFile"
                  class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200">
                  <span class="truncate font-semibold text-slate-700">{{ answerKeyFile.name }}</span>
                  <button type="button" @click="answerKeyFile = null" class="text-rose-600 hover:underline font-bold cursor-pointer shrink-0">
                    ลบ
                  </button>
                </div>
              </div>
            </div>
            <p class="text-[11px] text-slate-500 mt-2">
              สามารถพิมพ์เฉลยอย่างเดียว แนบไฟล์เฉลยอย่างเดียว หรือใช้ทั้งคู่ร่วมกันได้
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- STEP 2 : UPLOAD STUDENT EXAM PDFs & BATCH QUEUE CONTROLS            -->
    <!-- =================================================================== -->
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="text-base sm:text-lg font-black text-slate-900">2. อัปโหลดไฟล์ PDF ข้อสอบนักศึกษา (1 ไฟล์ = 1 คน)</h2>
          <p class="text-xs text-slate-500">เลือกอัปโหลดพร้อมกันได้หลายคน แนะนำตั้งชื่อไฟล์เป็นรหัสนักศึกษา หรือเขียนรหัส/ชื่อบนหัวกระดาษให้ชัดเจน</p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button v-if="!isRunningBatch" type="button" @click="runBatchGrading" :disabled="pendingCount === 0"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer">
            <Play class="w-4 h-4" />
            <span>เริ่มตรวจทั้งหมดด้วย AI ({{ pendingCount }})</span>
          </button>
          <button v-else type="button" @click="requestStopBatch"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer">
            <Square class="w-4 h-4" />
            <span>หยุดคิวชั่วคราว ({{ batchProgressText }})</span>
          </button>

          <button type="button" @click="saveAllGradedItems"
            :disabled="isBatchSaving || gradedCount === savedCount || !effectiveTargetCourseId"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer">
            <Save class="w-4 h-4" />
            <span>{{ isBatchSaving ? 'กำลังบันทึก...' : 'บันทึกที่ตรวจแล้วทั้งหมดลงสมุดพก' }}</span>
          </button>

          <button type="button" @click="clearAllQueue" :disabled="isRunningBatch || queueItems.length === 0"
            class="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 cursor-pointer">
            ล้างคิว
          </button>
        </div>
      </div>

      <!-- Drag & Drop Zone -->
      <input ref="fileInputRef" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,.webp" class="hidden"
        @change="onFilePickerChange" />
      <div
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="onDropFiles"
        @click="fileInputRef?.click()"
        class="rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all cursor-pointer"
        :class="isDragging
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30'">
        <div class="inline-flex p-3 rounded-2xl bg-indigo-100 text-indigo-700 mb-2">
          <Upload class="w-6 h-6" />
        </div>
        <p class="text-sm font-black text-slate-800">คลิกเพื่อเลือกไฟล์ หรือลากไฟล์ PDF / รูปภาพข้อสอบมาวางที่นี่</p>
        <p class="text-xs text-slate-500 mt-1">รองรับ .pdf, .jpg, .png, .webp ขนาดไม่เกิน 20 MB ต่อไฟล์</p>
      </div>

      <div v-if="globalMessage"
        class="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-2">
        <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
        <span>{{ globalMessage }}</span>
      </div>
      <div v-if="globalError"
        class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-center gap-2">
        <AlertTriangle class="w-4 h-4 text-rose-600 shrink-0" />
        <span>{{ globalError }}</span>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- STEP 3 : SPLIT REVIEW WORKSPACE (QUEUE LEFT + INSPECTOR RIGHT)      -->
    <!-- =================================================================== -->
    <div v-if="queueItems.length > 0" class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

      <!-- Left Queue List -->
      <div class="xl:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <span class="text-sm font-black">รายการไฟล์ข้อสอบ ({{ queueItems.length }})</span>
          <span class="text-xs text-slate-300">ตรวจแล้ว {{ gradedCount }} • บันทึก {{ savedCount }}</span>
        </div>

        <div class="divide-y divide-slate-100 max-h-[760px] overflow-y-auto">
          <div v-for="item in queueItems" :key="item.uid"
            @click="selectedQueueId = item.uid"
            class="p-4 transition-colors cursor-pointer space-y-2"
            :class="selectedQueueId === item.uid ? 'bg-indigo-50/70' : 'hover:bg-slate-50'">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="text-sm font-black text-slate-900 truncate">{{ item.filename }}</div>
                <div class="text-xs text-slate-500">{{ item.fileSizeKb }} KB</div>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border shrink-0"
                :class="statusBadgeClass(item.status)">
                {{ statusBadgeText(item.status) }}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="truncate font-semibold"
                :class="item.matchedStudentId ? 'text-indigo-700' : 'text-amber-700'">
                {{ getStudentLabel(item.matchedStudentId) }}
              </span>
              <span v-if="item.status === 'graded' || item.status === 'saved'"
                class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 font-black shrink-0">
                {{ item.finalScore }} / {{ item.maxScore }}
              </span>
            </div>

            <div v-if="item.errorMsg" class="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1.5 rounded-lg border border-rose-200">
              {{ item.errorMsg }}
            </div>

            <div class="flex items-center gap-2 pt-1" @click.stop>
              <button type="button" @click="gradeSingleItem(item)" :disabled="item.status === 'grading' || isRunningBatch"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer">
                <RotateCcw class="w-3 h-3" />
                <span>{{ item.status === 'pending' ? 'ตรวจไฟล์นี้' : 'ตรวจใหม่' }}</span>
              </button>
              <button type="button" @click="removeQueueItem(item.uid)" :disabled="item.status === 'grading'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer">
                <Trash2 class="w-3 h-3" />
                <span>ลบ</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Grader Inspector -->
      <div v-if="selectedItem" class="xl:col-span-8 space-y-5">
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
          <!-- Inspector Header -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-base sm:text-lg font-black text-slate-900 truncate">{{ selectedItem.filename }}</h3>
                <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold border"
                  :class="statusBadgeClass(selectedItem.status)">
                  {{ statusBadgeText(selectedItem.status) }}
                </span>
              </div>
              <p v-if="selectedItem.modelUsed" class="text-xs text-slate-500">
                ตรวจด้วย {{ selectedItem.modelUsed }} ({{ (selectedItem.durationMs / 1000).toFixed(1) }} วินาที)
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" @click="showPdfPreview = !showPdfPreview"
                class="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                <Eye class="w-4 h-4" />
                <span>{{ showPdfPreview ? 'ซ่อนไฟล์ต้นฉบับ' : 'ดูไฟล์ PDF ต้นฉบับ' }}</span>
              </button>
              <button type="button" @click="gradeSingleItem(selectedItem)"
                :disabled="selectedItem.status === 'grading' || isRunningBatch"
                class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer">
                <RefreshCw class="w-4 h-4" :class="selectedItem.status === 'grading' ? 'animate-spin' : ''" />
                <span>{{ selectedItem.status === 'grading' ? 'กำลังตรวจ...' : 'ให้ AI ตรวจไฟล์นี้' }}</span>
              </button>
            </div>
          </div>

          <!-- Embedded PDF / Image Preview -->
          <div v-if="showPdfPreview" class="rounded-2xl border border-slate-300 bg-slate-100 overflow-hidden">
            <iframe v-if="selectedItem.isPdf" :src="selectedItem.previewUrl"
              class="w-full h-[460px] bg-white" title="Exam PDF Preview"></iframe>
            <div v-else class="p-4 flex justify-center max-h-[460px] overflow-auto">
              <img :src="selectedItem.previewUrl" :alt="selectedItem.filename" class="max-w-full rounded-xl shadow-sm" />
            </div>
          </div>

          <!-- Student Matcher -->
          <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div class="inline-flex items-center gap-1.5 font-bold text-slate-700">
                <UserCheck class="w-4 h-4 text-indigo-600" />
                <span>จับคู่นักศึกษาสำหรับบันทึกคะแนน:</span>
              </div>
              <div v-if="selectedItem.detectedStudentId || selectedItem.detectedStudentName" class="text-slate-600">
                AI อ่านจากหัวกระดาษ:
                <strong class="text-slate-900">
                  {{ selectedItem.detectedStudentId || '-' }} • {{ selectedItem.detectedStudentName || '-' }}
                </strong>
                <span class="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                  ความมั่นใจ: {{ selectedItem.matchConfidence }}
                </span>
              </div>
            </div>

            <select v-model="selectedItem.matchedStudentId"
              class="w-full px-3 py-2 text-sm font-bold rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">-- เลือกนักศึกษาในห้อง --</option>
              <option v-for="s in rosterStudents" :key="s.studentId || s.id" :value="s.studentId || s.id">
                {{ s.studentId }} - {{ s.name }} ({{ s.classroom || '-' }})
              </option>
            </select>
          </div>

          <!-- Editable Score & Save Panel -->
          <div v-if="selectedItem.status === 'graded' || selectedItem.status === 'saved'" class="space-y-4">
            <div v-if="selectedItem.handwritingWarning"
              class="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
              <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong class="block">ข้อสังเกตจากการอ่านไฟล์/ลายมือ:</strong>
                <span>{{ selectedItem.handwritingWarning }}</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-indigo-50/60 border border-indigo-200 rounded-2xl p-4">
              <template v-if="selectedItem.isTwoPart">
                <div class="sm:col-span-3">
                  <label class="block text-xs font-bold text-slate-700 mb-1">ตอนที่ 1 (เต็ม 20)</label>
                  <input type="number" :value="selectedItem.part1Score" min="0" max="20" step="0.5"
                    @input="onItemPartScoreChange(selectedItem, 1, $event.target.value)"
                    class="w-full px-3 py-2 text-base font-black text-center rounded-xl border border-slate-300 bg-white" />
                </div>
                <div class="sm:col-span-3">
                  <label class="block text-xs font-bold text-slate-700 mb-1">ตอนที่ 2 (เต็ม 20)</label>
                  <input type="number" :value="selectedItem.part2Score" min="0" max="20" step="0.5"
                    @input="onItemPartScoreChange(selectedItem, 2, $event.target.value)"
                    class="w-full px-3 py-2 text-base font-black text-center rounded-xl border border-slate-300 bg-white" />
                </div>
                <div class="sm:col-span-3">
                  <label class="block text-xs font-bold text-emerald-800 mb-1">คะแนนสุทธิ (เต็ม 20)</label>
                  <input type="number" :value="selectedItem.finalScore" min="0" max="20" step="0.5"
                    @input="onItemFinalScoreChange(selectedItem, $event.target.value)"
                    class="w-full px-3 py-2 text-base font-black text-center rounded-xl border-2 border-emerald-400 bg-emerald-50 text-emerald-900" />
                </div>
              </template>
              <template v-else>
                <div class="sm:col-span-4">
                  <label class="block text-xs font-bold text-emerald-800 mb-1">
                    คะแนนรวม (เต็ม {{ selectedItem.maxScore }})
                  </label>
                  <input type="number" :value="selectedItem.finalScore" min="0" :max="selectedItem.maxScore" step="0.5"
                    @input="onItemFinalScoreChange(selectedItem, $event.target.value)"
                    class="w-full px-3 py-2 text-base font-black text-center rounded-xl border-2 border-emerald-400 bg-emerald-50 text-emerald-900" />
                </div>
              </template>

              <div :class="selectedItem.isTwoPart ? 'sm:col-span-3' : 'sm:col-span-8'" class="flex items-end">
                <button type="button" @click="saveSingleItemToGradebook(selectedItem)"
                  :disabled="!effectiveTargetCourseId || !selectedItem.matchedStudentId"
                  class="w-full px-4 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Save class="w-4 h-4" />
                  <span>ยืนยันและบันทึกคะแนนลงสมุดพก</span>
                </button>
              </div>

              <div class="sm:col-span-12">
                <label class="block text-xs font-bold text-slate-700 mb-1">ข้อเสนอแนะถึงนักศึกษา (แก้ไขได้ก่อนบันทึก)</label>
                <textarea v-model="selectedItem.overallFeedback" rows="2"
                  class="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"></textarea>
              </div>
            </div>

            <div v-if="selectedItem.saveFeedback"
              class="text-xs font-bold px-3 py-2 rounded-xl border"
              :class="selectedItem.status === 'saved'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'">
              {{ selectedItem.saveFeedback }}
            </div>

            <!-- Item-by-Item Grading Breakdown Table -->
            <div class="border border-slate-200 rounded-2xl overflow-hidden">
              <div class="px-4 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs sm:text-sm font-black text-slate-900">
                  รายละเอียดผลการตรวจรายข้อ ({{ selectedItem.items.length }} รายการ)
                </span>
                <button type="button" @click="recalculateItemFromBreakdown(selectedItem)"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-indigo-700 border border-indigo-200 inline-flex items-center gap-1.5 cursor-pointer">
                  <Calculator class="w-3.5 h-3.5" />
                  <span>คำนวณคะแนนรวมใหม่จากตารางรายข้อ</span>
                </button>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-slate-50 text-slate-700 border-b border-slate-200">
                      <th class="py-2.5 px-3 font-bold w-28">ส่วน / ข้อ</th>
                      <th class="py-2.5 px-3 font-bold">คำตอบที่ AI อ่านได้จากไฟล์</th>
                      <th class="py-2.5 px-3 font-bold text-center w-32">คะแนนที่ได้ / เต็ม</th>
                      <th class="py-2.5 px-3 font-bold text-center w-20">สถานะ</th>
                      <th class="py-2.5 px-3 font-bold">เหตุผลการตรวจ</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="(row, rIdx) in selectedItem.items" :key="rIdx" class="align-top hover:bg-slate-50/70">
                      <td class="py-2.5 px-3">
                        <div class="font-bold text-slate-900">{{ row.part }} • ข้อ {{ row.questionNo }}</div>
                        <div class="text-[11px] text-slate-500">{{ row.topic }}</div>
                      </td>
                      <td class="py-2.5 px-3 text-slate-700 leading-relaxed whitespace-pre-wrap">{{ row.studentAnswerSummary }}</td>
                      <td class="py-2.5 px-3 text-center">
                        <div class="inline-flex items-center gap-1">
                          <input type="number" :value="row.earnedScore" min="0" :max="row.maxScore || selectedItem.maxScore" step="0.5"
                            @input="onItemRowScoreChange(selectedItem, rIdx, $event.target.value)"
                            class="w-16 px-1.5 py-1 text-center font-black rounded-lg border border-slate-300 bg-white" />
                          <span class="font-bold text-slate-500">/ {{ row.maxScore }}</span>
                        </div>
                      </td>
                      <td class="py-2.5 px-3 text-center">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border"
                          :class="itemRowStatusClass(row.status)">
                          {{ itemRowStatusLabel(row.status) }}
                        </span>
                      </td>
                      <td class="py-2.5 px-3 text-slate-600 leading-relaxed">{{ row.reason }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div v-else-if="selectedItem.status === 'pending'" class="py-10 text-center text-sm text-slate-500 space-y-3">
            <p>ไฟล์นี้พร้อมให้ AI ตรวจแล้ว กดปุ่ม <strong>ให้ AI ตรวจไฟล์นี้</strong> หรือ <strong>เริ่มตรวจทั้งหมดด้วย AI</strong></p>
          </div>
          <div v-else-if="selectedItem.status === 'grading'" class="py-10 text-center text-sm text-indigo-700 font-bold space-y-2">
            <RefreshCw class="w-8 h-8 animate-spin mx-auto" />
            <p>AI กำลังอ่านและตรวจคำตอบในไฟล์ {{ selectedItem.filename }} กรุณารอสักครู่...</p>
          </div>
          <div v-else-if="selectedItem.status === 'error'" class="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-sm text-rose-800 font-bold">
            {{ selectedItem.errorMsg }}
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
