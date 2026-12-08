<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Award,
  Trophy,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  RefreshCw,
  Clock,
  FileText,
  Printer,
  Download,
  Copy,
  Check,
  Eye,
  EyeOff,
  Star,
  BookOpen,
  Database,
  BarChart3,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles
} from '@lucide/vue'

import { API_BASE_URL } from '@/config/api'
import { authUser, getAuthHeaders } from '@/data/authStore'
import {
  studentsList,
  fetchStudents,
  isStudent,
  isStudentInCourse,
  canManageCourse,
  isTeacherUser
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

const props = defineProps({
  courseId: {
    type: String,
    required: true
  }
})

const router = useRouter()
const breakdownKey = '_midtermReview'
const MAX_MIDTERM = 20

// Non-spoiler course header metadata (zero answers in frontend bundle)
const COURSE_META_MAP = {
  '31901-2007': {
    courseCode: '31901-2007',
    courseName: 'เทคโนโลยีการจัดการฐานข้อมูล',
    classroom: 'ปวส.1/1',
    academicTerm: 'ภาคเรียนที่ 2 ปีการศึกษา 2569',
    part1Short: 'ส่วนที่ 1: การออกแบบโครงสร้างฐานข้อมูล',
    part2Short: 'ส่วนที่ 2: การเขียนคำสั่ง SQL',
    accent: 'emerald',
    examModeLabel: 'ข้อสอบเขียน 2 ส่วน (การออกแบบโครงสร้างฐานข้อมูล + คำสั่ง SQL)'
  },
  '31901-2012': {
    courseCode: '31901-2012',
    courseName: 'การวิเคราะห์และนำเสนอข้อมูล',
    classroom: 'ปวส.1/1',
    academicTerm: 'ภาคเรียนที่ 2 ปีการศึกษา 2569',
    part1Short: 'ส่วนที่ 1: ทฤษฎีและการตรวจสอบคุณภาพข้อมูล',
    part2Short: 'ส่วนที่ 2: การเขียนสูตรและคำสั่ง Excel',
    accent: 'sky',
    examModeLabel: 'ข้อสอบเขียน 2 ส่วน (ทฤษฎี/คุณภาพข้อมูล + สูตรและคำสั่ง Excel)'
  }
}

const courseMeta = computed(() => {
  return COURSE_META_MAP[props.courseId] || COURSE_META_MAP['31901-2007']
})

// Permissions & Roster
const canGrade = computed(() => canManageCourse(authUser.value, props.courseId))
const canViewAsTeacher = computed(() => canGrade.value || isTeacherUser(authUser.value))

const enrolledStudents = computed(() => {
  return studentsList.value
    .filter((s) => isStudent(s) && isStudentInCourse(s, props.courseId))
    .sort((a, b) => String(a.studentId || '').localeCompare(String(b.studentId || ''), 'th'))
})

// Gate & Answer Key State
const isReviewOpen = ref(false)
const reviewOpenedAt = ref(null)
const reviewClosedAt = ref(null)
const reviewUpdatedBy = ref('')
const answerKey = ref(null)
const isLoadingReview = ref(true)
const isTogglingReview = ref(false)
const reviewLoadError = ref('')
const reviewToggleError = ref('')
const showReviewGateModal = ref(false)
const pendingReviewOpenState = ref(false)
const reviewGateSuccessMsg = ref('')
let reviewGateSuccessTimer = null

const canSeeAnswerKey = computed(() => canViewAsTeacher.value || isReviewOpen.value)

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

// Teacher Grader UI State
const selectedStudentId = ref('')
const searchQuery = ref('')
const showClassTable = ref(true)
const draftPart1 = ref(0)
const draftPart2 = ref(0)
const manualOverride = ref(false)
const draftNetOverride = ref(0)
const draftNote = ref('')
const isSavingGrade = ref(false)
const saveStatus = ref('idle')
const saveErrorMsg = ref('')
const showSaveConfirmModal = ref(false)

const filteredStudents = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return enrolledStudents.value
  return enrolledStudents.value.filter((s) => {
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
  return gradesStore.value?.[`${props.courseId}_${studentId}`] || null
}

const isStudentGraded = (studentId) => {
  const rec = getStudentRecord(studentId)
  if (!rec) return false
  const bd = rec.assignments?.[breakdownKey]
  if (bd && typeof bd === 'object' && bd.gradedAt) return true
  return Number(rec.midterm || 0) > 0
}

const clampScore20 = (val) => {
  const n = Number(val)
  if (!Number.isFinite(n)) return 0
  return Math.min(MAX_MIDTERM, Math.max(0, Math.round(n * 10) / 10))
}

const computedAutoNet = computed(() => {
  const avg = (clampScore20(draftPart1.value) + clampScore20(draftPart2.value)) / 2
  return Math.min(MAX_MIDTERM, Math.max(0, Math.round(avg * 10) / 10))
})

const effectiveDraftNet = computed(() => {
  return manualOverride.value ? clampScore20(draftNetOverride.value) : computedAutoNet.value
})

const loadDraftForStudent = (studentId) => {
  saveStatus.value = 'idle'
  saveErrorMsg.value = ''
  if (!studentId) {
    draftPart1.value = 0
    draftPart2.value = 0
    manualOverride.value = false
    draftNetOverride.value = 0
    draftNote.value = ''
    return
  }

  const rec = getStudentRecord(studentId)
  const bd = rec?.assignments?.[breakdownKey]
  if (bd && typeof bd === 'object') {
    draftPart1.value = bd.part1 !== undefined && bd.part1 !== null ? clampScore20(bd.part1) : 0
    draftPart2.value = bd.part2 !== undefined && bd.part2 !== null ? clampScore20(bd.part2) : 0
    manualOverride.value = Boolean(bd.manualOverride)
    const fallbackFinal = rec?.midterm !== undefined ? clampScore20(rec.midterm) : 0
    draftNetOverride.value = bd.finalScore !== undefined ? clampScore20(bd.finalScore) : fallbackFinal
    draftNote.value = String(bd.note || '')
  } else if (rec && Number(rec.midterm || 0) > 0) {
    const existing = clampScore20(rec.midterm)
    draftPart1.value = existing
    draftPart2.value = existing
    manualOverride.value = true
    draftNetOverride.value = existing
    draftNote.value = ''
  } else {
    draftPart1.value = 0
    draftPart2.value = 0
    manualOverride.value = false
    draftNetOverride.value = 0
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

const onPartInput = (partKey, rawVal) => {
  const clean = clampScore20(rawVal)
  if (partKey === 1) draftPart1.value = clean
  else draftPart2.value = clean
  if (!manualOverride.value) {
    draftNetOverride.value = computedAutoNet.value
  }
  saveStatus.value = 'idle'
}

const onNetOverrideInput = (rawVal) => {
  manualOverride.value = true
  draftNetOverride.value = clampScore20(rawVal)
  saveStatus.value = 'idle'
}

const resetDraftForm = () => {
  draftPart1.value = 0
  draftPart2.value = 0
  manualOverride.value = false
  draftNetOverride.value = 0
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

const requestSaveStudentScore = () => {
  const sId = selectedStudentId.value
  if (!canGrade.value || !sId || isSavingGrade.value) return
  saveErrorMsg.value = ''
  saveStatus.value = 'idle'
  showSaveConfirmModal.value = true
}

const cancelSaveConfirmModal = () => {
  if (isSavingGrade.value) return
  showSaveConfirmModal.value = false
}

const handleSaveStudentScore = async () => {
  const sId = selectedStudentId.value
  if (!canGrade.value || !sId) return

  isSavingGrade.value = true
  saveStatus.value = 'idle'
  saveErrorMsg.value = ''

  const p1 = clampScore20(draftPart1.value)
  const p2 = clampScore20(draftPart2.value)
  const finalVal = effectiveDraftNet.value

  const breakdownData = {
    part1: p1,
    part2: p2,
    manualOverride: Boolean(manualOverride.value),
    finalScore: finalVal,
    note: draftNote.value.trim(),
    gradedAt: new Date().toISOString(),
    gradedBy: authUser.value?.name || authUser.value?.studentId || 'teacher'
  }

  const res = await saveMidtermBreakdown(props.courseId, sId, breakdownKey, breakdownData, finalVal)
  isSavingGrade.value = false

  if (res.ok) {
    saveStatus.value = 'saved'
    showSaveConfirmModal.value = false
  } else {
    saveStatus.value = 'error'
    saveErrorMsg.value = res.error || 'ไม่สามารถเชื่อมต่อฐานข้อมูลได้ (บันทึกในเครื่องแล้ว)'
  }
}

// Classroom Summary & Stats
const classroomRows = computed(() => {
  return enrolledStudents.value.map((s, idx) => {
    const sId = s.studentId || s.id
    const rec = getStudentRecord(sId)
    const bd = rec?.assignments?.[breakdownKey]
    const graded = isStudentGraded(sId)
    const hasParts = bd && (bd.part1 !== undefined || bd.part2 !== undefined)
    const part1Val = hasParts ? clampScore20(bd.part1 ?? 0) : null
    const part2Val = hasParts ? clampScore20(bd.part2 ?? 0) : null
    const finalMid = rec?.midterm !== undefined ? clampScore20(rec.midterm) : 0
    const noteText = String(bd?.note || '').trim()

    return {
      index: idx + 1,
      student: s,
      studentId: sId,
      name: s.name || '-',
      classroom: s.classroom || courseMeta.value.classroom,
      part1: part1Val,
      part2: part2Val,
      manualOverride: Boolean(bd?.manualOverride),
      finalMidterm: finalMid,
      noteText,
      graded
    }
  })
})

const classStats = computed(() => {
  const gradedScores = classroomRows.value.filter((r) => r.graded).map((r) => r.finalMidterm)
  const gradedCount = gradedScores.length
  const avg = gradedCount > 0
    ? (gradedScores.reduce((a, b) => a + b, 0) / gradedCount).toFixed(2)
    : '0.00'
  const max = gradedCount > 0 ? String(Math.max(...gradedScores)) : '0'
  const min = gradedCount > 0 ? String(Math.min(...gradedScores)) : '0'
  return {
    totalCount: classroomRows.value.length,
    gradedCount,
    avg,
    max,
    min
  }
})

// Student Personal Score Computed (Always shown in Section 1)
const myStudentSummary = computed(() => {
  const sId = activeStudentId.value
  const rec = getStudentRecord(sId)
  const bd = rec?.assignments?.[breakdownKey]
  const graded = isStudentGraded(sId)
  const hasParts = bd && (bd.part1 !== undefined || bd.part2 !== undefined)
  const finalScore = rec?.midterm !== undefined ? clampScore20(rec.midterm) : 0
  const percent = Math.min(100, Math.round((finalScore / MAX_MIDTERM) * 100))

  return {
    graded,
    finalScore,
    percent,
    part1: hasParts ? clampScore20(bd.part1 ?? 0) : null,
    part2: hasParts ? clampScore20(bd.part2 ?? 0) : null,
    note: String(bd?.note || '').trim(),
    passed: graded && finalScore >= 10
  }
})

// Official 2-Page Report Export (DOCX & PDF)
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
  docTitle: 'แบบบันทึกผลคะแนนสอบกลางภาคเรียน',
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
  const rows = classroomRows.value.map((r) => {
    let breakdownText = 'ยังไม่ได้รับการประเมิน'
    if (r.graded) {
      if (r.part1 !== null && r.part2 !== null && !r.manualOverride) {
        breakdownText = `ตอนที่ 1 ได้ ${r.part1}/20 คะแนน และตอนที่ 2 ได้ ${r.part2}/20 คะแนน`
      } else if (r.part1 !== null && r.part2 !== null) {
        breakdownText = `ตอนที่ 1 ได้ ${r.part1}/20 และตอนที่ 2 ได้ ${r.part2}/20 (ปรับคะแนนสุทธิ ${r.finalMidterm} คะแนน)`
      } else {
        breakdownText = 'บันทึกคะแนนรวมโดยตรง'
      }
    }

    return {
      index: r.index,
      studentId: r.studentId,
      name: r.name,
      breakdownText,
      finalScore: r.finalMidterm,
      finalScoreText: r.graded ? String(r.finalMidterm) : '-',
      noteText: r.noteText,
      aiDetected: false,
      graded: r.graded
    }
  })

  return {
    ...reportMeta.value,
    courseCode: courseMeta.value.courseCode,
    courseName: courseMeta.value.courseName,
    classroom: enrolledStudents.value[0]?.classroom || courseMeta.value.classroom,
    maxScore: MAX_MIDTERM,
    rows,
    stats: classStats.value
  }
})

const handleDownloadDocx = () => {
  exportMidtermDocx(exportReportPayload.value)
}

const handlePrintPdf = () => {
  exportMidtermPdf(exportReportPayload.value)
}

// Section 2 Answer Key Filter & Projector Step-by-Step Reveal
const partFilter = ref('all') // 'all' | 'part1' | 'part2'
const revealedMap = ref({})
const copiedId = ref('')

const isItemRevealed = (id) => {
  if (revealedMap.value[id] === undefined) return true
  return Boolean(revealedMap.value[id])
}

const toggleItemReveal = (id) => {
  revealedMap.value = {
    ...revealedMap.value,
    [id]: !isItemRevealed(id)
  }
}

const getAllRevealableIds = () => {
  const key = answerKey.value
  if (!key) return []
  const ids = []
  if (Array.isArray(key.part1?.schemaTables)) {
    key.part1.schemaTables.forEach((t) => ids.push(`schema-${t.tableName}`))
    ids.push('db-relationships')
  }
  if (Array.isArray(key.part1?.analysisQuestions)) {
    key.part1.analysisQuestions.forEach((q) => ids.push(q.id))
  }
  if (Array.isArray(key.part1?.theoryQuestions)) {
    key.part1.theoryQuestions.forEach((q) => ids.push(q.id))
  }
  if (key.part1?.caseStudyTable) ids.push(key.part1.caseStudyTable.id)
  if (key.part1?.caseStudyInsight) ids.push(key.part1.caseStudyInsight.id)
  if (Array.isArray(key.part2?.questions)) {
    key.part2.questions.forEach((q) => ids.push(q.id))
  }
  return ids
}

const setAllRevealed = (visible) => {
  const next = {}
  getAllRevealableIds().forEach((id) => {
    next[id] = Boolean(visible)
  })
  revealedMap.value = next
}

const copyCode = async (id, codeText) => {
  try {
    await navigator.clipboard.writeText(codeText)
    copiedId.value = id
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = ''
    }, 1800)
  } catch {
    // Fallback silent ignore
  }
}

// Live Field-to-Field SVG Schema Relationship Connectors (Database Course)
const REL_COLORS = ['#059669', '#4f46e5', '#d97706']
const schemaGridRef = ref(null)
const connectorPaths = ref([])
const activeRelOrder = ref(null)
let schemaResizeObserver = null

const parseSideToken = (text) => {
  const clean = String(text || '')
    .replace(/\((PK|FK)\)/gi, '')
    .trim()
  const dotIdx = clean.indexOf('.')
  if (dotIdx === -1) return { table: '', field: '' }
  return {
    table: clean.slice(0, dotIdx).trim(),
    field: clean.slice(dotIdx + 1).trim()
  }
}

const normalizedRelationships = computed(() => {
  const raw = answerKey.value?.part1?.relationships
  if (!Array.isArray(raw)) return []
  return raw.map((rel, idx) => {
    const parsedFrom = parseSideToken(rel.pkSide)
    const parsedTo = parseSideToken(rel.fkSide)
    const fromTable = rel.fromTable || parsedFrom.table
    const fromField = rel.fromField || parsedFrom.field
    const toTable = rel.toTable || parsedTo.table
    const toField = rel.toField || parsedTo.field
    const order = Number(rel.order || idx + 1)
    return {
      ...rel,
      order,
      fromTable,
      fromField,
      toTable,
      toField,
      color: rel.color || REL_COLORS[idx % REL_COLORS.length],
      routeSide: rel.routeSide || (order === 2 ? 'right' : 'center')
    }
  })
})

const getFieldLinks = (tableName, fieldName) => {
  return normalizedRelationships.value
    .filter(
      (r) =>
        (r.fromTable === tableName && r.fromField === fieldName) ||
        (r.toTable === tableName && r.toField === fieldName)
    )
    .map((r) => ({
      order: r.order,
      color: r.color,
      role: r.fromTable === tableName && r.fromField === fieldName ? 'PK' : 'FK',
      targetLabel:
        r.fromTable === tableName && r.fromField === fieldName
          ? `${r.toTable}.${r.toField}`
          : `${r.fromTable}.${r.fromField}`
    }))
}

const isFieldHighlighted = (tableName, fieldName) => {
  if (activeRelOrder.value === null) return false
  return getFieldLinks(tableName, fieldName).some((l) => l.order === activeRelOrder.value)
}

const toggleActiveRel = (order) => {
  activeRelOrder.value = activeRelOrder.value === order ? null : order
}

const computeSchemaConnectors = async () => {
  await nextTick()
  const container = schemaGridRef.value
  const rels = normalizedRelationships.value
  if (!container || rels.length === 0) {
    connectorPaths.value = []
    return
  }

  const baseRect = container.getBoundingClientRect()
  if (!baseRect || baseRect.width === 0) {
    connectorPaths.value = []
    return
  }

  const paths = []
  for (const rel of rels) {
    if (!rel.fromTable || !rel.fromField || !rel.toTable || !rel.toField) continue
    const fromEl = container.querySelector(`[data-field-node="${rel.fromTable}.${rel.fromField}"]`)
    const toEl = container.querySelector(`[data-field-node="${rel.toTable}.${rel.toField}"]`)
    if (!fromEl || !toEl) continue

    const fromRect = fromEl.getBoundingClientRect()
    const toRect = toEl.getBoundingClientRect()
    if (fromRect.width === 0 || fromRect.height === 0 || toRect.width === 0 || toRect.height === 0) {
      continue
    }

    const y1 = fromRect.top - baseRect.top + fromRect.height / 2
    const y2 = toRect.top - baseRect.top + toRect.height / 2

    if (rel.routeSide === 'right') {
      const x1 = fromRect.right - baseRect.left
      const x2 = toRect.right - baseRect.left
      const laneX = Math.max(x1, x2) + 46
      const dir = y2 >= y1 ? 1 : -1
      const r = Math.min(14, Math.abs(y2 - y1) / 2)
      const d = `M ${x1} ${y1} L ${laneX - r} ${y1} Q ${laneX} ${y1} ${laneX} ${y1 + dir * r} L ${laneX} ${y2 - dir * r} Q ${laneX} ${y2} ${laneX - r} ${y2} L ${x2} ${y2}`
      const crowD = `M ${x2 + 12} ${y2 - 7} L ${x2} ${y2} L ${x2 + 12} ${y2 + 7} M ${x2} ${y2} L ${x2 + 14} ${y2}`
      paths.push({
        order: rel.order,
        color: rel.color,
        d,
        crowD,
        x1,
        y1,
        x2,
        y2,
        labelX: laneX,
        labelY: (y1 + y2) / 2,
        onePos: { x: x1 + 14, y: y1 - 8 },
        manyPos: { x: x2 + 20, y: y2 - 10 },
        pillText: `#${rel.order}  1:N`
      })
    } else {
      const x1 = fromRect.right - baseRect.left
      const x2 = toRect.left - baseRect.left
      const midX = (x1 + x2) / 2
      const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`
      const crowD = `M ${x2 - 12} ${y2 - 7} L ${x2} ${y2} L ${x2 - 12} ${y2 + 7} M ${x2} ${y2} L ${x2 - 14} ${y2}`
      paths.push({
        order: rel.order,
        color: rel.color,
        d,
        crowD,
        x1,
        y1,
        x2,
        y2,
        labelX: midX,
        labelY: (y1 + y2) / 2,
        onePos: { x: x1 + 14, y: y1 - 8 },
        manyPos: { x: x2 - 20, y: y2 - 10 },
        pillText: `#${rel.order}  1:N`
      })
    }
  }

  connectorPaths.value = paths
}

