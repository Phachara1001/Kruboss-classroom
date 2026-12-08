<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import {
  Cpu,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Award,
  Trophy,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Layers,
  Target,
  Zap,
  SlidersHorizontal,
  Info,
  X,
  Eye,
  Sparkles,
  Star,
  Check,
  FileText,
  Printer,
  Download,
  Lock,
  Unlock,
  RefreshCw,
  Clock,
  Coins
} from '@lucide/vue'

import { API_BASE_URL } from '@/config/api'
import { authUser, getAuthHeaders } from '@/data/authStore'
import {
  studentsList,
  fetchStudents,
  isStudent,
  isStudentInCourse,
  canManageCourse,
  isTeacherUser,
  getStudentAvatar,
  DEFAULT_AVATAR
} from '@/data/studentsStore'
import {
  gradesStore,
  fetchGrades,
  saveMidtermBreakdown
} from '@/data/gradesStore'
import {
  exportMidtermDocx,
  exportMidtermPdf
} from '@/utils/exportMidtermReport'

// Course & Exam Constants
const courseId = '21901-2007'
const breakdownKey = '_iotMidterm'
const MAX_MIDTERM = 20

// Exam Problems Bank (Loaded from protected backend endpoint)
const examProblems = ref([])

const tierConfigs = [
  { key: 'all', label: 'ทั้งหมด (10 ข้อ)', badgeClass: 'bg-slate-900 text-white border-slate-900' },
  { key: 'medium', label: 'ปานกลาง (5 คะแนน x 3)', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { key: 'hard', label: 'ยาก (10 คะแนน x 3)', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { key: 'challenge', label: 'ท้าทาย (15 คะแนน x 2)', badgeClass: 'bg-orange-50 text-orange-800 border-orange-200' },
  { key: 'extreme', label: 'ท้าทายมากๆ (20 คะแนน x 2)', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' }
]

const tierBadgeStyles = {
  medium: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  hard: 'bg-amber-100 text-amber-800 border-amber-200',
  challenge: 'bg-orange-100 text-orange-800 border-orange-200',
  extreme: 'bg-rose-100 text-rose-800 border-rose-200'
}

// Permissions & Roster
const canGrade = computed(() => canManageCourse(authUser.value, courseId))
const canViewAsTeacher = computed(() => canGrade.value || isTeacherUser(authUser.value))

// Exam Gate State
const isExamOpen = ref(false)
const examOpenedAt = ref(null)
const examClosedAt = ref(null)
const examUpdatedBy = ref('')
const isLoadingExam = ref(true)
const isTogglingExam = ref(false)
const examLoadError = ref('')
const examToggleError = ref('')
const showExamGateModal = ref(false)
const pendingExamOpenState = ref(false)
const examGateSuccessMsg = ref('')
let examGateSuccessTimer = null

const canSeeProblems = computed(() => canViewAsTeacher.value || isExamOpen.value)

const formatGateTime = (isoStr) => {
  if (!isoStr) return ''
  try {
    return new Date(isoStr).toLocaleString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + ' น.'
  } catch {
    return ''
  }
}

const enrolledStudents = computed(() => {
  return studentsList.value
    .filter((s) => isStudent(s) && isStudentInCourse(s, courseId))
    .sort((a, b) => String(a.studentId || '').localeCompare(String(b.studentId || ''), 'th'))
})

// UI State
const selectedStudentId = ref('')
const searchQuery = ref('')
const studentStatusFilter = ref('all') // 'all' | 'ungraded' | 'graded'
const teacherViewMode = ref('roster') // 'roster' | 'grading'
const tierFilter = ref('all')
const showOverviewModal = ref(false)
const isLoadingData = ref(true)

// Teacher Grading Draft State
const makeEmptyScores = () => {
  const obj = {}
  examProblems.value.forEach((p) => {
    obj[p.id] = 0
  })
  return obj
}

const draftScores = ref(makeEmptyScores())
const draftAiDetected = ref(false)
const draftNote = ref('')
const isSaving = ref(false)
const saveStatus = ref('idle') // 'idle' | 'saved' | 'error'
const saveErrorMsg = ref('')
const showSaveConfirmModal = ref(false)

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return enrolledStudents.value.filter((s) => {
    const idStr = s.studentId || s.id
    const graded = isStudentGraded(idStr)
    if (studentStatusFilter.value === 'ungraded' && graded) return false
    if (studentStatusFilter.value === 'graded' && !graded) return false
    if (!q) return true
    const id = String(s.studentId || '').toLowerCase()
    const name = String(s.name || '').toLowerCase()
    return id.includes(q) || name.includes(q)
  })
})

const currentStudentIndex = computed(() => {
  return enrolledStudents.value.findIndex((s) => (s.studentId || s.id) === selectedStudentId.value)
})

const activeStudentId = computed(() => {
  if (canGrade.value) return selectedStudentId.value
  return authUser.value?.studentId || authUser.value?.id || ''
})

const activeStudentObj = computed(() => {
  const id = activeStudentId.value
  if (!id) return null
  return enrolledStudents.value.find((s) => (s.studentId || s.id) === id) || authUser.value
})

const getStudentRecord = (studentId) => {
  if (!studentId) return null
  return gradesStore.value?.[`${courseId}_${studentId}`] || null
}

const isStudentGraded = (studentId) => {
  const rec = getStudentRecord(studentId)
  if (!rec) return false
  const bd = rec.assignments?.[breakdownKey]
  if (bd && typeof bd === 'object') {
    if (bd.gradedAt || bd.aiDetected) return true
    if (bd.scores && Object.values(bd.scores).some((v) => Number(v) > 0)) return true
  }
  return Number(rec.midterm || 0) > 0
}

const gradedStudentsCount = computed(() => {
  return enrolledStudents.value.filter((s) => isStudentGraded(s.studentId || s.id)).length
})

const ungradedStudentsCount = computed(() => {
  return Math.max(0, enrolledStudents.value.length - gradedStudentsCount.value)
})

const getStudentCardSummary = (studentId) => {
  const rec = getStudentRecord(studentId)
  const bd = rec?.assignments?.[breakdownKey]
  const graded = isStudentGraded(studentId)
  const aiDetected = Boolean(bd?.aiDetected)
  const finalMidterm = rec?.midterm !== undefined ? Number(rec.midterm) : 0
  const rawTotal = bd?.rawTotal !== undefined ? Number(bd.rawTotal) : Number(rec?.midterm || 0)
  const coinAwardedAmount = Math.max(0, Math.round(Number(bd?.coinAwardedAmount || 0)))

  let scoredText = ''
  let scoredItems = []
  if (bd?.scores && typeof bd.scores === 'object') {
    const matchedProblems = examProblems.value.filter((p) => Number(bd.scores[p.id] || 0) > 0)
    scoredText = matchedProblems.map((p) => `ข้อ ${p.order} (${Number(bd.scores[p.id])})`).join(', ')
    scoredItems = matchedProblems.map((p) => {
      const val = Number(bd.scores[p.id])
      return {
        id: p.id,
        order: p.order,
        tier: p.tier,
        tierLabel: p.tierLabel,
        score: val,
        maxPoints: p.points,
        isFull: val >= p.points
      }
    })
  }

  return {
    graded,
    aiDetected,
    finalMidterm,
    rawTotal,
    coinAwardedAmount,
    scoredText,
    scoredItems
  }
}

const studentCardItems = computed(() => {
  return filteredStudents.value.map((s) => {
    const id = s.studentId || s.id
    return {
      student: s,
      id,
      summary: getStudentCardSummary(id)
    }
  })
})

const selectStudentCard = (student) => {
  const id = student?.studentId || student?.id || ''
  if (!id) return
  selectedStudentId.value = id
  loadDraftForStudent(id)
  teacherViewMode.value = 'grading'
}

const backToStudentCards = () => {
  teacherViewMode.value = 'roster'
  saveStatus.value = 'idle'
}

// Load draft values from store for selected student
const loadDraftForStudent = (studentId) => {
  saveStatus.value = 'idle'
  saveErrorMsg.value = ''
  const empty = makeEmptyScores()
  if (!studentId) {
    draftScores.value = empty
    draftAiDetected.value = false
    draftNote.value = ''
    return
  }
  const rec = getStudentRecord(studentId)
  const bd = rec?.assignments?.[breakdownKey]
  if (bd && typeof bd === 'object') {
    examProblems.value.forEach((p) => {
      const raw = bd.scores?.[p.id]
      empty[p.id] = raw !== undefined && raw !== null && Number.isFinite(Number(raw))
        ? Math.min(p.points, Math.max(0, Math.round(Number(raw) * 10) / 10))
        : 0
    })
    draftScores.value = empty
    draftAiDetected.value = Boolean(bd.aiDetected)
    draftNote.value = String(bd.note || '')
  } else {
    draftScores.value = empty
    draftAiDetected.value = false
    draftNote.value = ''
  }
}

watch(enrolledStudents, (list) => {
  if (!canGrade.value || list.length === 0) return
  const exists = list.some((s) => (s.studentId || s.id) === selectedStudentId.value)
  if (!exists) {
    selectedStudentId.value = list[0].studentId || list[0].id
  }
}, { immediate: true })

watch(selectedStudentId, (newId) => {
  if (canGrade.value) {
    loadDraftForStudent(newId)
  }
})

const fetchExamData = async ({ silent = false } = {}) => {
  if (!silent) {
    isLoadingExam.value = true
    examLoadError.value = ''
  }

  try {
    const res = await fetch(`${API_BASE_URL}/exam/${courseId}/midterm?_t=${Date.now()}`, {
      headers: getAuthHeaders()
    })
    const data = await res.json().catch(() => ({}))

    if (res.status === 401) {
      examLoadError.value = data?.message || 'กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อตรวจสอบสถานะข้อสอบ'
      examProblems.value = []
      return
    }

    if (!res.ok || !data?.success) {
      if (!silent) {
        examLoadError.value = data?.message || 'ไม่สามารถตรวจสอบสถานะข้อสอบได้'
      }
      return
    }

    examLoadError.value = ''
    isExamOpen.value = Boolean(data.isOpen)
    examOpenedAt.value = data.openedAt || null
    examClosedAt.value = data.closedAt || null
    examUpdatedBy.value = data.updatedBy || ''
    examProblems.value = Array.isArray(data.problems) ? data.problems : []

    if (
      canGrade.value &&
      selectedStudentId.value &&
      Object.keys(draftScores.value).length === 0 &&
      examProblems.value.length > 0
    ) {
      loadDraftForStudent(selectedStudentId.value)
    }
  } catch (err) {
    if (!silent) {
      examLoadError.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ข้อสอบได้'
    }
  } finally {
    if (!silent) {
      isLoadingExam.value = false
    }
  }
}

const toggleExamVisibility = async (nextOpen) => {
  if (!canGrade.value || isTogglingExam.value) return false
  isTogglingExam.value = true
  examToggleError.value = ''

  try {
    const res = await fetch(`${API_BASE_URL}/exam/${courseId}/midterm/status`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isOpen: nextOpen })
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data?.success) {
      examToggleError.value = data?.message || 'ไม่สามารถเปลี่ยนสถานะข้อสอบได้'
      return false
    }

    isExamOpen.value = Boolean(data.isOpen)
    examOpenedAt.value = data.openedAt || null
    examClosedAt.value = data.closedAt || null
    examUpdatedBy.value = data.updatedBy || ''
    if (Array.isArray(data.problems) && data.problems.length > 0) {
      examProblems.value = data.problems
    }
    return true
  } catch (err) {
    examToggleError.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปเดตสถานะข้อสอบได้'
    return false
  } finally {
    isTogglingExam.value = false
  }
}

const requestExamVisibilityChange = (targetOpen) => {
  const nextOpen = Boolean(targetOpen)
  if (!canGrade.value || isTogglingExam.value || isExamOpen.value === nextOpen) return
  examToggleError.value = ''
  pendingExamOpenState.value = nextOpen
  showExamGateModal.value = true
}

const cancelExamVisibilityModal = () => {
  if (isTogglingExam.value) return
  showExamGateModal.value = false
  examToggleError.value = ''
}

