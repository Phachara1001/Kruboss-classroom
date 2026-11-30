<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import {
  Gamepad2,
  Play,
  Pause,
  Sparkles,
  Zap,
  RefreshCw,
  SlidersHorizontal,
  ShieldAlert,
  Layers,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  User,
  Palette,
  Shuffle,
  Save,
  Copy,
  Check,
  Shirt,
  Footprints,
  Eye,
  Scissors,
  Backpack,
  Wand2
} from '@lucide/vue'

import Avatar32Bit from '@/components/Avatar32Bit.vue'
import HeroSprite from '@/assets/Avartar/HeroSprite.vue'
import { ANIMATION_LIST as SHEET_ANIMATION_LIST, CELL_SIZE } from '@/assets/Avartar/heroSprites.js'
import {
  AVATAR_SIZE,
  SKIN_TONES,
  HAIR_COLORS,
  HAIR_STYLES,
  EYE_COLORS,
  FACE_STYLES,
  SHIRT_COLORS,
  SHIRT_STYLES,
  PANTS_COLORS,
  PANTS_STYLES,
  SHOE_COLORS,
  SHOE_STYLES,
  BACK_ACCESSORIES,
  UNDERFOOT_EFFECTS,
  DEFAULT_AVATAR_CONFIG,
  randomizeAvatarConfig,
  AVATAR_ANIMATION_LIST
} from '@/data/avatar32Config'

const STORAGE_KEY_AVATAR_32 = 'kmutnb_classroom_avatar32_preview_v1'

// ============================================================================
// TOP VIEW MODE SWITCHER ('studio' = 32-bit Customizer, 'spritesheet' = PNG Sheet)
// ============================================================================
const activeViewMode = ref('studio')

// ============================================================================
// 32-BIT CHARACTER CUSTOMIZER STATE
// ============================================================================
function loadSavedAvatar() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AVATAR_32)
    if (raw) {
      return { ...DEFAULT_AVATAR_CONFIG, ...JSON.parse(raw) }
    }
  } catch (e) {
    // ignore storage errors
  }
  return { ...DEFAULT_AVATAR_CONFIG }
}

const avatarConfig = ref(loadSavedAvatar())
const activeCategory = ref('hair')
const studioPreviewAction = ref('idle')
const studioFacing = ref('right')
const studioBackdrop = ref('cyber') // 'cyber' | 'light' | 'emerald'
const saveNotice = ref('')
const copiedJson = ref(false)

const categories = [
  { id: 'hair', label: 'ผม', icon: Scissors },
  { id: 'face', label: 'ใบหน้า', icon: Eye },
  { id: 'skin', label: 'สีผิว', icon: Palette },
  { id: 'shirt', label: 'เสื้อ', icon: Shirt },
  { id: 'pants', label: 'กางเกง', icon: Layers },
  { id: 'shoes', label: 'รองเท้า', icon: Footprints },
  { id: 'back', label: 'เครื่องประดับหลัง', icon: Backpack },
  { id: 'underfoot', label: 'เอฟเฟกต์ใต้เท้า', icon: Wand2 }
]

function handleRandomize() {
  avatarConfig.value = randomizeAvatarConfig()
}

function handleResetConfig() {
  avatarConfig.value = { ...DEFAULT_AVATAR_CONFIG }
}

function handleSaveConfig() {
  try {
    localStorage.setItem(STORAGE_KEY_AVATAR_32, JSON.stringify(avatarConfig.value))
    saveNotice.value = 'บันทึกชุดแต่งตัวลงเครื่องเรียบร้อย'
    setTimeout(() => {
      saveNotice.value = ''
    }, 2400)
  } catch (e) {
    saveNotice.value = 'ไม่สามารถบันทึกข้อมูลได้'
  }
}

function copyAvatarJson() {
  navigator.clipboard.writeText(JSON.stringify(avatarConfig.value, null, 2))
  copiedJson.value = true
  setTimeout(() => {
    copiedJson.value = false
  }, 2000)
}

function getRarityBadgeClass(rarity) {
  switch (rarity) {
    case 'Legendary':
      return 'bg-amber-100 text-amber-800 border-amber-300'
    case 'Epic':
      return 'bg-purple-100 text-purple-800 border-purple-300'
    case 'Rare':
      return 'bg-sky-100 text-sky-800 border-sky-300'
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200'
  }
}

function findName(list, id) {
  return list.find((item) => item.id === id)?.name || '-'
}

const equippedSummary = computed(() => [
  { slot: 'ผม', value: `${findName(HAIR_STYLES, avatarConfig.value.hairStyle)} (${findName(HAIR_COLORS, avatarConfig.value.hairColor)})` },
  { slot: 'ใบหน้า', value: `${findName(FACE_STYLES, avatarConfig.value.faceStyle)} (${findName(EYE_COLORS, avatarConfig.value.eyeColor)})` },
  { slot: 'สีผิว', value: findName(SKIN_TONES, avatarConfig.value.skin) },
  { slot: 'เสื้อ', value: `${findName(SHIRT_STYLES, avatarConfig.value.shirtStyle)} (${findName(SHIRT_COLORS, avatarConfig.value.shirtColor)})` },
  { slot: 'กางเกง', value: `${findName(PANTS_STYLES, avatarConfig.value.pantsStyle)} (${findName(PANTS_COLORS, avatarConfig.value.pantsColor)})` },
  { slot: 'รองเท้า', value: `${findName(SHOE_STYLES, avatarConfig.value.shoeStyle)} (${findName(SHOE_COLORS, avatarConfig.value.shoeColor)})` },
  { slot: 'หลัง', value: findName(BACK_ACCESSORIES, avatarConfig.value.backAccessory) },
  { slot: 'ใต้เท้า', value: findName(UNDERFOOT_EFFECTS, avatarConfig.value.underfootEffect) }
])