watch([answerKey, revealedMap, partFilter, isReviewOpen], () => {
  computeSchemaConnectors()
}, { deep: true })

watch(schemaGridRef, (el) => {
  if (schemaResizeObserver) {
    schemaResizeObserver.disconnect()
    schemaResizeObserver = null
  }
  if (el && typeof ResizeObserver !== 'undefined') {
    schemaResizeObserver = new ResizeObserver(() => {
      computeSchemaConnectors()
    })
    schemaResizeObserver.observe(el)
    computeSchemaConnectors()
  }
})

// API Fetch & Exam Gate Control
const fetchReviewData = async ({ silent = false } = {}) => {
  if (!silent) {
    isLoadingReview.value = true
    reviewLoadError.value = ''
  }

  try {
    const res = await fetch(`${API_BASE_URL}/exam-review/${props.courseId}/midterm?_t=${Date.now()}`, {
      headers: getAuthHeaders()
    })
    const data = await res.json().catch(() => ({}))

    if (res.status === 401) {
      reviewLoadError.value = data?.message || 'กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูเฉลยข้อสอบ'
      answerKey.value = null
      return
    }

    if (!res.ok || !data?.success) {
      if (!silent) {
        reviewLoadError.value = data?.message || 'ไม่สามารถตรวจสอบสถานะการเปิดเฉลยข้อสอบได้'
      }
      return
    }

    reviewLoadError.value = ''
    isReviewOpen.value = Boolean(data.isOpen)
    reviewOpenedAt.value = data.openedAt || null
    reviewClosedAt.value = data.closedAt || null
    reviewUpdatedBy.value = data.updatedBy || ''
    answerKey.value = data.answerKey || null
  } catch {
    if (!silent) {
      reviewLoadError.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เฉลยข้อสอบได้'
    }
  } finally {
    if (!silent) {
      isLoadingReview.value = false
    }
  }
}