const confirmExamVisibilityChange = async () => {
  const targetOpen = pendingExamOpenState.value
  const ok = await toggleExamVisibility(targetOpen)
  if (!ok) return

  showExamGateModal.value = false
  examGateSuccessMsg.value = targetOpen
    ? 'เปิดข้อสอบกลางภาคเรียบร้อยแล้ว นักศึกษาสามารถเข้าดูโจทย์ได้ทันที'
    : 'ปิดและล็อกข้อสอบเรียบร้อยแล้ว โจทย์ถูกซ่อนจากนักศึกษาทันที'

  if (examGateSuccessTimer) {
    clearTimeout(examGateSuccessTimer)
  }
  examGateSuccessTimer = setTimeout(() => {
    examGateSuccessMsg.value = ''
    examGateSuccessTimer = null
  }, 5000)
}

let examPollTimer = null
let examPollTick = 0

onMounted(async () => {
  isLoadingData.value = true
  try {
    const tasks = [fetchExamData(), fetchGrades(courseId)]
    if (studentsList.value.length === 0) {
      tasks.push(fetchStudents())
    }
    await Promise.all(tasks)
  } finally {
    isLoadingData.value = false
    if (canGrade.value && selectedStudentId.value) {
      loadDraftForStudent(selectedStudentId.value)
    }
  }

  if (!canViewAsTeacher.value) {
    examPollTimer = setInterval(() => {
      examPollTick += 1
      if (!isExamOpen.value || examPollTick % 3 === 0) {
        fetchExamData({ silent: true })
      }
      if (examPollTick % 2 === 0) {
        fetchGrades(courseId)
      }
    }, 6000)
  }
})

onUnmounted(() => {
  if (examPollTimer) {
    clearInterval(examPollTimer)
    examPollTimer = null
  }
  if (examGateSuccessTimer) {
    clearTimeout(examGateSuccessTimer)
    examGateSuccessTimer = null
  }
})

// Student Read-Only View Data
const studentSavedBreakdown = computed(() => {
  const rec = getStudentRecord(activeStudentId.value)
  const bd = rec?.assignments?.[breakdownKey]
  if (bd && typeof bd === 'object') return bd
  return null
})

// Unified Score Helpers for Table Rendering
const getProblemScore = (problem) => {
  if (canGrade.value) {
    return Number(draftScores.value[problem.id] || 0)
  }
  const raw = studentSavedBreakdown.value?.scores?.[problem.id]
  return raw !== undefined && raw !== null ? Number(raw) : 0
}

const isAiViolationActive = computed(() => {
  if (canGrade.value) return draftAiDetected.value
  return Boolean(studentSavedBreakdown.value?.aiDetected)
})

const currentNoteDisplay = computed(() => {
  if (canGrade.value) return draftNote.value
  return String(studentSavedBreakdown.value?.note || '')
})

const rawTotalScore = computed(() => {
  if (examProblems.value.length > 0) {
    const sum = examProblems.value.reduce((acc, p) => acc + getProblemScore(p), 0)
    return Math.round(sum * 10) / 10
  }
  if (!canGrade.value && studentSavedBreakdown.value) {
    const bd = studentSavedBreakdown.value
    if (bd.rawTotal !== undefined && bd.rawTotal !== null && Number.isFinite(Number(bd.rawTotal))) {
      return Math.round(Number(bd.rawTotal) * 10) / 10
    }
    if (bd.scores && typeof bd.scores === 'object') {
      const sum = Object.values(bd.scores).reduce((acc, v) => acc + (Number(v) || 0), 0)
      return Math.round(sum * 10) / 10
    }
  }
  return 0
})

const cappedTotalScore = computed(() => {
  return Math.min(MAX_MIDTERM, rawTotalScore.value)
})

const finalMidtermScore = computed(() => {
  if (isAiViolationActive.value) return 0
  if (!canGrade.value) {
    const bd = studentSavedBreakdown.value
    if (bd?.finalScore !== undefined && bd?.finalScore !== null && Number.isFinite(Number(bd.finalScore))) {
      return Math.min(MAX_MIDTERM, Math.max(0, Math.round(Number(bd.finalScore) * 10) / 10))
    }
    if (examProblems.value.length > 0 && bd?.scores) {
      return cappedTotalScore.value
    }
    const rec = getStudentRecord(activeStudentId.value)
    if (rec && Number.isFinite(Number(rec.midterm)) && Number(rec.midterm) > 0) {
      return Math.min(MAX_MIDTERM, Math.round(Number(rec.midterm) * 10) / 10)
    }
    return cappedTotalScore.value
  }
  return cappedTotalScore.value
})

const draftScoredProblemsSummary = computed(() => {
  return examProblems.value
    .filter((p) => Number(draftScores.value[p.id] || 0) > 0)
    .map((p) => ({
      id: p.id,
      order: p.order,
      title: p.title,
      score: Math.min(p.points, Math.max(0, Math.round(Number(draftScores.value[p.id] || 0) * 10) / 10)),
      maxPoints: p.points
    }))
})

const filteredProblems = computed(() => {
  if (tierFilter.value === 'all') return examProblems.value
  return examProblems.value.filter((p) => p.tier === tierFilter.value)
})

// Teacher Actions
const clampProblemInput = (problem, rawValue) => {
  if (rawValue === '' || rawValue === null || rawValue === undefined) {
    draftScores.value[problem.id] = 0
    saveStatus.value = 'idle'
    return
  }
  const num = Number(rawValue)
  if (!Number.isFinite(num)) {
    draftScores.value[problem.id] = 0
    return
  }
  const clamped = Math.min(problem.points, Math.max(0, Math.round(num * 10) / 10))
  draftScores.value[problem.id] = clamped
  saveStatus.value = 'idle'
}

const setProblemScore = (problem, value) => {
  draftScores.value[problem.id] = Math.min(problem.points, Math.max(0, value))
  saveStatus.value = 'idle'
}

const toggleAiViolation = () => {
  draftAiDetected.value = !draftAiDetected.value
  saveStatus.value = 'idle'
}

const resetDraftScores = () => {
  draftScores.value = makeEmptyScores()
  draftAiDetected.value = false
  draftNote.value = ''
  saveStatus.value = 'idle'
}

const prevStudent = () => {
  const idx = currentStudentIndex.value
  if (idx > 0) {
    const prev = enrolledStudents.value[idx - 1]
    selectedStudentId.value = prev.studentId || prev.id
  }
}

const nextStudent = () => {
  const idx = currentStudentIndex.value
  if (idx >= 0 && idx < enrolledStudents.value.length - 1) {
    const nxt = enrolledStudents.value[idx + 1]
    selectedStudentId.value = nxt.studentId || nxt.id
  }
}

const selectStudentFromOverview = (s) => {
  const id = s?.studentId || s?.id || ''
  if (!id) return
  selectedStudentId.value = id
  loadDraftForStudent(id)
  teacherViewMode.value = 'grading'
  showOverviewModal.value = false
}

const requestSaveStudentMidterm = () => {
  const sId = selectedStudentId.value
  if (!canGrade.value || !sId || isSaving.value) return
  saveErrorMsg.value = ''
  saveStatus.value = 'idle'
  showSaveConfirmModal.value = true
}

const cancelSaveConfirmModal = () => {
  if (isSaving.value) return
  showSaveConfirmModal.value = false
}

const handleSaveStudentMidterm = async () => {
  const sId = selectedStudentId.value
  if (!canGrade.value || !sId) return

  isSaving.value = true
  saveStatus.value = 'idle'
  saveErrorMsg.value = ''

  const scoresSnapshot = {}
  examProblems.value.forEach((p) => {
    const v = Number(draftScores.value[p.id] || 0)
    scoresSnapshot[p.id] = Math.min(p.points, Math.max(0, Math.round(v * 10) / 10))
  })

  const rawSum = Math.round(Object.values(scoresSnapshot).reduce((a, b) => a + b, 0) * 10) / 10
  const finalVal = draftAiDetected.value ? 0 : Math.min(MAX_MIDTERM, rawSum)
  const prevBd = getStudentRecord(sId)?.assignments?.[breakdownKey]
  const preservedCoinFields =
    prevBd && typeof prevBd === 'object'
      ? {
          ...(prevBd.coinAwarded !== undefined ? { coinAwarded: prevBd.coinAwarded } : {}),
          ...(prevBd.coinAwardedAmount !== undefined ? { coinAwardedAmount: prevBd.coinAwardedAmount } : {}),
          ...(prevBd.coinRate !== undefined ? { coinRate: prevBd.coinRate } : {}),
          ...(prevBd.coinAwardedAt !== undefined ? { coinAwardedAt: prevBd.coinAwardedAt } : {}),
          ...(prevBd.coinAwardedBy !== undefined ? { coinAwardedBy: prevBd.coinAwardedBy } : {})
        }
      : {}

  const breakdownData = {
    ...preservedCoinFields,
    scores: scoresSnapshot,
    rawTotal: rawSum,
    finalScore: finalVal,
    aiDetected: Boolean(draftAiDetected.value),
    note: draftNote.value.trim(),
    gradedAt: new Date().toISOString(),
    gradedBy: authUser.value?.name || authUser.value?.studentId || 'teacher'
  }

  const res = await saveMidtermBreakdown(courseId, sId, breakdownKey, breakdownData, finalVal)
  isSaving.value = false

  if (res.ok) {
    saveStatus.value = 'saved'
    showSaveConfirmModal.value = false
  } else {
    saveStatus.value = 'error'
    saveErrorMsg.value = res.error || 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้ (บันทึกในเครื่องแล้ว)'
  }
}

// Batch Award Midterm Coins (IoT 21901-2007)
const showAwardCoinsModal = ref(false)
const coinRatePerPoint = ref(5)
const isAwardingCoins = ref(false)
const awardCoinsError = ref('')
const awardCoinsResult = ref(null)

const safeCoinRate = computed(() => {
  const n = Number(coinRatePerPoint.value)
  if (!Number.isFinite(n)) return 5
  return Math.min(50, Math.max(1, Math.round(n * 10) / 10))
})

const coinAwardPreviewRows = computed(() => {
  const rate = safeCoinRate.value
  return enrolledStudents.value.map((s) => {
    const sId = s.studentId || s.id
    const rec = getStudentRecord(sId)
    const bd = rec?.assignments?.[breakdownKey]
    const graded = isStudentGraded(sId)
    const aiDetected = Boolean(bd?.aiDetected)
    const finalScore = rec?.midterm !== undefined ? Math.min(MAX_MIDTERM, Math.max(0, Number(rec.midterm))) : 0
    const alreadyAwarded = Math.max(0, Math.round(Number(bd?.coinAwardedAmount || 0)))
    const targetCoins = (!aiDetected && finalScore > 0) ? Math.round(finalScore * rate) : 0
    const deltaCoins = (!aiDetected && finalScore > 0) ? Math.max(0, targetCoins - alreadyAwarded) : 0

    let status = 'ungraded'
    if (aiDetected) status = 'ai_blocked'
    else if (!graded && finalScore <= 0) status = 'ungraded'
    else if (finalScore <= 0) status = 'zero'
    else if (deltaCoins <= 0) status = 'already_paid'
    else if (alreadyAwarded > 0) status = 'ready_upgrade'
    else status = 'ready'

    return {
      studentId: sId,
      name: s.name || '-',
      graded,
      aiDetected,
      finalScore,
      alreadyAwarded,
      targetCoins,
      deltaCoins,
      status
    }
  })
})

const coinAwardSummary = computed(() => {
  const rows = coinAwardPreviewRows.value
  const eligible = rows.filter((r) => r.deltaCoins > 0)
  const totalDeltaCoins = eligible.reduce((sum, r) => sum + r.deltaCoins, 0)
  const alreadyPaidCount = rows.filter((r) => r.status === 'already_paid').length
  const totalAwardedSoFar = rows.reduce((sum, r) => sum + r.alreadyAwarded, 0)
  return {
    eligibleCount: eligible.length,
    totalDeltaCoins,
    alreadyPaidCount,
    totalAwardedSoFar
  }
})

