<script setup>
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { BookOpen, Home, Settings, Users, ChevronLeft, ChevronRight, GraduationCap, Wrench, Contact, CalendarDays, Award, ShoppingBag, Package, LogOut, User, BarChart2, MoreVertical, ShieldAlert, ShieldCheck, Target, Coins, FileText, Gamepad2, HelpCircle, TrendingUp, BarChart3, ClipboardList, Sparkles } from '@lucide/vue'
import { RouterLink } from 'vue-router'
import { studentsList, isMainTeacher, isSubjectTeacher, getUserRoleLabel } from '../data/studentsStore'
import StudentAvatar from './StudentAvatar.vue'
import { passwordResetRequests, fetchPasswordResetRequests } from '../data/authStore'

const MyProfileModal = defineAsyncComponent(() => import('./MyProfileModal.vue'))
const ResetPasswordRequestsModal = defineAsyncComponent(() => import('./ResetPasswordRequestsModal.vue'))

const props = defineProps({
  isCollapsed: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle'])

const navGroups = [
  {
    name: 'ทั่วไป',
    items: [
      { name: 'หน้าหลัก', path: '/', icon: Home, roles: ['teacher', 'subject_teacher', 'student'] },
      { name: 'ตารางสอน', path: '/schedule', icon: CalendarDays, roles: ['teacher', 'subject_teacher', 'student'] },
      { name: 'ข้อมูลผู้สอน', path: '/teacher', icon: Contact, roles: ['teacher', 'subject_teacher', 'student'] }
    ]
  },
  {
    name: 'การเรียนการสอน',
    items: [
      { name: 'หัวข้อการเรียน', path: '/courses', icon: BookOpen, roles: ['teacher', 'subject_teacher', 'student'] },
      { name: 'ภารกิจประจำสัปดาห์', path: '/quests', icon: Target, roles: ['teacher', 'student'] },
      { name: 'สมุดคะแนนและเช็คชื่อ', path: '/gradebook', icon: Award, roles: ['subject_teacher', 'student'] }
    ]
  },
  {
    name: 'ระบบผู้สอน',
    roles: ['teacher'],
    items: [
      { name: 'จัดการนักศึกษา', path: '/students', icon: Users, roles: ['teacher'] },
      { name: 'จัดการครูประจำวิชา', path: '/teachers', icon: ShieldCheck, roles: ['teacher'] },
      { name: 'ยอดเหรียญ (Coins)', path: '/coins', icon: Coins, roles: ['teacher'] },
      { name: 'สมุดคะแนนและเช็คชื่อ', path: '/gradebook', icon: Award, roles: ['teacher'] },
      { name: 'จัดการประกาศ', path: '/announcements', icon: Target, roles: ['teacher'] }
    ]
  },
  {
    name: 'การประเมินและสถิติ (Analytics)',
    roles: ['teacher', 'subject_teacher'],
    items: [
      { name: 'AI ตรวจข้อสอบ PDF', path: '/ai-exam-grader', icon: Sparkles, roles: ['teacher', 'subject_teacher'] },
      { name: 'จัดการใบงานรายสัปดาห์', path: '/assignments-management', icon: ClipboardList, roles: ['teacher'] },
      { name: 'ผลสัมฤทธิ์ทางการเรียน', path: '/learning-achievement', icon: TrendingUp, roles: ['teacher'] },
      { name: 'พฤติกรรมการส่งงาน', path: '/submission-analytics', icon: BarChart3, roles: ['teacher'] }
    ]
  },
  {
    name: 'กาชาและของรางวัล',
    items: [
      { name: 'มินิเกมคลายเครียด', path: '/arcade', icon: Gamepad2, roles: ['teacher', 'student'] },
      { name: 'ร้านค้าและกล่องสุ่ม', path: '/shop', icon: ShoppingBag, roles: ['teacher', 'student'] },
      { name: 'กระเป๋าไอเทม', path: '/inventory', icon: Package, roles: ['teacher', 'student'] },
      { name: 'ประวัติการใช้เหรียญ', path: '/wallet', icon: FileText, roles: ['teacher', 'student'] }
    ]
  }
]

import { useRouter, useRoute } from 'vue-router'
import { authUser, logout } from '../data/authStore'

const route = useRoute()

const isItemActive = (item) => {
  if (!route || !route.path) return false
  if (item.path === '/') {
    return route.path === '/'
  }
  if (item.path === '/courses') {
    return route.path === '/courses' || route.path.startsWith('/course')
  }
  return route.path === item.path || route.path.startsWith(item.path + '/')
}

const isTeacher = computed(() => isMainTeacher(authUser.value))
const isSubjectTeacherUser = computed(() => isSubjectTeacher(authUser.value))

const normalizedRole = computed(() => {
  if (isTeacher.value) return 'teacher'
  if (isSubjectTeacherUser.value) return 'subject_teacher'
  return 'student'
})

const filteredNavGroups = computed(() => {
  const role = normalizedRole.value
  return navGroups.map(group => {
    if (group.roles && !group.roles.includes(role)) return null
    const filteredItems = group.items.filter(item => !item.roles || item.roles.includes(role))
    if (filteredItems.length === 0) return null
    return { ...group, items: filteredItems }
  }).filter(Boolean)
})

// Mock Current User (merge auth user with student info if student)
const currentUser = computed(() => {
  if (!authUser.value) return null
  return studentsList.value.find(s => s.studentId === authUser.value.id) || authUser.value
})

const activeFrame = computed(() => {
  if (!currentUser.value) return null
  if (currentUser.value.equippedFrame) return currentUser.value.equippedFrame
  if (isTeacher.value || isSubjectTeacherUser.value) return '/img/frame/Teacher.png'
  return null
})

const router = useRouter()
const handleLogout = () => {
  logout()
  router.push('/login')
}

const isProfileMenuOpen = ref(false)
const showProfileModal = ref(false)
const showRequestsModal = ref(false)

const pendingRequestsCount = computed(() => {
  return passwordResetRequests.value.filter(r => r.status === 'pending').length
})

const toggleProfileMenu = () => {
  isProfileMenuOpen.value = !isProfileMenuOpen.value
}

// Close menu when clicking outside
const closeMenu = (e) => {
  if (!e.target.closest('.profile-menu-container')) {
    isProfileMenuOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', closeMenu)
  if (isTeacher.value) {
    fetchPasswordResetRequests()
  }
})

onUnmounted(() => {
  document.removeEventListener('click', closeMenu)
})

const openProfileEdit = () => {
  isProfileMenuOpen.value = false
  showProfileModal.value = true
}

</script>

<template>
  <aside class="bg-gradient-to-b from-[#064e3b] via-[#065f46] to-[#022c22] text-white transition-[width] duration-200 ease-out flex flex-col relative border-r border-emerald-800/40 shadow-2xl h-full"
    :class="isCollapsed ? 'w-20' : 'w-full md:w-64'">
    <!-- Logo area -->
    <div class="flex items-center justify-center border-b border-emerald-800/60 overflow-hidden bg-emerald-950/40"
      :class="isCollapsed ? 'h-20 px-4' : 'p-3.5 relative'">
      <img v-show="!isCollapsed" src="/kruboss_logo.png" alt="KruBoss Classroom"
        class="w-full max-h-16 object-contain drop-shadow-xs" />
      <img v-show="isCollapsed" src="/kruboss_logo.ico" alt="Logo"
        class="w-10 h-10 object-contain drop-shadow-xs" />
    </div>

    <!-- Toggle button (Desktop only) -->
    <button @click="emit('toggle')"
      class="hidden md:block absolute -right-3 top-20 bg-emerald-100 text-emerald-900 rounded-full p-1 shadow-md hover:bg-emerald-200 transition-colors z-10 focus:outline-none">
      <ChevronRight v-if="isCollapsed" class="w-4 h-4" />
      <ChevronLeft v-else class="w-4 h-4" />
    </button>

    <!-- Navigation -->
    <nav class="flex-1 py-3.5 flex flex-col gap-1 px-3 overflow-y-auto overflow-x-hidden no-scrollbar">
      <template v-for="(group, index) in filteredNavGroups" :key="group.name">
        <!-- Group Header -->
        <div v-if="!isCollapsed" :class="['px-3 mb-1 text-[10px] font-black tracking-wider text-emerald-300/80 uppercase flex items-center gap-2', index > 0 ? 'mt-4' : 'mt-1']">
          <span class="whitespace-nowrap">{{ group.name }}</span>
          <div class="flex-1 h-px bg-emerald-800/50"></div>
        </div>
        <div v-else-if="index > 0" class="my-2 border-t border-emerald-800/50 mx-2"></div>
        
        <!-- Group Items -->
        <RouterLink v-for="item in group.items" :key="item.name" :to="item.path"
          class="flex items-center px-3 py-2.5 rounded-xl transition-all duration-200 group/nav active:scale-[0.98]"
          :class="[
            { 'justify-center': isCollapsed },
            isItemActive(item) 
              ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-md font-bold border-l-4 border-amber-300' 
              : 'text-emerald-100/85 hover:bg-emerald-800/50 hover:text-white'
          ]">
          <div :class="[
            'p-1.5 rounded-lg transition-colors flex items-center justify-center shrink-0',
            isItemActive(item) 
              ? 'bg-white/20 text-white shadow-2xs' 
              : 'text-emerald-300/80 group-hover/nav:text-white group-hover/nav:bg-emerald-700/40'
          ]">
            <component :is="item.icon" class="w-4 h-4 flex-shrink-0" />
          </div>
          <span v-if="!isCollapsed" class="ml-3 text-sm whitespace-nowrap overflow-hidden tracking-tight">
            {{ item.name }}
          </span>
        </RouterLink>
      </template>
    </nav>

    <!-- Bottom user info -->
    <div class="relative profile-menu-container">
      
      <!-- Popover Menu -->
      <div v-if="isProfileMenuOpen" class="absolute bottom-full left-2 right-2 mb-2 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden text-stone-800 z-50 animate-pop-in">
        <div class="p-3 border-b border-stone-100 bg-stone-50">
          <p class="text-sm font-bold truncate text-slate-800">{{ currentUser?.name || 'User Name' }}</p>
          <p class="text-xs text-stone-500 truncate">{{ currentUser?.studentId || 'ID' }}</p>
        </div>
        <div class="p-1.5 space-y-0.5">
          <button class="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium hover:bg-stone-100 rounded-xl transition-colors cursor-pointer text-left">
            <BarChart2 class="w-4 h-4 text-indigo-500" /> ดูผลการเรียน
          </button>
          <button @click="openProfileEdit" class="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium hover:bg-stone-100 rounded-xl transition-colors cursor-pointer text-left">
            <User class="w-4 h-4 text-emerald-500" /> แก้ไขโปรไฟล์
          </button>
        </div>
        <div v-if="isTeacher" class="p-1.5 border-t border-stone-100">
          <button @click="isProfileMenuOpen = false; showRequestsModal = true" class="w-full flex items-center justify-between px-3 py-2 text-sm font-medium hover:bg-stone-100 rounded-xl transition-colors cursor-pointer text-left">
            <div class="flex items-center gap-3">
              <ShieldAlert class="w-4 h-4 text-amber-500" /> คำขอรีเซ็ตรหัส
            </div>
            <span v-if="pendingRequestsCount > 0" class="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              {{ pendingRequestsCount }}
            </span>
          </button>
        </div>
        <div class="p-1.5 border-t border-stone-100">
          <button @click="handleLogout" class="w-full flex items-center gap-3 px-3 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer text-left">
            <LogOut class="w-4 h-4" /> ล็อกเอาต์
          </button>
        </div>
      </div>

      <div @click="toggleProfileMenu" class="p-3.5 border-t border-emerald-800/70 bg-emerald-950/85 flex items-center cursor-pointer hover:bg-emerald-900/80 transition-colors select-none"
        :class="{ 'justify-center': isCollapsed }">
        <StudentAvatar
          :avatar="currentUser?.avatar"
          :frame="activeFrame"
          :name="currentUser?.name"
          size="sm"
          avatarClass="bg-emerald-200 text-emerald-900 border-emerald-400"
        >
          <template #badge>
            <div v-if="isTeacher && pendingRequestsCount > 0" class="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 border-2 border-emerald-950 rounded-full animate-pulse z-20"></div>
          </template>
        </StudentAvatar>
        
        <div v-if="!isCollapsed" class="ml-3 overflow-hidden flex-1 flex items-center justify-between">
          <div class="min-w-0">
            <p class="text-sm font-bold whitespace-nowrap text-white truncate max-w-[120px]">{{ currentUser?.name || 'User Name' }}</p>
            <p class="text-[11px] text-emerald-300 whitespace-nowrap truncate flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
              <span>{{ getUserRoleLabel(currentUser) }}</span>
            </p>
          </div>
          <MoreVertical class="w-4 h-4 text-emerald-400/80 shrink-0 ml-1" />
        </div>
      </div>
    </div>
    
    <!-- Profile Edit Modal -->
    <MyProfileModal 
      v-if="currentUser && showProfileModal" 
      v-model="showProfileModal" 
      :student="currentUser"
      @updated="() => {}" 
    />
    
    <!-- Teacher Requests Modal -->
    <ResetPasswordRequestsModal 
      v-if="isTeacher && showRequestsModal"
      v-model="showRequestsModal"
    />
    
  </aside>
</template>