// ============================================================================
// SHARED KEYBOARD ARENA PHYSICS (WORKS FOR BOTH 32-BIT STUDIO & SPRITESHEET)
// ============================================================================
const stageRef = ref(null)
const stageWidth = ref(900)
const STAGE_HEIGHT = 350
const GROUND_Y = 44
const heroSize = ref(128)

const platforms = [
  { id: 'p1', xPct: 0.22, wPct: 0.18, heightAboveGround: 96 },
  { id: 'p2', xPct: 0.62, wPct: 0.20, heightAboveGround: 138 }
]

const player = reactive({
  x: 160,
  y: 0,
  vx: 0,
  vy: 0,
  facing: 'right',
  onGround: true,
  action: 'idle',
  manualFrame: null,
  hurtTimer: 0,
  landTimer: 0,
  airPeakY: 0
})

const activeKeys = reactive({
  left: false,
  right: false,
  jump: false,
  shift: false,
  hurt: false
})

const arenaFrameDisplay = ref(0)
const dustPuffs = ref([])
let dustId = 0
let dustCooldown = 0

function spawnDust(x, y, facing) {
  dustId += 1
  const id = dustId
  dustPuffs.value.push({
    id,
    x: x + (facing === 'right' ? Math.round(heroSize.value * 0.22) : Math.round(heroSize.value * 0.72)),
    y: y + 4
  })
  setTimeout(() => {
    dustPuffs.value = dustPuffs.value.filter((d) => d.id !== id)
  }, 360)
}

function triggerJump() {
  if (player.hurtTimer > 0) return
  if (player.onGround) {
    player.vy = 600
    player.onGround = false
    player.landTimer = 0
    player.airPeakY = player.y
  }
}

function triggerHurt() {
  player.hurtTimer = 0.6
  player.landTimer = 0
  const knockDir = player.facing === 'right' ? -1 : 1
  player.vx = knockDir * 170
  if (player.onGround) {
    player.vy = 220
    player.onGround = false
  }
}

function resetHeroPosition() {
  player.x = Math.max(40, stageWidth.value / 2 - heroSize.value / 2)
  player.y = 0
  player.vx = 0
  player.vy = 0
  player.onGround = true
  player.facing = 'right'
  player.action = 'idle'
  player.manualFrame = null
  player.hurtTimer = 0
  player.landTimer = 0
}

function isTypingElement(target) {
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function onKeyDown(e) {
  if (isTypingElement(e.target)) return

  if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
    activeKeys.left = true
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    activeKeys.right = true
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    activeKeys.shift = true
  } else if (e.code === 'KeyW' || e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault()
    if (!activeKeys.jump) {
      triggerJump()
    }
    activeKeys.jump = true
  } else if (e.code === 'KeyH') {
    if (!activeKeys.hurt) {
      triggerHurt()
    }
    activeKeys.hurt = true
  }
}

function onKeyUp(e) {
  if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
    activeKeys.left = false
  } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
    activeKeys.right = false
  } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    activeKeys.shift = false
  } else if (e.code === 'KeyW' || e.code === 'Space' || e.code === 'ArrowUp') {
    activeKeys.jump = false
  } else if (e.code === 'KeyH') {
    activeKeys.hurt = false
  }
}

function onWindowBlur() {
  activeKeys.left = false
  activeKeys.right = false
  activeKeys.jump = false
  activeKeys.shift = false
  activeKeys.hurt = false
}

let rafId = null
let lastTs = 0
const GRAVITY = 1550
const WALK_SPEED = 210
const RUN_SPEED = 390

function updateStageWidth() {
  if (stageRef.value) {
    stageWidth.value = stageRef.value.clientWidth || 900
  }
}