const openAwardCoinsModal = () => {
  awardCoinsError.value = ''
  awardCoinsResult.value = null
  showAwardCoinsModal.value = true
}

const closeAwardCoinsModal = () => {
  if (isAwardingCoins.value) return
  showAwardCoinsModal.value = false
}

const handleConfirmAwardCoins = async () => {
  if (!canGrade.value || isAwardingCoins.value) return
  isAwardingCoins.value = true
  awardCoinsError.value = ''
  awardCoinsResult.value = null

  try {
    const res = await fetch(`${API_BASE_URL}/exam/${courseId}/midterm/award-coins`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ coinsPerPoint: safeCoinRate.value })
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data?.success) {
      awardCoinsError.value = data?.message || 'ไม่สามารถมอบ Coin รางวัลสอบกลางภาคได้'
      return
    }

    awardCoinsResult.value = data
    await Promise.all([fetchGrades(courseId), fetchStudents()])
  } catch {
    awardCoinsError.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อมอบ Coin ได้'
  } finally {
    isAwardingCoins.value = false
  }
}

// Classroom Overview List
const classroomSummaryRows = computed(() => {
  return enrolledStudents.value.map((s) => {
    const sId = s.studentId || s.id
    const rec = getStudentRecord(sId)
    const bd = rec?.assignments?.[breakdownKey]
    const aiFlag = Boolean(bd?.aiDetected)
    const rawSum = bd?.rawTotal !== undefined ? Number(bd.rawTotal) : Number(rec?.midterm || 0)
    const finalMid = rec?.midterm !== undefined ? Number(rec.midterm) : 0
    const graded = isStudentGraded(sId)
    return {
      student: s,
      studentId: sId,
      name: s.name || '-',
      classroom: s.classroom || '-',
      rawTotal: rawSum,
      finalMidterm: finalMid,
      aiDetected: aiFlag,
      graded
    }
  })
})

// Official Document Export (DOCX & PDF) State & Payload
const showExportModal = ref(false)
const formatThaiDate = () => {
  try {
    return new Date().toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  } catch {
    return '.......... / ............................ / ..............'
  }
}

const reportMeta = ref({
  docTitle: 'แบบบันทึกผลคะแนนสอบกลางภาคปฏิบัติ',
  schoolName: 'วิทยาลัยเทคนิคเลย',
  departmentName: 'แผนกวิชาเทคโนโลยีสารสนเทศ',
  academicTerm: 'ภาคเรียนที่ 2 ปีการศึกษา 2569',
  documentDate: formatThaiDate(),
  instructorName: '',
  instructorPosition: 'ครูผู้สอน',
  subjectTeacherName: '',
  subjectTeacherPosition: 'ครูประจำวิชา'
})

const exportReportPayload = computed(() => {
  const rows = enrolledStudents.value.map((s, idx) => {
    const sId = s.studentId || s.id
    const rec = getStudentRecord(sId)
    const bd = rec?.assignments?.[breakdownKey]
    const aiDetected = Boolean(bd?.aiDetected)
    const graded = isStudentGraded(sId)
    const finalVal = rec?.midterm !== undefined ? Number(rec.midterm) : 0

    let breakdownText = 'ยังไม่ได้รับการประเมิน'
    if (aiDetected) {
      breakdownText = 'ตรวจพบการใช้ AI (ปรับคะแนนเป็น 0 คะแนน)'
    } else if (bd?.scores && typeof bd.scores === 'object') {
      const doneItems = examProblems.value
        .filter((p) => Number(bd.scores[p.id] || 0) > 0)
      if (doneItems.length > 0) {
        const parts = doneItems.map((p) => `ข้อที่ ${p.order} ได้ ${Number(bd.scores[p.id])} คะแนน`)
        let joined = ''
        if (parts.length === 1) {
          joined = `ทำ${parts[0]}`
        } else if (parts.length === 2) {
          joined = `ทำ${parts[0]} และ${parts[1]}`
        } else {
          joined = `ทำ${parts.slice(0, -1).join(', ')} และ${parts[parts.length - 1]}`
        }
        const rawSum = Math.round(
          doneItems.reduce((acc, p) => acc + Number(bd.scores[p.id] || 0), 0) * 10
        ) / 10
        breakdownText = rawSum > MAX_MIDTERM
          ? `${joined} (รวมดิบ ${rawSum} คะแนน ปรับตามเกณฑ์เต็ม ${MAX_MIDTERM} คะแนน)`
          : joined
      } else if (graded) {
        breakdownText = 'ไม่มีข้อที่ได้รับคะแนน'
      }
    } else if (graded && finalVal > 0) {
      breakdownText = 'บันทึกคะแนนรวมโดยตรง'
    } else if (graded) {
      breakdownText = 'ไม่มีข้อที่ได้รับคะแนน'
    }

    let noteText = String(bd?.note || '').trim()
    if (aiDetected) {
      noteText = noteText ? `พบใช้ AI (ตัด 0) • ${noteText}` : 'พบใช้ AI (ตัด 0)'
    }

    return {
      index: idx + 1,
      studentId: sId,
      name: s.name || '-',
      breakdownText,
      finalScore: finalVal,
      finalScoreText: graded ? String(finalVal) : '-',
      noteText,
      aiDetected,
      graded
    }
  })

  const gradedScores = rows.filter((r) => r.graded).map((r) => r.finalScore)
  const gradedCount = gradedScores.length
  const avg = gradedCount > 0
    ? (gradedScores.reduce((a, b) => a + b, 0) / gradedCount).toFixed(2)
    : '0.00'
  const max = gradedCount > 0 ? String(Math.max(...gradedScores)) : '0'
  const min = gradedCount > 0 ? String(Math.min(...gradedScores)) : '0'

  return {
    ...reportMeta.value,
    courseCode: courseId,
    courseName: 'เทคโนโลยีระบบสมองกลฝังตัวและไอโอที',
    classroom: enrolledStudents.value[0]?.classroom || 'ปวช.3/2',
    maxScore: MAX_MIDTERM,
    rows,
    stats: {
      totalCount: rows.length,
      gradedCount,
      avg,
      max,
      min
    }
  }
})

const handleDownloadDocx = () => {
  exportMidtermDocx(exportReportPayload.value)
}

const handlePrintPdf = () => {
  exportMidtermPdf(exportReportPayload.value)
}
</script>