const toggleReviewVisibility = async (nextOpen) => {
  if (!canGrade.value || isTogglingReview.value) return false
  isTogglingReview.value = true
  reviewToggleError.value = ''

  try {
    const res = await fetch(`${API_BASE_URL}/exam-review/${props.courseId}/midterm/status`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ isOpen: nextOpen })
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data?.success) {
      reviewToggleError.value = data?.message || 'ไม่สามารถเปลี่ยนสถานะการเปิดเฉลยได้'
      return false
    }

    isReviewOpen.value = Boolean(data.isOpen)
    reviewOpenedAt.value = data.openedAt || null
    reviewClosedAt.value = data.closedAt || null
    reviewUpdatedBy.value = data.updatedBy || ''
    if (data.answerKey) {
      answerKey.value = data.answerKey
    }
    return true
  } catch {
    reviewToggleError.value = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่ออัปเดตสถานะการเปิดเฉลยได้'
    return false
  } finally {
    isTogglingReview.value = false
  }
}

const requestReviewVisibilityChange = (targetOpen) => {
  const nextOpen = Boolean(targetOpen)
  if (!canGrade.value || isTogglingReview.value || isReviewOpen.value === nextOpen) return
  reviewToggleError.value = ''
  pendingReviewOpenState.value = nextOpen
  showReviewGateModal.value = true
}

const cancelReviewVisibilityModal = () => {
  if (isTogglingReview.value) return
  showReviewGateModal.value = false
  reviewToggleError.value = ''
}

const confirmReviewVisibilityChange = async () => {
  const targetOpen = pendingReviewOpenState.value
  const ok = await toggleReviewVisibility(targetOpen)
  if (!ok) return

  showReviewGateModal.value = false
  reviewGateSuccessMsg.value = targetOpen
    ? 'เปิดเฉลยข้อสอบให้นักศึกษาดูเรียบร้อยแล้ว'
    : 'ปิดและล็อกเฉลยข้อสอบเรียบร้อยแล้ว'

  if (reviewGateSuccessTimer) {
    clearTimeout(reviewGateSuccessTimer)
  }
  reviewGateSuccessTimer = setTimeout(() => {
    reviewGateSuccessMsg.value = ''
    reviewGateSuccessTimer = null
  }, 5000)
}

let pollTimer = null
let pollTick = 0

onMounted(async () => {
  try {
    const tasks = [fetchReviewData(), fetchGrades(props.courseId)]
    if (studentsList.value.length === 0) {
      tasks.push(fetchStudents())
    }
    await Promise.all(tasks)
  } finally {
    if (canGrade.value && selectedStudentId.value) {
      loadDraftForStudent(selectedStudentId.value)
    }
  }

  if (!canViewAsTeacher.value) {
    pollTimer = setInterval(() => {
      pollTick += 1
      if (!isReviewOpen.value || pollTick % 3 === 0) {
        fetchReviewData({ silent: true })
      }
      if (pollTick % 2 === 0) {
        fetchGrades(props.courseId)
      }
    }, 6000)
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', computeSchemaConnectors)
  }
  computeSchemaConnectors()
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', computeSchemaConnectors)
  }
  if (schemaResizeObserver) {
    schemaResizeObserver.disconnect()
    schemaResizeObserver = null
  }
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
  if (reviewGateSuccessTimer) {
    clearTimeout(reviewGateSuccessTimer)
    reviewGateSuccessTimer = null
  }
})
</script>