function physicsTick(ts) {
  if (!lastTs) lastTs = ts
  const dt = Math.min(0.05, (ts - lastTs) / 1000)
  lastTs = ts

  const prevY = player.y

  if (player.hurtTimer > 0) {
    player.hurtTimer = Math.max(0, player.hurtTimer - dt)
  }
  if (player.landTimer > 0) {
    player.landTimer = Math.max(0, player.landTimer - dt)
  }

  const moveDir = (activeKeys.right ? 1 : 0) - (activeKeys.left ? 1 : 0)
  const isRunning = activeKeys.shift && moveDir !== 0

  if (player.hurtTimer > 0) {
    player.vx *= Math.pow(0.08, dt)
  } else if (moveDir !== 0) {
    player.facing = moveDir > 0 ? 'right' : 'left'
    player.vx = moveDir * (isRunning ? RUN_SPEED : WALK_SPEED)
  } else {
    player.vx = 0
  }

  player.x += player.vx * dt

  const minX = 8
  const maxX = Math.max(minX, stageWidth.value - heroSize.value - 8)
  if (player.x < minX) player.x = minX
  if (player.x > maxX) player.x = maxX

  player.vy -= GRAVITY * dt
  player.y += player.vy * dt
  if (player.y > player.airPeakY) {
    player.airPeakY = player.y
  }

  let landedSurfaceY = null
  const heroCenterX = player.x + heroSize.value / 2

  if (player.vy <= 0) {
    for (const p of platforms) {
      const px1 = p.xPct * stageWidth.value
      const px2 = (p.xPct + p.wPct) * stageWidth.value
      if (heroCenterX >= px1 && heroCenterX <= px2) {
        if (prevY >= p.heightAboveGround - 4 && player.y <= p.heightAboveGround) {
          landedSurfaceY = p.heightAboveGround
          break
        }
      }
    }
  }

  if (player.y <= 0) {
    landedSurfaceY = 0
  }

  if (landedSurfaceY !== null) {
    const fallDrop = player.airPeakY - landedSurfaceY
    if (!player.onGround && fallDrop > 55 && player.hurtTimer <= 0) {
      player.landTimer = 0.24
    }
    player.y = landedSurfaceY
    player.vy = 0
    player.onGround = true
    player.airPeakY = landedSurfaceY
  } else {
    player.onGround = false
  }

  if (player.onGround && isRunning && player.hurtTimer <= 0) {
    dustCooldown -= dt
    if (dustCooldown <= 0) {
      spawnDust(player.x, player.y, player.facing)
      dustCooldown = 0.14
    }
  } else {
    dustCooldown = 0
  }

  if (player.hurtTimer > 0) {
    player.action = 'hurt'
    const progress = 1 - player.hurtTimer / 0.6
    player.manualFrame = Math.min(5, Math.floor(progress * 6))
    arenaFrameDisplay.value = player.manualFrame
  } else if (!player.onGround) {
    if (player.vy > 180) {
      player.action = 'jump'
      player.manualFrame = player.vy > 430 ? 1 : 2
      arenaFrameDisplay.value = player.manualFrame
    } else if (player.vy > -120) {
      player.action = 'jump'
      player.manualFrame = 3
      arenaFrameDisplay.value = 3
    } else {
      player.action = 'fall'
      player.manualFrame = player.vy > -350 ? 0 : 1
      arenaFrameDisplay.value = player.manualFrame
    }
  } else if (player.landTimer > 0 && moveDir === 0) {
    player.action = 'fall'
    player.manualFrame = player.landTimer > 0.12 ? 4 : 5
    arenaFrameDisplay.value = player.manualFrame
  } else if (moveDir !== 0) {
    player.action = isRunning ? 'run' : 'walk'
    player.manualFrame = null
  } else {
    player.action = 'idle'
    player.manualFrame = null
  }

  rafId = requestAnimationFrame(physicsTick)
}

onMounted(() => {
  updateStageWidth()
  resetHeroPosition()
  window.addEventListener('resize', updateStageWidth)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onWindowBlur)
  rafId = requestAnimationFrame(physicsTick)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateStageWidth)
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  window.removeEventListener('blur', onWindowBlur)
  if (rafId !== null) cancelAnimationFrame(rafId)
})

// ============================================================================
// SPRITE SHEET INSPECTOR CONTROLS (SHARED FOR TAB 2)
// ============================================================================
const inspectorSize = ref(144)
const inspectorSpeed = ref(1)
const inspectorPaused = ref(false)
const inspectorManualFrame = ref(null)
const inspectorFacing = ref('right')

function toggleInspectorPlay() {
  if (inspectorPaused.value) {
    inspectorPaused.value = false
    inspectorManualFrame.value = null
  } else {
    inspectorPaused.value = true
    if (inspectorManualFrame.value === null) {
      inspectorManualFrame.value = 0
    }
  }
}

function stepInspectorFrame(delta) {
  inspectorPaused.value = true
  const cur = inspectorManualFrame.value === null ? 0 : inspectorManualFrame.value
  inspectorManualFrame.value = (cur + delta + 6) % 6
}

const currentStateBadgeClass = computed(() => {
  switch (player.action) {
    case 'run':
      return 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
    case 'walk':
      return 'bg-sky-500/20 text-sky-200 border-sky-400/50'
    case 'jump':
      return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
    case 'fall':
      return 'bg-indigo-500/20 text-indigo-200 border-indigo-400/50'
    case 'hurt':
      return 'bg-rose-500/25 text-rose-200 border-rose-400/50'
    default:
      return 'bg-slate-700/70 text-slate-200 border-slate-500/50'
  }
})
</script>