<template>
  <div class="w-full space-y-8 pb-12 px-4 md:px-8">

    <!-- =================================================================== -->
    <!-- HEADER BANNER                                                       -->
    <!-- =================================================================== -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-amber-200 shadow-sm relative overflow-hidden">
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none text-amber-500">
        <Cpu class="w-72 h-72 -translate-y-12 translate-x-12" />
      </div>

      <div class="relative z-10 max-w-5xl">
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <span
            class="px-3.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-full text-xs sm:text-sm border border-amber-200 inline-flex items-center gap-1.5">
            <Star class="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>สอบกลางภาคปฏิบัติ</span>
          </span>
          <span class="px-3 py-1 bg-slate-900 text-white font-bold rounded-full text-xs">
            21901-2007 • ปวช.3/2
          </span>
          <span class="px-3 py-1 bg-rose-100 text-rose-800 font-bold rounded-full text-xs border border-rose-200">
            คะแนนเต็มสูงสุด 20 คะแนน (เลือกทำอิสระ)
          </span>
        </div>

        <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 mb-3 leading-tight">
          ข้อสอบกลางภาคปฏิบัติ: เทคโนโลยีระบบสมองกลฝังตัวและไอโอที
        </h1>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl mb-6">
          คำชี้แจงการสอบปฏิบัติกลางภาค: ให้นักเรียนดำเนินการออกแบบ จำลองวงจรอิเล็กทรอนิกส์ และเขียนโปรแกรมควบคุมบอร์ด
          Arduino Uno R3 ผ่านโปรแกรม Autodesk Tinkercad Circuits โดยสามารถเลือกปฏิบัติข้อสอบได้ตามความเหมาะสมจากโจทย์ทั้งหมดจำนวน
          10 ข้อ แบ่งเป็น 4 ระดับความยากง่าย ซึ่งเกณฑ์การประเมินผลจะคิดคะแนนรวมสูงสุดไม่เกิน <strong>20 คะแนน</strong>
          ขอให้นักเรียนตั้งใจปฏิบัติอย่างเต็มความสามารถ และ<strong>ขอให้นักเรียนโชคดีกับการสอบ</strong>
        </p>

        <!-- 4 Difficulty Tiers Summary Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-extrabold text-emerald-800">ระดับปานกลาง</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-200/70 text-emerald-900">5
                คะแนน</span>
            </div>
            <p class="text-xs text-emerald-700 font-medium">จำนวน 3 ข้อ • โจทย์พื้นฐาน-ประยุกต์ระดับเริ่มต้น</p>
          </div>

          <div class="rounded-2xl p-3.5 bg-amber-50 border border-amber-200">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-extrabold text-amber-800">ระดับยาก</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-200/70 text-amber-900">10
                คะแนน</span>
            </div>
            <p class="text-xs text-amber-700 font-medium">จำนวน 3 ข้อ • โจทย์ประยุกต์หลายอุปกรณ์และเงื่อนไข</p>
          </div>

          <div class="rounded-2xl p-3.5 bg-orange-50 border border-orange-200">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-extrabold text-orange-800">ระดับท้าทาย</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-200/70 text-orange-900">15
                คะแนน</span>
            </div>
            <p class="text-xs text-orange-700 font-medium">จำนวน 2 ข้อ • โจทย์บูรณาการ Loop และเซนเซอร์</p>
          </div>

          <div class="rounded-2xl p-3.5 bg-rose-50 border border-rose-200">
            <div class="flex items-center justify-between mb-1">
              <span class="text-xs font-extrabold text-rose-800">ท้าทายมากๆ</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-200/70 text-rose-900">20 คะแนน</span>
            </div>
            <p class="text-xs text-rose-700 font-medium">จำนวน 2 ข้อ • โจทย์ระบบอัตโนมัติครบวงจร</p>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- STRICT ANTI-AI RULE BANNER                                          -->
    <!-- =================================================================== -->
    <div
      class="rounded-2xl border-2 border-rose-500 bg-rose-50 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4">
      <div class="p-3 bg-rose-600 text-white rounded-2xl shrink-0 shadow-sm">
        <ShieldAlert class="w-7 h-7" />
      </div>
      <div class="flex-1">
        <h2 class="text-base sm:text-lg font-black text-rose-900 mb-1">
          กฎเหล็กในการสอบกลางภาค: ห้ามใช้ AI ช่วยเขียนโค้ดหรือออกแบบวงจรโดยเด็ดขาด
        </h2>
        <p class="text-xs sm:text-sm text-rose-800 leading-relaxed">
          ไม่อนุญาตให้ใช้ ChatGPT, Gemini, Claude, Copilot หรือเครื่องมือ AI ทุกชนิดในการสร้างโค้ด Arduino
          หรือช่วยแก้โจทย์
          <strong>หากครูผู้สอนตรวจพบการใช้ AI ในขณะสอบหรือในโค้ดที่ส่ง จะดำเนินการตัดคะแนนสอบกลางภาคเป็น 0
            คะแนนทันที</strong>
        </p>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- TEACHER EXAM ACCESS CONTROL CONSOLE (Teacher Only)                  -->
    <!-- =================================================================== -->
    <div v-if="canGrade"
      class="rounded-3xl border-2 shadow-xl overflow-hidden relative transition-all"
      :class="isExamOpen
        ? 'bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-emerald-400/80 shadow-emerald-900/20'
        : 'bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border-amber-400/80 shadow-slate-900/20'">
      <!-- Glowing Top Accent Strip -->
      <div class="h-1.5 w-full transition-colors"
        :class="isExamOpen
          ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400'
          : 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'"></div>

      <div class="p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <!-- Left Side: Status & Description -->
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-colors"
            :class="isExamOpen
              ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
              : 'bg-amber-400 text-slate-950 shadow-amber-500/30'">
            <Unlock v-if="isExamOpen" class="w-6 h-6" />
            <Lock v-else class="w-6 h-6" />
          </div>

          <div class="space-y-1">
            <div class="text-[11px] font-black uppercase tracking-widest"
              :class="isExamOpen ? 'text-emerald-300' : 'text-amber-300'">
              PROCTOR CONTROL • ศูนย์ควบคุมห้องสอบ
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <h2 class="text-lg sm:text-xl font-black text-white">
                ศูนย์ควบคุมการเข้าถึงข้อสอบ (Exam Access Control)
              </h2>
              <span v-if="isExamOpen"
                class="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-400/20 text-emerald-300 border border-emerald-400/50 inline-flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>กำลังเปิดสอบ (LIVE)</span>
              </span>
              <span v-else
                class="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/50 inline-flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>ล็อกข้อสอบอยู่ (LOCKED)</span>
              </span>
            </div>

            <p class="text-xs sm:text-sm text-slate-300">
              ควบคุมสิทธิ์การมองเห็นโจทย์ทั้ง 10 ข้อฝั่งเซิร์ฟเวอร์ — ครูผู้สอนสามารถดูโจทย์และบันทึกคะแนนได้ตลอดเวลา
            </p>
          </div>
        </div>

        <!-- Right Side: High-Contrast 2-State Segmented Switch -->
        <div
          class="inline-flex p-1.5 rounded-2xl bg-slate-950/75 border border-white/15 shadow-inner self-start xl:self-center shrink-0 gap-1">
          <button type="button" @click="requestExamVisibilityChange(false)" :disabled="!isExamOpen || isTogglingExam"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-all"
            :class="!isExamOpen
              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30 cursor-default'
              : 'text-slate-200 hover:bg-rose-600 hover:text-white cursor-pointer disabled:opacity-60'">
            <Lock class="w-4 h-4" />
            <span>ล็อกข้อสอบ</span>
          </button>

          <button type="button" @click="requestExamVisibilityChange(true)" :disabled="isExamOpen || isTogglingExam"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-all"
            :class="isExamOpen
              ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30 cursor-default'
              : 'text-slate-200 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer disabled:opacity-60'">
            <Unlock class="w-4 h-4" />
            <span>เปิดข้อสอบ</span>
          </button>
        </div>
      </div>

      <!-- High-Contrast Metadata Footer Strip -->
      <div
        class="px-5 sm:px-6 py-3.5 bg-black/30 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center gap-1.5"
            :class="isExamOpen
              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
              : 'bg-amber-500/20 text-amber-200 border-amber-400/30'">
            <span>สิทธิ์นักศึกษา:</span>
            <strong class="font-extrabold">{{ isExamOpen ? 'แสดงโจทย์ทั้ง 10 ข้อ' : 'ซ่อนโจทย์และบล็อก API' }}</strong>
          </span>

          <span
            class="px-2.5 py-1 rounded-lg bg-white/10 text-white border border-white/15 font-semibold inline-flex items-center gap-1.5">
            <span>ผู้เรียนในรายวิชา:</span>
            <strong class="font-extrabold">{{ enrolledStudents.length }} คน</strong>
          </span>

          <span class="inline-flex items-center gap-1.5 text-slate-200 font-semibold px-1">
            <Clock class="w-3.5 h-3.5 text-slate-300" />
            <template v-if="isExamOpen && examOpenedAt">
              <span>เปิดสอบเมื่อ {{ formatGateTime(examOpenedAt) }}{{ examUpdatedBy ? ` โดย ${examUpdatedBy}` : '' }}</span>
            </template>
            <template v-else-if="!isExamOpen && examClosedAt">
              <span>ปิดสอบล่าสุด {{ formatGateTime(examClosedAt) }}{{ examUpdatedBy ? ` โดย ${examUpdatedBy}` : '' }}</span>
            </template>
            <template v-else>
              <span>ยังไม่เคยเปิดสอบ</span>
            </template>
          </span>
        </div>

        <div>
          <span v-if="examGateSuccessMsg"
            class="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 px-3 py-1 rounded-lg font-bold">
            <CheckCircle2 class="w-4 h-4 text-emerald-300" />
            <span>{{ examGateSuccessMsg }}</span>
          </span>
          <span v-else class="text-slate-300">
            กดสลับสถานะด้านบนเพื่อยืนยันการเปิดหรือปิดห้องสอบ
          </span>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- TEACHER GRADING CONTROL BAR (Visible only to Teachers w/ permission)-->
    <!-- =================================================================== -->
    <div v-if="canGrade" class="bg-white rounded-3xl border border-indigo-200 shadow-sm p-5 sm:p-6 space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div class="flex items-center gap-3">
          <div class="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
            <Users class="w-5 h-5" />
          </div>
          <div>
            <h2 class="text-lg font-black text-slate-900">ระบบตรวจและบันทึกคะแนนกลางภาค (สำหรับครูผู้สอน)</h2>
            <p class="text-xs text-slate-500">
              {{ teacherViewMode === 'roster'
                ? 'คลิกที่การ์ดนักศึกษาเพื่อเข้าสู่หน้าตรวจและบันทึกคะแนนรายข้อทั้ง 10 ข้อ'
                : 'กรอกคะแนนรายข้อในตารางด้านล่าง แล้วกด บันทึกคะแนน ระบบจะตัดเพดานที่ 20 คะแนนและซิงค์ลงสมุดพกอัตโนมัติ' }}
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            ตรวจแล้ว {{ gradedStudentsCount }} / {{ enrolledStudents.length }} คน
          </span>
          <button type="button" @click="openAwardCoinsModal"
            class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-600 text-slate-950 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
            <Coins class="w-4 h-4" />
            <span>มอบ Coin สอบกลางภาค</span>
            <span v-if="coinAwardSummary.eligibleCount > 0"
              class="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-white/80 text-amber-900">
              รอรับ {{ coinAwardSummary.eligibleCount }} คน
            </span>
            <span v-else-if="coinAwardSummary.alreadyPaidCount > 0"
              class="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800">
              มอบครบแล้ว
            </span>
          </button>
          <button type="button" @click="showExportModal = true"
            class="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
            <FileText class="w-4 h-4" />
            <span>ออกเอกสาร DOCX / PDF</span>
          </button>
          <button type="button" @click="showOverviewModal = true"
            class="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer">
            <Eye class="w-4 h-4" />
            <span>ดูตารางคะแนนทั้งห้อง</span>
          </button>
        </div>
      </div>

      <!-- STEP 1: STUDENT CARDS GRID -->
      <template v-if="teacherViewMode === 'roster'">
        <!-- Search & Status Filter Toolbar -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div class="relative flex-1 max-w-md">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input v-model="searchQuery" type="text" placeholder="ค้นหารหัส หรือชื่อ-นามสกุลนักศึกษา..."
              class="w-full pl-9 pr-9 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500" />
            <button v-if="searchQuery" type="button" @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" @click="studentStatusFilter = 'all'"
              class="px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer"
              :class="studentStatusFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'">
              ทั้งหมด ({{ enrolledStudents.length }})
            </button>
            <button type="button" @click="studentStatusFilter = 'ungraded'"
              class="px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer"
              :class="studentStatusFilter === 'ungraded'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'">
              ยังไม่ตรวจ ({{ ungradedStudentsCount }})
            </button>
            <button type="button" @click="studentStatusFilter = 'graded'"
              class="px-3 py-1.5 rounded-xl font-bold border transition-colors cursor-pointer"
              :class="studentStatusFilter === 'graded'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'">
              ตรวจแล้ว ({{ gradedStudentsCount }})
            </button>
          </div>
        </div>

        <!-- Student Cards Grid -->
        <div v-if="filteredStudents.length === 0"
          class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center text-sm font-bold text-slate-500">
          ไม่พบรายชื่อนักศึกษาตามเงื่อนไขที่ค้นหา
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <button v-for="card in studentCardItems" :key="card.id" type="button" @click="selectStudentCard(card.student)"
            class="text-left rounded-2xl border p-4 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
            :class="card.id === selectedStudentId
              ? 'border-indigo-400 bg-indigo-50/40 hover:border-indigo-500 hover:bg-indigo-50/70 shadow-xs'
              : 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-slate-50/80 hover:shadow-xs'">
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2.5">
                <div class="flex items-center gap-3 min-w-0">
                  <img :src="getStudentAvatar(card.student)" @error="(e) => { e.target.src = DEFAULT_AVATAR }"
                    class="w-11 h-11 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0" />
                  <div class="min-w-0">
                    <p class="font-black text-sm text-slate-900 truncate">{{ card.student.name || '-' }}</p>
                    <p class="text-xs font-mono text-slate-500">{{ card.id }}</p>
                  </div>
                </div>

                <div class="flex flex-col items-end gap-1 shrink-0">
                  <span v-if="card.summary.aiDetected"
                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-700 border border-rose-200">
                    พบ AI • 0/20
                  </span>
                  <span v-else-if="card.summary.graded"
                    class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {{ card.summary.finalMidterm }} / 20
                  </span>
                  <span v-else
                    class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    ยังไม่ตรวจ
                  </span>
                  <span v-if="card.summary.coinAwardedAmount > 0 && !card.summary.aiDetected"
                    class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
                    <Coins class="w-3 h-3 text-amber-600" />
                    <span>+{{ card.summary.coinAwardedAmount }} Coins</span>
                  </span>
                </div>
              </div>

              <!-- Thin-bordered Mini Table & Badges -->
              <div v-if="card.summary.aiDetected"
                class="rounded-xl border border-rose-200 bg-rose-50/75 px-3 py-2 flex items-center justify-between gap-2">
                <span class="bg-rose-600 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0">
                  พบการใช้ AI
                </span>
                <span class="text-[11px] font-bold text-rose-800">
                  ปรับคะแนนเป็น 0 / 20
                </span>
              </div>

              <div v-else-if="card.summary.scoredItems.length > 0"
                class="rounded-xl border border-slate-200/90 overflow-hidden bg-white">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-slate-50 border-b border-slate-200/80 text-[10px] font-extrabold text-slate-500">
                      <th class="py-1.5 px-2.5">ข้อที่</th>
                      <th class="py-1.5 px-2 text-center">ระดับ</th>
                      <th class="py-1.5 px-2.5 text-right">คะแนนที่ได้</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="item in card.summary.scoredItems" :key="item.id" class="hover:bg-slate-50/60">
                      <td class="py-1.5 px-2.5">
                        <span class="inline-block px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200 font-extrabold text-[10px]">
                          ข้อ {{ item.order }}
                        </span>
                      </td>
                      <td class="py-1.5 px-2 text-center">
                        <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border"
                          :class="tierBadgeStyles[item.tier]">
                          {{ item.tierLabel }}
                        </span>
                      </td>
                      <td class="py-1.5 px-2.5 text-right">
                        <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold border"
                          :class="item.isFull
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'">
                          {{ item.score }} / {{ item.maxPoints }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="bg-slate-50/90 border-t border-slate-200/80 text-[10px]">
                      <td colspan="2" class="py-1.5 px-2.5 font-bold text-slate-600">
                        <span>ทำทั้งหมด {{ card.summary.scoredItems.length }} ข้อ</span>
                        <span v-if="card.summary.rawTotal > MAX_MIDTERM" class="text-amber-700 font-extrabold ml-1">
                          • ดิบ {{ card.summary.rawTotal }}
                        </span>
                      </td>
                      <td class="py-1.5 px-2.5 text-right">
                        <span class="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-extrabold">
                          สุทธิ {{ card.summary.finalMidterm }} / 20
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div v-else-if="card.summary.graded"
                class="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 text-slate-700 border border-slate-300">
                  บันทึกคะแนนรวม
                </span>
                <span class="text-[11px] font-extrabold text-emerald-700">
                  {{ card.summary.finalMidterm }} / 20 คะแนน
                </span>
              </div>

              <div v-else
                class="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-3 text-center text-[11px] text-slate-400 font-medium">
                ยังไม่มีรายการคะแนนรายข้อ
              </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] font-extrabold text-indigo-600 group-hover:text-indigo-700">
              <span>คลิกเพื่อเข้าตรวจคะแนน</span>
              <ChevronRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        </div>
      </template>

      <!-- STEP 2: SELECTED STUDENT HEADER BAR (Above the 10-Problem Table) -->
      <div v-else-if="activeStudentObj" class="rounded-2xl bg-slate-50 border border-indigo-200 p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div class="flex flex-wrap items-center gap-3 min-w-0">
            <button type="button" @click="backToStudentCards"
              class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 shadow-2xs inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0">
              <ChevronLeft class="w-4 h-4 text-slate-700" />
              <span>กลับไปเลือกการ์ดนักศึกษา</span>
            </button>

            <div class="flex items-center gap-2.5 min-w-0">
              <img :src="getStudentAvatar(activeStudentObj)" @error="(e) => { e.target.src = DEFAULT_AVATAR }"
                class="w-11 h-11 rounded-full object-cover border-2 border-indigo-300 bg-white shrink-0" />
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-xs font-bold text-indigo-700">กำลังตรวจ</span>
                  <span v-if="currentStudentIndex >= 0" class="text-[11px] font-bold text-slate-500">
                    (คนที่ {{ currentStudentIndex + 1 }} / {{ enrolledStudents.length }})
                  </span>
                </div>
                <h3 class="text-sm sm:text-base font-black text-slate-900 truncate">
                  {{ activeStudentObj.studentId || selectedStudentId }} • {{ activeStudentObj.name }}
                </h3>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              <button type="button" @click="prevStudent" :disabled="currentStudentIndex <= 0"
                class="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="นักศึกษาคนก่อนหน้า">
                <ChevronLeft class="w-4 h-4 text-slate-700" />
              </button>
              <button type="button" @click="nextStudent"
                :disabled="currentStudentIndex < 0 || currentStudentIndex >= enrolledStudents.length - 1"
                class="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="นักศึกษาคนถัดไป">
                <ChevronRight class="w-4 h-4 text-slate-700" />
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs flex items-center gap-2">
              <span class="font-bold text-slate-500">คะแนนสุทธิ:</span>
              <span class="text-sm font-black" :class="draftAiDetected ? 'text-rose-600' : 'text-emerald-700'">
                {{ finalMidtermScore }} / 20
              </span>
              <span v-if="!draftAiDetected && rawTotalScore > MAX_MIDTERM" class="text-[11px] font-bold text-amber-700">
                (ดิบ {{ rawTotalScore }})
              </span>
            </div>

            <button type="button" @click="toggleAiViolation"
              class="px-3 py-2 rounded-xl text-xs font-extrabold border transition-all inline-flex items-center gap-1.5 cursor-pointer"
              :class="draftAiDetected
                ? 'bg-rose-600 text-white border-rose-700 shadow-sm'
                : 'bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100'">
              <ShieldAlert class="w-4 h-4" />
              <span>{{ draftAiDetected ? 'พบการใช้ AI (ตัด 0 แล้ว)' : 'พบการใช้ AI: ตัด 0 ทันที' }}</span>
            </button>

            <button type="button" @click="resetDraftScores"
              class="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1 cursor-pointer"
              title="ล้างคะแนนที่กรอกในหน้านี้">
              <RotateCcw class="w-3.5 h-3.5" />
              <span>ล้างค่า</span>
            </button>

            <button type="button" @click="requestSaveStudentMidterm" :disabled="!selectedStudentId || isSaving"
              class="px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer">
              <Check class="w-4 h-4" />
              <span>{{ isSaving ? 'กำลังบันทึก...' : 'บันทึกคะแนน' }}</span>
            </button>
          </div>
        </div>

        <!-- Note Input & Live Save Feedback -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex-1 max-w-xl">
            <input v-model="draftNote" type="text" placeholder="หมายเหตุถึงนักศึกษา (ถ้ามี) เช่น ทำข้อ 7 และข้อ 9 ครบสมบูรณ์..."
              class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>

          <div v-if="saveStatus === 'saved'" class="flex flex-wrap items-center gap-2 text-xs">
            <div class="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
              <CheckCircle2 class="w-4 h-4 text-emerald-600" />
              <span>บันทึกคะแนนกลางภาคของ {{ activeStudentObj?.name }} เรียบร้อยแล้ว</span>
            </div>
            <button type="button" @click="backToStudentCards"
              class="px-2.5 py-1 rounded-lg font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer">
              กลับไปหน้ารวมการ์ด
            </button>
            <button v-if="currentStudentIndex >= 0 && currentStudentIndex < enrolledStudents.length - 1"
              type="button" @click="nextStudent"
              class="px-2.5 py-1 rounded-lg font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer">
              ตรวจคนถัดไป
            </button>
          </div>
          <div v-else-if="saveStatus === 'error'" class="inline-flex items-center gap-1.5 text-xs text-rose-700 font-bold">
            <AlertTriangle class="w-4 h-4 text-rose-600" />
            <span>{{ saveErrorMsg }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- STUDENT SCORE STATUS CARD (Visible to Students Only)                -->
    <!-- =================================================================== -->
    <div v-else class="rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
      :class="isAiViolationActive ? 'bg-rose-50 border-rose-300' : 'bg-white border-slate-200'">
      <div class="flex items-center gap-3">
        <div class="p-3 rounded-2xl shrink-0"
          :class="isAiViolationActive ? 'bg-rose-600 text-white' : 'bg-amber-100 text-amber-800'">
          <ShieldAlert v-if="isAiViolationActive" class="w-6 h-6" />
          <Trophy v-else class="w-6 h-6" />
        </div>
        <div>
          <p class="text-xs font-bold text-slate-500">ผลคะแนนสอบกลางภาคของคุณ (อ่านอย่างเดียว)</p>
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="text-base sm:text-lg font-black text-slate-900">
              {{ authUser?.studentId }} • {{ authUser?.name }}
            </h3>
            <span v-if="isStudentGraded(activeStudentId)"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
              ประกาศผลคะแนนแล้ว
            </span>
            <span v-else
              class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
              รอครูบันทึกคะแนน
            </span>
            <span v-if="studentSavedBreakdown?.coinAwardedAmount > 0 && !isAiViolationActive"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
              <Coins class="w-3.5 h-3.5 text-amber-600" />
              <span>ได้รับรางวัล +{{ studentSavedBreakdown.coinAwardedAmount }} Coins แล้ว</span>
            </span>
          </div>
          <p v-if="isAiViolationActive" class="text-xs font-bold text-rose-700 mt-0.5">
            ถูกตัดคะแนนเป็น 0 คะแนน เนื่องจากตรวจพบการใช้ AI ในการทำข้อสอบ
          </p>
          <p v-else-if="isStudentGraded(activeStudentId) && rawTotalScore > MAX_MIDTERM" class="text-xs text-amber-800 font-semibold mt-0.5">
            คะแนนรวมดิบ {{ rawTotalScore }} คะแนน (ปรับตามเกณฑ์เต็ม 20 คะแนน)
          </p>
          <p v-if="!isAiViolationActive && currentNoteDisplay" class="text-xs text-slate-600 mt-0.5">
            หมายเหตุจากผู้สอน: {{ currentNoteDisplay }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-3 self-start sm:self-center">
        <div class="text-right">
          <span class="block text-[11px] font-bold text-slate-500">คะแนนสอบกลางภาค</span>
          <span class="text-2xl sm:text-3xl font-black"
            :class="isAiViolationActive ? 'text-rose-600' : 'text-emerald-700'">
            {{ finalMidtermScore }} <span class="text-sm font-bold text-slate-500">/ 20 คะแนน</span>
          </span>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- EXAM CONTENT OR LOCKED GATE                                         -->
    <!-- =================================================================== -->
    <div v-if="canViewAsTeacher && examLoadError"
      class="bg-rose-50 border border-rose-300 rounded-3xl p-6 text-center space-y-3 shadow-sm">
      <div class="inline-flex p-3 rounded-2xl bg-rose-600 text-white">
        <AlertTriangle class="w-6 h-6" />
      </div>
      <h3 class="text-base sm:text-lg font-black text-rose-900">{{ examLoadError }}</h3>
      <p class="text-xs sm:text-sm text-rose-700">หากเซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้งแล้วกดลองโหลดใหม่</p>
      <button type="button" @click="fetchExamData()"
        class="px-4 py-2 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1.5 cursor-pointer">
        <RefreshCw class="w-4 h-4" />
        <span>ลองโหลดใหม่</span>
      </button>
    </div>

    <div v-else-if="!canSeeProblems" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center">
      <!-- State 1: Loading -->
      <div v-if="isLoadingExam" class="max-w-md mx-auto space-y-3">
        <div class="inline-flex p-4 rounded-2xl bg-amber-100 text-amber-700">
          <RefreshCw class="w-8 h-8 animate-spin" />
        </div>
        <h3 class="text-lg font-black text-slate-900">กำลังตรวจสอบสถานะการเปิดข้อสอบ...</h3>
        <p class="text-xs sm:text-sm text-slate-500">กรุณารอสักครู่ ระบบกำลังเชื่อมต่อฐานข้อมูลข้อสอบ</p>
      </div>

      <!-- State 2: Error / Unauthenticated -->
      <div v-else-if="examLoadError" class="max-w-md mx-auto space-y-4">
        <div class="inline-flex p-4 rounded-2xl bg-rose-100 text-rose-700">
          <AlertTriangle class="w-8 h-8" />
        </div>
        <h3 class="text-lg font-black text-slate-900">{{ examLoadError }}</h3>
        <button type="button" @click="fetchExamData()"
          class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-2 cursor-pointer">
          <RefreshCw class="w-4 h-4" />
          <span>ลองโหลดใหม่</span>
        </button>
      </div>

      <!-- State 3: Locked by Teacher -->
      <div v-else class="max-w-lg mx-auto space-y-4">
        <div class="inline-flex p-4 rounded-3xl bg-amber-100 text-amber-700 border border-amber-200 shadow-xs">
          <Lock class="w-10 h-10" />
        </div>
        <h3 class="text-xl sm:text-2xl font-black text-slate-900">
          ข้อสอบกลางภาคยังไม่เปิดให้เข้าดู
        </h3>
        <p class="text-sm text-slate-600 leading-relaxed">
          กรุณารอครูผู้สอนกดเปิดข้อสอบในห้องสอบ ระบบจะตรวจสอบสถานะอัตโนมัติทุก 6 วินาที และแสดงโจทย์ทันทีเมื่อครูเปิดสอบ
        </p>
        <div class="pt-2">
          <button type="button" @click="fetchExamData()"
            class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-sm inline-flex items-center gap-2 cursor-pointer transition-colors">
            <RefreshCw class="w-4 h-4" />
            <span>ตรวจสอบสถานะอีกครั้ง</span>
          </button>
        </div>
      </div>
    </div>

    <template v-else-if="examProblems.length > 0 && (!canGrade || teacherViewMode === 'grading')">
      <!-- =================================================================== -->
      <!-- FILTER PILLS                                                        -->
      <!-- =================================================================== -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <SlidersHorizontal class="w-4 h-4 text-slate-500" />
          <span class="text-xs font-bold text-slate-600">กรองตามระดับความท้าทาย:</span>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button v-for="t in tierConfigs" :key="t.key" type="button" @click="tierFilter = t.key"
            class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer" :class="tierFilter === t.key
              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
              : `${t.badgeClass} hover:opacity-90`">
            {{ t.label }}
          </button>
        </div>
      </div>

      <!-- =================================================================== -->
      <!-- MAIN EXAM & GRADING TABLE                                           -->
      <!-- =================================================================== -->
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-900 text-white text-xs sm:text-sm">
                <th class="py-4 px-4 font-extrabold text-center w-20 border-r border-slate-700">ลำดับ</th>
                <th class="py-4 px-5 font-extrabold border-r border-slate-700">โจทย์</th>
                <th class="py-4 px-4 font-extrabold text-center w-36 border-r border-slate-700">คะแนนของโจทย์</th>
                <th class="py-4 px-4 font-extrabold text-center w-52">คะแนนที่ได้ (ครูกรอก)</th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-200">
              <tr v-for="p in filteredProblems" :key="p.id" class="align-top transition-colors"
                :class="getProblemScore(p) > 0 && !isAiViolationActive ? 'bg-emerald-50/35' : 'hover:bg-slate-50/70'">
                <!-- Col 1: ลำดับ -->
                <td class="py-5 px-3 text-center border-r border-slate-100">
                  <div
                    class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 text-slate-900 font-black text-sm border border-slate-200">
                    {{ p.order }}
                  </div>
                </td>

                <!-- Col 2: โจทย์ -->
                <td class="py-5 px-5 border-r border-slate-100 space-y-2.5 min-w-[320px]">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border"
                      :class="tierBadgeStyles[p.tier]">
                      {{ p.tierLabel }}
                    </span>
                    <h3 class="text-base sm:text-lg font-black text-slate-900">
                      {{ p.title }}
                    </h3>
                  </div>

                  <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {{ p.summary }}
                  </p>

                  <!-- Components Pills -->
                  <div class="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span class="text-[11px] font-bold text-slate-500 mr-1">อุปกรณ์:</span>
                    <span v-for="comp in p.components" :key="comp"
                      class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                      {{ comp }}
                    </span>
                  </div>

                  <!-- Requirements Checklist -->
                  <div class="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
                    <p class="text-[11px] font-extrabold text-slate-700 uppercase tracking-wide mb-1.5">
                      เงื่อนไขที่ต้องทำให้ครบ
                    </p>
                    <ul class="space-y-1 text-xs text-slate-700 list-disc pl-4">
                      <li v-for="(req, rIdx) in p.requirements" :key="rIdx" class="leading-relaxed">
                        {{ req }}
                      </li>
                    </ul>
                  </div>
                </td>

                <!-- Col 3: คะแนนของโจทย์ -->
                <td class="py-5 px-4 text-center border-r border-slate-100">
                  <span class="inline-flex items-center justify-center px-3 py-1.5 rounded-xl font-black text-sm border"
                    :class="tierBadgeStyles[p.tier]">
                    {{ p.points }} คะแนน
                  </span>
                </td>

                <!-- Col 4: คะแนนที่ได้ (ครูกรอก) -->
                <td class="py-5 px-4 text-center">
                  <!-- Teacher Input Mode -->
                  <div v-if="canGrade" class="space-y-2">
                    <div class="flex items-center justify-center gap-1.5">
                      <input type="number" :value="draftScores[p.id]" min="0" :max="p.points" step="0.5"
                        :disabled="draftAiDetected || !selectedStudentId"
                        @input="clampProblemInput(p, $event.target.value)"
                        class="w-24 text-center py-2 px-2 rounded-xl border-2 font-black text-base focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
                        :class="draftAiDetected ? 'border-rose-300 bg-rose-50 text-rose-400' : (draftScores[p.id] > 0 ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-slate-300 bg-white text-slate-800')" />
                      <span class="text-xs font-bold text-slate-400">/ {{ p.points }}</span>
                    </div>

                    <div class="flex items-center justify-center gap-1.5">
                      <button type="button" :disabled="draftAiDetected || !selectedStudentId"
                        @click="setProblemScore(p, 0)"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 cursor-pointer">
                        0
                      </button>
                      <button type="button" :disabled="draftAiDetected || !selectedStudentId"
                        @click="setProblemScore(p, p.points)"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 disabled:opacity-40 cursor-pointer">
                        เต็ม ({{ p.points }})
                      </button>
                    </div>
                  </div>

                  <!-- Student Read-Only Mode -->
                  <div v-else class="flex flex-col items-center justify-center">
                    <span
                      class="inline-flex items-center justify-center min-w-[84px] px-3 py-1.5 rounded-xl text-sm font-black border"
                      :class="isAiViolationActive
                        ? 'bg-rose-100 text-rose-700 border-rose-300'
                        : (getProblemScore(p) > 0
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-100 text-slate-500 border-slate-200')">
                      {{ isAiViolationActive ? 0 : getProblemScore(p) }} / {{ p.points }}
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>

            <!-- =============================================================== -->
            <!-- BOTTOM TOTAL ROW: คะแนนรวม (คะแนนสอบกลางภาค)                 -->
            <!-- =============================================================== -->
            <tfoot>
              <tr class="border-t-2"
                :class="isAiViolationActive ? 'bg-rose-50 border-rose-400' : 'bg-amber-50/90 border-amber-300'">
                <td colspan="2" class="py-5 px-5 border-r border-slate-200/80">
                  <div class="space-y-2">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-base sm:text-lg font-black text-slate-900">
                        คะแนนรวม (คะแนนสอบกลางภาค)
                      </span>
                      <span v-if="isAiViolationActive"
                        class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-600 text-white">
                        ตัดคะแนนเป็น 0 (พบการใช้ AI)
                      </span>
                      <span v-else-if="rawTotalScore > MAX_MIDTERM"
                        class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-200 text-amber-950">
                        ลิมิตคะแนนสูงสุดไม่เกิน 20 คะแนน
                      </span>
                    </div>

                    <p class="text-xs text-slate-600">
                      คะแนนรวมจากทุกข้อที่เลือกทำ (รวมดิบ {{ rawTotalScore }} คะแนน) โดยตัดเพดานคะแนนสอบกลางภาคไม่เกิน 20
                      คะแนน
                    </p>

                    <!-- Teacher Note & Bottom Save Button -->
                    <div v-if="canGrade" class="flex flex-wrap items-center gap-2 pt-2">
                      <input v-model="draftNote" type="text"
                        placeholder="หมายเหตุเพิ่มเติมถึงนักศึกษา (ถ้ามี เช่น โค้ดครบ / จับได้ใช้ AI)..."
                        class="flex-1 min-w-[200px] px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                      <button type="button" @click="backToStudentCards"
                        class="px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 inline-flex items-center gap-1 cursor-pointer shrink-0">
                        <ChevronLeft class="w-3.5 h-3.5" />
                        <span>กลับไปเลือกการ์ดนักศึกษา</span>
                      </button>
                      <button type="button" @click="requestSaveStudentMidterm" :disabled="!selectedStudentId || isSaving"
                        class="px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                        <Check class="w-4 h-4" />
                        <span>{{ isSaving ? 'กำลังบันทึก...' : 'บันทึกคะแนนลงระบบ' }}</span>
                      </button>
                    </div>
                  </div>
                </td>

                <!-- Raw / Ceiling Column Summary -->
                <td class="py-5 px-4 text-center border-r border-slate-200/80 align-middle">
                  <span class="block text-[11px] font-bold text-slate-500">เพดานคะแนนเต็ม</span>
                  <span class="text-lg font-black text-slate-900">20 คะแนน</span>
                  <span class="block text-[11px] text-slate-500 mt-0.5">รวมดิบ: {{ rawTotalScore }}</span>
                </td>

                <!-- Final Midterm Score -->
                <td class="py-5 px-4 text-center align-middle">
                  <span class="block text-[11px] font-bold text-slate-500 mb-1">คะแนนสุทธิ</span>
                  <div class="inline-flex items-baseline gap-1 px-4 py-2 rounded-2xl border-2 shadow-xs" :class="isAiViolationActive
                    ? 'bg-rose-600 text-white border-rose-700'
                    : 'bg-white text-emerald-700 border-emerald-500'">
                    <span class="text-2xl sm:text-3xl font-black">{{ finalMidtermScore }}</span>
                    <span class="text-xs font-bold opacity-85">/ 20</span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </template>

    <!-- =================================================================== -->
    <!-- CLASSROOM MIDTERM SCORE OVERVIEW MODAL (Teacher Only)               -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showOverviewModal && canGrade" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-black/60 backdrop-blur-xs" @click="showOverviewModal = false"></div>

        <div
          class="relative z-10 bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5">
              <Award class="w-5 h-5 text-amber-400" />
              <div>
                <h3 class="text-base font-black">สรุปคะแนนสอบกลางภาคทั้งห้อง (21901-2007)</h3>
                <p class="text-xs text-slate-300">คลิกที่รายชื่อเพื่อเลือกตรวจหรือแก้ไขคะแนนของนักศึกษาคนนั้น</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" @click="showOverviewModal = false; showExportModal = true"
                class="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white inline-flex items-center gap-1.5 cursor-pointer">
                <FileText class="w-3.5 h-3.5" />
                <span>ออกเอกสารทางการ</span>
              </button>
              <button type="button" @click="showOverviewModal = false"
                class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer">
                <X class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="overflow-y-auto p-4 sm:p-6">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th class="py-2.5 px-3 font-bold">รหัสนักศึกษา</th>
                  <th class="py-2.5 px-3 font-bold">ชื่อ - นามสกุล</th>
                  <th class="py-2.5 px-3 font-bold text-center">รวมดิบ</th>
                  <th class="py-2.5 px-3 font-bold text-center">คะแนนกลางภาค (/20)</th>
                  <th class="py-2.5 px-3 font-bold text-center">สถานะ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="row in classroomSummaryRows" :key="row.studentId"
                  @click="selectStudentFromOverview(row.student)"
                  class="hover:bg-indigo-50/70 cursor-pointer transition-colors"
                  :class="row.studentId === selectedStudentId ? 'bg-indigo-50' : ''">
                  <td class="py-2.5 px-3 font-bold text-slate-900">{{ row.studentId }}</td>
                  <td class="py-2.5 px-3 font-medium text-slate-800">{{ row.name }}</td>
                  <td class="py-2.5 px-3 text-center text-slate-600">{{ row.rawTotal }}</td>
                  <td class="py-2.5 px-3 text-center font-black"
                    :class="row.aiDetected ? 'text-rose-600' : 'text-emerald-700'">
                    {{ row.finalMidterm }}
                  </td>
                  <td class="py-2.5 px-3 text-center">
                    <span v-if="row.aiDetected"
                      class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                      พบใช้ AI (0)
                    </span>
                    <span v-else-if="row.graded"
                      class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                      ตรวจแล้ว
                    </span>
                    <span v-else
                      class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                      ยังไม่ตรวจ
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- =================================================================== -->
    <!-- OFFICIAL DOCUMENT EXPORT MODAL (DOCX + PDF, Teacher Only)           -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showExportModal && canGrade" class="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4">
        <div class="fixed inset-0 bg-black/70 backdrop-blur-xs" @click="showExportModal = false"></div>

        <div
          class="relative z-10 bg-slate-100 rounded-3xl shadow-2xl border border-slate-300 w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
          <!-- Modal Header -->
          <div class="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-xl bg-indigo-600 text-white">
                <FileText class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black">ออกเอกสารทางการ: หน้ารับคะแนนสอบกลางภาค (DOCX / PDF)</h3>
                <p class="text-xs text-slate-300">
                  ฟอนต์ TH SarabunPSK • เอกสารแบ่ง 2 ส่วน: หน้าที่ 1 ใบจ่าหน้าพร้อมช่องลงนาม และหน้าที่ 2 เป็นต้นไปคือตารางคะแนนสอบ
                </p>
              </div>
            </div>

            <button type="button" @click="showExportModal = false"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Body: Editable Placeholders + Live A4 Preview -->
          <div class="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1">
            <!-- Placeholder Settings Card -->
            <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3">
              <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                <span class="text-xs font-black text-slate-800 uppercase tracking-wide">
                  ตั้งค่าข้อความหัวกระดาษและช่องลงนาม (Placeholder แก้ไขได้)
                </span>
                <span class="text-[11px] text-slate-500">ปล่อยว่าง = พิมพ์เส้นประ ...... ในเอกสาร</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div class="sm:col-span-2">
                  <label class="block font-bold text-slate-600 mb-1">จ่าหน้าเอกสาร</label>
                  <input v-model="reportMeta.docTitle" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">สถานศึกษา</label>
                  <input v-model="reportMeta.schoolName" type="text"
                    placeholder="................................................"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">แผนกวิชา</label>
                  <input v-model="reportMeta.departmentName" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ภาคเรียน / ปีการศึกษา</label>
                  <input v-model="reportMeta.academicTerm" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">วันที่ออกเอกสาร</label>
                  <input v-model="reportMeta.documentDate" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ชื่อครูผู้สอน (ซ้าย)</label>
                  <input v-model="reportMeta.instructorName" type="text" placeholder="เว้นว่างเพื่อพิมพ์เส้นประ ......"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ตำแหน่งครูผู้สอน</label>
                  <input v-model="reportMeta.instructorPosition" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ชื่อครูประจำวิชา (ขวา)</label>
                  <input v-model="reportMeta.subjectTeacherName" type="text"
                    placeholder="เว้นว่างเพื่อพิมพ์เส้นประ ......"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ตำแหน่งครูประจำวิชา</label>
                  <input v-model="reportMeta.subjectTeacherPosition" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
            </div>

            <!-- Live A4 Formal Document Preview (2-Page Layout) -->
            <div class="bg-slate-200/80 rounded-2xl p-3 sm:p-6 flex flex-col items-center gap-6 overflow-x-auto">
              <!-- SHEET 1: ใบจ่าหน้าและส่วนลงนามรับรอง -->
              <div class="w-full max-w-[210mm] space-y-2">
                <div class="flex items-center justify-between px-1">
                  <span class="px-3 py-1 rounded-lg bg-slate-800 text-white text-xs font-extrabold">
                    หน้าที่ 1 : ใบจ่าหน้าและส่วนลงนามรับรอง
                  </span>
                </div>
                <div class="bg-white text-slate-900 w-full min-h-[260mm] p-8 sm:p-12 shadow-xl border border-slate-300 flex flex-col justify-between"
                  style="font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', 'Tahoma', sans-serif;">
                  <div>
                    <div class="text-right text-xs text-slate-500 mb-4">เอกสารบันทึกผลคะแนนสอบกลางภาค</div>
                    <div class="text-center border-b-4 border-double border-slate-800 pb-4 mb-6">
                      <h4 class="text-2xl sm:text-3xl font-bold leading-tight text-slate-900">
                        {{ exportReportPayload.docTitle }}
                      </h4>
                      <p class="text-lg sm:text-xl font-bold text-slate-800 mt-1">
                        {{ exportReportPayload.schoolName || '................................................' }}
                      </p>
                      <p class="text-base sm:text-lg font-bold text-slate-800">
                        {{ exportReportPayload.departmentName }}
                      </p>
                      <p class="text-base sm:text-lg text-slate-700 mt-0.5">
                        {{ exportReportPayload.academicTerm }}
                      </p>
                    </div>

                    <!-- Formal Cover Info & Exam Summary Table -->
                    <table class="w-full border-collapse text-sm sm:text-base border border-slate-400">
                      <tbody>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3 w-1/3">รายวิชา</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.courseName }}</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">รหัสวิชา</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.courseCode }}</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">ระดับชั้น / กลุ่มเรียน</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.classroom }}</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">รูปแบบการสอบ</td>
                          <td class="border border-slate-400 py-2 px-3">สอบปฏิบัติบน Tinkercad Circuits (เลือกทำอิสระ 10 ข้อ 4 ระดับความท้าทาย)</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">เกณฑ์คะแนนเต็ม</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.maxScore }} คะแนน (คิดคะแนนรวมสูงสุดไม่เกิน {{ exportReportPayload.maxScore }} คะแนน)</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">วันที่ออกเอกสาร</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.documentDate }}</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">จำนวนนักศึกษาทั้งหมด</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.stats.totalCount }} คน (ประเมินผลแล้ว {{ exportReportPayload.stats.gradedCount }} คน)</td>
                        </tr>
                        <tr>
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">สรุปสถิติคะแนนสอบ</td>
                          <td class="border border-slate-400 py-2 px-3 font-bold">
                            คะแนนเฉลี่ย {{ exportReportPayload.stats.avg }} คะแนน
                            &nbsp;|&nbsp; สูงสุด {{ exportReportPayload.stats.max }} คะแนน
                            &nbsp;|&nbsp; ต่ำสุด {{ exportReportPayload.stats.min }} คะแนน
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <!-- Certification & Dual Signatures on Cover Page -->
                  <div class="pt-8 text-sm sm:text-base text-slate-800">
                    <p class="text-center mb-10 leading-relaxed">
                      ขอรับรองว่าผลการประเมินคะแนนสอบกลางภาคปฏิบัติตามรายละเอียดในตารางหน้าถัดไป
                      เป็นความจริงและถูกต้องตามเกณฑ์การวัดผลประเมินผลทุกประการ
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
                      <div class="space-y-1">
                        <div>ลงชื่อ ...................................................... ครูผู้สอน</div>
                        <div :class="reportMeta.instructorName.trim() ? 'font-bold' : ''">
                          ( {{ reportMeta.instructorName.trim() ||
                          '............................................................' }} )
                        </div>
                        <div>ตำแหน่ง {{ reportMeta.instructorPosition.trim() ||
                          '..................................................' }}</div>
                        <div>วันที่ ......... / ........................ / ............</div>
                      </div>

                      <div class="space-y-1">
                        <div>ลงชื่อ ...................................................... ครูประจำวิชา</div>
                        <div :class="reportMeta.subjectTeacherName.trim() ? 'font-bold' : ''">
                          ( {{ reportMeta.subjectTeacherName.trim() ||
                          '............................................................' }} )
                        </div>
                        <div>ตำแหน่ง {{ reportMeta.subjectTeacherPosition.trim() ||
                          '..................................................' }}</div>
                        <div>วันที่ ......... / ........................ / ............</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- SHEET 2: ตารางการลงคะแนนสอบกลางภาค -->
              <div class="w-full max-w-[210mm] space-y-2">
                <div class="flex items-center justify-between px-1">
                  <span class="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold">
                    หน้าที่ 2 : ตารางการลงคะแนนสอบกลางภาค
                  </span>
                </div>
                <div class="bg-white text-slate-900 w-full p-6 sm:p-10 shadow-xl border border-slate-300"
                  style="font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', 'Tahoma', sans-serif;">
                  <div class="text-center border-b-4 border-double border-slate-800 pb-2.5 mb-4">
                    <h4 class="text-xl sm:text-2xl font-bold leading-tight text-slate-900">
                      ตารางบันทึกผลคะแนนสอบกลางภาคปฏิบัติ
                    </h4>
                    <p class="text-sm sm:text-base text-slate-700 mt-0.5">
                      รายวิชา {{ exportReportPayload.courseName }} ({{ exportReportPayload.courseCode }})
                      &nbsp;&nbsp; กลุ่มเรียน {{ exportReportPayload.classroom }}
                      &nbsp;&nbsp; {{ exportReportPayload.academicTerm }}
                    </p>
                  </div>

                  <!-- Preview Roster Table -->
                  <table class="w-full border-collapse text-xs sm:text-sm border border-slate-700">
                    <thead>
                      <tr class="bg-slate-200 text-slate-900">
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-10">ที่</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-28">รหัสนักศึกษา</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center">ชื่อ - นามสกุล</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center">รายละเอียดข้อสอบที่ปฏิบัติและคะแนนที่ได้</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-20">คะแนน (20)</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-24">หมายเหตุ</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in exportReportPayload.rows" :key="row.studentId"
                        :class="row.aiDetected ? 'bg-rose-50' : (rIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white')">
                        <td class="border border-slate-400 py-1.5 px-2 text-center">{{ row.index }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-center whitespace-nowrap">{{ row.studentId }}
                        </td>
                        <td class="border border-slate-400 py-1.5 px-2">{{ row.name }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-slate-700 leading-snug">{{ row.breakdownText }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-center font-bold"
                          :class="row.aiDetected ? 'text-rose-700' : 'text-slate-900'">
                          {{ row.finalScoreText }}
                        </td>
                        <td class="border border-slate-400 py-1.5 px-2"
                          :class="row.aiDetected ? 'text-rose-700' : (row.noteText ? 'text-slate-600' : 'text-center text-slate-500')">
                          {{ row.noteText || '-' }}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr class="bg-slate-100 font-bold text-slate-900">
                        <td colspan="6" class="border border-slate-700 py-1.5 px-3 text-center">
                          สรุปผลการสอบ: ตรวจแล้ว {{ exportReportPayload.stats.gradedCount }} / {{
                            exportReportPayload.stats.totalCount }} คน
                          &nbsp;|&nbsp; เฉลี่ย {{ exportReportPayload.stats.avg }}
                          &nbsp;|&nbsp; สูงสุด {{ exportReportPayload.stats.max }}
                          &nbsp;|&nbsp; ต่ำสุด {{ exportReportPayload.stats.min }}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer Actions -->
          <div
            class="px-5 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <span class="text-xs text-slate-500">
              รองรับทั้งไฟล์ Microsoft Word (.docx) สำหรับแก้ไขเพิ่มเติม และไฟล์ PDF ทางการขนาด A4
            </span>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" @click="showExportModal = false"
                class="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer">
                ปิดหน้าต่าง
              </button>
              <button type="button" @click="handleDownloadDocx"
                class="px-4 py-2 rounded-xl text-xs font-extrabold bg-blue-600 hover:bg-blue-700 text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer">
                <Download class="w-4 h-4" />
                <span>ดาวน์โหลด DOCX (Word)</span>
              </button>
              <button type="button" @click="handlePrintPdf"
                class="px-4 py-2 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white shadow-sm inline-flex items-center gap-1.5 cursor-pointer">
                <Printer class="w-4 h-4" />
                <span>ออกเอกสาร PDF (พิมพ์ / บันทึก PDF)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- =================================================================== -->
    <!-- EXAM ACCESS CONTROL CONFIRMATION MODAL (Teacher Only)               -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showExamGateModal && canGrade" @keydown.esc="cancelExamVisibilityModal"
        class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" @click="cancelExamVisibilityModal"></div>

        <div class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <!-- Top Accent Strip -->
          <div class="h-1.5 w-full" :class="pendingExamOpenState ? 'bg-emerald-500' : 'bg-rose-500'"></div>

          <!-- Modal Header -->
          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
                :class="pendingExamOpenState ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'">
                <Unlock v-if="pendingExamOpenState" class="w-5 h-5" />
                <Lock v-else class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black text-white">
                  {{ pendingExamOpenState ? 'ยืนยันการเปิดข้อสอบกลางภาค' : 'ยืนยันการปิดและล็อกข้อสอบ' }}
                </h3>
                <p class="text-xs text-slate-300">รายวิชา 21901-2007 • ปวช.3/2</p>
              </div>
            </div>

            <button type="button" @click="cancelExamVisibilityModal" :disabled="isTogglingExam"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 space-y-4">
            <div class="rounded-2xl border p-4 text-xs sm:text-sm space-y-2"
              :class="pendingExamOpenState
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : 'bg-rose-50/80 border-rose-200 text-rose-950'">
              <p class="font-extrabold">ผลที่จะเกิดขึ้นเมื่อกดยืนยัน:</p>
              <ul v-if="pendingExamOpenState" class="list-disc pl-4 space-y-1.5 text-emerald-900 leading-relaxed">
                <li>
                  นักศึกษาในรายวิชาทั้งหมด ({{ enrolledStudents.length }} คน) จะเห็นโจทย์ปฏิบัติทั้ง 10 ข้อทันที
                  (อัปเดตอัตโนมัติภายใน 6 วินาที)
                </li>
                <li>ระบบจะบันทึกเวลาเปิดสอบและชื่อผู้ดำเนินการลงฐานข้อมูล</li>
                <li>สามารถกลับมาล็อกปิดข้อสอบได้ทุกเมื่อหลังหมดเวลาสอบ</li>
              </ul>
              <ul v-else class="list-disc pl-4 space-y-1.5 text-rose-900 leading-relaxed">
                <li>โจทย์ทั้ง 10 ข้อจะถูกซ่อนจากหน้าจอนักศึกษาทุกคนทันที และเซิร์ฟเวอร์จะหยุดส่งข้อมูลโจทย์</li>
                <li>คะแนนสอบที่บันทึกไว้และหน้าสรุปคะแนนของนักศึกษาจะยังคงอยู่ครบถ้วน</li>
                <li>ครูผู้สอนยังสามารถดูโจทย์ กรอกคะแนน และออกเอกสาร DOCX / PDF ได้ตามปกติ</li>
              </ul>
            </div>

            <div v-if="examToggleError"
              class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 shrink-0 text-rose-600" />
              <span>{{ examToggleError }}</span>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button type="button" @click="cancelExamVisibilityModal" :disabled="isTogglingExam"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-40 cursor-pointer transition-colors">
              ยกเลิก
            </button>
            <button type="button" @click="confirmExamVisibilityChange" :disabled="isTogglingExam"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              :class="pendingExamOpenState
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-600 hover:bg-rose-700'">
              <Unlock v-if="pendingExamOpenState" class="w-4 h-4" />
              <Lock v-else class="w-4 h-4" />
              <span v-if="pendingExamOpenState">{{ isTogglingExam ? 'กำลังเปิดข้อสอบ...' : 'ยืนยันเปิดข้อสอบ' }}</span>
              <span v-else>{{ isTogglingExam ? 'กำลังปิดข้อสอบ...' : 'ยืนยันปิดข้อสอบ' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- =================================================================== -->
    <!-- SAVE SCORE CONFIRMATION MODAL (Teacher Only)                        -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showSaveConfirmModal && canGrade" @keydown.esc="cancelSaveConfirmModal"
        class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" @click="cancelSaveConfirmModal"></div>

        <div class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div class="h-1.5 w-full" :class="draftAiDetected ? 'bg-rose-500' : 'bg-emerald-500'"></div>

          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
                :class="draftAiDetected ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-slate-950'">
                <ShieldAlert v-if="draftAiDetected" class="w-5 h-5" />
                <CheckCircle2 v-else class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black text-white">ยืนยันการบันทึกคะแนนสอบกลางภาค</h3>
                <p class="text-xs text-slate-300">รายวิชา 21901-2007 • ปวช.3/2</p>
              </div>
            </div>

            <button type="button" @click="cancelSaveConfirmModal" :disabled="isSaving"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div class="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3">
              <span class="block text-[11px] font-bold text-slate-500">นักศึกษาที่กำลังบันทึกคะแนน</span>
              <span class="text-sm sm:text-base font-black text-slate-900">
                {{ activeStudentObj?.studentId || selectedStudentId }} • {{ activeStudentObj?.name || '-' }}
              </span>
            </div>

            <div v-if="draftAiDetected"
              class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs sm:text-sm text-rose-900 space-y-1">
              <p class="font-extrabold">ตรวจพบการใช้ AI — ปรับคะแนนกลางภาคเป็น 0 / 20 คะแนน</p>
              <p class="text-rose-800">ระบบจะบันทึกสถานะทุจริตการใช้ AI และตั้งคะแนนกลางภาคของนักศึกษาเป็น 0 คะแนน</p>
            </div>

            <div v-else class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
              <div class="flex items-center justify-between gap-2 pb-2 border-b border-emerald-200/80">
                <div>
                  <span class="block text-[11px] font-bold text-emerald-800">คะแนนสุทธิที่จะบันทึก</span>
                  <span class="text-2xl font-black text-emerald-700">{{ finalMidtermScore }} <span class="text-sm font-bold text-emerald-800">/ 20 คะแนน</span></span>
                </div>
                <div class="text-right">
                  <span class="block text-[11px] font-bold text-slate-500">คะแนนรวมดิบ</span>
                  <span class="text-sm font-extrabold text-slate-800">{{ rawTotalScore }} คะแนน</span>
                </div>
              </div>

              <div v-if="draftScoredProblemsSummary.length > 0" class="space-y-1.5">
                <p class="text-xs font-extrabold text-slate-700">รายการข้อที่ได้รับคะแนน:</p>
                <ul class="space-y-1 text-xs text-slate-700 max-h-40 overflow-y-auto pr-1">
                  <li v-for="item in draftScoredProblemsSummary" :key="item.id"
                    class="flex items-center justify-between gap-2 bg-white/80 rounded-lg px-2.5 py-1.5 border border-emerald-100">
                    <span class="truncate font-semibold">ข้อที่ {{ item.order }}: {{ item.title }}</span>
                    <span class="font-black text-emerald-700 shrink-0">{{ item.score }} / {{ item.maxPoints }}</span>
                  </li>
                </ul>
              </div>
              <p v-else class="text-xs font-bold text-amber-800">
                ยังไม่ได้กรอกคะแนนรายข้อ (จะบันทึกเป็น 0 / 20 คะแนน)
              </p>
            </div>

            <div v-if="draftNote.trim()"
              class="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-700">
              <span class="font-bold text-slate-900">หมายเหตุถึงนักศึกษา:</span> {{ draftNote.trim() }}
            </div>

            <div v-if="saveStatus === 'error' && saveErrorMsg"
              class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 shrink-0 text-rose-600" />
              <span>{{ saveErrorMsg }}</span>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button type="button" @click="cancelSaveConfirmModal" :disabled="isSaving"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-40 cursor-pointer transition-colors">
              ยกเลิก
            </button>
            <button type="button" @click="handleSaveStudentMidterm" :disabled="isSaving"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              :class="draftAiDetected ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'">
              <Check class="w-4 h-4" />
              <span>{{ isSaving ? 'กำลังบันทึก...' : 'ยืนยันบันทึกคะแนน' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- =================================================================== -->
    <!-- AWARD MIDTERM COINS MODAL (IoT 21901-2007 Teacher Only)             -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showAwardCoinsModal && canGrade" @keydown.esc="closeAwardCoinsModal"
        class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" @click="closeAwardCoinsModal"></div>

        <div class="relative z-10 w-full max-w-3xl max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div class="h-1.5 w-full bg-amber-500"></div>

          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                <Coins class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black text-white">มอบ Coin รางวัลสอบกลางภาคปฏิบัติ (21901-2007)</h3>
                <p class="text-xs text-slate-300">
                  มอบเหรียญให้นักศึกษาทั้งห้องตามคะแนนสอบกลางภาค (ป้องกันการมอบซ้ำ และรองรับการเพิ่มคะแนนภายหลัง)
                </p>
              </div>
            </div>

            <button type="button" @click="closeAwardCoinsModal" :disabled="isAwardingCoins"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
            <!-- Rate Selector Bar -->
            <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-extrabold text-amber-950">อัตราการมอบเหรียญต่อ 1 คะแนนกลางภาค</span>
                <span class="text-xs font-bold text-amber-800">
                  คะแนนเต็ม 20 = {{ Math.round(20 * safeCoinRate) }} Coins
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button type="button" @click="coinRatePerPoint = 4"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer"
                  :class="safeCoinRate === 4
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'">
                  4 Coins / คะแนน (เต็ม 80)
                </button>
                <button type="button" @click="coinRatePerPoint = 5"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer"
                  :class="safeCoinRate === 5
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'">
                  5 Coins / คะแนน (เต็ม 100 • แนะนำ)
                </button>
                <button type="button" @click="coinRatePerPoint = 10"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer"
                  :class="safeCoinRate === 10
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'">
                  10 Coins / คะแนน (เต็ม 200)
                </button>

                <div class="flex items-center gap-1.5 ml-auto">
                  <span class="text-xs font-bold text-slate-600">กำหนดเอง:</span>
                  <input v-model.number="coinRatePerPoint" type="number" min="1" max="50" step="1"
                    class="w-20 px-2.5 py-1.5 text-xs font-black text-center rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  <span class="text-xs font-bold text-slate-600">Coins/คะแนน</span>
                </div>
              </div>
            </div>

            <!-- 3 Compact KPI Boxes -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <span class="block font-bold text-emerald-800">พร้อมรับรอบนี้</span>
                <span class="text-2xl font-black text-emerald-700">{{ coinAwardSummary.eligibleCount }} คน</span>
              </div>
              <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
                <span class="block font-bold text-amber-800">รวมเหรียญที่จะมอบรอบนี้</span>
                <span class="text-2xl font-black text-amber-700">+{{ coinAwardSummary.totalDeltaCoins }} Coins</span>
              </div>
              <div class="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <span class="block font-bold text-slate-600">ได้รับครบแล้ว (ข้ามอัตโนมัติ)</span>
                <span class="text-2xl font-black text-slate-800">{{ coinAwardSummary.alreadyPaidCount }} คน</span>
              </div>
            </div>

            <!-- Inline Success / Error Feedback -->
            <div v-if="awardCoinsResult"
              class="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-900 flex items-start gap-2.5">
              <CheckCircle2 class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div class="space-y-1">
                <p class="font-black">
                  มอบ Coin สอบกลางภาคเรียบร้อยแล้ว จำนวน {{ awardCoinsResult.awardedCount }} คน (รวม +{{ awardCoinsResult.totalCoinsAwarded }} Coins)
                </p>
                <p class="text-xs text-emerald-800">
                  ยอดเหรียญถูกอัปเดตเข้าบัญชีนักศึกษา ประวัติ Statement และระบบแจ้งเตือนรางวัลเรียบร้อยแล้ว
                </p>
              </div>
            </div>

            <div v-if="awardCoinsError"
              class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 shrink-0 text-rose-600" />
              <span>{{ awardCoinsError }}</span>
            </div>

            <!-- Student Coin Preview Table -->
            <div class="rounded-2xl border border-slate-200 overflow-hidden bg-white">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="bg-slate-100 text-slate-700 border-b border-slate-200 font-extrabold">
                    <th class="py-2.5 px-3">รหัสนักศึกษา</th>
                    <th class="py-2.5 px-3">ชื่อ - นามสกุล</th>
                    <th class="py-2.5 px-3 text-center">คะแนน (/20)</th>
                    <th class="py-2.5 px-3 text-right">รับแล้ว</th>
                    <th class="py-2.5 px-3 text-right">ที่จะมอบรอบนี้</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="row in coinAwardPreviewRows" :key="row.studentId" class="hover:bg-slate-50/70">
                    <td class="py-2 px-3 font-mono text-slate-600 whitespace-nowrap">{{ row.studentId }}</td>
                    <td class="py-2 px-3 font-bold text-slate-900">{{ row.name }}</td>
                    <td class="py-2 px-3 text-center font-extrabold text-slate-800">
                      {{ row.graded || row.finalScore > 0 ? `${row.finalScore} / 20` : '-' }}
                    </td>
                    <td class="py-2 px-3 text-right text-slate-600 font-semibold">
                      {{ row.alreadyAwarded > 0 ? `${row.alreadyAwarded} Coins` : '-' }}
                    </td>
                    <td class="py-2 px-3 text-right">
                      <span v-if="row.status === 'ready' || row.status === 'ready_upgrade'"
                        class="inline-block px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        +{{ row.deltaCoins }} Coins
                      </span>
                      <span v-else-if="row.status === 'already_paid'"
                        class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        รับครบแล้ว
                      </span>
                      <span v-else-if="row.status === 'ai_blocked'"
                        class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                        พบ AI (งดมอบ)
                      </span>
                      <span v-else-if="row.status === 'zero'"
                        class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        0 คะแนน
                      </span>
                      <span v-else
                        class="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                        ยังไม่ตรวจ
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <span class="text-xs text-slate-500">
              หลังมอบแล้ว นักศึกษาที่สอบซ่อมหรือได้คะแนนเพิ่มสามารถกดมอบซ้ำเพื่อจ่ายเฉพาะส่วนต่างได้
            </span>
            <div class="flex items-center gap-2">
              <button type="button" @click="closeAwardCoinsModal" :disabled="isAwardingCoins"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-40 cursor-pointer">
                ปิดหน้าต่าง
              </button>
              <button type="button" @click="handleConfirmAwardCoins"
                :disabled="isAwardingCoins || coinAwardSummary.eligibleCount === 0"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer transition-colors">
                <Coins class="w-4 h-4" />
                <span>
                  {{ isAwardingCoins
                    ? 'กำลังมอบ Coin...'
                    : `ยืนยันมอบ Coin ทั้งหมด (${coinAwardSummary.eligibleCount} คน • +${coinAwardSummary.totalDeltaCoins} Coins)` }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>
