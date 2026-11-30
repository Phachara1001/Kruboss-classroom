<script setup>
import { ref, computed } from 'vue'
import {
  GitBranch, GitCommit, GitMerge, Terminal, CheckCircle2, Target, Award,
  Lightbulb, Book, Clock, ShieldCheck, RotateCcw, FileCode, Copy, Check,
  AlertTriangle, Layers, Code, FileText, Folder, ArrowRight, ArrowLeft,
  Play, Eye, Compass
} from '@lucide/vue'

import GameCenterSection from '@/components/games/GameCenterSection.vue'
import AssignmentSection from '@/components/AssignmentSection.vue'

// Current Course & Week Context
const currentCourseId = '21901-2012'
const currentWeek = 5

// Copy Code Snippet Helper
const copiedSnippet = ref('')
const copyText = (text, id) => {
  navigator.clipboard.writeText(text).then(() => {
    copiedSnippet.value = id
    setTimeout(() => {
      copiedSnippet.value = ''
    }, 2000)
  })
}

const snippets = {
  inspect: `git branch`,
  createBranch: `git branch feature/login`,
  checkoutBranch: `git checkout feature/login`,
  createAndCheckout: `git checkout -b feature/login`,
  checkoutMain: `git checkout main`,
  graphAll: `git log --oneline --graph --all`,
  renameBranch: `git branch -m old-name new-name`,
  deleteBranch: `git branch -d feature/login`,
  globalConfig: `git config --global user.name "Somchai Dev"
git config --global user.email "somchai@college.ac.th"
git config --list`,
  initOnce: `git init
git branch -m main`,
  prac1: `mkdir git-branch-lab
cd git-branch-lab
git init
git branch -m main
echo "<h1>Homepage</h1>" > index.html
git add index.html
git commit -m "chore: initial homepage on main"`,
  prac2: `git checkout -b feature/profile
echo "<h1>My Profile</h1>" > profile.html
git add profile.html
git commit -m "feat: add student profile page"`,
  prac3: `git checkout main`,
  prac4: `git checkout -b fix/header
echo "header { color: navy; }" > header.css
git add header.css
git commit -m "fix: adjust header layout"`,
  prac5: `git log --oneline --graph --all
git checkout feature/profile`,
  labAll: `mkdir branch-lab
cd branch-lab
git init
git branch -m main
echo "<h1>Home</h1>" > index.html
git add index.html
git commit -m "chore: initial homepage"

git checkout -b feature/profile
echo "<h1>My Profile</h1>" > profile.html
git add profile.html
git commit -m "feat: add student profile page"

git checkout main
git checkout -b hotfix/header
echo "header { color: navy; }" > header-fix.css
git add header-fix.css
git commit -m "hotfix: adjust header style"

git log --oneline --graph --all`
}

// ============================================================================
// INTERACTIVE DEMO 1: HEAD -> BRANCH -> COMMIT POINTER SWITCHER
// ============================================================================
const activePointerDemo = ref('main') // 'main' | 'feature/ui'