<template>
  <div class="w-full space-y-6 pb-12 px-2 md:px-6 text-slate-800">
    <!-- =================================================================== -->
    <!-- HEADER BANNER + MODE SWITCHER                                       -->
    <!-- =================================================================== -->
    <section class="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white p-6 sm:p-8 border border-cyan-500/30 shadow-xl space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-xs font-mono font-bold inline-flex items-center gap-1.5">
              <Sparkles class="w-3.5 h-3.5" />
              <span>64-Bit Chibi Anime Studio ({{ AVATAR_SIZE }}x{{ AVATAR_SIZE }} Cel-Shaded Rig)</span>
            </span>
            <span class="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-xs font-bold">
              แต่งได้ 8 หมวด • 6 อนิเมชันพร้อมเล่นจริง
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black tracking-tight text-white">
            สตูดิโอแต่งตัวละคร 64-Bit Chibi Anime &amp; ทดสอบอนิเมชัน
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
            ปรับแต่งตัวละคร 64-bit สไตล์อนิเมะได้ครบ 8 ส่วน (ผม, ใบหน้า, สีผิว, เสื้อ, กางเกง, รองเท้า, เครื่องประดับหลัง และเอฟเฟกต์ใต้เท้า)
            แล้วนำตัวละครที่แต่งเองลงไปวิ่ง-กระโดดด้วยคีย์บอร์ดในสนามทดสอบได้ทันที
          </p>
        </div>

        <!-- Mode Switcher Tabs -->
        <div class="flex flex-wrap items-center gap-2 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-700/80 shrink-0 self-start">
          <button
            type="button"
            @click="activeViewMode = 'studio'"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer"
            :class="activeViewMode === 'studio' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'"
          >
            <Palette class="w-4 h-4" />
            <span>แต่งตัวละคร 64-bit (8 ส่วน)</span>
          </button>

          <button
            type="button"
            @click="activeViewMode = 'spritesheet'"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer"
            :class="activeViewMode === 'spritesheet' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-300 hover:text-white'"
          >
            <Layers class="w-4 h-4" />
            <span>ตาราง Sprite Sheet (PNG)</span>
          </button>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- TAB 1: 32-BIT CHARACTER CUSTOMIZER STUDIO                           -->
    <!-- =================================================================== -->
    <template v-if="activeViewMode === 'studio'">
      <section class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <!-- LEFT COLUMN: LIVE 32-BIT PREVIEW STAGE + ACTIONS -->
        <div class="xl:col-span-5 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div class="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 font-black text-sm text-cyan-300">
              <User class="w-4 h-4" />
              <span>ตัวละคร 64-Bit Chibi ของคุณ</span>
            </div>
            <div class="flex items-center gap-1.5 text-[11px]">
              <button
                type="button"
                @click="studioBackdrop = 'cyber'"
                class="px-2 py-0.5 rounded font-bold cursor-pointer border"
                :class="studioBackdrop === 'cyber' ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-800 text-slate-300 border-slate-700'"
              >
                Cyber
              </button>
              <button
                type="button"
                @click="studioBackdrop = 'emerald'"
                class="px-2 py-0.5 rounded font-bold cursor-pointer border"
                :class="studioBackdrop === 'emerald' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-slate-300 border-slate-700'"
              >
                Class
              </button>
              <button
                type="button"
                @click="studioBackdrop = 'light'"
                class="px-2 py-0.5 rounded font-bold cursor-pointer border"
                :class="studioBackdrop === 'light' ? 'bg-white text-slate-900 border-white' : 'bg-slate-800 text-slate-300 border-slate-700'"
              >
                Light
              </button>
            </div>
          </div>

          <!-- Dressing Preview Box -->
          <div
            class="relative py-8 px-6 flex flex-col items-center justify-center min-h-[280px] border-b border-slate-200 transition-colors"
            :class="{
              'bg-gradient-to-b from-[#0b1024] via-[#131d42] to-[#1a2956]': studioBackdrop === 'cyber',
              'bg-gradient-to-b from-emerald-950 via-teal-900 to-slate-900': studioBackdrop === 'emerald',
              'bg-gradient-to-b from-slate-100 to-slate-200': studioBackdrop === 'light'
            }"
          >
            <div
              v-if="studioBackdrop !== 'light'"
              class="absolute inset-0 opacity-20 pointer-events-none"
              style="background-image: linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.22) 1px, transparent 1px); background-size: 24px 24px;"
            ></div>

            <Avatar32Bit
              :config="avatarConfig"
              :action="studioPreviewAction"
              :facing="studioFacing"
              :size="208"
              :force-loop="true"
            />

            <!-- Quick Pose Switcher Pills -->
            <div class="relative z-10 mt-5 flex flex-wrap items-center justify-center gap-1.5">
              <button
                v-for="anim in AVATAR_ANIMATION_LIST"
                :key="anim.id"
                type="button"
                @click="studioPreviewAction = anim.id"
                class="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-all cursor-pointer"
                :class="
                  studioPreviewAction === anim.id
                    ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-xs'
                    : studioBackdrop === 'light'
                      ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      : 'bg-slate-900/70 text-slate-200 border-slate-700 hover:border-cyan-400/60'
                "
              >
                {{ anim.label }}
              </button>
              <button
                type="button"
                @click="studioFacing = studioFacing === 'right' ? 'left' : 'right'"
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer"
                :class="studioBackdrop === 'light' ? 'bg-white text-slate-700 border-slate-300' : 'bg-slate-900/70 text-cyan-200 border-slate-700'"
              >
                หัน{{ studioFacing === 'right' ? 'ซ้าย' : 'ขวา' }}
              </button>
            </div>
          </div>

          <!-- Action Buttons Bar -->
          <div class="p-4 bg-slate-50 space-y-3">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <button
                type="button"
                @click="handleRandomize"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer transition-colors"
              >
                <Shuffle class="w-3.5 h-3.5" />
                <span>สุ่มชุด</span>
              </button>

              <button
                type="button"
                @click="handleResetConfig"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold cursor-pointer transition-colors"
              >
                <RefreshCw class="w-3.5 h-3.5" />
                <span>รีเซ็ต</span>
              </button>

              <button
                type="button"
                @click="handleSaveConfig"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer transition-colors"
              >
                <Save class="w-3.5 h-3.5" />
                <span>บันทึกชุด</span>
              </button>

              <button
                type="button"
                @click="copyAvatarJson"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer transition-colors"
              >
                <Check v-if="copiedJson" class="w-3.5 h-3.5 text-emerald-400" />
                <Copy v-else class="w-3.5 h-3.5" />
                <span>{{ copiedJson ? 'คัดลอกแล้ว' : 'JSON' }}</span>
              </button>
            </div>

            <div
              v-if="saveNotice"
              class="px-3 py-1.5 rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold text-center"
            >
              {{ saveNotice }}
            </div>

            <!-- Equipped 8-Part Compact Summary -->
            <div class="grid grid-cols-2 gap-1.5 pt-1">
              <div
                v-for="item in equippedSummary"
                :key="item.slot"
                class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] flex items-center justify-between gap-2"
              >
                <span class="font-bold text-slate-400 shrink-0">{{ item.slot }}:</span>
                <span class="font-bold text-slate-800 truncate">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: 8-CATEGORY WARDROBE PANEL -->
        <div class="xl:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <!-- 8 Category Tabs -->
          <div class="p-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
            <button
              v-for="cat in categories"
              :key="cat.id"
              type="button"
              @click="activeCategory = cat.id"
              class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer"
              :class="
                activeCategory === cat.id
                  ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
              "
            >
              <component :is="cat.icon" class="w-3.5 h-3.5 shrink-0" />
              <span>{{ cat.label }}</span>
            </button>
          </div>

          <!-- Active Category Options Content -->
          <div class="p-5 space-y-5 flex-1">
            <!-- 1. HAIR -->
            <template v-if="activeCategory === 'hair'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สีผม ({{ HAIR_COLORS.length }} สี)</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="hc in HAIR_COLORS"
                    :key="hc.id"
                    type="button"
                    @click="avatarConfig.hairColor = hc.id"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                    :class="
                      avatarConfig.hairColor === hc.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    "
                  >
                    <span class="w-4 h-4 rounded-full border border-slate-400 shrink-0" :style="{ backgroundColor: hc.base }"></span>
                    <span>{{ hc.name }}</span>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">ทรงผม ({{ HAIR_STYLES.length }} ทรง)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="hs in HAIR_STYLES"
                    :key="hs.id"
                    type="button"
                    @click="avatarConfig.hairStyle = hs.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.hairStyle === hs.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, hairStyle: hs.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(hs.rarity)">
                        {{ hs.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ hs.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ hs.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 2. FACE -->
            <template v-else-if="activeCategory === 'face'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สีดวงตา ({{ EYE_COLORS.length }} สี)</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="ec in EYE_COLORS"
                    :key="ec.id"
                    type="button"
                    @click="avatarConfig.eyeColor = ec.id"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                    :class="
                      avatarConfig.eyeColor === ec.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    "
                  >
                    <span class="w-4 h-4 rounded-full border border-slate-400 shrink-0" :style="{ backgroundColor: ec.color }"></span>
                    <span>{{ ec.name }}</span>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สไตล์ใบหน้า &amp; แว่นตา ({{ FACE_STYLES.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="fs in FACE_STYLES"
                    :key="fs.id"
                    type="button"
                    @click="avatarConfig.faceStyle = fs.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.faceStyle === fs.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, faceStyle: fs.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(fs.rarity)">
                        {{ fs.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ fs.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ fs.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 3. SKIN TONE -->
            <template v-else-if="activeCategory === 'skin'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">เลือกโทนสีผิว ({{ SKIN_TONES.length }} โทน)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="sk in SKIN_TONES"
                    :key="sk.id"
                    type="button"
                    @click="avatarConfig.skin = sk.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.skin === sk.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, skin: sk.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1.5">
                      <div class="flex items-center gap-1.5">
                        <span class="w-4 h-4 rounded-full border border-slate-400" :style="{ backgroundColor: sk.base }"></span>
                        <span class="w-3 h-3 rounded-full border border-slate-300" :style="{ backgroundColor: sk.shadow }"></span>
                      </div>
                      <div class="text-xs font-black text-slate-900">{{ sk.name }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 4. SHIRT -->
            <template v-else-if="activeCategory === 'shirt'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สีเสื้อ ({{ SHIRT_COLORS.length }} สี)</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="sc in SHIRT_COLORS"
                    :key="sc.id"
                    type="button"
                    @click="avatarConfig.shirtColor = sc.id"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                    :class="
                      avatarConfig.shirtColor === sc.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    "
                  >
                    <span class="w-4 h-4 rounded-full border border-slate-400 shrink-0" :style="{ backgroundColor: sc.base }"></span>
                    <span>{{ sc.name }}</span>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">แบบเสื้อ ({{ SHIRT_STYLES.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="ss in SHIRT_STYLES"
                    :key="ss.id"
                    type="button"
                    @click="avatarConfig.shirtStyle = ss.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.shirtStyle === ss.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, shirtStyle: ss.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(ss.rarity)">
                        {{ ss.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ ss.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ ss.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 5. PANTS -->
            <template v-else-if="activeCategory === 'pants'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สีกางเกง / กระโปรง ({{ PANTS_COLORS.length }} สี)</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="pc in PANTS_COLORS"
                    :key="pc.id"
                    type="button"
                    @click="avatarConfig.pantsColor = pc.id"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                    :class="
                      avatarConfig.pantsColor === pc.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    "
                  >
                    <span class="w-4 h-4 rounded-full border border-slate-400 shrink-0" :style="{ backgroundColor: pc.base }"></span>
                    <span>{{ pc.name }}</span>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">ทรงกางเกง / กระโปรง ({{ PANTS_STYLES.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="ps in PANTS_STYLES"
                    :key="ps.id"
                    type="button"
                    @click="avatarConfig.pantsStyle = ps.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.pantsStyle === ps.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, pantsStyle: ps.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(ps.rarity)">
                        {{ ps.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ ps.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ ps.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 6. SHOES -->
            <template v-else-if="activeCategory === 'shoes'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">สีรองเท้า ({{ SHOE_COLORS.length }} สี)</div>
                <div class="flex flex-wrap gap-2">
                  <button
                    v-for="shc in SHOE_COLORS"
                    :key="shc.id"
                    type="button"
                    @click="avatarConfig.shoeColor = shc.id"
                    class="px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-all"
                    :class="
                      avatarConfig.shoeColor === shc.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    "
                  >
                    <span class="w-4 h-4 rounded-full border border-slate-400 shrink-0" :style="{ backgroundColor: shc.base }"></span>
                    <span>{{ shc.name }}</span>
                  </button>
                </div>
              </div>

              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">แบบรองเท้า ({{ SHOE_STYLES.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="shs in SHOE_STYLES"
                    :key="shs.id"
                    type="button"
                    @click="avatarConfig.shoeStyle = shs.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.shoeStyle === shs.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, shoeStyle: shs.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(shs.rarity)">
                        {{ shs.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ shs.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ shs.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 7. BACK ACCESSORIES -->
            <template v-else-if="activeCategory === 'back'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">เครื่องประดับหลัง ({{ BACK_ACCESSORIES.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="ba in BACK_ACCESSORIES"
                    :key="ba.id"
                    type="button"
                    @click="avatarConfig.backAccessory = ba.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.backAccessory === ba.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, backAccessory: ba.id }" :size="52" :paused="true" :show-underfoot="false" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(ba.rarity)">
                        {{ ba.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ ba.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ ba.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>

            <!-- 8. UNDERFOOT EFFECTS -->
            <template v-else-if="activeCategory === 'underfoot'">
              <div class="space-y-2">
                <div class="text-xs font-black text-slate-700 uppercase tracking-wider">เอฟเฟกต์ใต้เท้า ({{ UNDERFOOT_EFFECTS.length }} แบบ)</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <button
                    v-for="uf in UNDERFOOT_EFFECTS"
                    :key="uf.id"
                    type="button"
                    @click="avatarConfig.underfootEffect = uf.id"
                    class="p-3 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all"
                    :class="
                      avatarConfig.underfootEffect === uf.id
                        ? 'border-sky-500 bg-sky-50/70 ring-2 ring-sky-300'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    "
                  >
                    <div class="w-14 h-14 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                      <Avatar32Bit :config="{ ...avatarConfig, underfootEffect: uf.id }" :size="52" :paused="true" :show-underfoot="true" />
                    </div>
                    <div class="min-w-0 space-y-1">
                      <span class="inline-block px-1.5 py-0.5 rounded border text-[10px] font-bold" :class="getRarityBadgeClass(uf.rarity)">
                        {{ uf.rarity }}
                      </span>
                      <div class="text-xs font-black text-slate-900 truncate">{{ uf.name }}</div>
                      <div class="text-[11px] text-slate-500 leading-tight">{{ uf.desc }}</div>
                    </div>
                  </button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </section>
    </template>

    <!-- =================================================================== -->
    <!-- SHARED PLAYABLE KEYBOARD TEST ARENA (RENDERED HERO FOLLOWS ACTIVE TAB) -->
    <!-- =================================================================== -->
    <section class="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div class="px-5 py-3.5 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-xs sm:text-sm font-black text-cyan-300">
          <Gamepad2 class="w-4 h-4" />
          <span>
            {{ activeViewMode === 'studio' ? 'สนามทดลองวิ่งตัวละคร 64-Bit Chibi ที่คุณแต่ง (กดคีย์บอร์ดได้เลย)' : 'สนามทดลอง Sprite Sheet (กดคีย์บอร์ดได้เลย)' }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span class="px-2 py-0.5 rounded-lg border font-black uppercase" :class="currentStateBadgeClass">
            {{ player.action }} (F{{ arenaFrameDisplay + 1 }}/6)
          </span>
          <span
            class="px-2.5 py-1 rounded-lg border font-bold transition-all"
            :class="activeKeys.left ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-sm scale-105' : 'bg-slate-800 text-slate-300 border-slate-700'"
          >
            A ซ้าย
          </span>
          <span
            class="px-2.5 py-1 rounded-lg border font-bold transition-all"
            :class="activeKeys.right ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-sm scale-105' : 'bg-slate-800 text-slate-300 border-slate-700'"
          >
            D ขวา
          </span>
          <span
            class="px-2.5 py-1 rounded-lg border font-bold transition-all"
            :class="activeKeys.shift ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm scale-105' : 'bg-slate-800 text-slate-300 border-slate-700'"
          >
            Shift วิ่ง
          </span>
          <span
            class="px-2.5 py-1 rounded-lg border font-bold transition-all"
            :class="activeKeys.jump ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-sm scale-105' : 'bg-slate-800 text-slate-300 border-slate-700'"
          >
            W / Space กระโดด
          </span>
          <span
            class="px-2.5 py-1 rounded-lg border font-bold transition-all"
            :class="activeKeys.hurt ? 'bg-rose-500 text-white border-rose-400 shadow-sm scale-105' : 'bg-slate-800 text-slate-300 border-slate-700'"
          >
            H เจ็บ
          </span>
        </div>
      </div>

      <div
        ref="stageRef"
        class="relative w-full overflow-hidden select-none bg-gradient-to-b from-[#0b1024] via-[#101936] to-[#17254a]"
        :style="{ height: `${STAGE_HEIGHT}px` }"
      >
        <div
          class="absolute inset-0 opacity-20 pointer-events-none"
          style="background-image: linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.22) 1px, transparent 1px); background-size: 28px 28px;"
        ></div>

        <div class="absolute top-8 left-[12%] w-1.5 h-1.5 bg-cyan-300/70"></div>
        <div class="absolute top-14 left-[36%] w-1 h-1 bg-sky-200/70"></div>
        <div class="absolute top-10 left-[58%] w-1.5 h-1.5 bg-indigo-300/70"></div>
        <div class="absolute top-16 left-[82%] w-1 h-1 bg-cyan-200/80"></div>

        <!-- Jumpable Platforms -->
        <div
          v-for="plat in platforms"
          :key="plat.id"
          class="absolute h-4 rounded-sm bg-slate-800 border-t-4 border-cyan-400 border-x-2 border-b-2 border-x-slate-700 border-b-slate-950 shadow-lg pointer-events-none"
          :style="{
            left: `${plat.xPct * 100}%`,
            width: `${plat.wPct * 100}%`,
            bottom: `${GROUND_Y + plat.heightAboveGround - 12}px`
          }"
        ></div>

        <!-- Sprint Dust Trail -->
        <div
          v-for="puff in dustPuffs"
          :key="puff.id"
          class="absolute w-3 h-3 rounded-full bg-cyan-200/70 pointer-events-none animate-ping"
          :style="{
            left: `${puff.x}px`,
            bottom: `${GROUND_Y + puff.y}px`
          }"
        ></div>

        <!-- Playable Avatar -->
        <div
          class="absolute will-change-transform"
          :style="{
            left: `${player.x}px`,
            bottom: `${GROUND_Y + player.y - (activeViewMode === 'studio' ? 4 : 6)}px`
          }"
        >
          <Avatar32Bit
            v-if="activeViewMode === 'studio'"
            :config="avatarConfig"
            :action="player.action"
            :facing="player.facing"
            :size="heroSize"
            :manual-frame="player.manualFrame"
            :force-loop="true"
            @frame-change="(f) => (arenaFrameDisplay = f)"
          />
          <HeroSprite
            v-else
            :animation="player.action"
            :size="heroSize"
            :flip="player.facing === 'left'"
            :manual-frame="player.manualFrame"
            @frame-change="(f) => (arenaFrameDisplay = f)"
          />
        </div>

        <!-- Ground Floor -->
        <div
          class="absolute bottom-0 left-0 right-0 bg-slate-950 border-t-4 border-cyan-400/80"
          :style="{ height: `${GROUND_Y}px` }"
        >
          <div
            class="w-full h-full opacity-35"
            style="background-image: repeating-linear-gradient(90deg, rgba(0,220,255,0.35) 0px, rgba(0,220,255,0.35) 2px, transparent 2px, transparent 36px);"
          ></div>
        </div>

        <div class="absolute top-3 left-4 px-3 py-1 rounded-lg bg-slate-950/75 border border-slate-700/80 text-[11px] font-mono text-slate-300">
          X: {{ Math.round(player.x) }}px • Y: {{ Math.round(player.y) }}px • Facing: {{ player.facing.toUpperCase() }}
        </div>
      </div>

      <!-- On-Screen Touch / Mouse Controls -->
      <div class="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @mousedown="activeKeys.left = true"
            @mouseup="activeKeys.left = false"
            @mouseleave="activeKeys.left = false"
            @touchstart.prevent="activeKeys.left = true"
            @touchend.prevent="activeKeys.left = false"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer select-none"
          >
            <ArrowLeft class="w-4 h-4" />
            <span>เดินซ้าย (A)</span>
          </button>

          <button
            type="button"
            @mousedown="activeKeys.right = true"
            @mouseup="activeKeys.right = false"
            @mouseleave="activeKeys.right = false"
            @touchstart.prevent="activeKeys.right = true"
            @touchend.prevent="activeKeys.right = false"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer select-none"
          >
            <span>เดินขวา (D)</span>
            <ArrowRight class="w-4 h-4" />
          </button>

          <button
            type="button"
            @click="activeKeys.shift = !activeKeys.shift"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-xs font-black cursor-pointer select-none transition-colors"
            :class="activeKeys.shift ? 'bg-amber-500 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50'"
          >
            <Zap class="w-4 h-4" />
            <span>{{ activeKeys.shift ? 'โหมดวิ่ง: เปิด (Shift)' : 'โหมดวิ่ง: ปิด (Shift)' }}</span>
          </button>

          <button
            type="button"
            @click="triggerJump"
            class="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer select-none"
          >
            <span>กระโดด (W / Space)</span>
          </button>

          <button
            type="button"
            @click="triggerHurt"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black cursor-pointer select-none"
          >
            <ShieldAlert class="w-4 h-4" />
            <span>Hurt (H)</span>
          </button>

          <button
            type="button"
            @click="resetHeroPosition"
            class="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer select-none"
          >
            <RefreshCw class="w-3.5 h-3.5" />
            <span>รีเซ็ต</span>
          </button>
        </div>

        <div class="flex items-center gap-2 text-xs font-bold text-slate-700">
          <span>ขนาดในสนาม:</span>
          <input
            v-model.number="heroSize"
            type="range"
            min="96"
            max="192"
            step="16"
            class="w-24 accent-sky-600 cursor-pointer"
          />
          <span class="font-mono text-sky-700 w-12">{{ heroSize }}px</span>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- TAB 2: SPRITE SHEET INSPECTOR (6 ANIMATIONS x 6 FRAMES)             -->
    <!-- =================================================================== -->
    <section v-if="activeViewMode === 'spritesheet'" class="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2 text-base sm:text-lg font-black text-slate-900">
            <Layers class="w-5 h-5 text-indigo-600" />
            <span>ตารางตรวจสอบ Sprite Sheet (Avartar/hero-spritesheet.png • {{ CELL_SIZE }}x{{ CELL_SIZE }})</span>
          </div>
          <p class="text-xs text-slate-500">
            ดูภาพต้นฉบับครบ 6 ท่าทางพร้อมปุ่มควบคุมเฟรม F1 ถึง F6
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            @click="toggleInspectorPlay"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold border cursor-pointer transition-colors"
            :class="inspectorPaused ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-900 text-white border-slate-900'"
          >
            <Play v-if="inspectorPaused" class="w-3.5 h-3.5" />
            <Pause v-else class="w-3.5 h-3.5" />
            <span>{{ inspectorPaused ? 'เล่นต่อ' : 'หยุดเพื่อดูเฟรม' }}</span>
          </button>

          <div class="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50 overflow-hidden">
            <button
              type="button"
              @click="stepInspectorFrame(-1)"
              class="px-2.5 py-2 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <span class="px-2.5 font-mono font-bold text-slate-800">
              {{ inspectorManualFrame === null ? 'AUTO' : `F${inspectorManualFrame + 1}/6` }}
            </span>
            <button
              type="button"
              @click="stepInspectorFrame(1)"
              class="px-2.5 py-2 hover:bg-slate-200 text-slate-700 cursor-pointer"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            @click="inspectorFacing = inspectorFacing === 'right' ? 'left' : 'right'"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold cursor-pointer"
          >
            <User class="w-3.5 h-3.5" />
            <span>หันหน้า: {{ inspectorFacing === 'right' ? 'ขวา' : 'ซ้าย' }}</span>
          </button>

          <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-700">
            <SlidersHorizontal class="w-3.5 h-3.5 text-slate-500" />
            <span>ความเร็ว:</span>
            <input
              v-model.number="inspectorSpeed"
              type="range"
              min="0.5"
              max="2"
              step="0.25"
              class="w-20 accent-indigo-600 cursor-pointer"
            />
            <span class="font-mono text-indigo-700 w-9">{{ inspectorSpeed }}x</span>
          </div>

          <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-700">
            <span>ขนาด:</span>
            <input
              v-model.number="inspectorSize"
              type="range"
              min="96"
              max="208"
              step="16"
              class="w-20 accent-sky-600 cursor-pointer"
            />
            <span class="font-mono text-sky-700 w-12">{{ inspectorSize }}px</span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div
          v-for="anim in SHEET_ANIMATION_LIST"
          :key="anim.id"
          class="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col"
        >
          <div class="px-4 py-2.5 bg-slate-900 text-white flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-mono font-black text-xs">
                {{ anim.label }}
              </span>
              <span class="text-xs font-bold text-slate-200">{{ anim.thaiLabel }}</span>
            </div>
            <span class="text-[11px] font-mono text-slate-400">6 Frames</span>
          </div>

          <div class="py-5 px-4 flex items-center justify-center bg-gradient-to-b from-white to-slate-100 border-b border-slate-200 min-h-[180px]">
            <HeroSprite
              :animation="anim.id"
              :size="inspectorSize"
              :flip="inspectorFacing === 'left'"
              :speed-multiplier="inspectorSpeed"
              :manual-frame="inspectorManualFrame"
              :paused="inspectorPaused"
              :force-loop="true"
            />
          </div>

          <div class="p-3 bg-white">
            <div class="grid grid-cols-6 gap-1.5">
              <button
                v-for="fIdx in 6"
                :key="fIdx"
                type="button"
                @click="inspectorPaused = true; inspectorManualFrame = fIdx - 1"
                class="rounded-lg border p-1 flex flex-col items-center justify-center transition-colors cursor-pointer"
                :class="
                  inspectorManualFrame === fIdx - 1
                    ? 'border-cyan-500 bg-cyan-50 ring-1 ring-cyan-400'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                "
              >
                <HeroSprite
                  :animation="anim.id"
                  :size="48"
                  :flip="inspectorFacing === 'left'"
                  :manual-frame="fIdx - 1"
                />
                <span class="text-[9px] font-mono font-bold text-slate-500 mt-0.5">F{{ fIdx }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