<template>
  <div class="w-full space-y-8 pb-14 px-4 md:px-8">

    <!-- =================================================================== -->
    <!-- TOP NAVIGATION & HEADER BANNER                                      -->
    <!-- =================================================================== -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 border shadow-sm relative overflow-hidden"
      :class="courseMeta.accent === 'emerald' ? 'border-emerald-200' : 'border-sky-200'">
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none"
        :class="courseMeta.accent === 'emerald' ? 'text-emerald-600' : 'text-sky-600'">
        <Database v-if="courseMeta.accent === 'emerald'" class="w-64 h-64 -translate-y-10 translate-x-10" />
        <BarChart3 v-else class="w-64 h-64 -translate-y-10 translate-x-10" />
      </div>

      <div class="relative z-10 max-w-5xl space-y-4">
        <button type="button" @click="router.push(`/course/${courseMeta.courseCode}`)"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold hover:underline cursor-pointer"
          :class="courseMeta.accent === 'emerald' ? 'text-emerald-700' : 'text-sky-700'">
          <ChevronLeft class="w-4 h-4" />
          <span>กลับหน้ารวมบทเรียนรายวิชา {{ courseMeta.courseCode }}</span>
        </button>

        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-full text-xs sm:text-sm border border-amber-200 inline-flex items-center gap-1.5">
            <Star class="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>สอบกลางภาค • ประกาศผลคะแนนและเฉลย</span>
          </span>
          <span class="px-3 py-1 bg-slate-900 text-white font-bold rounded-full text-xs">
            {{ courseMeta.courseCode }} • {{ courseMeta.classroom }}
          </span>
          <span class="px-3 py-1 bg-indigo-50 text-indigo-800 font-bold rounded-full text-xs border border-indigo-200">
            คะแนนกลางภาคเต็ม 20 คะแนน
          </span>
        </div>

        <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 leading-tight">
          ผลคะแนนและเฉลยข้อสอบกลางภาค: {{ courseMeta.courseName }}
        </h1>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
          {{ courseMeta.examModeLabel }} — แสดงผลคะแนนสอบกลางภาคเป็นอันดับแรกด้านบน
          ตามด้วยเฉลยและเกณฑ์การให้คะแนนอย่างละเอียดครบทุกข้อด้านล่าง
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div class="rounded-2xl p-3.5 bg-slate-50 border border-slate-200">
            <div class="text-xs font-extrabold text-slate-500 mb-0.5">ส่วนที่ 1</div>
            <div class="text-sm font-black text-slate-900">{{ courseMeta.part1Short }}</div>
            <div class="text-xs text-slate-600 mt-0.5">คิดคะแนนเต็ม 20 คะแนน</div>
          </div>
          <div class="rounded-2xl p-3.5 bg-slate-50 border border-slate-200">
            <div class="text-xs font-extrabold text-slate-500 mb-0.5">ส่วนที่ 2</div>
            <div class="text-sm font-black text-slate-900">{{ courseMeta.part2Short }}</div>
            <div class="text-xs text-slate-600 mt-0.5">คิดคะแนนเต็ม 20 คะแนน</div>
          </div>
          <div class="rounded-2xl p-3.5 bg-indigo-50 border border-indigo-200">
            <div class="text-xs font-extrabold text-indigo-700 mb-0.5">คะแนนสุทธิกลางภาค</div>
            <div class="text-sm font-black text-indigo-950">เฉลี่ยรวมทั้ง 2 ส่วน = เต็ม 20 คะแนน</div>
            <div class="text-xs text-indigo-700 mt-0.5">ซิงค์ลงสมุดพกและใบรายงานผลอัตโนมัติ</div>
          </div>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- DARK COMMAND CONSOLE (Teacher Only: Control Answer Key Visibility)  -->
    <!-- =================================================================== -->
    <div v-if="canGrade"
      class="rounded-3xl border-2 shadow-xl overflow-hidden relative transition-all"
      :class="isReviewOpen
        ? 'bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-emerald-400/80 shadow-emerald-900/20'
        : 'bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border-amber-400/80 shadow-slate-900/20'">
      <div class="h-1.5 w-full transition-colors"
        :class="isReviewOpen
          ? 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400'
          : 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500'"></div>

      <div class="p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg transition-colors"
            :class="isReviewOpen
              ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
              : 'bg-amber-400 text-slate-950 shadow-amber-500/30'">
            <Unlock v-if="isReviewOpen" class="w-6 h-6" />
            <Lock v-else class="w-6 h-6" />
          </div>

          <div class="space-y-1">
            <div class="text-[11px] font-black uppercase tracking-widest"
              :class="isReviewOpen ? 'text-emerald-300' : 'text-amber-300'">
              PROCTOR CONTROL • ศูนย์ควบคุมการเปิดเฉลยข้อสอบ
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <h2 class="text-lg sm:text-xl font-black text-white">
                ควบคุมสิทธิ์การเข้าดูเฉลยข้อสอบ (Answer Key Control)
              </h2>
              <span v-if="isReviewOpen"
                class="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-400/20 text-emerald-300 border border-emerald-400/50 inline-flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>เปิดเฉลยให้นักศึกษาดูแล้ว</span>
              </span>
              <span v-else
                class="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400/20 text-amber-300 border border-amber-400/50 inline-flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>ล็อกเฉลยอยู่ (เห็นเฉพาะคะแนน)</span>
              </span>
            </div>

            <p class="text-xs sm:text-sm text-slate-300">
              นักศึกษาดูผลคะแนนของตัวเองได้ตลอดเวลา แต่จะเห็นเฉลยข้อสอบด้านล่างเฉพาะเมื่อครูเปิดสิทธิ์เท่านั้น
            </p>
          </div>
        </div>

        <div
          class="inline-flex p-1.5 rounded-2xl bg-slate-950/75 border border-white/15 shadow-inner self-start xl:self-center shrink-0 gap-1">
          <button type="button" @click="requestReviewVisibilityChange(false)" :disabled="!isReviewOpen || isTogglingReview"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-all"
            :class="!isReviewOpen
              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30 cursor-default'
              : 'text-slate-200 hover:bg-rose-600 hover:text-white cursor-pointer disabled:opacity-60'">
            <Lock class="w-4 h-4" />
            <span>ล็อกเฉลย</span>
          </button>

          <button type="button" @click="requestReviewVisibilityChange(true)" :disabled="isReviewOpen || isTogglingReview"
            class="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-all"
            :class="isReviewOpen
              ? 'bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30 cursor-default'
              : 'text-slate-200 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer disabled:opacity-60'">
            <Unlock class="w-4 h-4" />
            <span>เปิดเฉลย</span>
          </button>
        </div>
      </div>

      <div
        class="px-5 sm:px-6 py-3.5 bg-black/30 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center gap-1.5"
            :class="isReviewOpen
              ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
              : 'bg-amber-500/20 text-amber-200 border-amber-400/30'">
            <span>สิทธิ์นักศึกษา:</span>
            <strong class="font-extrabold">{{ isReviewOpen ? 'ดูคะแนน + เห็นเฉลยครบทุกข้อ' : 'ดูได้เฉพาะผลคะแนน (ซ่อนเฉลย)' }}</strong>
          </span>

          <span
            class="px-2.5 py-1 rounded-lg bg-white/10 text-white border border-white/15 font-semibold inline-flex items-center gap-1.5">
            <span>ผู้เรียนในรายวิชา:</span>
            <strong class="font-extrabold">{{ enrolledStudents.length }} คน</strong>
          </span>

          <span class="inline-flex items-center gap-1.5 text-slate-200 font-semibold px-1">
            <Clock class="w-3.5 h-3.5 text-slate-300" />
            <template v-if="isReviewOpen && reviewOpenedAt">
              <span>เปิดเฉลยเมื่อ {{ formatGateTime(reviewOpenedAt) }}{{ reviewUpdatedBy ? ` โดย ${reviewUpdatedBy}` : '' }}</span>
            </template>
            <template v-else-if="!isReviewOpen && reviewClosedAt">
              <span>ปิดเฉลยล่าสุด {{ formatGateTime(reviewClosedAt) }}{{ reviewUpdatedBy ? ` โดย ${reviewUpdatedBy}` : '' }}</span>
            </template>
            <template v-else>
              <span>ยังไม่เคยเปิดเฉลย</span>
            </template>
          </span>
        </div>

        <div>
          <span v-if="reviewGateSuccessMsg"
            class="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 px-3 py-1 rounded-lg font-bold">
            <CheckCircle2 class="w-4 h-4 text-emerald-300" />
            <span>{{ reviewGateSuccessMsg }}</span>
          </span>
          <span v-else class="text-slate-300">
            กดสลับสถานะด้านบนเพื่อยืนยันก่อนเปิดหรือปิดเฉลย
          </span>
        </div>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- SECTION 1 : ผลคะแนนสอบกลางภาค (SCORES FIRST!)                      -->
    <!-- =================================================================== -->
    <section class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="px-3.5 py-1 rounded-full text-xs font-black bg-indigo-600 text-white shadow-2xs">
            ส่วนที่ 1 : ผลคะแนนสอบกลางภาค
          </span>
          <h2 class="text-lg sm:text-xl font-black text-slate-900">
            {{ canGrade ? 'บันทึกและสรุปผลคะแนนสอบกลางภาคทั้งห้อง' : 'ผลคะแนนสอบกลางภาคของคุณ' }}
          </h2>
        </div>
      </div>

      <!-- 1A: STUDENT PERSONAL SCORE CARD -->
      <div v-if="!canGrade" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div class="flex items-center gap-4">
            <div class="p-4 rounded-2xl shrink-0"
              :class="myStudentSummary.graded ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'">
              <Trophy class="w-8 h-8" />
            </div>
            <div class="space-y-1">
              <p class="text-xs font-bold text-slate-500">
                รหัสนักศึกษา {{ authUser?.studentId }} • {{ courseMeta.courseCode }} {{ courseMeta.courseName }}
              </p>
              <h3 class="text-xl sm:text-2xl font-black text-slate-900">
                {{ authUser?.name }}
              </h3>
              <div class="flex flex-wrap items-center gap-2 pt-0.5">
                <span v-if="myStudentSummary.graded"
                  class="px-2.5 py-0.5 rounded-full text-xs font-extrabold border"
                  :class="myStudentSummary.passed
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'">
                  {{ myStudentSummary.passed ? 'ประกาศผลคะแนนแล้ว (ผ่านเกณฑ์ 50%)' : 'ประกาศผลคะแนนแล้ว' }}
                </span>
                <span v-else
                  class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
                  รอประกาศผลคะแนนจากครูผู้สอน
                </span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 self-start md:self-center">
            <div class="text-right">
              <span class="block text-xs font-bold text-slate-500">คะแนนสอบกลางภาคสุทธิ</span>
              <div v-if="myStudentSummary.graded" class="text-3xl sm:text-4xl font-black text-emerald-700">
                {{ myStudentSummary.finalScore }}
                <span class="text-base font-bold text-slate-500">/ 20</span>
              </div>
              <div v-else class="text-xl font-black text-slate-400">
                รอตรวจให้คะแนน
              </div>
            </div>
          </div>
        </div>

        <!-- Score Progress Bar & Part Breakdown -->
        <div v-if="myStudentSummary.graded" class="space-y-4 pt-2 border-t border-slate-100">
          <div class="space-y-1.5">
            <div class="flex justify-between text-xs font-bold text-slate-600">
              <span>ร้อยละคะแนนที่ได้</span>
              <span>{{ myStudentSummary.percent }}%</span>
            </div>
            <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500"
                :class="myStudentSummary.passed ? 'bg-emerald-500' : 'bg-amber-500'"
                :style="{ width: `${myStudentSummary.percent}%` }"></div>
            </div>
          </div>

          <div v-if="myStudentSummary.part1 !== null || myStudentSummary.part2 !== null"
            class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-slate-500">คะแนนตอนที่ 1</div>
                <div class="text-sm font-black text-slate-800">{{ courseMeta.part1Short }}</div>
              </div>
              <div class="text-xl font-black text-indigo-700">{{ myStudentSummary.part1 ?? 0 }} / 20</div>
            </div>
            <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-slate-500">คะแนนตอนที่ 2</div>
                <div class="text-sm font-black text-slate-800">{{ courseMeta.part2Short }}</div>
              </div>
              <div class="text-xl font-black text-indigo-700">{{ myStudentSummary.part2 ?? 0 }} / 20</div>
            </div>
          </div>

          <div v-if="myStudentSummary.note"
            class="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900">
            <strong>หมายเหตุจากครูผู้สอน:</strong> {{ myStudentSummary.note }}
          </div>
        </div>
      </div>

      <!-- 1B: TEACHER SCORE MANAGER & CLASSROOM TABLE -->
      <div v-else class="space-y-4">
        <!-- Classroom KPI Strip + Action Buttons -->
        <div class="bg-white rounded-3xl border border-indigo-200 shadow-sm p-5 sm:p-6 space-y-5">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
              <div class="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-2.5">
                <span class="block text-[11px] font-bold text-slate-500">ตรวจแล้ว</span>
                <span class="text-lg font-black text-slate-900">{{ classStats.gradedCount }} / {{ classStats.totalCount }} คน</span>
              </div>
              <div class="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-2.5">
                <span class="block text-[11px] font-bold text-indigo-700">คะแนนเฉลี่ย</span>
                <span class="text-lg font-black text-indigo-950">{{ classStats.avg }} / 20</span>
              </div>
              <div class="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5">
                <span class="block text-[11px] font-bold text-emerald-700">คะแนนสูงสุด</span>
                <span class="text-lg font-black text-emerald-900">{{ classStats.max }}</span>
              </div>
              <div class="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5">
                <span class="block text-[11px] font-bold text-amber-800">คะแนนต่ำสุด</span>
                <span class="text-lg font-black text-amber-950">{{ classStats.min }}</span>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2 shrink-0">
              <button type="button" @click="showClassTable = !showClassTable"
                class="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                <Users class="w-4 h-4" />
                <span>{{ showClassTable ? 'ซ่อนตารางคะแนนทั้งห้อง' : 'แสดงตารางคะแนนทั้งห้อง' }}</span>
              </button>
              <button type="button" @click="router.push(`/ai-exam-grader?courseId=${props.courseId}`)"
                class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
                <Sparkles class="w-4 h-4" />
                <span>AI ตรวจข้อสอบ PDF</span>
              </button>
              <button type="button" @click="showExportModal = true"
                class="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
                <FileText class="w-4 h-4" />
                <span>ออกเอกสาร DOCX / PDF</span>
              </button>
            </div>
          </div>

          <!-- Quick Student Grader Form -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div class="lg:col-span-3">
              <label class="block text-xs font-bold text-slate-600 mb-1">ค้นหารหัส / ชื่อนักศึกษา</label>
              <div class="relative">
                <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input v-model="searchQuery" type="text" placeholder="พิมพ์รหัสหรือชื่อ..."
                  class="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>

            <div class="lg:col-span-5">
              <label class="block text-xs font-bold text-slate-600 mb-1">
                เลือกนักศึกษาที่จะบันทึกคะแนน
                <span v-if="currentStudentIndex >= 0" class="text-indigo-600">
                  (คนที่ {{ currentStudentIndex + 1 }}/{{ enrolledStudents.length }})
                </span>
              </label>
              <div class="flex items-center gap-1.5">
                <button type="button" @click="prevStudent" :disabled="currentStudentIndex <= 0"
                  class="p-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 cursor-pointer">
                  <ChevronLeft class="w-4 h-4 text-slate-700" />
                </button>
                <select v-model="selectedStudentId"
                  class="flex-1 px-3 py-2 text-sm font-bold rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option v-if="filteredStudents.length === 0" value="">ไม่พบรายชื่อนักศึกษา</option>
                  <option v-for="s in filteredStudents" :key="s.studentId || s.id" :value="s.studentId || s.id">
                    {{ s.studentId }} - {{ s.name }} ({{ isStudentGraded(s.studentId || s.id) ? `${getStudentRecord(s.studentId || s.id)?.midterm ?? 0}/20` : 'ยังไม่กรอก' }})
                  </option>
                </select>
                <button type="button" @click="nextStudent"
                  :disabled="currentStudentIndex < 0 || currentStudentIndex >= enrolledStudents.length - 1"
                  class="p-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 cursor-pointer">
                  <ChevronRight class="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>

            <div class="lg:col-span-4 flex flex-wrap items-center justify-start lg:justify-end gap-2">
              <button type="button" @click="resetDraftForm"
                class="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center gap-1 cursor-pointer">
                <RotateCcw class="w-3.5 h-3.5" />
                <span>ล้างค่า</span>
              </button>
              <button type="button" @click="requestSaveStudentScore" :disabled="!selectedStudentId || isSavingGrade"
                class="px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer">
                <Check class="w-4 h-4" />
                <span>{{ isSavingGrade ? 'กำลังบันทึก...' : 'บันทึกคะแนนลงระบบ' }}</span>
              </button>
            </div>
          </div>

          <!-- Score Inputs Row -->
          <div class="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 bg-slate-50 rounded-2xl p-4 border border-slate-200">
            <div class="md:col-span-3">
              <label class="block text-xs font-bold text-slate-700 mb-1">คะแนนตอนที่ 1 (เต็ม 20)</label>
              <input type="number" :value="draftPart1" min="0" max="20" step="0.5"
                @input="onPartInput(1, $event.target.value)"
                class="w-full px-3 py-2 text-sm font-black text-center rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div class="md:col-span-3">
              <label class="block text-xs font-bold text-slate-700 mb-1">คะแนนตอนที่ 2 (เต็ม 20)</label>
              <input type="number" :value="draftPart2" min="0" max="20" step="0.5"
                @input="onPartInput(2, $event.target.value)"
                class="w-full px-3 py-2 text-sm font-black text-center rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div class="md:col-span-3">
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-bold text-emerald-800">คะแนนสุทธิ (เต็ม 20)</label>
                <button v-if="manualOverride" type="button"
                  @click="manualOverride = false; draftNetOverride = computedAutoNet"
                  class="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer">
                  ใช้ค่าเฉลี่ย ({{ computedAutoNet }})
                </button>
              </div>
              <input type="number" :value="effectiveDraftNet" min="0" max="20" step="0.5"
                @input="onNetOverrideInput($event.target.value)"
                class="w-full px-3 py-2 text-sm font-black text-center rounded-xl border-2 border-emerald-400 bg-emerald-50 text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>

            <div class="md:col-span-3">
              <label class="block text-xs font-bold text-slate-700 mb-1">หมายเหตุถึงนักศึกษา (ถ้ามี)</label>
              <input v-model="draftNote" type="text" placeholder="เช่น ตรวจทวนแล้ว..."
                class="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          <div v-if="saveStatus === 'saved'" class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <CheckCircle2 class="w-4 h-4 text-emerald-600" />
            <span>บันทึกคะแนนกลางภาคของ {{ activeStudentObj?.name }} ({{ effectiveDraftNet }}/20) เรียบร้อยแล้ว</span>
          </div>
          <div v-else-if="saveStatus === 'error'" class="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
            <AlertTriangle class="w-4 h-4 text-rose-600" />
            <span>{{ saveErrorMsg }}</span>
          </div>
        </div>

        <!-- Classroom Roster Table (Always accessible in Section 1 for Teachers) -->
        <div v-if="showClassTable" class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Award class="w-4 h-4 text-amber-400" />
              <span class="text-sm font-black">ตารางคะแนนสอบกลางภาคทั้งห้อง ({{ courseMeta.courseCode }})</span>
            </div>
            <span class="text-xs text-slate-300">คลิกที่รายชื่อนักศึกษาเพื่อโหลดคะแนนขึ้นไปแก้ไขด้านบน</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th class="py-2.5 px-3 text-center w-12 font-bold">ที่</th>
                  <th class="py-2.5 px-3 font-bold">รหัสนักศึกษา</th>
                  <th class="py-2.5 px-3 font-bold">ชื่อ - นามสกุล</th>
                  <th class="py-2.5 px-3 text-center font-bold">ตอนที่ 1 (/20)</th>
                  <th class="py-2.5 px-3 text-center font-bold">ตอนที่ 2 (/20)</th>
                  <th class="py-2.5 px-3 text-center font-bold">คะแนนสุทธิ (/20)</th>
                  <th class="py-2.5 px-3 text-center font-bold">สถานะ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="row in classroomRows" :key="row.studentId"
                  @click="selectedStudentId = row.studentId"
                  class="hover:bg-indigo-50/70 cursor-pointer transition-colors"
                  :class="row.studentId === selectedStudentId ? 'bg-indigo-50' : ''">
                  <td class="py-2.5 px-3 text-center text-slate-500">{{ row.index }}</td>
                  <td class="py-2.5 px-3 font-bold text-slate-900">{{ row.studentId }}</td>
                  <td class="py-2.5 px-3 font-medium text-slate-800">{{ row.name }}</td>
                  <td class="py-2.5 px-3 text-center text-slate-600">{{ row.part1 !== null ? row.part1 : '-' }}</td>
                  <td class="py-2.5 px-3 text-center text-slate-600">{{ row.part2 !== null ? row.part2 : '-' }}</td>
                  <td class="py-2.5 px-3 text-center font-black"
                    :class="row.graded ? 'text-emerald-700' : 'text-slate-400'">
                    {{ row.graded ? row.finalMidterm : '-' }}
                  </td>
                  <td class="py-2.5 px-3 text-center">
                    <span v-if="row.graded"
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                      ประกาศผลแล้ว
                    </span>
                    <span v-else
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
                      ยังไม่กรอก
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 2 : เฉลยข้อสอบกลางภาคฉบับละเอียด (ANSWER KEY)             -->
    <!-- =================================================================== -->
    <section class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <span class="px-3.5 py-1 rounded-full text-xs font-black bg-amber-600 text-white shadow-2xs">
            ส่วนที่ 2 : เฉลยข้อสอบกลางภาคฉบับละเอียด
          </span>
          <h2 class="text-lg sm:text-xl font-black text-slate-900">
            แนวคำตอบและเกณฑ์การให้คะแนน
          </h2>
        </div>
      </div>

      <!-- Locked / Loading / Error Gate for Students -->
      <div v-if="canViewAsTeacher && reviewLoadError"
        class="bg-rose-50 border border-rose-300 rounded-3xl p-6 text-center space-y-3 shadow-sm">
        <div class="inline-flex p-3 rounded-2xl bg-rose-600 text-white">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <h3 class="text-base sm:text-lg font-black text-rose-900">{{ reviewLoadError }}</h3>
        <button type="button" @click="fetchReviewData()"
          class="px-4 py-2 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-1.5 cursor-pointer">
          <RefreshCw class="w-4 h-4" />
          <span>ลองโหลดใหม่</span>
        </button>
      </div>

      <div v-else-if="!canSeeAnswerKey"
        class="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 sm:p-12 text-center">
        <div v-if="isLoadingReview" class="max-w-md mx-auto space-y-3">
          <div class="inline-flex p-4 rounded-2xl bg-amber-100 text-amber-700">
            <RefreshCw class="w-8 h-8 animate-spin" />
          </div>
          <h3 class="text-lg font-black text-slate-900">กำลังตรวจสอบสถานะการเปิดเฉลย...</h3>
        </div>

        <div v-else-if="reviewLoadError" class="max-w-md mx-auto space-y-4">
          <div class="inline-flex p-4 rounded-2xl bg-rose-100 text-rose-700">
            <AlertTriangle class="w-8 h-8" />
          </div>
          <h3 class="text-lg font-black text-slate-900">{{ reviewLoadError }}</h3>
          <button type="button" @click="fetchReviewData()"
            class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-2 cursor-pointer">
            <RefreshCw class="w-4 h-4" />
            <span>ลองโหลดใหม่</span>
          </button>
        </div>

        <div v-else class="max-w-lg mx-auto space-y-4">
          <div class="inline-flex p-4 rounded-3xl bg-amber-100 text-amber-700 border border-amber-200 shadow-xs">
            <Lock class="w-10 h-10" />
          </div>
          <h3 class="text-xl sm:text-2xl font-black text-slate-900">
            เฉลยข้อสอบกลางภาคยังไม่เปิดให้เข้าดู
          </h3>
          <p class="text-sm text-slate-600 leading-relaxed">
            คุณสามารถตรวจสอบผลคะแนนของตนเองในส่วนที่ 1 ด้านบนได้ทันที
            ส่วนเฉลยข้อสอบฉบับละเอียดจะปรากฏอัตโนมัติเมื่อครูผู้สอนกดเปิดเฉลยในห้องเรียน
          </p>
          <div class="pt-1">
            <button type="button" @click="fetchReviewData()"
              class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-sm inline-flex items-center gap-2 cursor-pointer">
              <RefreshCw class="w-4 h-4" />
              <span>ตรวจสอบสถานะอีกครั้ง</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Unlocked Answer Key Content -->
      <template v-else-if="answerKey">
        <!-- Toolbar: Filter Pills & Presentation Reveal Controls -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-2xs">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-bold text-slate-500 inline-flex items-center gap-1 mr-1">
              <SlidersHorizontal class="w-3.5 h-3.5" />
              <span>แสดงหมวด:</span>
            </span>
            <button type="button" @click="partFilter = 'all'"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors"
              :class="partFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'">
              ทั้งหมด (ส่วนที่ 1 + ส่วนที่ 2)
            </button>
            <button type="button" @click="partFilter = 'part1'"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors"
              :class="partFilter === 'part1' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'">
              เฉพาะส่วนที่ 1
            </button>
            <button type="button" @click="partFilter = 'part2'"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors"
              :class="partFilter === 'part2' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'">
              เฉพาะส่วนที่ 2
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" @click="setAllRevealed(true)"
              class="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1.5 cursor-pointer">
              <Eye class="w-3.5 h-3.5" />
              <span>เปิดเฉลยทุกข้อ</span>
            </button>
            <button type="button" @click="setAllRevealed(false)"
              class="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 inline-flex items-center gap-1.5 cursor-pointer">
              <EyeOff class="w-3.5 h-3.5" />
              <span>ซ่อนคำตอบทุกข้อ (เฉลยทีละข้อ)</span>
            </button>
          </div>
        </div>

        <!-- =============================================================== -->
        <!-- DATABASE COURSE (31901-2007) ANSWER KEY                         -->
        <!-- =============================================================== -->
        <template v-if="courseMeta.courseCode === '31901-2007'">
          <!-- PART 1 -->
          <div v-if="partFilter === 'all' || partFilter === 'part1'" class="space-y-5">
            <div class="rounded-2xl bg-emerald-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base sm:text-lg font-black">{{ answerKey.part1.title }}</h3>
                <p class="text-xs text-emerald-200">
                  คะแนนเต็ม {{ answerKey.part1.maxScore }} คะแนน (จากคะแนนรวม {{ answerKey.part1.rawMaxScore }} คะแนน)
                </p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/20 border border-emerald-300/40">
                4 ตาราง + 3 เส้นความสัมพันธ์ + 2 ข้อวิเคราะห์
              </span>
            </div>

            <!-- Interactive Relationship Legend Bar -->
            <div v-if="normalizedRelationships.length > 0"
              class="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-extrabold text-slate-700 mr-1">
                  เส้นเชื่อมความสัมพันธ์ระหว่างฟิลด์ (คลิกหรือชี้เพื่อเน้นเส้น):
                </span>
                <button v-for="rel in normalizedRelationships" :key="`leg-${rel.order}`"
                  type="button"
                  @click="toggleActiveRel(rel.order)"
                  @mouseenter="activeRelOrder = rel.order"
                  @mouseleave="activeRelOrder = null"
                  class="px-3 py-1 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer"
                  :class="activeRelOrder === rel.order
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" :style="{ backgroundColor: rel.color }"></span>
                  <span>#{{ rel.order }} {{ rel.fromTable }}.{{ rel.fromField }} (PK) -> {{ rel.toTable }}.{{ rel.toField }} (FK)</span>
                </button>
              </div>
              <button v-if="activeRelOrder !== null" type="button" @click="activeRelOrder = null"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer">
                แสดงทุกเส้น
              </button>
            </div>

            <!-- Part 1.1: 4 Schema Design Tables + Live SVG Field-to-Field Connectors -->
            <div ref="schemaGridRef" class="relative xl:pr-24">
              <div class="grid grid-cols-1 xl:grid-cols-2 xl:gap-x-24 gap-y-6 relative z-10">
                <div v-for="tbl in answerKey.part1.schemaTables" :key="tbl.tableName"
                  class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <button type="button" @click="toggleItemReveal(`schema-${tbl.tableName}`)"
                    class="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-100 transition-colors">
                    <span class="text-sm font-black text-slate-900">{{ tbl.label }}</span>
                    <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0">
                      <span>{{ isItemRevealed(`schema-${tbl.tableName}`) ? 'ซ่อนเฉลย' : 'แสดงเฉลย' }}</span>
                      <ChevronUp v-if="isItemRevealed(`schema-${tbl.tableName}`)" class="w-4 h-4" />
                      <ChevronDown v-else class="w-4 h-4" />
                    </span>
                  </button>

                  <div v-if="isItemRevealed(`schema-${tbl.tableName}`)" class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                          <th class="py-2 px-3 font-bold">ชื่อฟิลด์</th>
                          <th class="py-2 px-3 font-bold">ชนิดข้อมูล</th>
                          <th class="py-2 px-3 font-bold">Constraints</th>
                          <th class="py-2 px-3 font-bold">เกณฑ์ตรวจ</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        <tr v-for="col in tbl.columns" :key="col.field"
                          :data-field-node="`${tbl.tableName}.${col.field}`"
                          @mouseenter="getFieldLinks(tbl.tableName, col.field).length ? (activeRelOrder = getFieldLinks(tbl.tableName, col.field)[0].order) : null"
                          @mouseleave="activeRelOrder = null"
                          @click="getFieldLinks(tbl.tableName, col.field).length ? toggleActiveRel(getFieldLinks(tbl.tableName, col.field)[0].order) : null"
                          class="transition-colors"
                          :class="[
                            getFieldLinks(tbl.tableName, col.field).length ? 'cursor-pointer' : '',
                            isFieldHighlighted(tbl.tableName, col.field) ? 'bg-amber-50/90' : ''
                          ]">
                          <td class="py-2.5 px-3 font-mono font-bold text-emerald-800">
                            <div class="flex flex-wrap items-center gap-1.5">
                              <span>{{ col.field }}</span>
                              <span v-for="lnk in getFieldLinks(tbl.tableName, col.field)" :key="`${lnk.order}-${lnk.role}`"
                                class="px-1.5 py-0.5 rounded text-[10px] font-sans font-extrabold text-white leading-none"
                                :style="{ backgroundColor: lnk.color }"
                                :title="`เชื่อมกับ ${lnk.targetLabel}`">
                                {{ lnk.role }} #{{ lnk.order }}
                              </span>
                            </div>
                          </td>
                          <td class="py-2.5 px-3 font-mono text-slate-700">{{ col.dataType }}</td>
                          <td class="py-2.5 px-3 font-semibold text-indigo-700">{{ col.constraints }}</td>
                          <td class="py-2.5 px-3 text-slate-600">{{ col.note }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div v-else class="px-5 py-6 text-center text-xs text-slate-400 font-semibold">
                    ซ่อนคำตอบไว้ — คลิกแถบด้านบนเพื่อเปิดเฉลยตาราง {{ tbl.tableName }}
                  </div>
                </div>
              </div>

              <!-- Live SVG Field-to-Field Connector Overlay (Desktop 2-col view) -->
              <svg v-if="connectorPaths.length > 0"
                class="hidden xl:block absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
                <g v-for="cp in connectorPaths" :key="`svg-${cp.order}`"
                  :style="{ opacity: activeRelOrder === null || activeRelOrder === cp.order ? 1 : 0.2, transition: 'opacity 150ms ease' }">
                  <!-- White Halo Stroke -->
                  <path :d="cp.d" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
                  <!-- Main Colored Path -->
                  <path :d="cp.d" fill="none" :stroke="cp.color" :stroke-width="activeRelOrder === cp.order ? 4 : 3"
                    stroke-linecap="round" stroke-linejoin="round" />
                  <!-- Crow's-Foot Many (N) Endpoint -->
                  <path :d="cp.crowD" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
                  <path :d="cp.crowD" fill="none" :stroke="cp.color" :stroke-width="activeRelOrder === cp.order ? 3.5 : 2.8"
                    stroke-linecap="round" stroke-linejoin="round" />
                  <!-- Origin PK Anchor Dot -->
                  <circle :cx="cp.x1" :cy="cp.y1" r="6" :fill="cp.color" stroke="#ffffff" stroke-width="2" />
                  <!-- Cardinality Endpoint Text (1 / N) -->
                  <text :x="cp.onePos.x" :y="cp.onePos.y" text-anchor="middle" font-size="11" font-weight="800"
                    :fill="cp.color" stroke="#ffffff" stroke-width="3" paint-order="stroke">1</text>
                  <text :x="cp.manyPos.x" :y="cp.manyPos.y" text-anchor="middle" font-size="11" font-weight="800"
                    :fill="cp.color" stroke="#ffffff" stroke-width="3" paint-order="stroke">N</text>
                  <!-- Centered Cardinality Pill -->
                  <g :transform="`translate(${cp.labelX}, ${cp.labelY})`">
                    <rect x="-27" y="-11" width="54" height="22" rx="11" fill="#ffffff" :stroke="cp.color" stroke-width="2" />
                    <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="800" :fill="cp.color">{{ cp.pillText }}</text>
                  </g>
                </g>
              </svg>
            </div>

            <!-- Relationships Table -->
            <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <button type="button" @click="toggleItemReveal('db-relationships')"
                class="w-full px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-100 transition-colors">
                <span class="text-sm font-black text-slate-900">เฉลยการโยงเส้นความสัมพันธ์ข้ามตาราง (4 คะแนน)</span>
                <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700">
                  <span>{{ isItemRevealed('db-relationships') ? 'ซ่อนเฉลย' : 'แสดงเฉลย' }}</span>
                  <ChevronUp v-if="isItemRevealed('db-relationships')" class="w-4 h-4" />
                  <ChevronDown v-else class="w-4 h-4" />
                </span>
              </button>

              <div v-if="isItemRevealed('db-relationships')" class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th class="py-2.5 px-4 text-center w-24 font-bold">เส้นที่</th>
                      <th class="py-2.5 px-4 font-bold">ฝั่ง Primary Key (One)</th>
                      <th class="py-2.5 px-4 text-center font-bold">ความสัมพันธ์</th>
                      <th class="py-2.5 px-4 font-bold">ฝั่ง Foreign Key (Many)</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    <tr v-for="rel in normalizedRelationships" :key="rel.order"
                      @mouseenter="activeRelOrder = rel.order"
                      @mouseleave="activeRelOrder = null"
                      @click="toggleActiveRel(rel.order)"
                      class="cursor-pointer transition-colors"
                      :class="activeRelOrder === rel.order ? 'bg-amber-50' : 'hover:bg-slate-50'">
                      <td class="py-2.5 px-4 text-center font-bold">
                        <span class="inline-flex items-center gap-1.5">
                          <span class="w-2.5 h-2.5 rounded-full inline-block" :style="{ backgroundColor: rel.color }"></span>
                          <span>{{ rel.order }}</span>
                        </span>
                      </td>
                      <td class="py-2.5 px-4 font-mono font-semibold text-emerald-800">{{ rel.pkSide }}</td>
                      <td class="py-2.5 px-4 text-center font-black text-indigo-700">{{ rel.cardinality }}</td>
                      <td class="py-2.5 px-4 font-mono font-semibold text-slate-800">{{ rel.fkSide }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Part 1.2: Analysis Questions -->
            <div class="space-y-3">
              <div v-for="q in answerKey.part1.analysisQuestions" :key="q.id"
                class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <button type="button" @click="toggleItemReveal(q.id)"
                  class="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        วิเคราะห์ข้อ {{ q.order }} ({{ q.points }} คะแนน)
                      </span>
                    </div>
                    <h4 class="text-sm sm:text-base font-black text-slate-900">{{ q.prompt }}</h4>
                  </div>
                  <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0 pt-1">
                    <span>{{ isItemRevealed(q.id) ? 'ซ่อนแนวทาง' : 'ดูแนวทางการตอบ' }}</span>
                    <ChevronUp v-if="isItemRevealed(q.id)" class="w-4 h-4" />
                    <ChevronDown v-else class="w-4 h-4" />
                  </span>
                </button>

                <div v-if="isItemRevealed(q.id)" class="px-5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                  <div class="text-xs font-extrabold text-emerald-800">
                    แนวคำตอบตัวอย่าง (ควรเขียนให้ครอบคลุมประเด็นดังนี้)
                  </div>
                  <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <li v-for="(pt, pIdx) in q.answerPoints" :key="pIdx">{{ pt }}</li>
                  </ul>
                  <div class="text-[11px] text-slate-500 italic">
                    * ข้อเขียนเปิดกว้างให้ใช้สำนวนของตนเองได้ หากครอบคลุมประเด็นสำคัญตามแนวทางด้านบน
                  </div>
                  <div class="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    เกณฑ์ตรวจ: {{ q.rubric }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- PART 2: SQL 14 QUESTIONS -->
          <div v-if="partFilter === 'all' || partFilter === 'part2'" class="space-y-4">
            <div class="rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base sm:text-lg font-black">{{ answerKey.part2.title }}</h3>
                <p class="text-xs text-slate-300">{{ answerKey.part2.introNote }}</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-white/10 border border-white/20">
                14 ข้อคำสั่ง SQL
              </span>
            </div>

            <div class="space-y-3">
              <div v-for="q in answerKey.part2.questions" :key="q.id"
                class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <button type="button" @click="toggleItemReveal(q.id)"
                  class="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer">
                  <div class="space-y-1">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200">
                      ข้อที่ {{ q.order }} ({{ q.points }} คะแนน)
                    </span>
                    <h4 class="text-sm sm:text-base font-black text-slate-900">{{ q.prompt }}</h4>
                  </div>
                  <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0 pt-1">
                    <span>{{ isItemRevealed(q.id) ? 'ซ่อนเฉลย' : 'เปิดเฉลย' }}</span>
                    <ChevronUp v-if="isItemRevealed(q.id)" class="w-4 h-4" />
                    <ChevronDown v-else class="w-4 h-4" />
                  </span>
                </button>

                <div v-if="isItemRevealed(q.id)" class="px-5 pb-4 pt-2 border-t border-slate-100 space-y-3">
                  <div class="relative rounded-xl bg-slate-900 text-emerald-300 p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                    <button type="button" @click="copyCode(q.id, q.code)"
                      class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-sans font-bold inline-flex items-center gap-1 cursor-pointer border border-slate-700">
                      <Check v-if="copiedId === q.id" class="w-3.5 h-3.5 text-emerald-400" />
                      <Copy v-else class="w-3.5 h-3.5" />
                      <span>{{ copiedId === q.id ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
                    </button>
                    <pre class="whitespace-pre-wrap pr-20 leading-relaxed">{{ q.code }}</pre>
                  </div>

                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold">
                      <strong>ผลลัพธ์คาดหวัง:</strong> {{ q.result }}
                    </div>
                  </div>
                  <div class="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <strong>เกณฑ์ตรวจ:</strong> {{ q.rubric }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- =============================================================== -->
        <!-- DATA ANALYSIS COURSE (31901-2012) ANSWER KEY                    -->
        <!-- =============================================================== -->
        <template v-else-if="courseMeta.courseCode === '31901-2012'">
          <!-- PART 1 -->
          <div v-if="partFilter === 'all' || partFilter === 'part1'" class="space-y-4">
            <div class="rounded-2xl bg-sky-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base sm:text-lg font-black">{{ answerKey.part1.title }}</h3>
                <p class="text-xs text-sky-200">
                  คะแนนเต็ม {{ answerKey.part1.maxScore }} คะแนน (จากคะแนนรวม {{ answerKey.part1.rawMaxScore }} คะแนน)
                </p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-sky-500/20 border border-sky-300/40">
                5 ข้อทฤษฎี + 2 ข้อกรณีศึกษา
              </span>
            </div>

            <!-- Theory Questions 1-5 -->
            <div class="space-y-3">
              <div v-for="q in answerKey.part1.theoryQuestions" :key="q.id"
                class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <button type="button" @click="toggleItemReveal(q.id)"
                  class="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer">
                  <div class="space-y-1">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 text-sky-800 border border-sky-200">
                      ทฤษฎีข้อที่ {{ q.order }} ({{ q.points }} คะแนน)
                    </span>
                    <h4 class="text-sm sm:text-base font-black text-slate-900">{{ q.prompt }}</h4>
                  </div>
                  <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0 pt-1">
                    <span>{{ isItemRevealed(q.id) ? 'ซ่อนแนวทาง' : 'ดูแนวทางการตอบ' }}</span>
                    <ChevronUp v-if="isItemRevealed(q.id)" class="w-4 h-4" />
                    <ChevronDown v-else class="w-4 h-4" />
                  </span>
                </button>

                <div v-if="isItemRevealed(q.id)" class="px-5 pb-4 pt-2 border-t border-slate-100 space-y-2.5">
                  <div class="text-xs font-extrabold text-sky-800">
                    แนวคำตอบตัวอย่าง (ควรเขียนให้ครอบคลุมประเด็นดังนี้)
                  </div>
                  <ul class="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <li v-for="(pt, pIdx) in q.answerPoints" :key="pIdx">{{ pt }}</li>
                  </ul>
                  <div class="text-[11px] text-slate-500 italic">
                    * ข้อเขียนเปิดกว้างให้ใช้สำนวนของตนเองได้ หากครอบคลุมประเด็นสำคัญตามแนวทางด้านบน
                  </div>
                  <div class="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    เกณฑ์ตรวจ: {{ q.rubric }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Case Study Q6: Dirty Data Table -->
            <div v-if="answerKey.part1.caseStudyTable"
              class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <button type="button" @click="toggleItemReveal(answerKey.part1.caseStudyTable.id)"
                class="w-full px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 text-left hover:bg-slate-100 transition-colors cursor-pointer">
                <div>
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 text-sky-800 border border-sky-200 mb-1">
                    กรณีศึกษาข้อที่ {{ answerKey.part1.caseStudyTable.order }} ({{ answerKey.part1.caseStudyTable.points }} คะแนน)
                  </span>
                  <h4 class="text-sm sm:text-base font-black text-slate-900">{{ answerKey.part1.caseStudyTable.title }}</h4>
                </div>
                <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0">
                  <span>{{ isItemRevealed(answerKey.part1.caseStudyTable.id) ? 'ซ่อนเฉลย' : 'เปิดเฉลย' }}</span>
                  <ChevronUp v-if="isItemRevealed(answerKey.part1.caseStudyTable.id)" class="w-4 h-4" />
                  <ChevronDown v-else class="w-4 h-4" />
                </span>
              </button>

              <div v-if="isItemRevealed(answerKey.part1.caseStudyTable.id)" class="p-4 space-y-3">
                <div class="overflow-x-auto">
                  <table class="w-full text-left border-collapse text-xs sm:text-sm border border-slate-200">
                    <thead>
                      <tr class="bg-slate-100 text-slate-800">
                        <th class="py-2 px-3 border border-slate-200 text-center w-12">ที่</th>
                        <th class="py-2 px-3 border border-slate-200">รหัสบิล / คอลัมน์ที่พบ</th>
                        <th class="py-2 px-3 border border-slate-200">ประเภทปัญหา (Data Quality)</th>
                        <th class="py-2 px-3 border border-slate-200">แนวทางแก้ไข (Data Cleaning)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in answerKey.part1.caseStudyTable.rows" :key="row.order" class="hover:bg-slate-50">
                        <td class="py-2 px-3 border border-slate-200 text-center font-bold">{{ row.order }}</td>
                        <td class="py-2 px-3 border border-slate-200 font-semibold text-slate-900">{{ row.location }}</td>
                        <td class="py-2 px-3 border border-slate-200 text-rose-700 font-semibold">{{ row.issue }}</td>
                        <td class="py-2 px-3 border border-slate-200 text-slate-700">{{ row.solution }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  เกณฑ์ตรวจ: {{ answerKey.part1.caseStudyTable.rubric }}
                </div>
              </div>
            </div>

            <!-- Case Study Q7: Insight & Recommendations -->
            <div v-if="answerKey.part1.caseStudyInsight"
              class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <button type="button" @click="toggleItemReveal(answerKey.part1.caseStudyInsight.id)"
                class="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer">
                <div>
                  <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 text-sky-800 border border-sky-200 mb-1">
                    กรณีศึกษาข้อที่ {{ answerKey.part1.caseStudyInsight.order }} ({{ answerKey.part1.caseStudyInsight.points }} คะแนน)
                  </span>
                  <h4 class="text-sm sm:text-base font-black text-slate-900">{{ answerKey.part1.caseStudyInsight.title }}</h4>
                </div>
                <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0 pt-1">
                  <span>{{ isItemRevealed(answerKey.part1.caseStudyInsight.id) ? 'ซ่อนแนวทาง' : 'ดูแนวทางการตอบ' }}</span>
                  <ChevronUp v-if="isItemRevealed(answerKey.part1.caseStudyInsight.id)" class="w-4 h-4" />
                  <ChevronDown v-else class="w-4 h-4" />
                </span>
              </button>

              <div v-if="isItemRevealed(answerKey.part1.caseStudyInsight.id)"
                class="px-5 pb-4 pt-2 border-t border-slate-100 space-y-3 text-xs sm:text-sm">
                <div class="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-sky-950">
                  <strong class="block text-sky-800 mb-1">แนวทางการเขียน Insight (3 คะแนน):</strong>
                  <p class="leading-relaxed">{{ answerKey.part1.caseStudyInsight.insight }}</p>
                </div>
                <div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-emerald-950">
                  <strong class="block text-emerald-800 mb-1">แนวทางการเขียน Recommendation (3 คะแนน):</strong>
                  <ol class="list-decimal pl-5 space-y-1 leading-relaxed">
                    <li v-for="(rec, rIdx) in answerKey.part1.caseStudyInsight.recommendations" :key="rIdx">{{ rec }}</li>
                  </ol>
                </div>
                <div class="text-[11px] text-slate-500 italic">
                  * ข้อเขียนเปิดกว้างให้ใช้สำนวนและมุมมองของตนเองได้ หากวิเคราะห์ตรงประเด็นและสอดคล้องกับข้อมูลในโจทย์
                </div>
                <div class="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  เกณฑ์ตรวจ: {{ answerKey.part1.caseStudyInsight.rubric }}
                </div>
              </div>
            </div>
          </div>

          <!-- PART 2: EXCEL 14 FORMULAS -->
          <div v-if="partFilter === 'all' || partFilter === 'part2'" class="space-y-4">
            <div class="rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-base sm:text-lg font-black">{{ answerKey.part2.title }}</h3>
                <p class="text-xs text-slate-300">{{ answerKey.part2.introNote }}</p>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-white/10 border border-white/20">
                14 ข้อสูตร Excel
              </span>
            </div>

            <div class="space-y-3">
              <div v-for="q in answerKey.part2.questions" :key="q.id"
                class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <button type="button" @click="toggleItemReveal(q.id)"
                  class="w-full px-5 py-4 flex items-start justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer">
                  <div class="space-y-1">
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200">
                      ข้อที่ {{ q.order }} ({{ q.points }} คะแนน)
                    </span>
                    <h4 class="text-sm sm:text-base font-black text-slate-900">{{ q.prompt }}</h4>
                  </div>
                  <span class="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 shrink-0 pt-1">
                    <span>{{ isItemRevealed(q.id) ? 'ซ่อนเฉลย' : 'เปิดเฉลย' }}</span>
                    <ChevronUp v-if="isItemRevealed(q.id)" class="w-4 h-4" />
                    <ChevronDown v-else class="w-4 h-4" />
                  </span>
                </button>

                <div v-if="isItemRevealed(q.id)" class="px-5 pb-4 pt-2 border-t border-slate-100 space-y-3">
                  <div class="relative rounded-xl bg-slate-900 text-sky-300 p-4 font-mono text-xs sm:text-sm overflow-x-auto">
                    <button type="button" @click="copyCode(q.id, q.code)"
                      class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-sans font-bold inline-flex items-center gap-1 cursor-pointer border border-slate-700">
                      <Check v-if="copiedId === q.id" class="w-3.5 h-3.5 text-emerald-400" />
                      <Copy v-else class="w-3.5 h-3.5" />
                      <span>{{ copiedId === q.id ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
                    </button>
                    <pre class="whitespace-pre-wrap pr-20 leading-relaxed">{{ q.code }}</pre>
                  </div>

                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold">
                      <strong>ผลลัพธ์จากชุดข้อมูล:</strong> {{ q.result }}
                    </div>
                  </div>
                  <div class="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                    <strong>เกณฑ์ตรวจ:</strong> {{ q.rubric }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </template>
    </section>

    <!-- =================================================================== -->
    <!-- REVIEW GATE CONFIRMATION MODAL (Teacher Only)                       -->
    <!-- =================================================================== -->
    <Teleport to="body">
      <div v-if="showReviewGateModal && canGrade" @keydown.esc="cancelReviewVisibilityModal"
        class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" @click="cancelReviewVisibilityModal"></div>

        <div class="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <div class="h-1.5 w-full" :class="pendingReviewOpenState ? 'bg-emerald-500' : 'bg-rose-500'"></div>

          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm"
                :class="pendingReviewOpenState ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'">
                <Unlock v-if="pendingReviewOpenState" class="w-5 h-5" />
                <Lock v-else class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black text-white">
                  {{ pendingReviewOpenState ? 'ยืนยันการเปิดเฉลยข้อสอบกลางภาค' : 'ยืนยันการปิดและล็อกเฉลยข้อสอบ' }}
                </h3>
                <p class="text-xs text-slate-300">รายวิชา {{ courseMeta.courseCode }} • {{ courseMeta.classroom }}</p>
              </div>
            </div>

            <button type="button" @click="cancelReviewVisibilityModal" :disabled="isTogglingReview"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="p-6 space-y-4">
            <div class="rounded-2xl border p-4 text-xs sm:text-sm space-y-2"
              :class="pendingReviewOpenState
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : 'bg-rose-50/80 border-rose-200 text-rose-950'">
              <p class="font-extrabold">ผลที่จะเกิดขึ้นเมื่อกดยืนยัน:</p>
              <ul v-if="pendingReviewOpenState" class="list-disc pl-4 space-y-1.5 text-emerald-900 leading-relaxed">
                <li>นักศึกษาในรายวิชาทั้งหมด ({{ enrolledStudents.length }} คน) จะเห็นเฉลยข้อสอบฉบับละเอียดด้านล่างได้ทันที</li>
                <li>ผลคะแนนของนักศึกษาแต่ละคนในส่วนที่ 1 ยังคงแสดงเป็นอันดับแรกตามเดิม</li>
                <li>ระบบจะบันทึกเวลาเปิดเฉลยและชื่อผู้ดำเนินการลงฐานข้อมูล</li>
              </ul>
              <ul v-else class="list-disc pl-4 space-y-1.5 text-rose-900 leading-relaxed">
                <li>เฉลยข้อสอบในส่วนที่ 2 จะถูกซ่อนจากหน้าจอนักศึกษาทุกคนทันทีและหยุดส่งข้อมูลเฉลยจากเซิร์ฟเวอร์</li>
                <li>นักศึกษายังสามารถดูผลคะแนนของตนเองในส่วนที่ 1 ได้ตามปกติ</li>
                <li>ครูผู้สอนยังสามารถดูเฉลย กรอกคะแนน และออกเอกสารได้ตลอดเวลา</li>
              </ul>
            </div>

            <div v-if="reviewToggleError"
              class="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 shrink-0 text-rose-600" />
              <span>{{ reviewToggleError }}</span>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button type="button" @click="cancelReviewVisibilityModal" :disabled="isTogglingReview"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-40 cursor-pointer transition-colors">
              ยกเลิก
            </button>
            <button type="button" @click="confirmReviewVisibilityChange" :disabled="isTogglingReview"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              :class="pendingReviewOpenState ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'">
              <Unlock v-if="pendingReviewOpenState" class="w-4 h-4" />
              <Lock v-else class="w-4 h-4" />
              <span v-if="pendingReviewOpenState">{{ isTogglingReview ? 'กำลังเปิดเฉลย...' : 'ยืนยันเปิดเฉลย' }}</span>
              <span v-else>{{ isTogglingReview ? 'กำลังปิดเฉลย...' : 'ยืนยันปิดเฉลย' }}</span>
            </button>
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
          <div class="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-3">
              <div class="p-2 rounded-xl bg-indigo-600 text-white">
                <FileText class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black">ออกเอกสารทางการ: หน้ารับคะแนนสอบกลางภาค (DOCX / PDF)</h3>
                <p class="text-xs text-slate-300">
                  ฟอนต์ TH SarabunPSK • หน้าที่ 1 ใบจ่าหน้าพร้อมช่องลงนาม และหน้าที่ 2 เป็นต้นไปคือตารางคะแนนสอบ
                </p>
              </div>
            </div>

            <button type="button" @click="showExportModal = false"
              class="p-1.5 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer">
              <X class="w-5 h-5" />
            </button>
          </div>

          <div class="overflow-y-auto p-4 sm:p-6 space-y-5 flex-1">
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
                  <input v-model="reportMeta.subjectTeacherName" type="text" placeholder="เว้นว่างเพื่อพิมพ์เส้นประ ......"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label class="block font-bold text-slate-600 mb-1">ตำแหน่งครูประจำวิชา</label>
                  <input v-model="reportMeta.subjectTeacherPosition" type="text"
                    class="w-full px-3 py-1.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
            </div>

            <div class="bg-slate-200/80 rounded-2xl p-3 sm:p-6 flex flex-col items-center gap-6 overflow-x-auto">
              <!-- SHEET 1 -->
              <div class="w-full max-w-[210mm] space-y-2">
                <span class="inline-block px-3 py-1 rounded-lg bg-slate-800 text-white text-xs font-extrabold">
                  หน้าที่ 1 : ใบจ่าหน้าและส่วนลงนามรับรอง
                </span>
                <div class="bg-white text-slate-900 w-full min-h-[240mm] p-8 sm:p-12 shadow-xl border border-slate-300 flex flex-col justify-between"
                  style="font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', 'Tahoma', sans-serif;">
                  <div>
                    <div class="text-right text-xs text-slate-500 mb-4">เอกสารบันทึกผลคะแนนสอบกลางภาค</div>
                    <div class="text-center border-b-4 border-double border-slate-800 pb-4 mb-6">
                      <h4 class="text-2xl sm:text-3xl font-bold leading-tight text-slate-900">{{ exportReportPayload.docTitle }}</h4>
                      <p class="text-lg sm:text-xl font-bold text-slate-800 mt-1">{{ exportReportPayload.schoolName }}</p>
                      <p class="text-base sm:text-lg font-bold text-slate-800">{{ exportReportPayload.departmentName }}</p>
                      <p class="text-base sm:text-lg text-slate-700 mt-0.5">{{ exportReportPayload.academicTerm }}</p>
                    </div>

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
                          <td class="border border-slate-400 bg-slate-100 font-bold py-2 px-3">เกณฑ์คะแนนเต็ม</td>
                          <td class="border border-slate-400 py-2 px-3">{{ exportReportPayload.maxScore }} คะแนน</td>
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
                            คะแนนเฉลี่ย {{ exportReportPayload.stats.avg }} | สูงสุด {{ exportReportPayload.stats.max }} | ต่ำสุด {{ exportReportPayload.stats.min }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div class="pt-8 text-sm sm:text-base text-slate-800">
                    <p class="text-center mb-10">
                      ขอรับรองว่าผลการประเมินคะแนนสอบกลางภาคตามรายละเอียดในตารางหน้าถัดไป เป็นความจริงและถูกต้องทุกประการ
                    </p>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-center">
                      <div class="space-y-1">
                        <div>ลงชื่อ ...................................................... ครูผู้สอน</div>
                        <div :class="reportMeta.instructorName.trim() ? 'font-bold' : ''">
                          ( {{ reportMeta.instructorName.trim() || '............................................................' }} )
                        </div>
                        <div>ตำแหน่ง {{ reportMeta.instructorPosition.trim() || '..................................................' }}</div>
                        <div>วันที่ ......... / ........................ / ............</div>
                      </div>
                      <div class="space-y-1">
                        <div>ลงชื่อ ...................................................... ครูประจำวิชา</div>
                        <div :class="reportMeta.subjectTeacherName.trim() ? 'font-bold' : ''">
                          ( {{ reportMeta.subjectTeacherName.trim() || '............................................................' }} )
                        </div>
                        <div>ตำแหน่ง {{ reportMeta.subjectTeacherPosition.trim() || '..................................................' }}</div>
                        <div>วันที่ ......... / ........................ / ............</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- SHEET 2 -->
              <div class="w-full max-w-[210mm] space-y-2">
                <span class="inline-block px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold">
                  หน้าที่ 2 : ตารางการลงคะแนนสอบกลางภาค
                </span>
                <div class="bg-white text-slate-900 w-full p-6 sm:p-10 shadow-xl border border-slate-300"
                  style="font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', 'Tahoma', sans-serif;">
                  <div class="text-center border-b-4 border-double border-slate-800 pb-2.5 mb-4">
                    <h4 class="text-xl sm:text-2xl font-bold leading-tight text-slate-900">ตารางบันทึกผลคะแนนสอบกลางภาคเรียน</h4>
                    <p class="text-sm sm:text-base text-slate-700 mt-0.5">
                      รายวิชา {{ exportReportPayload.courseName }} ({{ exportReportPayload.courseCode }}) &nbsp; กลุ่มเรียน {{ exportReportPayload.classroom }}
                    </p>
                  </div>

                  <table class="w-full border-collapse text-xs sm:text-sm border border-slate-700">
                    <thead>
                      <tr class="bg-slate-200 text-slate-900">
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-10">ที่</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-28">รหัสนักศึกษา</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center">ชื่อ - นามสกุล</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center">รายละเอียดคะแนนรายส่วน</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-20">คะแนน (20)</th>
                        <th class="border border-slate-700 py-1.5 px-2 text-center w-24">หมายเหตุ</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in exportReportPayload.rows" :key="row.studentId"
                        :class="rIdx % 2 === 1 ? 'bg-slate-50' : 'bg-white'">
                        <td class="border border-slate-400 py-1.5 px-2 text-center">{{ row.index }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-center whitespace-nowrap">{{ row.studentId }}</td>
                        <td class="border border-slate-400 py-1.5 px-2">{{ row.name }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-slate-700">{{ row.breakdownText }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-center font-bold">{{ row.finalScoreText }}</td>
                        <td class="border border-slate-400 py-1.5 px-2 text-slate-600">{{ row.noteText || '-' }}</td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr class="bg-slate-100 font-bold text-slate-900">
                        <td colspan="6" class="border border-slate-700 py-1.5 px-3 text-center">
                          สรุปผลการสอบ: ตรวจแล้ว {{ exportReportPayload.stats.gradedCount }} / {{ exportReportPayload.stats.totalCount }} คน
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

          <div class="px-5 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <span class="text-xs text-slate-500">รองรับทั้งไฟล์ Microsoft Word (.docx) และ PDF ขนาด A4</span>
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
                <span>ออกเอกสาร PDF</span>
              </button>
            </div>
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
          <div class="h-1.5 w-full bg-emerald-500"></div>

          <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 class="w-5 h-5" />
              </div>
              <div>
                <h3 class="text-base font-black text-white">ยืนยันการบันทึกคะแนนสอบกลางภาค</h3>
                <p class="text-xs text-slate-300">{{ courseMeta.courseCode }} • {{ courseMeta.classroom }}</p>
              </div>
            </div>

            <button type="button" @click="cancelSaveConfirmModal" :disabled="isSavingGrade"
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

            <div class="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
              <div class="grid grid-cols-2 gap-2.5 text-xs">
                <div class="bg-white rounded-xl border border-emerald-100 p-2.5">
                  <span class="block text-[11px] font-bold text-slate-500">คะแนนตอนที่ 1</span>
                  <span class="text-base font-black text-indigo-700">{{ clampScore20(draftPart1) }} / 20</span>
                </div>
                <div class="bg-white rounded-xl border border-emerald-100 p-2.5">
                  <span class="block text-[11px] font-bold text-slate-500">คะแนนตอนที่ 2</span>
                  <span class="text-base font-black text-indigo-700">{{ clampScore20(draftPart2) }} / 20</span>
                </div>
              </div>

              <div class="flex items-center justify-between pt-2 border-t border-emerald-200/80">
                <span class="text-xs font-extrabold text-emerald-900">คะแนนสุทธิกลางภาคที่จะบันทึก</span>
                <span class="text-2xl font-black text-emerald-700">
                  {{ effectiveDraftNet }} <span class="text-sm font-bold text-emerald-800">/ 20 คะแนน</span>
                </span>
              </div>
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
            <button type="button" @click="cancelSaveConfirmModal" :disabled="isSavingGrade"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-40 cursor-pointer transition-colors">
              ยกเลิก
            </button>
            <button type="button" @click="handleSaveStudentScore" :disabled="isSavingGrade"
              class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer transition-colors">
              <Check class="w-4 h-4" />
              <span>{{ isSavingGrade ? 'กำลังบันทึก...' : 'ยืนยันบันทึกคะแนน' }}</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

  </div>
</template>