const pointerFilesMap = {
  main: [
    { name: 'index.html', tag: 'C2 Stable', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    { name: 'style.css', tag: 'พื้นฐาน', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' }
  ],
  'feature/ui': [
    { name: 'index.html', tag: 'สืบทอดจาก C2', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
    { name: 'style.css', tag: 'ปรับธีมใหม่ (C3)', badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
    { name: 'navbar.css', tag: 'ไฟล์ใหม่ในสาขานี้ (C3)', badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200' }
  ]
}

// ============================================================================
// INTERACTIVE DEMO 2: GUIDED 5-STEP GIT CHECKOUT STORYBOARD + SVG/CSS TREE
// ============================================================================
const storyboardStep = ref(0)

const storyboardSteps = [
  {
    id: 0,
    shortLabel: '1. เริ่มต้นที่ main',
    command: 'git log --oneline',
    terminalOut: '* b4e5f6a (HEAD -> main) feat: add navbar layout\n* a1b2c3d chore: initial homepage',
    headBranch: 'main',
    headTarget: 'C2',
    showProfileBranch: false,
    showC3: false,
    showHotfixBranch: false,
    showH1: false,
    files: [
      { name: 'index.html', badge: 'หน้าแรก', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'style.css', badge: 'CSS หลัก', badgeCls: 'bg-slate-800 text-slate-300' }
    ],
    hiddenHint: '',
    explanation: 'เริ่มต้นโปรเจกต์เรามีสาขาหลักเพียงสายเดียวคือ main อยู่ที่ Commit C2 (ตัวชี้ HEAD กำลังเปิด main อยู่)'
  },
  {
    id: 1,
    shortLabel: '2. สร้างสาขาด้วย checkout -b',
    command: 'git checkout -b feature/profile',
    terminalOut: "Switched to a new branch 'feature/profile'",
    headBranch: 'feature/profile',
    headTarget: 'C2',
    showProfileBranch: true,
    showC3: false,
    showHotfixBranch: false,
    showH1: false,
    files: [
      { name: 'index.html', badge: 'สืบทอดจาก C2', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'style.css', badge: 'สืบทอดจาก C2', badgeCls: 'bg-slate-800 text-slate-300' }
    ],
    hiddenHint: '',
    explanation: 'คำสั่ง git checkout -b feature/profile ทำ 2 อย่างพร้อมกันคือ "สร้างสาขาใหม่จาก C2" และ "ย้าย HEAD มาเปิดสาขานี้ทันที"'
  },
  {
    id: 2,
    shortLabel: '3. เพิ่ม profile.html แล้ว Commit',
    command: 'git add profile.html && git commit -m "feat: profile"',
    terminalOut: '[feature/profile c7d8e91] feat: profile\n 1 file changed (profile.html)',
    headBranch: 'feature/profile',
    headTarget: 'C3',
    showProfileBranch: true,
    showC3: true,
    showHotfixBranch: false,
    showH1: false,
    files: [
      { name: 'index.html', badge: 'เหมือนเดิม', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'style.css', badge: 'เหมือนเดิม', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'profile.html', badge: 'ไฟล์ใหม่บนสาขานี้!', badgeCls: 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50' }
    ],
    hiddenHint: '',
    explanation: 'เราบันทึก C3 พร้อมไฟล์ profile.html ลงบนสาย feature/profile แล้ว สังเกตว่าสาขา main ด้านล่างยังอยู่ที่ C2 ปลอดภัยเหมือนเดิม'
  },
  {
    id: 3,
    shortLabel: '4. สลับกลับด้วย git checkout main',
    command: 'git checkout main',
    terminalOut: "Switched to branch 'main' (HEAD -> main)",
    headBranch: 'main',
    headTarget: 'C2',
    showProfileBranch: true,
    showC3: true,
    showHotfixBranch: false,
    showH1: false,
    files: [
      { name: 'index.html', badge: 'C2 Stable', badgeCls: 'bg-emerald-500/20 text-emerald-200' },
      { name: 'style.css', badge: 'C2 Stable', badgeCls: 'bg-emerald-500/20 text-emerald-200' }
    ],
    hiddenHint: 'profile.html ถูกเก็บอย่างปลอดภัยในสาขา feature/profile (ยังไม่แสดงบน main จนกว่าจะรวมสาขา)',
    explanation: 'พอกด git checkout main ป้าย HEAD ก็วิ่งกลับมา C2 ทำให้ไฟล์ profile.html หายไปจาก VS Code ชั่วคราวอย่างปลอดภัย'
  },
  {
    id: 4,
    shortLabel: '5. แตกสาขา hotfix/header ออกจาก main',
    command: 'git checkout -b hotfix/header && git commit -m "hotfix: header"',
    terminalOut: '* c7d8e91 (feature/profile) feat: profile\n| * f5a9c12 (HEAD -> hotfix/header) hotfix: header\n|/\n* b4e5f6a (main) feat: add navbar layout',
    headBranch: 'hotfix/header',
    headTarget: 'H1',
    showProfileBranch: true,
    showC3: true,
    showHotfixBranch: true,
    showH1: true,
    files: [
      { name: 'index.html', badge: 'จาก C2', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'style.css', badge: 'จาก C2', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'header-fix.css', badge: 'ไฟล์ด่วนบน hotfix', badgeCls: 'bg-rose-500/30 text-rose-200 border border-rose-400/50' }
    ],
    hiddenHint: 'สังเกตกราฟด้านซ้าย: จากจุด C2 บน main สามารถแตกกิ่งขึ้นไปทำ feature/profile และแตกลงมาแก้ hotfix/header คู่ขนานกันได้โดยไม่ตีกัน!',
    explanation: 'นี่คือพลังของ Branch: จากจุดเสถียร C2 เราสามารถแตกงานด่วน hotfix/header แยกไปแก้โดยไม่ปนกับ profile.html เลย'
  },
  {
    id: 5,
    shortLabel: '6. นำกลับมารวมจุดเดียวที่ main',
    command: 'git checkout main && git merge feature/profile hotfix/header',
    terminalOut: "Merge made by the 'ort' strategy.\n profile.html    | 1 +\n header-fix.css  | 1 +\n* 8e4c2a0 (HEAD -> main) Merge branches into main (v1.1)",
    headBranch: 'main',
    headTarget: 'M1',
    showProfileBranch: true,
    showC3: true,
    showHotfixBranch: true,
    showH1: true,
    showMerged: true,
    files: [
      { name: 'index.html', badge: 'หน้าแรก', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'style.css', badge: 'CSS หลัก', badgeCls: 'bg-slate-800 text-slate-300' },
      { name: 'profile.html', badge: 'รวมจาก feature/profile', badgeCls: 'bg-indigo-500/30 text-indigo-200 border border-indigo-400/50' },
      { name: 'header-fix.css', badge: 'รวมจาก hotfix/header', badgeCls: 'bg-rose-500/30 text-rose-200 border border-rose-400/50' }
    ],
    hiddenHint: 'สังเกตจุด M1: ทั้งกิ่ง feature/profile และ hotfix/header วิ่งกลับมารวมที่จุดเดียวบน main ทำให้ได้ไฟล์ครบทุกฟีเจอร์!',
    explanation: 'เมื่อทำงานในแต่ละสาขาเสร็จสมบูรณ์แล้ว เรากลับมาที่ main แล้วสั่งรวม (Merge) ทุกสาขากลับมาเป็นเวอร์ชันล่าสุด v1.1 ที่จุดเดียว'
  }
]

const currentStory = computed(() => storyboardSteps[storyboardStep.value] || storyboardSteps[0])

// Interactive 5-Lane Team Workflow Diagram Focus
const activeFlowFocus = ref('all') // 'all' | 'feature' | 'testing' | 'hotfix'

const flowFocusHints = {
  all: 'ภาพรวมทั้ง 5 สาขา: ทีมแยกพัฒนาฟีเจอร์บน feature -> รวมที่ develop -> ทดสอบบน testing -> ปล่อยขึ้น main (ส่วนบั๊กด่วนใช้ hotfix)',
  feature: 'เส้นทางพัฒนาฟีเจอร์ปกติ: แตก feature/* ออกจาก develop ทำเสร็จ Commit (feat:) แล้วรวมกลับเข้า develop เพื่อเตรียมทดสอบร่วมกัน',
  testing: 'เส้นทางเตรียมปล่อยเวอร์ชัน: นำงานที่รวมเสร็จบน develop แตกขึ้น testing/release เพื่อ QA และแก้บั๊กย่อย (fix:) ก่อน Merge ขึ้น main v1.1',
  hotfix: 'เส้นทางฉุกเฉิน Hotfix: เมื่อเว็บจริง main ล่ม ให้แตก hotfix/* ออกจาก main ทันที แก้เสร็จ (fix:) ต้อง Merge กลับทั้ง main และ develop!'
}

// ============================================================================
// INTERACTIVE SECTION 6: HANDS-ON PRACTICE CHECKLIST & PERSONALIZED INPUTS
// ============================================================================
const gitUserName = ref('')
const gitUserEmail = ref('')
const labStudentLabel = ref('')

const globalConfigCmd = computed(() => {
  const safeName = gitUserName.value.trim().replace(/"/g, '') || 'Somchai Dev'
  const safeEmail = gitUserEmail.value.trim().replace(/"/g, '') || 'somchai@college.ac.th'
  return `git config --global user.name "${safeName}"\ngit config --global user.email "${safeEmail}"\ngit config --list`
})

const profileFileCmd = computed(() => {
  const safeLabel = (labStudentLabel.value || gitUserName.value).trim().replace(/"/g, '') || '67000001 - ชื่อ-นามสกุล'
  return `echo "<h1>${safeLabel}</h1>" > profile.html`
})

const practiceChecked = ref([false, false, false, false, false])
const practiceDoneCount = computed(() => practiceChecked.value.filter(Boolean).length)

const practiceSteps = [
  {
    idx: 0,
    num: 1,
    title: 'สร้างโฟลเดอร์งาน เปิดใช้งาน Git (ครั้งเดียว!) และ Commit แรกบน main',
    badge: 'เตรียมฐานสาขา main',
    detail: 'สร้างโฟลเดอร์ใหม่ชื่อ git-branch-lab แล้วรัน git init เพียงครั้งเดียว จากนั้นสร้างไฟล์ index.html แล้วบันทึก Commit แรกเป็นฐานเริ่มต้นของสายหลัก main',
    copyKey: 'prac1',
    cmd: snippets.prac1,
    commands: [
      { id: 'p1-1', code: 'mkdir git-branch-lab', note: 'สร้างโฟลเดอร์โปรเจกต์ใหม่' },
      { id: 'p1-2', code: 'cd git-branch-lab', note: 'ย้ายเข้าไปทำงานในโฟลเดอร์' },
      { id: 'p1-3', code: 'git init', note: 'เปิดใช้ Git (ทำแค่ครั้งเดียวต่อโปรเจกต์)' },
      { id: 'p1-4', code: 'git branch -m main', note: 'ตั้งชื่อสาขาหลักเป็น main' },
      { id: 'p1-5', code: 'echo "<h1>Homepage</h1>" > index.html', note: 'สร้างไฟล์หน้าแรก' },
      { id: 'p1-6', code: 'git add index.html', note: 'นำไฟล์เข้าคิว Staging' },
      { id: 'p1-7', code: 'git commit -m "chore: initial homepage on main"', note: 'บันทึก Commit แรกบน main' }
    ],
    checkpoint: 'ผลที่ต้องเห็น: พิมพ์ git status แล้วขึ้น on branch main / nothing to commit'
  },
  {
    idx: 1,
    num: 2,
    title: 'แตกสาขาใหม่ feature/profile ด้วย git checkout -b แล้วเพิ่มไฟล์ใหม่',
    badge: 'แตกสาขาที่ 1 (feat:)',
    detail: 'ใช้คำสั่ง git checkout -b feature/profile เพื่อสร้างและย้าย HEAD เข้ามาทันที จากนั้นสร้างไฟล์ profile.html และ Commit ด้วยป้าย feat:',
    copyKey: 'prac2',
    cmd: snippets.prac2,
    commands: [
      { id: 'p2-1', code: 'git checkout -b feature/profile', note: 'สร้างสาขาใหม่และสลับเข้าไปทันที' },
      { id: 'p2-2', code: 'echo "<h1>My Profile</h1>" > profile.html', note: 'สร้างไฟล์หน้าโปรไฟล์' },
      { id: 'p2-3', code: 'git add profile.html', note: 'นำไฟล์เข้าคิว Staging' },
      { id: 'p2-4', code: 'git commit -m "feat: add student profile page"', note: 'บันทึก Commit บนสาขา feature/profile' }
    ],
    checkpoint: 'ผลที่ต้องเห็น: มุมซ้ายล่างของ VS Code เปลี่ยนชื่อจาก main เป็น feature/profile และเห็นไฟล์ profile.html ในแถบซ้าย'
  },
  {
    idx: 2,
    num: 3,
    title: 'ลองสลับกลับสาขาหลักด้วย git checkout main แล้วสังเกตหน้าจอ VS Code',
    badge: 'พิสูจน์การซ่อนไฟล์',
    detail: 'พิมพ์คำสั่งสลับตัวชี้ HEAD กลับไปยังสาขา main แล้วดูที่แถบ Explorer ด้านซ้ายมือของ VS Code จะเห็นว่าไฟล์ profile.html หายไปชั่วคราว!',
    copyKey: 'prac3',
    cmd: snippets.prac3,
    commands: [
      { id: 'p3-1', code: 'git checkout main', note: 'สลับตัวชี้ HEAD กลับไปที่สาขาหลัก main' }
    ],
    checkpoint: 'ผลที่ต้องเห็น: เหลือเฉพาะไฟล์ index.html บนหน้าจอ (profile.html ถูกเก็บไว้อย่างปลอดภัยในสาขา feature/profile)'
  },
  {
    idx: 3,
    num: 4,
    title: 'แตกสาขาที่ 2 ชื่อ fix/header ออกมาจาก main แล้วเพิ่มไฟล์ header.css',
    badge: 'แตกสาขาที่ 2 (fix:)',
    detail: 'ระหว่างที่ยืนอยู่บน main ให้แตกสาขาใหม่ชื่อ fix/header เพื่อลองแยกงานแก้ไขอีกรูปแบบหนึ่ง โดยสร้างไฟล์ header.css และ Commit ด้วยป้าย fix:',
    copyKey: 'prac4',
    cmd: snippets.prac4,
    commands: [
      { id: 'p4-1', code: 'git checkout -b fix/header', note: 'แตกสาขาที่ 2 จาก main เพื่อแก้หัวเว็บ' },
      { id: 'p4-2', code: 'echo "header { color: navy; }" > header.css', note: 'สร้างไฟล์แก้ CSS หัวเว็บ' },
      { id: 'p4-3', code: 'git add header.css', note: 'นำไฟล์เข้าคิว Staging' },
      { id: 'p4-4', code: 'git commit -m "fix: adjust header layout"', note: 'บันทึก Commit บนสาขา fix/header' }
    ],
    checkpoint: 'ผลที่ต้องเห็น: บนสาขา fix/header จะเห็นเฉพาะ index.html + header.css (ไม่มี profile.html ปนเข้ามา)'
  },
  {
    idx: 4,
    num: 5,
    title: 'ส่องกราฟแยก 2 สาขาพร้อมกัน และสลับกลับไปตรวจไฟล์บน feature/profile',
    badge: 'ตรวจผลลัพธ์จริง',
    detail: 'ใช้คำสั่ง git log --oneline --graph --all เพื่อดูเส้นกิ่งที่แตกแยกออกจากกัน แล้วลองพิมพ์ git checkout feature/profile ดูว่า profile.html กลับมาครบ!',
    copyKey: 'prac5',
    cmd: snippets.prac5,
    commands: [
      { id: 'p5-1', code: 'git log --oneline --graph --all', note: 'ดูกราฟเส้นแตกสาขาทั้งหมดพร้อมกัน' },
      { id: 'p5-2', code: 'git checkout feature/profile', note: 'สลับกลับไปดูไฟล์ profile.html กลับมาครบ' }
    ],
    checkpoint: 'ผลที่ต้องเห็น: ใน Terminal เห็นกราฟแตกเป็น 2 กิ่ง และไฟล์ profile.html กลับมาแสดงใน VS Code ทันที'
  }
]

// ============================================================================
// GAME 1: DRAG & DROP (จัดหมวดหมู่คำสั่ง git branch / checkout และ Git Flow)
// ============================================================================
const dragItemsData = [
  { id: 1, text: 'git branch (ดูรายชื่อสาขาทั้งหมดในเครื่อง)', type: 'basic' },
  { id: 2, text: 'git checkout -b feature/cart (สร้างและย้ายเข้าสาขาใหม่ทันที)', type: 'basic' },
  { id: 3, text: 'git checkout main และ git log --oneline --graph --all', type: 'navigate' },
  { id: 4, text: 'git branch -d <name> และ git branch -m <new-name>', type: 'navigate' },
  { id: 5, text: 'main (โค้ดเสถียรพร้อมใช้) + develop (ศูนย์กลางพัฒนาต่อยอด)', type: 'gitflow' },
  { id: 6, text: 'hotfix (แตกด่วนจาก main) + feature (แตกจาก develop)', type: 'gitflow' }
]

const dragZonesData = [
  {
    id: 'basic',
    title: '1. กลุ่มดูรายชื่อและแตก Branch ใหม่',
    wrapperClass: 'border-indigo-400/50 hover:bg-black/40',
    titleClass: 'text-indigo-300 border-indigo-400/30',
    itemBgClass: 'bg-indigo-600/50 border-indigo-400',
    emptyTextClass: 'text-indigo-200/50',
    emptyText: 'ลากคำสั่งดูสาขาหรือ git checkout -b มาที่นี่'
  },
  {
    id: 'navigate',
    title: '2. กลุ่มสลับสาขา ดูกราฟ และจัดการลบ/เปลี่ยนชื่อ',
    wrapperClass: 'border-cyan-400/50 hover:bg-black/40',
    titleClass: 'text-cyan-300 border-cyan-400/30',
    itemBgClass: 'bg-cyan-600/50 border-cyan-400',
    emptyTextClass: 'text-cyan-200/50',
    emptyText: 'ลากคำสั่ง git checkout, --graph --all, -d/-m มาที่นี่'
  },
  {
    id: 'gitflow',
    title: '3. กลุ่มบทบาทสาขาในโมเดล Git Flow',
    wrapperClass: 'border-emerald-400/50 hover:bg-black/40',
    titleClass: 'text-emerald-300 border-emerald-400/30',
    itemBgClass: 'bg-emerald-600/50 border-emerald-400',
    emptyTextClass: 'text-emerald-200/50',
    emptyText: 'ลากคู่สาขาใน Git Flow (main, develop, feature, hotfix) มาที่นี่'
  }
]

// ============================================================================
// GAME 2: MATCHING GAME (จับคู่คำสั่ง Branch & Git Flow)
// ============================================================================
const matchLeftTerms = [
  { id: 'l1', text: 'git branch', match: 'r1' },
  { id: 'l2', text: 'git checkout -b <name>', match: 'r2' },
  { id: 'l3', text: 'git checkout <name>', match: 'r3' },
  { id: 'l4', text: 'git log --oneline --graph --all', match: 'r4' },
  { id: 'l5', text: 'develop (ใน Git Flow)', match: 'r5' },
  { id: 'l6', text: 'hotfix/* (ใน Git Flow)', match: 'r6' }
]

const matchRightDefs = [
  { id: 'r1', text: 'แสดงรายชื่อ Branch ทั้งหมดในเครื่อง พร้อมเครื่องหมาย * หน้าสาขาปัจจุบัน' },
  { id: 'r2', text: 'สร้าง Branch ใหม่และสลับตัวชี้ HEAD เข้าไปทำงานทันทีในคำสั่งเดียว' },
  { id: 'r3', text: 'สลับตัวชี้ HEAD ไปยัง Branch ที่มีอยู่แล้ว เพื่อให้ไฟล์ใน VS Code เปลี่ยนตามสาขานั้น' },
  { id: 'r4', text: 'แสดงเส้นกราฟประวัติ Commit ของทุก Branch พร้อมกันใน Terminal' },
  { id: 'r5', text: 'สาขาศูนย์กลางสำหรับรวมฟีเจอร์ที่สมาชิกแต่ละคนพัฒนาและทดสอบร่วมกัน' },
  { id: 'r6', text: 'สาขาเฉพาะกิจที่แตกจาก main โดยตรงเพื่อแก้ไขบั๊กฉุกเฉินบนระบบใช้งานจริง' }
]

// ============================================================================
// GAME 3: POST-TEST (10 ข้อ เน้น git checkout, HEAD, และ Git Flow)
// ============================================================================
const quizQuestions = [
  {
    id: 1,
    question: 'สาเหตุสำคัญที่สุดที่นักพัฒนาซอฟต์แวร์ต้องแยก Branch ออกจาก main ก่อนสร้างฟีเจอร์ใหม่หรือทดสอบแก้บั๊กคือข้อใด?',
    options: [
      { id: 'a', text: 'เพื่อลดขนาดไฟล์ทั้งหมดในฮาร์ดดิสก์ให้เล็กลงกว่าครึ่ง', isCorrect: false },
      { id: 'b', text: 'เพื่อรักษาโค้ดหลักบน main ให้เสถียรพร้อมใช้งานเสมอ ไม่พังตามงานทดลอง', isCorrect: true },
      { id: 'c', text: 'เพราะ Git อนุญาตให้สร้างได้เพียง 1 ไฟล์ต่อ 1 Branch เท่านั้น', isCorrect: false },
      { id: 'd', text: 'เพื่อบังคับให้คอมพิวเตอร์เชื่อมต่ออินเทอร์เน็ตได้เร็วขึ้น', isCorrect: false }
    ],
    explanation: 'การแตก Branch เปรียบเสมือนการแยกห้องทดลองคู่ขนาน ทำให้ลองผิดลองถูกได้เต็มที่โดยที่โค้ดหลักบน main ยังปลอดภัย'
  },
  {
    id: 2,
    question: 'ในสถาปัตยกรรมภายในของ Git แท้จริงแล้ว "Branch" เปรียบเหมือนสิ่งใด?',
    options: [
      { id: 'a', text: 'การคัดลอกโฟลเดอร์โปรเจกต์ทั้งก้อนไปสร้างโฟลเดอร์ใหม่ซ้อนกันทุกครั้ง (เช่น project_v1, project_v2)', isCorrect: false },
      { id: 'b', text: 'ไฟล์บีบอัด .zip ที่เก็บสำเนาภาพหน้าจอของโปรแกรมไว้', isCorrect: false },
      { id: 'c', text: 'ตัวชี้ / ที่คั่นหนังสือ (Pointer) ขนาดเล็กที่ชี้ไปยังรหัส Commit ของสายงานนั้น', isCorrect: true },
      { id: 'd', text: 'บัญชีผู้ใช้งานส่วนตัวของหัวหน้าทีมบน GitHub', isCorrect: false }
    ],
    explanation: 'Git Branch เป็นเพียงตัวชี้ขนาดเล็กมาก (41 ไบต์) ที่ชี้ไปยัง Commit บนสมุดประวัติเดียวกัน จึงสร้างและสลับได้ทันทีโดยไม่เปลืองพื้นที่'
  },
  {
    id: 3,
    question: 'สัญลักษณ์พิเศษชื่อ "HEAD" ที่ปรากฏคู่กับชื่อสาขาในผลลัพธ์คำสั่ง git log มีหน้าที่ใด?',
    options: [
      { id: 'a', text: 'บอกตำแหน่ง Branch หรือ Commit ปัจจุบันที่ผู้พัฒนากำลังเปิดทำงานอยู่', isCorrect: true },
      { id: 'b', text: 'ระบุชื่อบรรทัดแรกสุดของไฟล์ README.md ในโปรเจกต์', isCorrect: false },
      { id: 'c', text: 'ทำหน้าที่ลบรหัส Commit เก่าสุดทิ้งโดยอัตโนมัติทุกวัน', isCorrect: false },
      { id: 'd', text: 'แสดงชื่อสาขาหลักที่ตั้งค่าห้ามแก้ไขตลอดกาล', isCorrect: false }
    ],
    explanation: 'HEAD คือตัวชี้ที่บอกว่าขณะนี้ไฟล์ในเครื่อง (Working Directory) ของเราตรงกับ Branch หรือ Commit ใด'
  },
  {
    id: 4,
    question: 'คำสั่งข้อใดใช้ "สร้าง Branch ใหม่ชื่อ feature/register พร้อมสลับเข้าไปทำงานทันที" ในคำสั่งเดียว?',
    options: [
      { id: 'a', text: 'git branch -f feature/register', isCorrect: false },
      { id: 'b', text: 'git checkout feature/register', isCorrect: false },
      { id: 'c', text: 'git create feature/register', isCorrect: false },
      { id: 'd', text: 'git checkout -b feature/register', isCorrect: true }
    ],
    explanation: 'git checkout -b <branch-name> (-b มาจาก branch) ใช้สร้างสาขาใหม่แล้วสลับตัวชี้ HEAD เข้าไปทำงานทันที (หรือใช้ git switch -c ใน Git รุ่นใหม่)'
  },
  {
    id: 5,
    question: 'หากพิมพ์คำสั่ง "git branch" โดยไม่ใส่ชื่อสาขาต่อท้าย และเห็นเครื่องหมายดอกจัน (*) อยู่หน้าสาขาใด หมายความว่าอย่างไร?',
    options: [
      { id: 'a', text: 'สาขานั้นเกิดข้อผิดพลาด Error ต้องรีบสั่งลบทิ้งทันที', isCorrect: false },
      { id: 'b', text: 'สาขานั้นคือสาขาที่ HEAD กำลังชี้อยู่และเรากำลังทำงานอยู่บนสาขานั้น', isCorrect: true },
      { id: 'c', text: 'สาขานั้นถูกอัปโหลดขึ้นสู่เซิร์ฟเวอร์ GitHub เรียบร้อยแล้ว', isCorrect: false },
      { id: 'd', text: 'สาขานั้นมีขนาดไฟล์ใหญ่ที่สุดในโปรเจกต์', isCorrect: false }
    ],
    explanation: 'เครื่องหมาย * สีเขียวหน้าชื่อสาขาแสดงว่าตัวชี้ HEAD กำลังเปิดทำงานอยู่บนสาขานั้น'
  },
  {
    id: 6,
    question: 'นักศึกษาสร้างไฟล์ profile.html แล้ว Commit บนสาขา feature/profile จากนั้นสั่ง "git checkout main" เหตุใดไฟล์ profile.html จึงหายไปจาก VS Code?',
    options: [
      { id: 'a', text: 'โปรแกรม VS Code ลบไฟล์ออกถาวรไม่สามารถกู้คืนได้', isCorrect: false },
      { id: 'b', text: 'ไฟล์อยู่ใน Working Directory ชั่วคราวและถูกซ่อนโดยระบบปฏิบัติการ', isCorrect: false },
      { id: 'c', text: 'Git สลับไฟล์ในโฟลเดอร์ให้ตรงกับสถานะของสาขา main ที่ยังไม่มีไฟล์ profile.html', isCorrect: true },
      { id: 'd', text: 'เพราะคำสั่ง git checkout จะสั่งล้างไฟล์ .html ทั้งหมดอัตโนมัติ', isCorrect: false }
    ],
    explanation: 'ไฟล์ไม่ได้สูญหาย แต่ถูกเก็บรักษาไว้ในประวัติของ feature/profile เมื่อรัน git checkout feature/profile ไฟล์จะกลับมาทันที'
  },
  {
    id: 7,
    question: 'ตามแนวคิด Git Flow เมื่อมีระบบใช้งานจริงเกิดบั๊กฉุกเฉินบนสาขา main (Production) นักพัฒนาควรสร้างสาขาประเภทใดเพื่อแก้ไขเร่งด่วน?',
    options: [
      { id: 'a', text: 'docs/emergency-readme แตกออกจาก feature', isCorrect: false },
      { id: 'b', text: 'hotfix/... โดยแตกออกจาก main (master) โดยตรง', isCorrect: true },
      { id: 'c', text: 'release/v0.1 โดยแก้ไขลงบน main ตรงๆ ทันที', isCorrect: false },
      { id: 'd', text: 'feature/bugfix โดยลบสาขา develop ทิ้งก่อน', isCorrect: false }
    ],
    explanation: 'ใน Git Flow สาขา hotfix จะถูกแตกออกจาก main/master โดยตรงเพื่อแก้บั๊กเร่งด่วนบนระบบจริง แล้วค่อย Merge กลับเข้าทั้ง main และ develop'
  },
  {
    id: 8,
    question: 'ในโมเดล Git Flow สาขาใดทำหน้าที่เป็นศูนย์กลางสำหรับรวบรวมฟีเจอร์ต่างๆ จากสมาชิกในทีมเพื่อพัฒนาและทดสอบก่อนขึ้นเวอร์ชันจริง?',
    options: [
      { id: 'a', text: 'develop', isCorrect: true },
      { id: 'b', text: 'hotfix', isCorrect: false },
      { id: 'c', text: 'gitignore', isCorrect: false },
      { id: 'd', text: 'origin/main', isCorrect: false }
    ],
    explanation: 'Git Flow ใช้สาขา develop เป็นสายกลางสำหรับรวบรวมและทดสอบฟีเจอร์ย่อยต่างๆ ก่อนส่งต่อไปยัง release และ main'
  },
  {
    id: 9,
    question: 'ความแตกต่างระหว่างคำสั่ง "git branch -d feature/test" กับ "git branch -D feature/test" คือข้อใด?',
    options: [
      { id: 'a', text: '-d ลบเฉพาะไฟล์เอกสาร ส่วน -D ลบเฉพาะโฟลเดอร์โปรเจกต์', isCorrect: false },
      { id: 'b', text: '-d เป็นการลบแบบปลอดภัย (เตือนถ้ายังไม่รวมงาน) ส่วน -D เป็นการบังคับลบแม้ยังไม่รวมงาน', isCorrect: true },
      { id: 'c', text: '-d ใช้เปลี่ยนชื่อ Branch ส่วน -D ใช้สลับ HEAD', isCorrect: false },
      { id: 'd', text: '-d ลบสาขาบน GitHub ส่วน -D ลบสาขาในเครื่องคอมพิวเตอร์', isCorrect: false }
    ],
    explanation: 'ตัวเล็ก -d (Safe Delete) ช่วยป้องกันโค้ดที่ยังไม่ Merge สูญหาย ส่วนตัวใหญ่ -D (Force Delete) ใช้บังคับลบทันที'
  },
  {
    id: 10,
    question: 'ข้อใดตั้งชื่อ Branch ตามมาตรฐานทีมพัฒนาซอฟต์แวร์ (Prefix + Kebab-case) ได้ถูกต้องและเหมาะสมที่สุด?',
    options: [
      { id: 'a', text: 'เพิ่มหน้า Login ใหม่ล่าสุด!', isCorrect: false },
      { id: 'b', text: 'feature/login page v2', isCorrect: false },
      { id: 'c', text: 'my work 01/11/2026', isCorrect: false },
      { id: 'd', text: 'feature/login-validation', isCorrect: true }
    ],
    explanation: 'ชื่อ Branch ไม่ควรเว้นวรรคหรือใช้สัญลักษณ์แปลกปลอม ควรใช้คำนำหน้า (feature/, fix/, hotfix/) ตามด้วยขีดกลางตัวพิมพ์เล็ก'
  }
]
</script>

<template>
  <div class="w-full space-y-10 pb-10 px-4 md:px-8">

    <!-- Page Header Banner -->
    <div
      class="bg-white rounded-2xl p-8 md:p-12 border border-indigo-100 shadow-sm relative overflow-hidden flex flex-col justify-center min-h-[250px]">
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none text-indigo-500">
        <GitBranch class="w-[420px] h-[420px] -translate-y-20 translate-x-20" />
      </div>
      <div class="relative z-10 w-full md:w-3/4 lg:w-2/3">
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <span
            class="px-4 py-1.5 bg-indigo-100 text-indigo-700 font-bold rounded-full text-sm uppercase tracking-wider shadow-sm">
            สัปดาห์ที่ 5
          </span>
          <span class="px-3 py-1 bg-blue-100 text-blue-800 font-semibold rounded-full text-xs">
            หน่วยที่ 3 (การแยกสาขาและการจัดการ Branch)
          </span>
        </div>
        <h1 class="text-3xl md:text-5xl font-bold text-indigo-950 mb-4 leading-tight">
          การแยกสาขาในการทำงาน (Git Branching)<br />
          <span class="text-xl md:text-3xl text-indigo-700">(git branch, git checkout &amp; Git Flow Workflow)</span>
        </h1>
        <p class="text-gray-600 text-base md:text-lg leading-relaxed">
          เรียนรู้การแยกสายงานพัฒนาคู่ขนานด้วย
          <code class="font-mono font-bold text-indigo-700">git branch</code>,
          <code class="font-mono font-bold text-indigo-700">git checkout</code> และ
          <code class="font-mono font-bold text-indigo-700">git checkout -b</code>,
          เข้าใจการทำงานของตัวชี้ <code class="font-mono font-bold text-indigo-700">HEAD</code>,
          โมเดลแบ่งสาขาทีมแบบ <strong>Git Flow</strong> (<code
            class="font-mono font-bold text-indigo-700">main / develop / feature / hotfix</code>)
          และการส่องกราฟทุกสายด้วย <code
            class="font-mono font-bold text-indigo-700">git log --oneline --graph --all</code>
        </p>
      </div>
    </div>

    <!-- Unit Objectives & Competencies -->
    <section>
      <div class="flex items-center gap-3 mb-6">
        <div class="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm">
          <Target class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">แผนการจัดการเรียนรู้และจุดประสงค์ประจำหน่วย</h2>
          <p class="text-sm text-gray-500 mt-0.5">หน่วยที่ 3: การแยกสาขาการทำงานและการบริหาร Branch เพื่อทำงานร่วมกัน
          </p>
        </div>
      </div>

      <div class="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-indigo-100 space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-3 text-indigo-700 font-bold">
                <Lightbulb class="w-5 h-5 shrink-0" />
                <span>1. ผลลัพธ์การเรียนรู้ระดับหน่วย</span>
              </div>
              <p class="text-xs sm:text-sm text-gray-700 leading-relaxed">
                ผู้เรียนสามารถสร้าง สลับ และจัดการสาขาการทำงาน (Branch) แยกจากสายหลักได้อย่างคล่องแคล่ว
                เข้าใจกลไกของตัวชี้ HEAD และบทบาทของแต่ละสาขาในโมเดล Git Flow สำหรับการทำงานเป็นทีม
              </p>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-3 text-blue-700 font-bold">
                <Award class="w-5 h-5 shrink-0" />
                <span>2. สมรรถนะประจำหน่วย</span>
              </div>
              <ul class="text-xs sm:text-sm text-gray-700 space-y-1.5 list-disc pl-4 leading-relaxed">
                <li>แยกฟีเจอร์ใหม่หรือแก้บั๊กด่วนออกจาก <code class="font-mono font-bold">main</code></li>
                <li>สร้างและสลับสาขาด้วย <code class="font-mono font-bold">git branch</code> และ <code
                    class="font-mono font-bold">git checkout -b</code></li>
                <li>วางโครงสร้างสาขาแบบ Git Flow (<code
                    class="font-mono font-bold">main, develop, feature, hotfix</code>)</li>
              </ul>
            </div>
          </div>

          <div class="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-2 mb-3 text-emerald-700 font-bold">
                <CheckCircle2 class="w-5 h-5 shrink-0" />
                <span>3. จุดประสงค์เชิงพฤติกรรม</span>
              </div>
              <ul class="text-xs sm:text-sm text-gray-700 space-y-1.5 list-disc pl-4 leading-relaxed">
                <li>อธิบายความหมายของ Branch Pointer และ <code class="font-mono font-bold">HEAD</code> ได้ถูกต้อง</li>
                <li>สังเกตไฟล์ใน VS Code ที่เปลี่ยนตามสาขาเมื่อสั่ง <code
                    class="font-mono font-bold">git checkout</code> ได้</li>
                <li>ส่องกราฟทุกสาขา เปลี่ยนชื่อ และลบ Branch ที่ไม่ใช้งานได้อย่างปลอดภัย</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 1: WHY BRANCHING? (CSS PARALLEL TRACKS ILLUSTRATION)        -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm">
          <GitBranch class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">1. ทำความรู้จัก Branch ปกติ: แตกสาขาออกไปทำ
            แล้วนำกลับมารวมจุดเดียว</h2>
          <p class="text-sm text-gray-500 mt-0.5">เข้าใจหลักการพื้นฐานของ Branch ก่อนเริ่มคำสั่งจริง: แยกกันทำคนละกิ่ง
            พอเสร็จก็นำมาบรรจบที่จุดเดียว</p>
        </div>
      </div>

      <!-- INTRO CARD: WHAT IS NORMAL BRANCHING & MERGE BACK TO ONE POINT -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border-2 border-indigo-200 shadow-sm space-y-6">
        <div class="flex items-start gap-3.5">
          <div class="p-2.5 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5">
            <GitBranch class="w-5 h-5" />
          </div>
          <div class="space-y-1.5">
            <h3 class="text-base sm:text-lg font-bold text-indigo-950">Branch ปกติคืออะไร? แตกออกไปแล้วจบที่ไหน?</h3>
            <p class="text-xs sm:text-sm text-gray-700 leading-relaxed">
              โดยปกติเมื่อสร้าง Git ขึ้นมาครั้งแรก โปรเจกต์จะมีเส้นหลักเพียง 1 เส้นคือ <code
                class="font-mono font-bold text-emerald-700">main</code>
              เปรียบเหมือน &quot;ถนนสายหลัก&quot; แต่เวลาทำงานจริงหลายคนหรือต้องทำหลายหน้าพร้อมกัน
              เราจึง <strong>แตก Branch ย่อยออกไป</strong> (เช่น คนหนึ่งทำหน้า Login อีกคนแก้แถบเมนู)
              เพื่อไม่ให้โค้ดตีกัน
              และเมื่อทุกคนทดสอบผ่านเรียบร้อย <strong>ก็จะนำ Branch เหล่านั้นกลับมารวมที่จุดเดียวกัน (Merge
                Point)</strong> กลายเป็นเวอร์ชันสมบูรณ์ชุดเดียว
            </p>
          </div>
        </div>

        <!-- FULL-WIDTH SVG+CSS DIAGRAM: BRANCH OUT -> WORK IN PARALLEL -> MERGE BACK TO ONE POINT -->
        <div class="p-5 sm:p-6 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span class="text-cyan-300 font-bold">LIFECYCLE VISUAL: BRANCH OUT &amp; MERGE BACK TO ONE POINT</span>
            <span
              class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">Unified
              v1.1 Result</span>
          </div>

          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 720 215" class="w-full min-w-[540px] h-auto select-none">
              <!-- Lane guide lines -->
              <line x1="25" y1="46" x2="695" y2="46" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="25" y1="108" x2="695" y2="108" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="25" y1="172" x2="695" y2="172" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />

              <!-- Main base line C1 -> C2 and subtle guide C2 -> M1 -->
              <line x1="70" y1="108" x2="185" y2="108" stroke="#10b981" stroke-width="5.5" stroke-linecap="round" />
              <line x1="185" y1="108" x2="565" y2="108" stroke="#065f46" stroke-width="3" stroke-dasharray="6 5" />
              <line x1="565" y1="108" x2="660" y2="108" stroke="#10b981" stroke-width="5.5" stroke-linecap="round" />

              <!-- Upper branch: feature/login (C2 -> F1 -> F2 -> M1) -->
              <path d="M185,108 C235,108 245,46 295,46 L445,46 C495,46 515,108 565,108" fill="none" stroke="#6366f1"
                stroke-width="4.5" stroke-linecap="round" />

              <!-- Lower branch: fix/navbar (C2 -> B1 -> M1) -->
              <path d="M185,108 C240,108 255,172 325,172 L425,172 C485,172 515,108 565,108" fill="none" stroke="#f59e0b"
                stroke-width="4.5" stroke-linecap="round" />

              <!-- C1 -->
              <g>
                <circle cx="70" cy="108" r="18" fill="#059669" stroke="#020617" stroke-width="4" />
                <text x="70" y="112" text-anchor="middle" fill="#ffffff" font-size="11" font-family="monospace"
                  font-weight="bold">C1</text>
                <text x="70" y="138" text-anchor="middle" fill="#94a3b8" font-size="10"
                  font-family="sans-serif">สร้างโปรเจกต์</text>
              </g>

              <!-- C2 (Split Point) -->
              <g>
                <circle cx="185" cy="108" r="20" fill="#10b981" stroke="#34d399" stroke-width="4" />
                <text x="185" y="112" text-anchor="middle" fill="#022c22" font-size="12" font-family="monospace"
                  font-weight="bold">C2</text>
                <rect x="142" y="133" width="86" height="19" rx="5" fill="#064e3b" stroke="#10b981" stroke-width="1" />
                <text x="185" y="146" text-anchor="middle" fill="#6ee7b7" font-size="10" font-family="sans-serif"
                  font-weight="bold">จุดแตกสาขา</text>
              </g>

              <!-- Upper branch nodes F1, F2 -->
              <g>
                <circle cx="305" cy="46" r="16" fill="#6366f1" stroke="#020617" stroke-width="3.5" />
                <text x="305" y="50" text-anchor="middle" fill="#ffffff" font-size="11" font-family="monospace"
                  font-weight="bold">F1</text>
                <text x="305" y="21" text-anchor="middle" fill="#c7d2fe" font-size="10" font-family="monospace">feat:
                  form</text>

                <circle cx="435" cy="46" r="16" fill="#818cf8" stroke="#020617" stroke-width="3.5" />
                <text x="435" y="50" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">F2</text>
                <text x="435" y="21" text-anchor="middle" fill="#c7d2fe" font-size="10" font-family="monospace">feat:
                  auth</text>

                <rect x="330" y="58" width="90" height="18" rx="5" fill="#4f46e5" />
                <text x="375" y="70" text-anchor="middle" fill="#ffffff" font-size="10" font-family="monospace"
                  font-weight="bold">feature/login</text>
              </g>

              <!-- Lower branch node B1 -->
              <g>
                <circle cx="375" cy="172" r="16" fill="#f59e0b" stroke="#020617" stroke-width="3.5" />
                <text x="375" y="176" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">B1</text>
                <rect x="332" y="192" width="86" height="18" rx="5" fill="#d97706" />
                <text x="375" y="204" text-anchor="middle" fill="#ffffff" font-size="10" font-family="monospace"
                  font-weight="bold">fix/navbar</text>
                <text x="455" y="196" text-anchor="start" fill="#fcd34d" font-size="10" font-family="monospace">fix:
                  menu link</text>
              </g>

              <!-- M1 (Merge Back Point) -->
              <g>
                <circle cx="565" cy="108" r="22" fill="#22c55e" stroke="#facc15" stroke-width="4.5" />
                <text x="565" y="112" text-anchor="middle" fill="#052e16" font-size="12" font-family="monospace"
                  font-weight="bold">M1</text>
                <rect x="515" y="58" width="100" height="20" rx="6" fill="#facc15" />
                <text x="565" y="72" text-anchor="middle" fill="#0f172a" font-size="10" font-family="sans-serif"
                  font-weight="bold">จุดรวมงาน (Merge)</text>
                <rect x="537" y="135" width="56" height="18" rx="5" fill="#10b981" />
                <text x="565" y="147" text-anchor="middle" fill="#022c22" font-size="10" font-family="monospace"
                  font-weight="bold">main v1.1</text>
              </g>

              <!-- Next Ready Node -->
              <circle cx="655" cy="108" r="13" fill="#059669" stroke="#34d399" stroke-width="2"
                stroke-dasharray="3 2" />
              <text x="655" y="136" text-anchor="middle" fill="#6ee7b7" font-size="10"
                font-family="sans-serif">ปล่อยใช้งานจริง</text>
            </svg>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-slate-900 border border-emerald-500/30">
              <div class="font-bold text-emerald-300">1. แตกสาขาจากจุดเสถียร (C2)</div>
              <p class="text-slate-300 mt-0.5">แยกเส้นทางจากจุดที่เว็บทำงานได้ปกติ เพื่อไม่ให้กระทบงานหลัก</p>
            </div>
            <div class="p-3 rounded-xl bg-slate-900 border border-indigo-500/30">
              <div class="font-bold text-indigo-300">2. แยกพัฒนาคนละส่วน (F1-F2 / B1)</div>
              <p class="text-slate-300 mt-0.5">คนทำฟีเจอร์ใช้ <code class="font-mono">feat:</code> คนแก้บั๊กใช้ <code
                  class="font-mono">fix:</code> ทำงานพร้อมกันได้</p>
            </div>
            <div class="p-3 rounded-xl bg-slate-900 border border-amber-400/40">
              <div class="font-bold text-amber-300">3. นำกลับมารวมที่จุดเดียว (M1)</div>
              <p class="text-slate-300 mt-0.5">เมื่อทุกสาขาเสร็จและทดสอบผ่าน ก็นำกลับมารวมบน <code
                  class="font-mono">main</code> เป็นเวอร์ชันเดียว</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- BAD APPROACH: SINGLE TRACK -->
        <div
          class="bg-white rounded-3xl p-6 sm:p-7 border-2 border-rose-200 shadow-sm space-y-5 relative overflow-hidden">
          <div class="flex items-center justify-between gap-2">
            <span
              class="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
              <AlertTriangle class="w-3.5 h-3.5" />
              <span>แบบเสี่ยง: ทำทุกอย่างบน main เส้นเดียว</span>
            </span>
            <span class="text-xs font-mono font-bold text-rose-600">Danger Zone</span>
          </div>

          <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">
            หากแก้ไฟล์ทับไปมาเช่น <code class="font-mono font-bold">project_v1</code>, <code
              class="font-mono font-bold">project_final</code> หรือเขียนโค้ดทดลองลงบน <code
              class="font-mono font-bold text-slate-800">main</code> โดยตรง
            พอโค้ดพังกลางทาง <strong>ระบบจริงของทั้งทีมจะใช้งานไม่ได้ทันที</strong>
          </p>

          <!-- PURE CSS SINGLE TRACK DIAGRAM -->
          <div class="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <div class="text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span>TRACK: main (Production &amp; Dev ปนกัน)</span>
              <span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">LIVE
                ERROR</span>
            </div>

            <div class="relative pt-4 pb-2 flex items-center justify-between gap-2">
              <div
                class="absolute left-6 right-6 top-8 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full">
              </div>

              <div class="relative z-10 flex flex-col items-center gap-1.5">
                <div
                  class="w-9 h-9 rounded-full bg-emerald-500 border-4 border-slate-950 shadow-md flex items-center justify-center text-[11px] font-mono font-black text-slate-950">
                  C1</div>
                <span class="text-[10px] font-mono text-emerald-300">หน้าแรกเสร็จ</span>
              </div>

              <div class="relative z-10 flex flex-col items-center gap-1.5">
                <div
                  class="w-9 h-9 rounded-full bg-emerald-500 border-4 border-slate-950 shadow-md flex items-center justify-center text-[11px] font-mono font-black text-slate-950">
                  C2</div>
                <span class="text-[10px] font-mono text-emerald-300">เว็บเสถียร</span>
              </div>

              <div class="relative z-10 flex flex-col items-center gap-1.5">
                <div
                  class="w-10 h-10 rounded-full bg-rose-500 border-4 border-slate-950 shadow-lg ring-4 ring-rose-500/30 flex items-center justify-center text-[11px] font-mono font-black text-white animate-pulse">
                  C3!</div>
                <span class="text-[10px] font-mono text-rose-300 font-bold">พังกลางทาง!</span>
              </div>
            </div>

            <div
              class="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-[11px] text-rose-200 flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 text-rose-400 shrink-0" />
              <span>ผู้ใช้จริงเปิดเว็บไม่ได้ เพื่อนร่วมทีมดึงโค้ด main ไปทำงานต่อไม่ได้!</span>
            </div>
          </div>
        </div>

        <!-- GOOD APPROACH: BRANCHING PARALLEL TRACK -->
        <div
          class="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-200 shadow-sm space-y-5 relative overflow-hidden">
          <div class="flex items-center justify-between gap-2">
            <span
              class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>แบบมืออาชีพ: แตก Branch คู่ขนาน</span>
            </span>
            <span class="text-xs font-mono font-bold text-emerald-600">Safe Workflow</span>
          </div>

          <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">
            ใช้ <code class="font-mono font-bold text-indigo-700">git checkout -b feature/login</code>
            แตกสาขาออกมาจากจุดที่เว็บเสถียร (<code class="font-mono font-bold">C2</code>)
            ทำให้ทีมแบ่งงานกันทำคนละสาขาได้เต็มที่ <strong>โดยที่สาขาหลัก <code class="font-mono font-bold">main</code>
              ยังปลอดภัย 100%</strong>
          </p>

          <!-- PURE CSS TWO-TRACK BRANCHING DIAGRAM -->
          <div class="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <div class="text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span>PARALLEL TRACKS: main + feature/login</span>
              <span
                class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">MAIN
                SAFE</span>
            </div>

            <div class="space-y-4 pt-1">
              <!-- Upper Lane: feature/login -->
              <div class="relative flex items-center gap-3 pl-[34%] sm:pl-[36%]">
                <div
                  class="absolute left-[26%] top-5 w-10 h-9 border-l-2 border-t-2 border-indigo-400 rounded-tl-xl pointer-events-none">
                </div>

                <div
                  class="relative z-10 flex-1 flex items-center justify-between bg-indigo-950/60 border border-indigo-500/40 rounded-xl px-3 py-2">
                  <div class="flex items-center gap-2.5">
                    <div
                      class="w-7 h-7 rounded-full bg-indigo-500 border-2 border-slate-950 flex items-center justify-center text-[10px] font-mono font-black text-white">
                      C3</div>
                    <div class="w-6 h-0.5 bg-indigo-400"></div>
                    <div
                      class="w-7 h-7 rounded-full bg-cyan-400 border-2 border-slate-950 flex items-center justify-center text-[10px] font-mono font-black text-slate-950">
                      C4</div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span
                      class="px-2 py-0.5 rounded bg-indigo-500 text-white text-[10px] font-mono font-bold">feature/login</span>
                    <span
                      class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-mono font-black">HEAD</span>
                  </div>
                </div>
              </div>

              <!-- Lower Lane: main -->
              <div class="relative flex items-center justify-between px-2">
                <div class="absolute left-6 right-6 top-4 h-1.5 bg-emerald-500/70 rounded-full"></div>
                <div class="relative z-10 flex items-center gap-6 sm:gap-10">
                  <div class="flex flex-col items-center gap-1">
                    <div
                      class="w-8 h-8 rounded-full bg-emerald-500 border-4 border-slate-950 flex items-center justify-center text-[10px] font-mono font-black text-slate-950">
                      C1</div>
                    <span class="text-[10px] font-mono text-emerald-300">เริ่มต้น</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div
                      class="w-8 h-8 rounded-full bg-emerald-500 border-4 border-slate-950 ring-2 ring-emerald-400/50 flex items-center justify-center text-[10px] font-mono font-black text-slate-950">
                      C2</div>
                    <span class="text-[10px] font-mono text-emerald-300 font-bold">จุดแตกสาขา</span>
                  </div>
                </div>
                <div
                  class="relative z-10 flex items-center gap-2 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-lg">
                  <span class="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span class="text-[11px] font-mono font-bold text-emerald-300">main (พร้อมใช้งานเสมอ)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 2: BOOKMARK ANALOGY & UNIFIED POINTER DIAGRAM (CHECKOUT)    -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm">
          <Compass class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">2. เบื้องหลังของ Branch และตัวชี้ HEAD
            (มองให้เห็นภาพ)</h2>
          <p class="text-sm text-gray-500 mt-0.5">Git ไม่ได้ก๊อปปี้โฟลเดอร์หลายชุด แต่ใช้สมุดประวัติเล่มเดียวที่มี
            &quot;ที่คั่นหนังสือ&quot; บอกว่ากำลังเปิดหน้าไหนอยู่</p>
        </div>
      </div>

      <!-- Intro Callout Box -->
      <div class="p-4 sm:p-5 rounded-2xl bg-indigo-50/90 border border-indigo-200 flex items-start gap-3.5 shadow-2xs">
        <div class="p-2 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5">
          <Lightbulb class="w-4 h-4" />
        </div>
        <div class="space-y-1 text-xs sm:text-sm text-indigo-950 leading-relaxed">
          <div class="font-bold text-indigo-900">เกริ่นนำ: เวลาแตก Branch ใหม่ Git เก็บข้อมูลยังไง และ HEAD คืออะไร?
          </div>
          <p class="text-gray-700">
            เวลาเราสร้าง Branch หลายคนอาจนึกว่าคอมพิวเตอร์ต้องคัดลอกโฟลเดอร์งานทั้งหมดออกมาเป็นหลายชุดให้เปลืองพื้นที่
            แต่ความจริง Git เก็บประวัติการบันทึก (<strong class="text-slate-900">Commit</strong> เช่น C1, C2, C3) ไว้ใน
            <strong>ฐานข้อมูลชุดเดียว</strong>
            แล้วเอาป้ายชื่อ <strong class="text-emerald-700">Branch</strong> ไปแปะคั่นไว้แต่ละจุดเหมือน
            <strong>&quot;ที่คั่นหนังสือ&quot;</strong>
            ส่วนคำว่า <strong class="text-amber-700">HEAD</strong> คือตัวชี้ที่บอกว่า
            <em>&quot;ตอนนี้คอมพิวเตอร์กำลังเปิดหน้าของ Branch ไหนให้เราเห็นใน VS Code&quot;</em>
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <!-- Left: Bookmark Analogy -->
        <div
          class="lg:col-span-5 bg-white rounded-3xl p-6 border border-indigo-100 shadow-sm space-y-5 flex flex-col justify-between">
          <div class="space-y-4">
            <h3 class="text-base font-bold text-indigo-950 flex items-center gap-2">
              <Layers class="w-5 h-5 text-indigo-600" />
              <span>เทียบให้ชัด: สมุดบันทึก 1 เล่ม กับ ที่คั่นหนังสือ</span>
            </h3>

            <div class="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2.5">
              <div class="text-xs font-bold text-rose-700">เข้าใจผิด (แบบเก่า): ตั้งชื่อไฟล์หรือก๊อปปี้โฟลเดอร์ซ้ำ</div>
              <div class="grid grid-cols-3 gap-2">
                <div class="p-2 rounded-xl bg-white border border-rose-200 text-center space-y-1">
                  <Folder class="w-4 h-4 text-rose-500 mx-auto" />
                  <div class="text-[10px] font-mono font-bold text-slate-700">proj_v1/</div>
                  <div class="text-[10px] text-rose-600 font-mono">200 MB</div>
                </div>
                <div class="p-2 rounded-xl bg-white border border-rose-200 text-center space-y-1">
                  <Folder class="w-4 h-4 text-rose-500 mx-auto" />
                  <div class="text-[10px] font-mono font-bold text-slate-700">proj_final/</div>
                  <div class="text-[10px] text-rose-600 font-mono">200 MB</div>
                </div>
                <div class="p-2 rounded-xl bg-white border border-rose-200 text-center space-y-1">
                  <Folder class="w-4 h-4 text-rose-500 mx-auto" />
                  <div class="text-[10px] font-mono font-bold text-slate-700">proj_จริง/</div>
                  <div class="text-[10px] text-rose-600 font-mono">200 MB</div>
                </div>
              </div>
              <p class="text-[11px] text-gray-600">เปลืองพื้นที่ 600 MB และสร้างความสับสนว่าไฟล์ไหนใหม่สุด</p>
            </div>

            <div class="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
              <div class="text-xs font-bold text-indigo-900">ความจริงใน Git: มี 3 ชิ้นทำงานร่วมกันบนสายประวัติเดียวกัน
              </div>

              <div class="space-y-2 text-xs">
                <div class="p-2.5 rounded-xl bg-white border border-slate-200 flex items-start gap-2.5">
                  <span
                    class="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono font-bold text-[10px] shrink-0 mt-0.5">C1-C3</span>
                  <div class="text-gray-700 leading-relaxed">
                    <strong class="text-slate-900">Commit</strong> = หน้าประวัติในสมุดเล่มเดียวกัน (มีชุดเดียว
                    ไม่ได้ก๊อปปี้ซ้ำ)
                  </div>
                </div>

                <div class="p-2.5 rounded-xl bg-white border border-emerald-200 flex items-start gap-2.5">
                  <span
                    class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-mono font-black text-[10px] shrink-0 mt-0.5">Branch</span>
                  <div class="text-gray-700 leading-relaxed">
                    <strong class="text-emerald-900">Branch (main / feature/ui)</strong> = ที่คั่นหนังสือ
                    เสียบคั่นไว้คนละหน้าเพื่อให้จำตำแหน่งได้
                  </div>
                </div>

                <div class="p-2.5 rounded-xl bg-white border border-amber-300 flex items-start gap-2.5">
                  <span
                    class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-black text-[10px] shrink-0 mt-0.5">HEAD</span>
                  <div class="text-gray-700 leading-relaxed">
                    <strong class="text-amber-900">HEAD</strong> = นิ้วมือที่ชี้ว่า
                    <strong>&quot;หน้าไหนที่กำลังเปิดแสดงในเครื่องตอนนี้&quot;</strong>
                  </div>
                </div>
              </div>

              <p class="text-[11px] text-indigo-900 leading-relaxed pt-1">
                คำสั่ง <code class="font-mono font-bold">git checkout</code> ก็คือการย้าย <strong>HEAD</strong>
                ไปเปิดดูหน้าที่อีก Branch เสียบคั่นไว้ ไฟล์ในเครื่องจึงเปลี่ยนตามทันที
              </p>
            </div>
          </div>
        </div>

        <!-- Right: Unified 3-Column Pointer Lab -->
        <div
          class="lg:col-span-7 bg-slate-900 rounded-3xl p-6 text-white border border-indigo-500/30 shadow-md flex flex-col justify-between space-y-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="space-y-1">
              <span class="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">Interactive Pointer
                Diagram</span>
              <h3 class="text-base sm:text-lg font-bold text-white">คลิกปุ่มหรือป้าย Branch เพื่อดู HEAD
                ขยับบนสายเดียวกัน</h3>
              <p class="text-xs text-slate-300 leading-relaxed">
                สถานการณ์จำลอง: โปรเจกต์มีประวัติ C1 -&gt; C2 -&gt; C3 โดย <code
                  class="font-mono text-emerald-300">main</code> อยู่แค่หน้าหลัก (C2) ส่วน <code
                  class="font-mono text-indigo-300">feature/ui</code> ทำแถบเมนูเพิ่มต่อที่ C3
                ลองกดสลับดูไฟล์และหน้าเว็บด้านล่าง
              </p>
            </div>
            <div class="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
              <button type="button" @click="activePointerDemo = 'main'"
                class="px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer"
                :class="activePointerDemo === 'main' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'">
                git checkout main
              </button>
              <button type="button" @click="activePointerDemo = 'feature/ui'"
                class="px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer"
                :class="activePointerDemo === 'feature/ui' ? 'bg-indigo-500 text-white shadow' : 'text-slate-300 hover:text-white'">
                git checkout feature/ui
              </button>
            </div>
          </div>

          <div class="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
            <div class="text-[11px] font-mono text-slate-400 flex items-center justify-between">
              <span>สายประวัติเดียวร่วมกัน (Shared Repository History)</span>
              <span class="text-amber-300 font-bold">เปิดดู: {{ activePointerDemo }}</span>
            </div>

            <div class="relative pt-1 pb-2">
              <!-- ROW 1: HEAD POINTER -->
              <div class="grid grid-cols-3 gap-2 items-end min-h-[48px]">
                <div></div>
                <div class="flex flex-col items-center">
                  <div class="transition-all duration-300 flex flex-col items-center"
                    :class="activePointerDemo === 'main' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'">
                    <span
                      class="px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[11px] font-mono font-black shadow animate-pulse">
                      HEAD (กำลังเปิดอยู่)
                    </span>
                    <div class="w-0.5 h-2.5 bg-amber-400"></div>
                    <div class="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-amber-400"></div>
                  </div>
                </div>
                <div class="flex flex-col items-center">
                  <div class="transition-all duration-300 flex flex-col items-center"
                    :class="activePointerDemo === 'feature/ui' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1 pointer-events-none'">
                    <span
                      class="px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[11px] font-mono font-black shadow animate-pulse">
                      HEAD (กำลังเปิดอยู่)
                    </span>
                    <div class="w-0.5 h-2.5 bg-amber-400"></div>
                    <div class="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-amber-400"></div>
                  </div>
                </div>
              </div>

              <!-- ROW 2: BRANCH BOOKMARK TAGS -->
              <div class="grid grid-cols-3 gap-2 items-end mt-1">
                <div></div>
                <div class="flex flex-col items-center">
                  <button type="button" @click="activePointerDemo = 'main'"
                    class="px-3 py-1 rounded-lg text-xs font-mono font-black transition-all cursor-pointer border-2"
                    :class="activePointerDemo === 'main'
                      ? 'bg-emerald-500 text-slate-950 border-amber-300 shadow-md scale-105'
                      : 'bg-emerald-950/70 text-emerald-300 border-emerald-600/60 hover:bg-emerald-900/70'">
                    main
                  </button>
                  <div class="w-0.5 h-3 bg-emerald-400"></div>
                  <div class="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-emerald-400"></div>
                </div>

                <div class="flex flex-col items-center">
                  <button type="button" @click="activePointerDemo = 'feature/ui'"
                    class="px-3 py-1 rounded-lg text-xs font-mono font-black transition-all cursor-pointer border-2"
                    :class="activePointerDemo === 'feature/ui'
                      ? 'bg-indigo-500 text-white border-amber-300 shadow-md scale-105'
                      : 'bg-indigo-950/70 text-indigo-300 border-indigo-600/60 hover:bg-indigo-900/70'">
                    feature/ui
                  </button>
                  <div class="w-0.5 h-3 bg-indigo-400"></div>
                  <div class="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-indigo-400"></div>
                </div>
              </div>

              <!-- ROW 3: SHARED COMMIT CHAIN -->
              <div class="relative mt-1.5">
                <div class="absolute left-[16%] right-[16%] top-5 h-1.5 bg-slate-700 rounded-full"></div>
                <div class="absolute left-[16%] top-5 h-1.5 rounded-full transition-all duration-300"
                  :class="activePointerDemo === 'main' ? 'w-[34%] bg-emerald-500' : 'w-[68%] bg-gradient-to-r from-emerald-500 to-indigo-500'">
                </div>

                <div class="grid grid-cols-3 gap-2 relative z-10">
                  <div class="flex flex-col items-center text-center gap-1.5">
                    <div
                      class="w-11 h-11 rounded-full bg-slate-700 border-4 border-slate-950 text-slate-200 text-xs font-mono font-black flex items-center justify-center">
                      C1
                    </div>
                    <span class="text-[11px] font-bold text-slate-300">สร้างเว็บเริ่มต้น</span>
                  </div>

                  <div class="flex flex-col items-center text-center gap-1.5">
                    <div
                      class="w-11 h-11 rounded-full border-4 border-slate-950 text-xs font-mono font-black flex items-center justify-center transition-all duration-300"
                      :class="activePointerDemo === 'main'
                        ? 'bg-emerald-500 text-slate-950 ring-4 ring-amber-400/70 scale-110'
                        : 'bg-emerald-600 text-white'">
                      C2
                    </div>
                    <span class="text-[11px] font-bold text-emerald-300">หน้าหลักเสถียร</span>
                  </div>

                  <div class="flex flex-col items-center text-center gap-1.5">
                    <div
                      class="w-11 h-11 rounded-full border-4 border-slate-950 text-xs font-mono font-black flex items-center justify-center transition-all duration-300"
                      :class="activePointerDemo === 'feature/ui'
                        ? 'bg-indigo-500 text-white ring-4 ring-amber-400/70 scale-110'
                        : 'bg-slate-800 text-slate-400 border-dashed border-slate-600 opacity-65'">
                      C3
                    </div>
                    <span class="text-[11px] font-bold transition-colors"
                      :class="activePointerDemo === 'feature/ui' ? 'text-indigo-300' : 'text-slate-500'">
                      เพิ่มแถบเมนู
                    </span>
                    <span v-if="activePointerDemo === 'main'"
                      class="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      เก็บอยู่ใน Git (ยังไม่เปิดใช้)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Live Output Strip: Files + Mini Webpage Preview -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
              <div class="sm:col-span-7 p-3.5 rounded-xl bg-slate-900 border border-slate-700/80 space-y-2">
                <div class="text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>ไฟล์ในโฟลเดอร์ตอนนี้:</span>
                  <span class="text-amber-300 font-bold">{{ pointerFilesMap[activePointerDemo].length }} ไฟล์</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <div v-for="file in pointerFilesMap[activePointerDemo]" :key="file.name"
                    class="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 flex items-center gap-1.5 text-[11px] font-mono">
                    <FileCode class="w-3.5 h-3.5 text-cyan-400" />
                    <span class="text-white font-bold">{{ file.name }}</span>
                  </div>
                </div>
                <p class="text-[11px] text-slate-300 leading-relaxed">
                  {{ activePointerDemo === 'main'
                    ? 'ตอนนี้ HEAD ชี้ที่ main (C2) จึงยังไม่เห็นไฟล์ navbar.css ที่เพื่อนทำค้างไว้ใน C3'
                    : 'ตอนนี้ HEAD ย้ายมาที่ feature/ui (C3) แล้ว Git จึงหยิบ navbar.css จากประวัติออกมาให้ใช้งานทันที' }}
                </p>
              </div>

              <div
                class="sm:col-span-5 p-3 rounded-xl bg-slate-900 border border-slate-700/80 space-y-2 flex flex-col justify-between">
                <div class="text-[10px] font-mono text-slate-400">ผลหน้าเว็บในเบราว์เซอร์:</div>
                <div class="rounded-lg bg-white p-2 border border-slate-300 space-y-1.5">
                  <div v-if="activePointerDemo === 'feature/ui'"
                    class="h-4 rounded bg-gradient-to-r from-indigo-600 to-cyan-500 px-1.5 flex items-center justify-between">
                    <span class="text-[8px] font-mono font-bold text-white">NAVBAR (navbar.css)</span>
                    <span class="w-2 h-1 rounded-full bg-white/80"></span>
                  </div>
                  <div v-else
                    class="h-4 rounded border border-dashed border-slate-300 flex items-center justify-center text-[8px] font-mono text-slate-400">
                    (ยังไม่มีแถบ Navbar)
                  </div>
                  <div class="h-7 rounded bg-slate-100 border border-slate-200 flex items-center px-2">
                    <span class="text-[9px] font-mono font-bold text-slate-700">index.html Content</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 3: GUIDED 5-STEP STORYBOARD (CONNECTED TREE + VS CODE)      -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl p-6 md:p-8 border-2 border-indigo-200 shadow-sm space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-indigo-600 rounded-xl text-white shadow-sm">
            <Play class="w-6 h-6" />
          </div>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-indigo-950">3. ตัวอย่างทีละขั้น: แตกสาขา สลับสาขา
              และดูไฟล์เปลี่ยนใน VS Code</h2>
            <p class="text-xs sm:text-sm text-gray-500">กดปุ่ม &quot;ขั้นถัดไป&quot;
              หรือเลือกทีละขั้นตอนเพื่อดูแผนภาพต้นไม้แตกสาขาจริงควบคู่กับ VS Code</p>
          </div>
        </div>

        <div class="flex items-center gap-2 self-start md:self-auto">
          <button type="button" :disabled="storyboardStep === 0"
            @click="storyboardStep = Math.max(0, storyboardStep - 1)"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300">
            <ArrowLeft class="w-3.5 h-3.5" />
            <span>ย้อนกลับ</span>
          </button>
          <button type="button" :disabled="storyboardStep === storyboardSteps.length - 1"
            @click="storyboardStep = Math.min(storyboardSteps.length - 1, storyboardStep + 1)"
            class="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
            <span>ขั้นถัดไป</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <!-- Step Pills Stepper -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <button v-for="s in storyboardSteps" :key="s.id" type="button" @click="storyboardStep = s.id"
          class="p-2.5 rounded-xl border text-left transition-all cursor-pointer" :class="storyboardStep === s.id
            ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
            : storyboardStep > s.id
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
              : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-indigo-300'">
          <div class="text-[11px] font-bold leading-snug">{{ s.shortLabel }}</div>
        </button>
      </div>

      <!-- Command + Explanation Banner -->
      <div
        class="p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="text-xs font-mono font-bold text-indigo-700">คำสั่งในขั้นตอนนี้: <span
              class="px-2 py-0.5 rounded bg-slate-900 text-cyan-300">$ {{ currentStory.command }}</span></div>
          <p class="text-xs sm:text-sm font-semibold text-indigo-950 leading-relaxed">{{ currentStory.explanation }}</p>
        </div>
      </div>

      <!-- 2-Column Visual: Connected SVG+CSS Tree (Left) | VS Code + Terminal (Right) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- LEFT: Real Connected 3-Branch Metro Tree SVG -->
        <div
          class="lg:col-span-7 p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-3 flex flex-col justify-between">
          <div class="flex items-center justify-between text-xs font-mono">
            <span class="text-cyan-300 font-bold">CONNECTED BRANCH TREE GRAPH</span>
            <span class="px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">HEAD -&gt; {{
              currentStory.headBranch }}</span>
          </div>

          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 640 230" class="w-full min-w-[500px] h-auto select-none">
              <!-- Guide lane lines -->
              <line x1="20" y1="52" x2="620" y2="52" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="20" y1="120" x2="620" y2="120" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="20" y1="188" x2="620" y2="188" stroke="#1e293b" stroke-width="1" stroke-dasharray="4 4" />

              <!-- MAIN LINE: C1 (75,120) -> C2 (195,120) -->
              <line x1="75" y1="120" x2="195" y2="120" stroke="#10b981" stroke-width="5" stroke-linecap="round" />
              <line v-if="currentStory.showMerged" x1="195" y1="120" x2="535" y2="120" stroke="#065f46" stroke-width="3"
                stroke-dasharray="5 5" />

              <!-- FEATURE/PROFILE BRANCH CURVE FROM C2 -->
              <path v-if="currentStory.showProfileBranch" d="M195,120 C245,120 250,52 315,52" fill="none"
                stroke="#6366f1" stroke-width="4.5" stroke-linecap="round" />
              <line v-if="currentStory.showC3" x1="315" y1="52" x2="375" y2="52" stroke="#818cf8" stroke-width="4.5"
                stroke-linecap="round" />
              <!-- Merge back curve from C3 -> M1 -->
              <path v-if="currentStory.showMerged" d="M375,52 C445,52 475,120 535,120" fill="none" stroke="#818cf8"
                stroke-width="4.5" stroke-linecap="round" />

              <!-- HOTFIX/HEADER BRANCH CURVE DOWNWARD FROM C2 -->
              <path v-if="currentStory.showHotfixBranch" d="M195,120 C245,120 250,188 315,188" fill="none"
                stroke="#f43f5e" stroke-width="4.5" stroke-linecap="round" />
              <!-- Merge back curve from H1 -> M1 -->
              <path v-if="currentStory.showMerged" d="M315,188 C415,188 475,120 535,120" fill="none" stroke="#f43f5e"
                stroke-width="4.5" stroke-linecap="round" />

              <!-- NODE C1 -->
              <g>
                <circle cx="75" cy="120" r="18" fill="#059669" stroke="#020617" stroke-width="4" />
                <text x="75" y="124" text-anchor="middle" fill="#ffffff" font-size="12" font-family="monospace"
                  font-weight="bold">C1</text>
                <text x="75" y="150" text-anchor="middle" fill="#94a3b8" font-size="10"
                  font-family="sans-serif">index.html</text>
              </g>

              <!-- NODE C2 (Common Branch Point) -->
              <g>
                <circle cx="195" cy="120" r="19" fill="#10b981"
                  :stroke="currentStory.headTarget === 'C2' ? '#facc15' : '#020617'"
                  :stroke-width="currentStory.headTarget === 'C2' ? 5 : 4" />
                <text x="195" y="124" text-anchor="middle" fill="#022c22" font-size="12" font-family="monospace"
                  font-weight="bold">C2</text>
                <g v-if="!currentStory.showMerged">
                  <rect x="172" y="143" width="46" height="18" rx="5" fill="#10b981" />
                  <text x="195" y="155" text-anchor="middle" fill="#022c22" font-size="10" font-family="monospace"
                    font-weight="bold">main</text>
                </g>
                <text v-else x="195" y="150" text-anchor="middle" fill="#6ee7b7" font-size="10"
                  font-family="sans-serif">จุดแตกสาขา</text>
              </g>

              <!-- NODE C3 (feature/profile) -->
              <g v-if="currentStory.showC3">
                <circle cx="375" cy="52" r="19" fill="#6366f1"
                  :stroke="currentStory.headTarget === 'C3' ? '#facc15' : '#020617'"
                  :stroke-width="currentStory.headTarget === 'C3' ? 5 : 4" />
                <text x="375" y="56" text-anchor="middle" fill="#ffffff" font-size="12" font-family="monospace"
                  font-weight="bold">C3</text>
                <rect x="319" y="10" width="112" height="20" rx="6" fill="#4f46e5" />
                <text x="375" y="24" text-anchor="middle" fill="#ffffff" font-size="10" font-family="monospace"
                  font-weight="bold">feature/profile</text>
                <text x="375" y="83" text-anchor="middle" fill="#a5b4fc" font-size="10" font-family="monospace">+
                  profile.html</text>
              </g>
              <g v-else-if="currentStory.showProfileBranch">
                <circle cx="315" cy="52" r="10" fill="#4f46e5" stroke="#facc15" stroke-width="3"
                  stroke-dasharray="3 2" />
                <rect x="336" y="41" width="112" height="22" rx="6" fill="#4f46e5" />
                <text x="392" y="56" text-anchor="middle" fill="#ffffff" font-size="11" font-family="monospace"
                  font-weight="bold">feature/profile</text>
                <text x="392" y="79" text-anchor="middle" fill="#c7d2fe" font-size="10" font-family="sans-serif">(รอ
                  Commit แรกบนสาขา)</text>
              </g>

              <!-- NODE H1 (hotfix/header) -->
              <g v-if="currentStory.showH1">
                <circle cx="315" cy="188" r="19" fill="#f43f5e"
                  :stroke="currentStory.headTarget === 'H1' ? '#facc15' : '#020617'"
                  :stroke-width="currentStory.headTarget === 'H1' ? 5 : 4" />
                <text x="315" y="192" text-anchor="middle" fill="#ffffff" font-size="12" font-family="monospace"
                  font-weight="bold">H1</text>
                <rect x="195" y="177" width="96" height="22" rx="6" fill="#e11d48" />
                <text x="243" y="192" text-anchor="middle" fill="#ffffff" font-size="10" font-family="monospace"
                  font-weight="bold">hotfix/header</text>
                <text x="315" y="219" text-anchor="middle" fill="#fda4af" font-size="10" font-family="monospace">+
                  header-fix.css</text>
              </g>

              <!-- NODE M1 (Unified Merge Point on main) -->
              <g v-if="currentStory.showMerged">
                <circle cx="535" cy="120" r="22" fill="#22c55e" stroke="#facc15" stroke-width="5" />
                <text x="535" y="124" text-anchor="middle" fill="#052e16" font-size="12" font-family="monospace"
                  font-weight="bold">M1</text>
                <rect x="502" y="148" width="66" height="19" rx="5" fill="#10b981" />
                <text x="535" y="161" text-anchor="middle" fill="#022c22" font-size="10" font-family="monospace"
                  font-weight="bold">main v1.1</text>
                <text x="535" y="182" text-anchor="middle" fill="#fde047" font-size="10" font-family="sans-serif"
                  font-weight="bold">รวมงานจุดเดียว!</text>
              </g>

              <!-- ACTIVE HEAD BADGE (Moves cleanly to active target) -->
              <g v-if="currentStory.headTarget === 'C2' && currentStory.headBranch === 'main'">
                <rect x="169" y="72" width="52" height="20" rx="6" fill="#facc15" />
                <text x="195" y="86" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">HEAD</text>
                <line x1="195" y1="92" x2="195" y2="100" stroke="#facc15" stroke-width="2.5" />
              </g>
              <g v-else-if="currentStory.headBranch === 'feature/profile' && !currentStory.showC3">
                <rect x="289" y="10" width="52" height="20" rx="6" fill="#facc15" />
                <text x="315" y="24" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">HEAD</text>
                <line x1="315" y1="30" x2="315" y2="41" stroke="#facc15" stroke-width="2.5" />
              </g>
              <g v-else-if="currentStory.headTarget === 'C3'">
                <rect x="405" y="42" width="52" height="20" rx="6" fill="#facc15" />
                <text x="431" y="56" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">HEAD</text>
                <line x1="395" y1="52" x2="405" y2="52" stroke="#facc15" stroke-width="2.5" />
              </g>
              <g v-else-if="currentStory.headTarget === 'H1'">
                <rect x="289" y="140" width="52" height="20" rx="6" fill="#facc15" />
                <text x="315" y="154" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">HEAD</text>
                <line x1="315" y1="160" x2="315" y2="169" stroke="#facc15" stroke-width="2.5" />
              </g>
              <g v-else-if="currentStory.headTarget === 'M1'">
                <rect x="509" y="68" width="52" height="20" rx="6" fill="#facc15" />
                <text x="535" y="82" text-anchor="middle" fill="#0f172a" font-size="11" font-family="monospace"
                  font-weight="bold">HEAD</text>
                <line x1="535" y1="88" x2="535" y2="97" stroke="#facc15" stroke-width="2.5" />
              </g>
            </svg>
          </div>

          <div v-if="currentStory.hiddenHint"
            class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/40 text-[11px] text-amber-200 flex items-center gap-2">
            <Eye class="w-4 h-4 text-amber-300 shrink-0" />
            <span>{{ currentStory.hiddenHint }}</span>
          </div>
        </div>

        <!-- RIGHT: Synchronized Mock VS Code + Terminal -->
        <div class="lg:col-span-5 flex flex-col gap-4">
          <!-- Mock VS Code Explorer -->
          <div
            class="p-4 rounded-2xl bg-[#1e1e2e] text-slate-200 border border-slate-800 space-y-3 flex-1 flex flex-col justify-between">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between border-b border-slate-700/80 pb-2">
                <span class="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider">VS CODE EXPLORER
                  (ไฟล์ในเครื่องขณะนี้)</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{{
                  currentStory.files.length }} ไฟล์</span>
              </div>

              <div class="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-300">
                <Folder class="w-4 h-4 text-amber-400" />
                <span>MY-WEBSITE/</span>
              </div>

              <div class="pl-4 space-y-1.5">
                <div v-for="f in currentStory.files" :key="f.name"
                  class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/70 text-xs font-mono">
                  <span class="flex items-center gap-2">
                    <FileCode class="w-3.5 h-3.5 text-cyan-400" />
                    <span class="text-white font-semibold">{{ f.name }}</span>
                  </span>
                  <span class="text-[10px] px-2 py-0.5 rounded font-sans font-bold" :class="f.badgeCls">{{ f.badge
                    }}</span>
                </div>
              </div>
            </div>

            <!-- VS Code Bottom Status Bar -->
            <div
              class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-mono font-bold flex items-center justify-between">
              <span class="inline-flex items-center gap-1.5">
                <GitBranch class="w-3.5 h-3.5" />
                <span>มุมซ้ายล่าง VS Code: {{ currentStory.headBranch }}</span>
              </span>
              <span class="text-[10px] text-indigo-100">Active Branch</span>
            </div>
          </div>

          <!-- Terminal Output Card -->
          <div class="p-4 rounded-2xl bg-slate-950 text-slate-200 border border-slate-800 space-y-2">
            <div
              class="flex items-center gap-2 text-[11px] font-mono text-emerald-400 font-bold border-b border-slate-800 pb-1.5">
              <Terminal class="w-3.5 h-3.5" />
              <span>TERMINAL OUTPUT</span>
            </div>
            <div class="font-mono text-[11px] text-cyan-300">$ {{ currentStory.command }}</div>
            <pre
              class="font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed">{{ currentStory.terminalOut }}</pre>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 4: MAIN COMMANDS PIPELINE (GIT BRANCH & GIT CHECKOUT)       -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm">
          <Terminal class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">4. คลังคำสั่งหลัก: git branch และ git checkout</h2>
          <p class="text-sm text-gray-500 mt-0.5">ชุดคำสั่งมาตรฐานสากลสำหรับดูรายชื่อ สร้าง สลับสาขา
            และดูเส้นกราฟการแตกสาขา</p>
        </div>
      </div>

      <!-- 4-Step Pure-CSS Visual Lifecycle Pipeline -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-indigo-100 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <span
              class="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-black flex items-center justify-center">1</span>
            <span
              class="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">ตรวจสอบสาขา</span>
          </div>
          <h3 class="font-bold text-gray-800 text-sm">ดูรายการ Branch ทั้งหมด</h3>
          <p class="text-xs text-gray-600 leading-relaxed">เครื่องหมายดอกจัน (<code
              class="font-mono font-bold">*</code>) จะแสดงหน้าชื่อสาขาที่เราอยู่ตอนนี้</p>
          <div
            class="p-2.5 rounded-xl bg-slate-950 text-cyan-300 font-mono text-xs flex items-center justify-between gap-2">
            <code>{{ snippets.inspect }}</code>
            <button type="button" @click="copyText(snippets.inspect, 'inspect')"
              class="text-slate-400 hover:text-white cursor-pointer">
              <Check v-if="copiedSnippet === 'inspect'" class="w-3.5 h-3.5 text-emerald-400" />
              <Copy v-else class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-blue-100 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <span
              class="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-black flex items-center justify-center">2</span>
            <span class="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">สร้าง &amp;
              เข้าสาขา</span>
          </div>
          <h3 class="font-bold text-gray-800 text-sm">สร้างพร้อมสลับทันที</h3>
          <p class="text-xs text-gray-600 leading-relaxed">เติม <code class="font-mono font-bold">-b</code> เพื่อสร้าง
            Branch ใหม่แล้วย้าย <code class="font-mono font-bold">HEAD</code> ทันทีในคำสั่งเดียว</p>
          <div
            class="p-2.5 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[11px] flex items-center justify-between gap-2">
            <code class="truncate">{{ snippets.createAndCheckout }}</code>
            <button type="button" @click="copyText(snippets.createAndCheckout, 'createAndCheckout')"
              class="text-slate-400 hover:text-white cursor-pointer shrink-0">
              <Check v-if="copiedSnippet === 'createAndCheckout'" class="w-3.5 h-3.5 text-emerald-400" />
              <Copy v-else class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-cyan-100 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <span
              class="w-7 h-7 rounded-lg bg-cyan-600 text-white text-xs font-black flex items-center justify-center">3</span>
            <span
              class="text-[11px] font-bold text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-full">สลับไปสาขาที่มีอยู่</span>
          </div>
          <h3 class="font-bold text-gray-800 text-sm">ย้ายตัวชี้ด้วย checkout</h3>
          <p class="text-xs text-gray-600 leading-relaxed">สลับไปมาระหว่างสาขาหลักหรือสาขาอื่นด้วย <code
              class="font-mono font-bold">git checkout &lt;name&gt;</code></p>
          <div
            class="p-2.5 rounded-xl bg-slate-950 text-amber-300 font-mono text-xs flex items-center justify-between gap-2">
            <code>{{ snippets.checkoutMain }}</code>
            <button type="button" @click="copyText(snippets.checkoutMain, 'checkoutMain')"
              class="text-slate-400 hover:text-white cursor-pointer shrink-0">
              <Check v-if="copiedSnippet === 'checkoutMain'" class="w-3.5 h-3.5 text-emerald-400" />
              <Copy v-else class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-rose-100 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <span
              class="w-7 h-7 rounded-lg bg-rose-600 text-white text-xs font-black flex items-center justify-center">4</span>
            <span class="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">เปลี่ยนชื่อ &amp;
              ลบ</span>
          </div>
          <h3 class="font-bold text-gray-800 text-sm">เก็บกวาดเมื่อจบงาน</h3>
          <p class="text-xs text-gray-600 leading-relaxed">ใช้ <code class="font-mono font-bold">-m</code> เปลี่ยนชื่อ
            หรือ <code class="font-mono font-bold">-d</code> ลบสาขาที่ใช้งานเสร็จแล้ว</p>
          <div
            class="p-2.5 rounded-xl bg-slate-950 text-rose-300 font-mono text-[11px] flex items-center justify-between gap-2">
            <code class="truncate">{{ snippets.deleteBranch }}</code>
            <button type="button" @click="copyText(snippets.deleteBranch, 'deleteBranch')"
              class="text-slate-400 hover:text-white cursor-pointer shrink-0">
              <Check v-if="copiedSnippet === 'deleteBranch'" class="w-3.5 h-3.5 text-emerald-400" />
              <Copy v-else class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- Comparison Boxes -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-slate-900 rounded-3xl p-6 text-white border border-slate-800 space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-sm sm:text-base font-bold text-cyan-300">แยกให้ชัด: 2 ขั้นตอน vs 1 ขั้นตอนลัด (พร้อมทางเลือก
              Git 2.23+)</h3>
            <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-200 text-[10px] font-mono font-bold">Pro
              Tip</span>
          </div>
          <div class="space-y-2.5 text-xs font-mono">
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-1">
              <div class="text-slate-400 font-sans font-bold">วิธีพิมพ์แยก 2 คำสั่ง:</div>
              <div class="text-cyan-300">git branch feature/login &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span
                  class="text-slate-400"># 1. สร้างสาขาอย่างเดียว</span></div>
              <div class="text-cyan-300">git checkout feature/login &nbsp;&nbsp;<span class="text-slate-400"># 2. สลับ
                  HEAD เข้าไป</span></div>
            </div>
            <div class="p-3 rounded-xl bg-indigo-950/70 border border-indigo-500/40 space-y-1">
              <div class="text-indigo-200 font-sans font-bold">วิธียอดนิยมคำสั่งเดียวจบ:</div>
              <div class="text-emerald-300 font-bold">git checkout -b feature/login</div>
              <div class="text-slate-400 text-[11px]">(หมายเหตุ: ใน Git เวอร์ชันใหม่ 2.23+ สามารถใช้ git switch / git
                switch -c แทนได้เหมือนกัน)</div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-6 border border-indigo-100 shadow-sm space-y-4">
          <h3 class="text-sm sm:text-base font-bold text-indigo-950 flex items-center gap-2">
            <ShieldCheck class="w-5 h-5 text-emerald-600" />
            <span>ข้อแตกต่างการลบสาขา: -d (ปลอดภัย) vs -D (บังคับลบ)</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
              <div class="font-mono font-black text-emerald-900">git branch -d &lt;name&gt;</div>
              <div class="font-bold text-emerald-700">Safe Delete (แนะนำ)</div>
              <p class="text-gray-600 leading-relaxed">Git จะตรวจก่อนว่างานในสาขานั้นถูกรวม (Merge) แล้วหรือยัง
                ถ้ายังไม่รวมจะเตือนไม่ให้ลบ ป้องกันโค้ดหาย</p>
            </div>
            <div class="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
              <div class="font-mono font-black text-rose-900">git branch -D &lt;name&gt;</div>
              <div class="font-bold text-rose-700">Force Delete (บังคับ)</div>
              <p class="text-gray-600 leading-relaxed">บังคับลบสาขานั้นทันทีแม้จะยังมี Commit ที่ยังไม่รวม
                ใช้เมื่อแน่ใจว่าต้องการทิ้งงานทดลองนั้น</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 5: GIT FLOW MODEL & NAMING + PITFALLS (INSPIRED BY AMIEARTH)-->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-indigo-100 rounded-xl text-indigo-600 shadow-sm">
          <GitMerge class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">5. ข้อกำหนดเวลาทำงานเป็นทีม: โครงสร้าง Branch (main /
            develop / testing) และป้าย Commit (feat: / fix:)</h2>
          <p class="text-sm text-gray-500 mt-0.5">กติกาและข้อกำหนดมาตรฐานที่ใช้กันจริงในทีมพัฒนาซอฟต์แวร์
            เพื่อให้งานไม่ชนกันและอ่านประวัติรู้เรื่องทันที</p>
        </div>
      </div>

      <!-- PURE CSS 5-LANE TEAM WORKFLOW RULES DIAGRAM -->
      <div class="bg-slate-900 rounded-3xl p-6 sm:p-7 text-white border border-indigo-500/30 shadow-md space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold">Team Branching &amp;
              Workflow Rules</span>
            <h3 class="text-base sm:text-lg font-bold text-white">ข้อกำหนดหน้าที่ของแต่ละ Branch (แตกจากไหน / รวมไปไหน /
              กฎห้าม)</h3>
          </div>
          <span class="px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
            กฎเหล็ก: ห้ามเขียนโค้ดตรงๆ ลงบน main
          </span>
        </div>

        <!-- INTERACTIVE 5-LANE CSS + SVG BRANCHING FLOW DIAGRAM -->
        <div class="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-mono font-bold text-cyan-300">VISUAL BRANCHING FLOW
              (คลิกเลือกดูทีละเส้นทาง)</span>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" @click="activeFlowFocus = 'all'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border"
                :class="activeFlowFocus === 'all' ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500'">
                ภาพรวมทั้งหมด
              </button>
              <button type="button" @click="activeFlowFocus = 'feature'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border"
                :class="activeFlowFocus === 'feature' ? 'bg-indigo-500 text-white border-indigo-400' : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-indigo-400'">
                เส้นทาง Feature (develop &lt;-&gt; feature)
              </button>
              <button type="button" @click="activeFlowFocus = 'testing'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border"
                :class="activeFlowFocus === 'testing' ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400'">
                เส้นทางทดสอบปล่อยจริง (develop -&gt; testing -&gt; main)
              </button>
              <button type="button" @click="activeFlowFocus = 'hotfix'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border"
                :class="activeFlowFocus === 'hotfix' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-rose-400'">
                เส้นทางด่วน Hotfix (main -&gt; hotfix -&gt; main &amp; develop)
              </button>
            </div>
          </div>

          <div class="w-full overflow-x-auto">
            <svg viewBox="0 0 860 285" class="w-full min-w-[660px] h-auto select-none">
              <!-- Lane Labels & Background Tracks (Left column x=10..115) -->
              <g font-family="monospace" font-size="11" font-weight="bold">
                <rect x="8" y="25" width="98" height="24" rx="6" fill="#10b981" />
                <text x="57" y="41" text-anchor="middle" fill="#022c22">main</text>
                <line x1="115" y1="37" x2="840" y2="37" stroke="#064e3b" stroke-width="1" stroke-dasharray="4 4" />

                <rect x="8" y="80" width="98" height="24" rx="6" fill="#f43f5e" />
                <text x="57" y="96" text-anchor="middle" fill="#ffffff">hotfix/*</text>
                <line x1="115" y1="92" x2="840" y2="92" stroke="#4c0519" stroke-width="1" stroke-dasharray="4 4" />

                <rect x="8" y="135" width="98" height="24" rx="6" fill="#f59e0b" />
                <text x="57" y="151" text-anchor="middle" fill="#0f172a">testing</text>
                <line x1="115" y1="147" x2="840" y2="147" stroke="#451a03" stroke-width="1" stroke-dasharray="4 4" />

                <rect x="8" y="190" width="98" height="24" rx="6" fill="#3b82f6" />
                <text x="57" y="206" text-anchor="middle" fill="#ffffff">develop</text>
                <line x1="115" y1="202" x2="840" y2="202" stroke="#172554" stroke-width="1" stroke-dasharray="4 4" />

                <rect x="8" y="245" width="98" height="24" rx="6" fill="#6366f1" />
                <text x="57" y="261" text-anchor="middle" fill="#ffffff">feature/*</text>
                <line x1="115" y1="257" x2="840" y2="257" stroke="#1e1b4b" stroke-width="1" stroke-dasharray="4 4" />
              </g>

              <!-- 1. BASE MAIN & DEVELOP SPINE -->
              <g :opacity="activeFlowFocus === 'all' ? 1 : 0.75">
                <line x1="145" y1="37" x2="810" y2="37" stroke="#10b981" stroke-width="4.5" stroke-linecap="round" />
                <!-- Split initial develop from main v1.0 (145,37 -> 215,202) -->
                <path d="M145,37 C175,37 185,202 215,202 L810,202" fill="none" stroke="#3b82f6" stroke-width="4"
                  stroke-linecap="round" />
              </g>

              <!-- 2. HOTFIX FLOW (Split down from main v1.0 @180 -> 260,92 -> Merge main v1.0.1 @350,37 & develop @380,202) -->
              <g :opacity="activeFlowFocus === 'all' || activeFlowFocus === 'hotfix' ? 1 : 0.18">
                <path d="M180,37 C210,37 220,92 250,92 L295,92 C320,92 330,37 355,37" fill="none" stroke="#f43f5e"
                  stroke-width="4" stroke-linecap="round" />
                <path d="M295,92 C335,92 345,202 380,202" fill="none" stroke="#fb7185" stroke-width="3"
                  stroke-dasharray="5 4" stroke-linecap="round" />
                <circle cx="272" cy="92" r="12" fill="#f43f5e" stroke="#020617" stroke-width="3" />
                <text x="272" y="75" text-anchor="middle" fill="#fda4af" font-size="9.5" font-family="monospace"
                  font-weight="bold">fix: crash</text>
                <circle cx="355" cy="37" r="13" fill="#10b981" stroke="#f43f5e" stroke-width="3.5" />
                <text x="355" y="18" text-anchor="middle" fill="#6ee7b7" font-size="10" font-family="monospace"
                  font-weight="bold">v1.0.1</text>
                <circle cx="380" cy="202" r="9" fill="#3b82f6" stroke="#fb7185" stroke-width="2.5" />
              </g>

              <!-- 3. FEATURE FLOW (Split down from develop @255,202 -> 335,257 & 465,257 -> Merge develop @545,202) -->
              <g :opacity="activeFlowFocus === 'all' || activeFlowFocus === 'feature' ? 1 : 0.18">
                <path d="M255,202 C285,202 295,257 325,257 L470,257 C505,257 515,202 545,202" fill="none"
                  stroke="#6366f1" stroke-width="4" stroke-linecap="round" />
                <circle cx="345" cy="257" r="12" fill="#6366f1" stroke="#020617" stroke-width="3" />
                <text x="345" y="241" text-anchor="middle" fill="#c7d2fe" font-size="9.5" font-family="monospace"
                  font-weight="bold">feat: ui</text>
                <circle cx="455" cy="257" r="12" fill="#818cf8" stroke="#020617" stroke-width="3" />
                <text x="455" y="241" text-anchor="middle" fill="#c7d2fe" font-size="9.5" font-family="monospace"
                  font-weight="bold">feat: auth</text>
                <circle cx="545" cy="202" r="11" fill="#3b82f6" stroke="#818cf8" stroke-width="3" />
              </g>

              <!-- 4. TESTING / RELEASE FLOW (Split up from develop @565,202 -> 625,147 -> 695,147 -> Merge main v1.1 @765,37 & develop @750,202) -->
              <g :opacity="activeFlowFocus === 'all' || activeFlowFocus === 'testing' ? 1 : 0.18">
                <path d="M565,202 C595,202 600,147 630,147 L705,147 C735,147 745,37 770,37" fill="none" stroke="#f59e0b"
                  stroke-width="4" stroke-linecap="round" />
                <path d="M705,147 C730,147 735,202 760,202" fill="none" stroke="#fbbf24" stroke-width="3"
                  stroke-dasharray="5 4" stroke-linecap="round" />
                <circle cx="640" cy="147" r="12" fill="#f59e0b" stroke="#020617" stroke-width="3" />
                <text x="640" y="131" text-anchor="middle" fill="#fde68a" font-size="9.5" font-family="monospace"
                  font-weight="bold">test: QA</text>
                <circle cx="705" cy="147" r="12" fill="#fbbf24" stroke="#020617" stroke-width="3" />
                <text x="705" y="131" text-anchor="middle" fill="#fde68a" font-size="9.5" font-family="monospace"
                  font-weight="bold">fix: typo</text>
                <circle cx="770" cy="37" r="15" fill="#22c55e" stroke="#facc15" stroke-width="4" />
                <text x="770" y="16" text-anchor="middle" fill="#fde047" font-size="11" font-family="monospace"
                  font-weight="bold">main v1.1</text>
              </g>

              <!-- Initial v1.0 & Base Nodes -->
              <circle cx="145" cy="37" r="14" fill="#10b981" stroke="#020617" stroke-width="3.5" />
              <text x="145" y="18" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-family="monospace"
                font-weight="bold">v1.0</text>
              <circle cx="215" cy="202" r="10" fill="#3b82f6" stroke="#020617" stroke-width="3" />
              <circle cx="565" cy="202" r="10" fill="#3b82f6" stroke="#020617" stroke-width="3" />
            </svg>
          </div>

          <div
            class="p-3 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-slate-200 flex items-center gap-2">
            <Eye class="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{{ flowFocusHints[activeFlowFocus] }}</span>
          </div>
        </div>

        <div class="space-y-3">
          <!-- Lane 1: main / master -->
          <div
            class="p-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3 flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-mono font-black text-xs">main /
                master</span>
              <span class="text-[10px] font-mono text-emerald-300 font-bold">Production</span>
            </div>
            <div class="md:col-span-4 text-[11px] font-mono text-emerald-200 space-y-0.5">
              <div>รับงานจาก: testing / hotfix เท่านั้น</div>
              <div class="text-rose-300">ข้อห้าม: ห้าม Commit งานทดลองตรงๆ</div>
            </div>
            <p class="md:col-span-5 text-xs text-slate-200">สาขาหลักสำหรับเก็บโค้ดเวอร์ชันจริงที่ผ่านการทดสอบครบ 100%
              แล้ว พร้อมเปิดให้ผู้ใช้ทั่วไปใช้งาน</p>
          </div>

          <!-- Lane 2: testing / release -->
          <div
            class="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3 flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-mono font-black text-xs">testing /
                release</span>
              <span class="text-[10px] font-mono text-amber-300 font-bold">QA &amp; Test</span>
            </div>
            <div class="md:col-span-4 text-[11px] font-mono text-amber-200 space-y-0.5">
              <div>แตกจาก: develop | รวมไป: main &amp; develop</div>
              <div class="text-slate-300">ตัวอย่าง: testing/v1.1, release/1.0</div>
            </div>
            <p class="md:col-span-5 text-xs text-slate-200">สาขาสำหรับตรวจทดสอบระบบจริงก่อนปล่อย (UAT / QA Test)
              หากพบบั๊กเล็กน้อยจะใช้ <code class="font-mono text-amber-300">fix:</code> ในสายนี้</p>
          </div>

          <!-- Lane 3: develop -->
          <div
            class="p-3.5 rounded-2xl bg-blue-950/50 border border-blue-500/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3 flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-lg bg-blue-500 text-white font-mono font-black text-xs">develop</span>
              <span class="text-[10px] font-mono text-blue-300 font-bold">Integration</span>
            </div>
            <div class="md:col-span-4 text-[11px] font-mono text-blue-200 space-y-0.5">
              <div>แตกจาก: main | รวมงานจาก: feature/* &amp; fix/*</div>
              <div class="text-slate-300">ส่งต่อไป: testing / release</div>
            </div>
            <p class="md:col-span-5 text-xs text-slate-200">สาขาศูนย์กลางสำหรับนักพัฒนา
              ใช้รวบรวมฟีเจอร์ที่แต่ละคนทำแยกไว้มาประกอบเข้าด้วยกัน</p>
          </div>

          <!-- Lane 4: feature/* -->
          <div
            class="p-3.5 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3 flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-lg bg-indigo-500 text-white font-mono font-black text-xs">feature/*</span>
              <span class="text-[10px] font-mono text-indigo-300 font-bold">New Feature</span>
            </div>
            <div class="md:col-span-4 text-[11px] font-mono text-indigo-200 space-y-0.5">
              <div>แตกจาก: develop | รวมกลับ: develop</div>
              <div class="text-slate-300">ตัวอย่าง: feature/login, feature/cart</div>
            </div>
            <p class="md:col-span-5 text-xs text-slate-200">ใช้สร้างความสามารถใหม่ 1 สาขาต่อ 1 งาน (Commit ด้วย <code
                class="font-mono text-cyan-300">feat: ...</code>) เสร็จแล้วลบสาขาได้ทันที</p>
          </div>

          <!-- Lane 5: fix/* & hotfix/* -->
          <div
            class="p-3.5 rounded-2xl bg-rose-950/45 border border-rose-500/40 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div class="md:col-span-3 flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-lg bg-rose-500 text-white font-mono font-black text-xs">fix/* &amp;
                hotfix/*</span>
              <span class="text-[10px] font-mono text-rose-300 font-bold">Bug Fixes</span>
            </div>
            <div class="md:col-span-4 text-[11px] font-mono text-rose-200 space-y-0.5">
              <div>fix/* แตกจาก: develop (บั๊กระหว่างพัฒนา)</div>
              <div>hotfix/* แตกจาก: main (แก้ด่วนเว็บล่ม)</div>
            </div>
            <p class="md:col-span-5 text-xs text-slate-200">แก้ข้อผิดพลาดเฉพาะจุด (Commit ด้วย <code
                class="font-mono text-rose-300">fix: ...</code>) หากเป็น hotfix ต้องรวมกลับเข้าทั้ง <code
                class="font-mono">main</code> และ <code class="font-mono">develop</code></p>
          </div>
        </div>
      </div>

      <!-- Conventional Commit Message Rules + Branch Naming Standards + Dirty Tree Pitfall -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Conventional Commits & Branch Naming -->
        <div class="lg:col-span-7 bg-white rounded-3xl p-6 border border-indigo-100 shadow-sm space-y-5">
          <div class="space-y-3">
            <h3 class="text-base font-bold text-indigo-950">ข้อกำหนดการเขียนข้อความ Commit มาตรฐาน (Conventional
              Commits)</h3>
            <p class="text-xs text-gray-600 leading-relaxed">
              เวลาเขียนงานบนแต่ละ Branch ทีมพัฒนามักกำหนดคำนำหน้าข้อความ Commit เพื่อให้สั่ง <code
                class="font-mono font-bold">git log</code> แล้วดูออกทันทีว่าแก้เรื่องอะไร:
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-indigo-600 text-white font-mono font-black">feat:</span>
                  <span class="text-[11px] font-bold text-indigo-800">เพิ่มฟีเจอร์ใหม่</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;feat: add login form&quot;</div>
              </div>

              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-rose-600 text-white font-mono font-black">fix:</span>
                  <span class="text-[11px] font-bold text-rose-800">แก้ไขบั๊ก/ข้อผิดพลาด</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;fix: navbar overlap mobile&quot;
                </div>
              </div>

              <div class="p-3 rounded-xl bg-cyan-50 border border-cyan-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-cyan-600 text-white font-mono font-black">style:</span>
                  <span class="text-[11px] font-bold text-cyan-800">ปรับสี/หน้าตา CSS</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;style: dark theme header&quot;
                </div>
              </div>

              <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono font-black">test:</span>
                  <span class="text-[11px] font-bold text-amber-800">เพิ่ม/แก้ไขชุดทดสอบ</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;test: check register form&quot;
                </div>
              </div>

              <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-blue-600 text-white font-mono font-black">docs:</span>
                  <span class="text-[11px] font-bold text-blue-800">แก้ไขเอกสาร/คู่มือ</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;docs: update README guide&quot;
                </div>
              </div>

              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded bg-emerald-600 text-white font-mono font-black">chore: /
                    refactor:</span>
                  <span class="text-[11px] font-bold text-emerald-800">จัดโครงสร้างโค้ด/ตั้งค่า</span>
                </div>
                <div class="font-mono text-[11px] text-slate-700">git commit -m &quot;chore: setup .gitignore&quot;
                </div>
              </div>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100 space-y-3">
            <h4 class="text-sm font-bold text-indigo-950">มาตรฐานการตั้งชื่อ Branch (Prefix + Kebab-case)</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                <div class="font-bold text-emerald-800">ชื่อที่ถูกต้อง (Do)</div>
                <div class="font-mono text-emerald-950">feature/login-form</div>
                <div class="font-mono text-emerald-950">fix/navbar-link</div>
                <div class="font-mono text-emerald-950">testing/sprint-2</div>
              </div>
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-1">
                <div class="font-bold text-rose-800">ชื่อที่ควรหลีกเลี่ยง (Don't)</div>
                <div class="font-mono text-rose-950">my new page (มีเว้นวรรคไม่ได้)</div>
                <div class="font-mono text-rose-950">งานใหม่_ล่าสุด! (สัญลักษณ์พิเศษ)</div>
              </div>
            </div>
          </div>
        </div>

        <div
          class="lg:col-span-5 bg-white rounded-3xl p-6 border-2 border-amber-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div class="space-y-3">
            <div class="flex items-center gap-2 text-amber-800 font-bold text-base">
              <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0" />
              <span>กับดักมือใหม่: ลืม Commit ก่อน git checkout</span>
            </div>

            <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs text-amber-950">
              <p class="leading-relaxed">หากแก้ไฟล์ค้างไว้โดยยังไม่ <code class="font-mono font-bold">git add</code> +
                <code class="font-mono font-bold">git commit</code> แล้วสั่ง <code
                  class="font-mono font-bold">git checkout</code> ข้ามสาขา:</p>
              <ul class="list-disc pl-4 space-y-1">
                <li>โค้ดที่ยังไม่ Commit จะติดข้ามสาขาไป หรือถูก Git ปฏิเสธไม่ให้ย้ายสาขา</li>
              </ul>
            </div>

            <div class="p-4 rounded-2xl bg-slate-900 text-slate-200 text-xs space-y-1.5">
              <div class="font-bold text-emerald-300">กฎ 3 ขั้นก่อนสั่ง git checkout ทุกครั้ง:</div>
              <div class="font-mono text-cyan-300">1. เช็กด้วย git status ให้แน่ใจว่า clean</div>
              <div class="font-mono text-cyan-300">2. ถ้ามีงานค้าง ให้ git add + git commit ก่อน</div>
              <div class="font-mono text-cyan-300">3. จากนั้นจึงสั่ง git checkout ไปยังอีกสาขา</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 6: HANDS-ON PRACTICE LAB (REVIEW INIT/GLOBAL + 5 STEPS)     -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-emerald-100 rounded-xl text-emerald-700 shadow-sm">
            <Terminal class="w-6 h-6" />
          </div>
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">6. พาปฏิบัติจริงทีละขั้น (Hands-On Lab: แตกและสลับ Branch ใน VS Code)</h2>
            <p class="text-sm text-gray-500 mt-0.5">เปิด Terminal ใน VS Code แล้วทำตามทีละขั้น พร้อมเช็กลิสต์ติดตามความคืบหน้าของตนเอง</p>
          </div>
        </div>

        <span
          class="px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border self-start sm:self-auto shadow-2xs"
          :class="practiceDoneCount === 5 ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-indigo-50 text-indigo-800 border-indigo-200'"
        >
          ทำครบแล้ว {{ practiceDoneCount }} / 5 ขั้นตอน
        </span>
      </div>

      <!-- PRIOR KNOWLEDGE REVIEW BOX: git config --global & git init (DO ONCE!) -->
      <div class="bg-amber-50/90 rounded-3xl p-6 sm:p-7 border-2 border-amber-300 shadow-sm space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="p-2.5 rounded-xl bg-amber-500 text-slate-950 shrink-0">
              <AlertTriangle class="w-5 h-5" />
            </div>
            <div>
              <h3 class="text-base sm:text-lg font-black text-amber-950">ทบทวนความรู้เดิมก่อนลงมือทำ: 2 คำสั่งนี้ &quot;ทำแค่ครั้งเดียว&quot; เท่านั้น!</h3>
              <p class="text-xs sm:text-sm text-amber-900">นักเรียนมักสับสนและพิมพ์ซ้ำทุกครั้งที่แก้โค้ด ย้ำให้ชัดก่อนเริ่ม Lab นี้ว่าแต่ละคำสั่งทำตอนไหน</p>
            </div>
          </div>
          <span class="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-black tracking-wide">
            DO ONCE ONLY
          </span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Card 1: git config --global -->
          <div class="bg-white rounded-2xl p-5 border border-amber-200 space-y-3 shadow-2xs">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-mono font-black text-xs">1. git config --global</span>
              <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">ทำ 1 ครั้ง ต่อ 1 เครื่องคอมพิวเตอร์</span>
            </div>
            <p class="text-xs text-gray-700 leading-relaxed">
              ใช้ตั้งค่าชื่อและอีเมลผู้เขียนโค้ด <strong>ทำครั้งเดียวเมื่อเปิดใช้งาน Git บนเครื่องนั้นครั้งแรก</strong> (หรือเมื่อเปลี่ยนเครื่องห้อง Lab)
              ลองกรอกชื่อและอีเมลของตนเองด้านล่าง แล้วกดคัดลอกไปวางใน Terminal ได้ทันที (หรือเช็กด้วย <code class="font-mono font-bold">git config --list</code>)
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">ชื่อผู้ใช้งาน (user.name)</label>
                <input
                  v-model="gitUserName"
                  type="text"
                  placeholder="เช่น Somchai Dev"
                  class="w-full px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-slate-700 mb-1">อีเมล (user.email)</label>
                <input
                  v-model="gitUserEmail"
                  type="email"
                  placeholder="เช่น somchai@college.ac.th"
                  class="w-full px-3 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>
            <div class="p-3 rounded-xl bg-slate-950 text-cyan-300 font-mono text-[11px] relative">
              <button
                type="button"
                @click="copyText(globalConfigCmd, 'globalConfig')"
                class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Check v-if="copiedSnippet === 'globalConfig'" class="w-3 h-3 text-emerald-300" />
                <Copy v-else class="w-3 h-3" />
                <span>{{ copiedSnippet === 'globalConfig' ? 'คัดลอกแล้ว' : 'คัดลอกคำสั่ง' }}</span>
              </button>
              <pre class="overflow-x-auto pr-24 leading-relaxed">{{ globalConfigCmd }}</pre>
            </div>
          </div>

          <!-- Card 2: git init -->
          <div class="bg-white rounded-2xl p-5 border border-amber-200 space-y-3 shadow-2xs">
            <div class="flex items-center justify-between gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-mono font-black text-xs">2. git init</span>
              <span class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold">ทำ 1 ครั้ง ต่อ 1 โฟลเดอร์โปรเจกต์</span>
            </div>
            <p class="text-xs text-gray-700 leading-relaxed">
              ใช้สร้างห้องเก็บประวัติ (<code class="font-mono font-bold">.git</code>) เมื่อเริ่มเปิดโปรเจกต์ใหม่ครั้งแรก <strong>ห้ามพิมพ์ git init ซ้ำในโฟลเดอร์เดิมที่มี .git อยู่แล้ว</strong>
              และเวลาเราอยากแตก Branch ใหม่ก็ไม่ต้องสั่ง <code class="font-mono font-bold">git init</code> ซ้ำ ให้ใช้ <code class="font-mono font-bold text-indigo-700">git checkout -b</code> ได้เลย
            </p>
            <div class="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[11px] relative">
              <button
                type="button"
                @click="copyText(snippets.initOnce, 'initOnce')"
                class="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1 cursor-pointer"
              >
                <Check v-if="copiedSnippet === 'initOnce'" class="w-3 h-3 text-emerald-400" />
                <Copy v-else class="w-3 h-3" />
                <span>{{ copiedSnippet === 'initOnce' ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
              </button>
              <pre class="overflow-x-auto pr-16 leading-relaxed">{{ snippets.initOnce }}</pre>
            </div>
          </div>
        </div>
      </div>

      <!-- 5 GUIDED PRACTICE STEPS WITH INTERACTIVE CHECKBOXES -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-indigo-100 shadow-sm space-y-4">
        <div
          v-for="step in practiceSteps"
          :key="step.num"
          class="p-5 rounded-2xl border-2 transition-all space-y-3"
          :class="practiceChecked[step.idx] ? 'bg-emerald-50/50 border-emerald-300' : 'bg-slate-50/60 border-slate-200 hover:border-indigo-300'"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="flex items-start gap-3">
              <button
                type="button"
                @click="practiceChecked[step.idx] = !practiceChecked[step.idx]"
                class="w-8 h-8 rounded-xl border-2 flex items-center justify-center shrink-0 mt-0.5 cursor-pointer transition-colors"
                :class="practiceChecked[step.idx] ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-indigo-300 text-indigo-700 font-black text-xs hover:bg-indigo-50'"
                :title="practiceChecked[step.idx] ? 'ทำเสร็จแล้ว (คลิกเพื่อยกเลิก)' : 'คลิกเมื่อทำขั้นนี้สำเร็จ'"
              >
                <Check v-if="practiceChecked[step.idx]" class="w-4 h-4" />
                <span v-else>{{ step.num }}</span>
              </button>
              <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm sm:text-base font-bold text-slate-900">{{ step.title }}</span>
                  <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">{{ step.badge }}</span>
                </div>
                <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">{{ step.detail }}</p>
              </div>
            </div>

            <button
              type="button"
              @click="practiceChecked[step.idx] = !practiceChecked[step.idx]"
              class="px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0"
              :class="practiceChecked[step.idx] ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50'"
            >
              {{ practiceChecked[step.idx] ? 'ทำสำเร็จแล้ว' : 'ติ๊กเมื่อทำเสร็จ' }}
            </button>
          </div>

          <div class="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
            <div class="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="font-mono font-bold text-slate-300">พิมพ์ทีละบรรทัดใน Terminal (กดคัดลอกรายบรรทัดได้)</span>
              <button
                type="button"
                @click="copyText(step.cmd, step.copyKey)"
                class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer"
              >
                <Check v-if="copiedSnippet === step.copyKey" class="w-3.5 h-3.5 text-emerald-400" />
                <Copy v-else class="w-3.5 h-3.5" />
                <span>{{ copiedSnippet === step.copyKey ? 'คัดลอกทั้งขั้นแล้ว' : 'คัดลอกทั้งขั้นตอน' }}</span>
              </button>
            </div>

            <div class="p-3.5 space-y-2.5">
              <div
                v-for="(item, cIdx) in step.commands"
                :key="item.id"
                class="px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800/90 hover:border-cyan-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div class="min-w-0 space-y-1">
                  <div class="flex items-start sm:items-center gap-2 font-mono">
                    <span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 text-[10px] font-bold shrink-0">
                      {{ step.num }}.{{ cIdx + 1 }}
                    </span>
                    <span class="text-emerald-400 font-bold text-xs shrink-0">$</span>
                    <code class="text-xs sm:text-sm text-cyan-300 break-all">{{ item.code }}</code>
                  </div>
                  <div class="text-[11px] text-slate-400 pl-8 leading-relaxed"># {{ item.note }}</div>
                </div>

                <button
                  type="button"
                  @click="copyText(item.code, item.id)"
                  class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer self-end sm:self-center shrink-0 transition-colors"
                >
                  <Check v-if="copiedSnippet === item.id" class="w-3 h-3 text-emerald-400" />
                  <Copy v-else class="w-3 h-3" />
                  <span>{{ copiedSnippet === item.id ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
            <Eye class="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{{ step.checkpoint }}</span>
          </div>
        </div>

        <!-- Expected Output Preview Box for Step 5 -->
        <div class="p-5 rounded-2xl bg-slate-900 text-slate-200 border border-indigo-500/40 space-y-2.5">
          <div class="flex items-center justify-between text-xs font-mono">
            <span class="text-emerald-400 font-bold">ตัวอย่างผลลัพธ์เมื่อรัน git log --oneline --graph --all ในขั้นตอนที่ 5</span>
            <span class="text-slate-400">2 Branches Split Safely</span>
          </div>
          <pre class="font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">* 9d2e4a1 (fix/header) fix: adjust header layout
| * 4b7c109 (HEAD -&gt; feature/profile) feat: add student profile page
|/
* 1a8f3b2 (main) chore: initial homepage on main</pre>
        </div>
      </div>
    </section>

    <!-- Game Center & Evaluation Section -->
    <GameCenterSection :course-id="currentCourseId" :week="currentWeek"
      drag-title="มินิเกมที่ 1: จัดกลุ่มคำสั่ง Git Branching &amp; Git Flow"
      drag-subtitle="ลากการ์ดข้อความแต่ละใบไปวางในหมวดหมู่ให้ถูกต้อง" drag-tab-label="มินิเกมที่ 1: จัดกลุ่ม Branching"
      :drag-items="dragItemsData" :drag-zones="dragZonesData"
      match-title="มินิเกมที่ 2: จับคู่คำสั่ง Branch และบทบาทใน Git Flow"
      match-subtitle="คลิกจับคู่ระหว่างคำสั่งหรือสาขาในแถบซ้าย กับคำอธิบายในแถบขวาให้ครบทั้ง 6 คู่"
      match-tab-label="มินิเกมที่ 2: จับคู่ Branch &amp; Git Flow" :match-left-terms="matchLeftTerms"
      :match-right-defs="matchRightDefs"
      quiz-title="แบบทดสอบวัดความรู้หลังเรียน สัปดาห์ที่ 5 (Post-test: Git Branching &amp; Git Flow)"
      :quiz-questions="quizQuestions" />

    <!-- Assignment Section -->
    <AssignmentSection course-id="21901-2012" assignment-id="asm-5"
      assignment-title="ใบงานที่ 5: ปฏิบัติการแยกสาขาการทำงาน (Git Branching) และการควบคุม HEAD ใน VS Code"
      :max-score="10" work-type="individual">
      <template #number>5</template>
      <template #description>
        ให้นักศึกษาสร้างโปรเจกต์เว็บไซต์ใน VS Code แล้วฝึกแตกสาขาด้วย
        <code class="font-mono font-bold">git checkout -b feature/profile</code> และ
        <code class="font-mono font-bold">git checkout -b hotfix/header</code>
        เพื่อสังเกตการย้ายตำแหน่งของตัวชี้ <code class="font-mono font-bold">HEAD</code>
        และการสลับไฟล์ภายในโฟลเดอร์เมื่อสั่ง <code class="font-mono font-bold">git checkout main</code>
        <strong>เมื่อทำเสร็จแล้วให้เรียกครูผู้สอนตรวจหน้าจอ VS Code พร้อมผลลัพธ์คำสั่ง git log</strong>

        <div class="mb-6 p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 mt-4">
          <h4 class="font-bold text-indigo-950 text-sm mb-2 flex items-center gap-2">
            <CheckCircle2 class="w-4 h-4 text-indigo-600" />
            จุดประสงค์การเรียนรู้ (เมื่อทำใบงานนี้เสร็จ ผู้เรียนสามารถ):
          </h4>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-indigo-900">
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
              <span>1. สร้างและสลับสาขาด้วย git checkout -b ได้</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
              <span>2. Commit แยกอิสระบน feature และ hotfix โดยไม่กระทบ main</span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></span>
              <span>3. อ่านกราฟหลายสาขาด้วย git log --oneline --graph --all ได้</span>
            </div>
          </div>
        </div>
      </template>

      <template #tasks>
        <div class="space-y-5">
          <ul class="space-y-4 text-slate-700 text-xs sm:text-sm">
            <li class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                1</div>
              <div class="space-y-1">
                <strong>ขั้นตอนที่ 1: เตรียมสาขาหลัก main (2 คะแนน)</strong>
                <p class="text-gray-600">สร้างโฟลเดอร์ <code class="font-mono font-bold">branch-lab</code>, สั่ง <code
                    class="font-mono font-bold">git init</code>, ตั้งชื่อสาขาหลักเป็น <code
                    class="font-mono font-bold">main</code> แล้วสร้างไฟล์ <code
                    class="font-mono font-bold">index.html</code> พร้อม Commit ครั้งแรก</p>
              </div>
            </li>

            <li class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                2</div>
              <div class="space-y-2 flex-1 min-w-0">
                <strong>ขั้นตอนที่ 2: แตกสาขา feature/profile และ Commit (3 คะแนน)</strong>
                <p class="text-gray-600">ใช้คำสั่ง <code
                    class="font-mono font-bold">git checkout -b feature/profile</code> แล้วสร้างไฟล์ <code
                    class="font-mono font-bold">profile.html</code> (ใส่ชื่อ-รหัสนักศึกษาของตนเอง) จากนั้น <code
                    class="font-mono font-bold">git add</code> และ <code class="font-mono font-bold">git commit</code>
                </p>
                <div class="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2">
                  <input
                    v-model="labStudentLabel"
                    type="text"
                    placeholder="กรอกรหัสนักศึกษา - ชื่อ-สกุล เพื่อสร้างคำสั่งสร้างไฟล์ profile.html"
                    class="w-full px-3 py-1.5 rounded-lg border border-blue-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                  <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 text-cyan-300 font-mono text-[11px]">
                    <code class="break-all">{{ profileFileCmd }}</code>
                    <button
                      type="button"
                      @click="copyText(profileFileCmd, 'profileFileCmd')"
                      class="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-sans font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Check v-if="copiedSnippet === 'profileFileCmd'" class="w-3 h-3 text-emerald-300" />
                      <Copy v-else class="w-3 h-3" />
                      <span>{{ copiedSnippet === 'profileFileCmd' ? 'คัดลอกแล้ว' : 'คัดลอก' }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </li>

            <li class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                3</div>
              <div class="space-y-1">
                <strong>ขั้นตอนที่ 3: สลับกลับ main และสังเกตไฟล์ใน VS Code (2 คะแนน)</strong>
                <p class="text-gray-600">รันคำสั่ง <code class="font-mono font-bold">git checkout main</code>
                  แล้วสังเกตแถบ Explorer ด้านซ้ายของ VS Code ว่าไฟล์ <code
                    class="font-mono font-bold">profile.html</code> จะหายไปชั่วคราว</p>
              </div>
            </li>

            <li class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded-lg bg-rose-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                4</div>
              <div class="space-y-1">
                <strong>ขั้นตอนที่ 4: แตกสาขาแก้ด่วน hotfix/header (2 คะแนน)</strong>
                <p class="text-gray-600">จาก <code class="font-mono font-bold">main</code> สั่ง <code
                    class="font-mono font-bold">git checkout -b hotfix/header</code> แล้วสร้างไฟล์ <code
                    class="font-mono font-bold">header-fix.css</code> พร้อม Commit</p>
              </div>
            </li>

            <li class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded-lg bg-amber-600 text-white font-bold flex items-center justify-center shrink-0 mt-0.5 text-xs">
                5</div>
              <div class="space-y-1">
                <strong>ขั้นตอนที่ 5: แสดงแผนผังกราฟทุกสาขาให้ครูผู้สอนตรวจ (1 คะแนน)</strong>
                <p class="text-gray-600">รันคำสั่ง <code
                    class="font-mono font-bold">git log --oneline --graph --all</code> และ <code
                    class="font-mono font-bold">git branch</code> ใน Terminal เพื่อให้เห็นกิ่งแยก 2
                  สาขาชัดเจนแล้วเรียกครูตรวจงาน</p>
              </div>
            </li>
          </ul>
        </div>
      </template>
    </AssignmentSection>

  </div>
</template>
