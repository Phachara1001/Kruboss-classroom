<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  AVATAR_ANIMATIONS,
  DEFAULT_AVATAR_CONFIG,
  FRAMES_PER_ANIM,
} from '../data/avatar32Config'
import { getAnimationPose, resolveAvatarPalette } from '../data/avatar64Rig'

const props = defineProps({
  config: {
    type: Object,
    default: () => ({ ...DEFAULT_AVATAR_CONFIG }),
  },
  action: {
    type: String,
    default: 'idle',
  },
  facing: {
    type: String,
    default: 'right',
  },
  size: {
    type: [Number, String],
    default: 180,
  },
  fps: {
    type: Number,
    default: 0,
  },
  speedMultiplier: {
    type: Number,
    default: 1,
  },
  manualFrame: {
    type: Number,
    default: null,
  },
  paused: {
    type: Boolean,
    default: false,
  },
  forceLoop: {
    type: Boolean,
    default: true,
  },
  showUnderfoot: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['frame-change', 'finished'])

const frameIndex = ref(0)
let rafId = null
let lastTs = 0
let accum = 0

// Unique prefix per component instance so SVG gradient/clip IDs never collide
const uid = `chibi-${Math.random().toString(36).slice(2, 9)}`

const animMeta = computed(() => AVATAR_ANIMATIONS[props.action] || AVATAR_ANIMATIONS.idle)

const activeFrame = computed(() => {
  if (props.manualFrame !== null && props.manualFrame !== undefined) {
    return ((props.manualFrame % FRAMES_PER_ANIM) + FRAMES_PER_ANIM) % FRAMES_PER_ANIM
  }
  return frameIndex.value % FRAMES_PER_ANIM
})

const palette = computed(() => resolveAvatarPalette(props.config))
const pose = computed(() => getAnimationPose(props.action, activeFrame.value))

const strokeDark = '#1b1426'

const rigStyle = computed(() => {
  const numericSize = Number(props.size) || 180
  return {
    width: `${numericSize}px`,
    height: `${numericSize}px`,
  }
})

const svgStyle = computed(() => {
  const flip = props.facing === 'left' ? -1 : 1
  const crouchScaleY = 1 - (pose.value.crouch || 0)
  const crouchScaleX = 1 + (pose.value.crouch || 0) * 0.45
  return {
    transform: `scaleX(${flip * crouchScaleX}) scaleY(${crouchScaleY})`,
    transformOrigin: '64px 114px',
  }
})

const effectiveFace = computed(() => {
  if (pose.value.face) return pose.value.face
  return palette.value.faceStyle || 'bright'
})

const showBlush = computed(() => {
  return ['bright', 'smile', 'wink'].includes(palette.value.faceStyle) || pose.value.face === 'hype'
})

function effectiveFps() {
  const base = props.fps > 0 ? props.fps : animMeta.value.fps || 8
  return Math.max(1, base * Math.max(0.25, props.speedMultiplier || 1))
}

function stopLoop() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

function tick(ts) {
  if (!lastTs) lastTs = ts
  const delta = ts - lastTs
  lastTs = ts

  if (!props.paused && props.manualFrame === null) {
    const stepMs = 1000 / effectiveFps()
    accum += delta
    if (accum >= stepMs) {
      const steps = Math.floor(accum / stepMs)
      accum -= steps * stepMs
      const shouldLoop = props.forceLoop || animMeta.value.loop
      const next = frameIndex.value + steps
      if (!shouldLoop && next >= FRAMES_PER_ANIM - 1) {
        frameIndex.value = FRAMES_PER_ANIM - 1
        emit('frame-change', frameIndex.value)
        emit('finished', props.action)
        stopLoop()
        return
      }
      frameIndex.value = next % FRAMES_PER_ANIM
      emit('frame-change', frameIndex.value)
    }
  }

  rafId = requestAnimationFrame(tick)
}

function startLoop() {
  stopLoop()
  lastTs = 0
  accum = 0
  if (props.manualFrame === null && !props.paused) {
    rafId = requestAnimationFrame(tick)
  }
}

watch(
  () => props.action,
  () => {
    frameIndex.value = 0
    accum = 0
    lastTs = 0
    emit('frame-change', 0)
    startLoop()
  },
  { immediate: true }
)

watch(
  () => [props.paused, props.manualFrame],
  () => {
    startLoop()
  }
)

onBeforeUnmount(() => {
  stopLoop()
})
</script>

<template>
  <div class="avatar64-root" :style="rigStyle">
    <!-- Underfoot Effects -->
    <div v-if="showUnderfoot" class="underfoot-layer">
      <div v-if="palette.underfoot === 'shadow'" class="uf-shadow"></div>

      <div v-else-if="palette.underfoot === 'cyberRing'" class="uf-cyber-ring">
        <div class="uf-cyber-inner"></div>
      </div>

      <div v-else-if="palette.underfoot === 'magicCircle'" class="uf-magic-circle">
        <span class="uf-magic-rune r1"></span>
        <span class="uf-magic-rune r2"></span>
      </div>

      <div v-else-if="palette.underfoot === 'flameAura'" class="uf-flame-aura">
        <span class="flame-tongue f1"></span>
        <span class="flame-tongue f2"></span>
        <span class="flame-tongue f3"></span>
      </div>

      <div v-else-if="palette.underfoot === 'iceCrystals'" class="uf-ice-crystals">
        <span class="ice-shard s1"></span>
        <span class="ice-shard s2"></span>
        <span class="ice-shard s3"></span>
      </div>

      <div v-else-if="palette.underfoot === 'starSparkle'" class="uf-star-sparkle">
        <span class="star-dot d1"></span>
        <span class="star-dot d2"></span>
        <span class="star-dot d3"></span>
        <span class="star-dot d4"></span>
      </div>
    </div>

    <!-- 64-Bit Cel-Shaded Chibi Anime SVG Rig (128x128) -->
    <svg
      viewBox="0 0 128 128"
      class="chibi-svg"
      :style="svgStyle"
      shape-rendering="geometricPrecision"
    >
      <defs>
        <linearGradient :id="`${uid}-hair`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="palette.hair.highlight" />
          <stop offset="48%" :stop-color="palette.hair.base" />
          <stop offset="100%" :stop-color="palette.hair.shadow" />
        </linearGradient>

        <linearGradient :id="`${uid}-shirt`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="palette.shirt.highlight" />
          <stop offset="55%" :stop-color="palette.shirt.base" />
          <stop offset="100%" :stop-color="palette.shirt.shadow" />
        </linearGradient>

        <linearGradient :id="`${uid}-pants`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="palette.pants.highlight" />
          <stop offset="50%" :stop-color="palette.pants.base" />
          <stop offset="100%" :stop-color="palette.pants.shadow" />
        </linearGradient>

        <linearGradient :id="`${uid}-skin`" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" :stop-color="palette.skin.highlight" />
          <stop offset="65%" :stop-color="palette.skin.base" />
          <stop offset="100%" :stop-color="palette.skin.shadow" />
        </linearGradient>
      </defs>

      <!-- Hurt shock glow -->
      <ellipse
        v-if="pose.fx === 'spark'"
        cx="64"
        cy="72"
        rx="40"
        ry="42"
        fill="#f43f5e"
        opacity="0.16"
      />

      <!-- ===================================================== -->
      <!-- 1. BACK ACCESSORIES LAYER (Behind character body/head) -->
      <!-- ===================================================== -->
      <g
        :transform="`translate(0 ${pose.bodyY}) rotate(${pose.bodyTilt} 64 90)`"
      >
        <!-- Cyber Scarf -->
        <g
          v-if="palette.backAccessory === 'cyberScarf'"
          :transform="`rotate(${pose.scarfWave} 52 74)`"
        >
          <path
            d="M52,72 C36,68 22,72 13,80 C21,84 31,82 40,80 C30,85 20,90 16,95 C27,96 42,88 53,79 Z"
            :fill="palette.shirt.accent"
            :stroke="strokeDark"
            stroke-width="2.4"
            stroke-linejoin="round"
          />
          <path
            d="M46,75 C36,74 26,76 20,80"
            fill="none"
            stroke="#ffffff"
            stroke-width="1.6"
            stroke-linecap="round"
            opacity="0.85"
          />
        </g>

        <!-- Angel Wings -->
        <g v-else-if="palette.backAccessory === 'angelWings'">
          <g :transform="`rotate(${pose.wingFlap} 50 78)`">
            <path
              d="M50,78 C36,60 18,58 14,72 C19,76 26,77 32,78 C22,80 18,86 20,91 C28,90 38,87 49,83 Z"
              fill="#f8fafc"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <path d="M44,78 C34,68 24,67 19,73" fill="none" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" />
          </g>
          <g :transform="`rotate(${-pose.wingFlap} 78 78)`">
            <path
              d="M78,78 C92,60 110,58 114,72 C109,76 102,77 96,78 C106,80 110,86 108,91 C100,90 90,87 79,83 Z"
              fill="#f8fafc"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <path d="M84,78 C94,68 104,67 109,73" fill="none" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" />
          </g>
        </g>

        <!-- Devil Wings -->
        <g v-else-if="palette.backAccessory === 'devilWings'">
          <g :transform="`rotate(${pose.wingFlap} 50 78)`">
            <path
              d="M50,79 C38,60 18,56 14,66 C20,71 22,76 18,82 C25,81 29,85 27,91 C35,88 43,84 50,84 Z"
              fill="#4c1d95"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <path d="M50,79 L21,67 M49,81 L24,80" stroke="#a855f7" stroke-width="1.5" stroke-linecap="round" />
          </g>
          <g :transform="`rotate(${-pose.wingFlap} 78 78)`">
            <path
              d="M78,79 C90,60 110,56 114,66 C108,71 106,76 110,82 C103,81 99,85 101,91 C93,88 85,84 78,84 Z"
              fill="#4c1d95"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <path d="M78,79 L107,67 M79,81 L104,80" stroke="#a855f7" stroke-width="1.5" stroke-linecap="round" />
          </g>
        </g>

        <!-- Jetpack -->
        <g v-else-if="palette.backAccessory === 'jetpack'">
          <rect x="42" y="71" width="12" height="22" rx="4" fill="#64748b" :stroke="strokeDark" stroke-width="2.2" />
          <rect x="74" y="71" width="12" height="22" rx="4" fill="#64748b" :stroke="strokeDark" stroke-width="2.2" />
          <rect x="45" y="75" width="6" height="5" rx="1.5" fill="#38bdf8" />
          <rect x="77" y="75" width="6" height="5" rx="1.5" fill="#38bdf8" />
          <!-- Thruster flame -->
          <path d="M44,94 Q48,108 52,94 Z" fill="#f97316" />
          <path d="M46,94 Q48,103 50,94 Z" fill="#fde047" />
          <path d="M76,94 Q80,108 84,94 Z" fill="#f97316" />
          <path d="M78,94 Q80,103 82,94 Z" fill="#fde047" />
        </g>

        <!-- Katana -->
        <g v-else-if="palette.backAccessory === 'katana'">
          <path d="M36,52 L92,98" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round" />
          <path d="M36,52 L92,98" stroke="#64748b" stroke-width="2" stroke-linecap="round" />
          <circle cx="42" cy="57" r="3.8" fill="#f59e0b" :stroke="strokeDark" stroke-width="1.5" />
          <path d="M31,48 L40,55" stroke="#ef4444" stroke-width="4" stroke-linecap="round" />
        </g>

        <!-- Backpack -->
        <g v-else-if="palette.backAccessory === 'backpack'">
          <rect x="40" y="71" width="14" height="23" rx="6" fill="#0369a1" :stroke="strokeDark" stroke-width="2.3" />
          <rect x="42" y="81" width="10" height="8" rx="3" fill="#38bdf8" :stroke="strokeDark" stroke-width="1.6" />
        </g>

        <!-- Hair Back Layer (Long Hair / Twintails / Ponytail behind neck & shoulders) -->
        <g v-if="palette.hairStyle === 'twintails'" :transform="`rotate(${pose.scarfWave * 0.4} 64 56)`">
          <path
            d="M36,44 C24,52 20,70 25,86 C31,84 36,74 39,60 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          <path
            d="M92,44 C104,52 108,70 103,86 C97,84 92,74 89,60 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          <circle cx="35" cy="46" r="4.2" :fill="palette.shirt.accent" :stroke="strokeDark" stroke-width="1.8" />
          <circle cx="93" cy="46" r="4.2" :fill="palette.shirt.accent" :stroke="strokeDark" stroke-width="1.8" />
        </g>

        <g v-else-if="palette.hairStyle === 'ponytail'" :transform="`rotate(${pose.scarfWave * 0.45} 40 36)`">
          <path
            d="M41,30 C24,32 16,52 22,74 C29,72 36,60 40,42 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          <circle cx="40" cy="34" r="4.5" :fill="palette.shirt.accent" :stroke="strokeDark" stroke-width="1.8" />
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- 2. BACK ARM + BACK LEG + FRONT LEG + SHOES           -->
      <!-- ===================================================== -->
      <g :transform="`translate(0 ${pose.bodyY}) rotate(${pose.bodyTilt} 64 90)`">
        <!-- Back Arm (Left side visually behind torso) -->
        <g :transform="`translate(0 0) rotate(${pose.lArmA} 49 74)`">
          <!-- Sleeve -->
          <rect
            x="41"
            y="72"
            width="11"
            height="14"
            rx="5"
            :fill="palette.shirtStyle === 'varsity' ? '#f8fafc' : palette.shirt.shadow"
            :stroke="strokeDark"
            stroke-width="2.3"
          />
          <!-- Cuff accent -->
          <rect
            v-if="palette.shirtStyle === 'cyberHoodie'"
            x="42"
            y="81"
            width="9"
            height="2.8"
            rx="1"
            :fill="palette.shirt.accent"
          />
          <!-- Hand -->
          <circle
            cx="46.5"
            cy="88"
            r="4.2"
            :fill="palette.skin.shadow"
            :stroke="strokeDark"
            stroke-width="2.1"
          />
        </g>

        <!-- Back Leg (Left leg) -->
        <g :transform="`translate(0 ${pose.lLegY}) rotate(${pose.lLegA} 56 91)`">
          <!-- Skin calf for shorts / pleated -->
          <rect
            x="50"
            y="90"
            width="11"
            height="17"
            rx="4.5"
            :fill="['shorts', 'pleated'].includes(palette.pantsStyle) ? palette.skin.shadow : palette.pants.shadow"
            :stroke="strokeDark"
            stroke-width="2.3"
          />
          <!-- Shorts hem -->
          <rect
            v-if="palette.pantsStyle === 'shorts'"
            x="49"
            y="89"
            width="13"
            height="8"
            rx="3"
            :fill="palette.pants.shadow"
            :stroke="strokeDark"
            stroke-width="2.2"
          />
          <!-- Jeans rolled cuff -->
          <rect
            v-else-if="palette.pantsStyle === 'jeans'"
            x="50"
            y="100"
            width="11"
            height="4"
            rx="1.5"
            :fill="palette.pants.highlight"
            :stroke="strokeDark"
            stroke-width="1.8"
          />
          <!-- Cyber Greaves armor -->
          <rect
            v-else-if="palette.pantsStyle === 'cyberGreaves'"
            x="50"
            y="94"
            width="11"
            height="9"
            rx="2.5"
            fill="#0f172a"
            :stroke="strokeDark"
            stroke-width="2"
          />
          <line
            v-if="palette.pantsStyle === 'cyberGreaves'"
            x1="53"
            y1="96"
            x2="58"
            y2="96"
            :stroke="palette.shoe.accent"
            stroke-width="2"
            stroke-linecap="round"
          />

          <!-- Back Shoe -->
          <g>
            <path
              v-if="palette.shoeStyle === 'boots' || palette.shoeStyle === 'legendBoots'"
              d="M49,102 L61,102 L63,110 C63,113 48,113 48,110 Z"
              :fill="palette.shoe.accent"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <path
              v-else
              d="M49,105 L61,105 L64,110 C64,113 49,113 48,110 Z"
              :fill="palette.shoeStyle === 'loafers' ? '#3f2718' : palette.shoe.accent"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <rect x="49" y="109.5" width="14" height="3.2" rx="1.6" :fill="palette.shoe.sole" :stroke="strokeDark" stroke-width="1.6" />
          </g>
        </g>

        <!-- Front Leg (Right leg) -->
        <g :transform="`translate(0 ${pose.rLegY}) rotate(${pose.rLegA} 71 91)`">
          <rect
            x="65"
            y="90"
            width="11.5"
            height="17"
            rx="4.5"
            :fill="['shorts', 'pleated'].includes(palette.pantsStyle) ? palette.skin.base : `url(#${uid}-pants)`"
            :stroke="strokeDark"
            stroke-width="2.4"
          />
          <!-- Jogger stripe -->
          <line
            v-if="palette.pantsStyle === 'joggers'"
            x1="73.5"
            y1="92"
            x2="73.5"
            y2="104"
            :stroke="palette.shirt.accent"
            stroke-width="2"
            stroke-linecap="round"
          />
          <!-- Shorts hem -->
          <rect
            v-if="palette.pantsStyle === 'shorts'"
            x="64"
            y="89"
            width="13.5"
            height="8"
            rx="3"
            :fill="`url(#${uid}-pants)`"
            :stroke="strokeDark"
            stroke-width="2.3"
          />
          <!-- Jeans rolled cuff -->
          <rect
            v-else-if="palette.pantsStyle === 'jeans'"
            x="65"
            y="100"
            width="11.5"
            height="4"
            rx="1.5"
            :fill="palette.pants.highlight"
            :stroke="strokeDark"
            stroke-width="1.8"
          />
          <!-- Cyber Greaves armor -->
          <rect
            v-else-if="palette.pantsStyle === 'cyberGreaves'"
            x="64.5"
            y="94"
            width="12.5"
            height="9"
            rx="2.5"
            fill="#1e293b"
            :stroke="strokeDark"
            stroke-width="2"
          />
          <line
            v-if="palette.pantsStyle === 'cyberGreaves'"
            x1="68"
            y1="97"
            x2="74"
            y2="97"
            :stroke="palette.shoe.accent"
            stroke-width="2.2"
            stroke-linecap="round"
          />

          <!-- Front Shoe -->
          <g>
            <path
              v-if="palette.shoeStyle === 'boots' || palette.shoeStyle === 'legendBoots'"
              d="M64,102 L77,102 L80,110 C80,113 64,113 64,110 Z"
              :fill="palette.shoe.accent"
              :stroke="strokeDark"
              stroke-width="2.4"
              stroke-linejoin="round"
            />
            <path
              v-else-if="palette.shoeStyle === 'highTops'"
              d="M64,103 L77,103 L80,110 C80,113 64,113 64,110 Z"
              :fill="palette.shoe.accent"
              :stroke="strokeDark"
              stroke-width="2.4"
              stroke-linejoin="round"
            />
            <path
              v-else
              d="M64,105 L77,105 L80,110 C80,113 64,113 64,110 Z"
              :fill="palette.shoeStyle === 'loafers' ? '#4b2e1b' : palette.shoe.accent"
              :stroke="strokeDark"
              stroke-width="2.4"
              stroke-linejoin="round"
            />
            <!-- Wing detail on legendBoots -->
            <path
              v-if="palette.shoeStyle === 'legendBoots'"
              d="M65,104 L57,100 L61,106 Z"
              fill="#fef08a"
              :stroke="strokeDark"
              stroke-width="1.5"
            />
            <!-- White laces/stripe -->
            <line
              v-if="palette.shoeStyle === 'cyberSneakers' || palette.shoeStyle === 'highTops'"
              x1="71"
              y1="106.5"
              x2="76"
              y2="107.5"
              stroke="#ffffff"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <!-- Crisp thick sole -->
            <rect
              x="64"
              y="109.5"
              width="16"
              height="3.4"
              rx="1.7"
              :fill="palette.shoe.sole"
              :stroke="strokeDark"
              stroke-width="1.8"
            />
          </g>
        </g>

        <!-- ===================================================== -->
        <!-- 3. TORSO / SHIRT / PLEATED SKIRT                     -->
        <!-- ===================================================== -->
        <g>
          <!-- Main Torso -->
          <path
            d="M49,70 C49,66 79,66 79,70 L81,91 C81,94 47,94 47,91 Z"
            :fill="`url(#${uid}-shirt)`"
            :stroke="strokeDark"
            stroke-width="2.5"
            stroke-linejoin="round"
          />

          <!-- Cyber Hoodie Style Details -->
          <g v-if="palette.shirtStyle === 'cyberHoodie'">
            <!-- White inner tee + zipper -->
            <path d="M58,68 L64,79 L70,68 Z" fill="#f8fafc" :stroke="strokeDark" stroke-width="1.8" stroke-linejoin="round" />
            <line x1="64" y1="79" x2="64" y2="92" :stroke="strokeDark" stroke-width="2" />
            <!-- Neon chest stripes -->
            <line x1="53" y1="76" x2="57" y2="76" :stroke="palette.shirt.accent" stroke-width="2.3" stroke-linecap="round" />
            <line x1="71" y1="76" x2="75" y2="76" :stroke="palette.shirt.accent" stroke-width="2.3" stroke-linecap="round" />
            <!-- Hem -->
            <rect x="48" y="88" width="32" height="4.5" rx="2" :fill="palette.shirt.shadow" :stroke="strokeDark" stroke-width="2" />
          </g>

          <!-- Student Uniform -->
          <g v-else-if="palette.shirtStyle === 'studentShirt'">
            <path d="M56,67 L64,74 L72,67 Z" fill="#ffffff" :stroke="strokeDark" stroke-width="1.8" />
            <path d="M62,73 L66,73 L67,84 L64,87 L61,84 Z" fill="#ef4444" :stroke="strokeDark" stroke-width="1.6" />
          </g>

          <!-- Engineering Shop Jacket -->
          <g v-else-if="palette.shirtStyle === 'shopJacket'">
            <line x1="64" y1="68" x2="64" y2="92" :stroke="strokeDark" stroke-width="2" />
            <rect x="51" y="75" width="9" height="8" rx="1.5" :fill="palette.shirt.shadow" :stroke="strokeDark" stroke-width="1.6" />
            <rect x="68" y="75" width="9" height="8" rx="1.5" :fill="palette.shirt.shadow" :stroke="strokeDark" stroke-width="1.6" />
            <circle cx="64" cy="74" r="1.4" :fill="palette.shirt.accent" />
            <circle cx="64" cy="82" r="1.4" :fill="palette.shirt.accent" />
          </g>

          <!-- Varsity Baseball Jacket -->
          <g v-else-if="palette.shirtStyle === 'varsity'">
            <line x1="64" y1="68" x2="64" y2="92" stroke="#f8fafc" stroke-width="2.2" />
            <rect x="48" y="88" width="32" height="4.5" rx="2" fill="#f8fafc" :stroke="strokeDark" stroke-width="1.8" />
            <circle cx="72" cy="76" r="2.8" :fill="palette.shirt.accent" />
          </g>

          <!-- Sweater -->
          <g v-else-if="palette.shirtStyle === 'sweater'">
            <path d="M56,68 Q64,74 72,68" fill="none" :stroke="palette.shirt.highlight" stroke-width="3" stroke-linecap="round" />
            <path d="M50,82 Q57,79 64,82 Q71,85 78,82" fill="none" :stroke="palette.shirt.accent" stroke-width="2.2" stroke-linecap="round" />
          </g>

          <!-- Knight Cyber Armor -->
          <g v-else-if="palette.shirtStyle === 'knightArmor'">
            <path d="M47,69 L60,73 L58,85 L47,82 Z" fill="#94a3b8" :stroke="strokeDark" stroke-width="2" />
            <path d="M81,69 L68,73 L70,85 L81,82 Z" fill="#94a3b8" :stroke="strokeDark" stroke-width="2" />
            <polygon points="64,72 69,78 64,84 59,78" :fill="palette.shirt.accent" :stroke="strokeDark" stroke-width="1.8" />
          </g>

          <!-- Pleated Skirt overlay at waist -->
          <g v-if="palette.pantsStyle === 'pleated'">
            <path
              d="M48,86 L80,86 L84,96 C75,98 53,98 44,96 Z"
              :fill="`url(#${uid}-pants)`"
              :stroke="strokeDark"
              stroke-width="2.3"
              stroke-linejoin="round"
            />
            <line x1="54" y1="87" x2="52" y2="96" :stroke="strokeDark" stroke-width="1.6" />
            <line x1="64" y1="87" x2="64" y2="97" :stroke="strokeDark" stroke-width="1.6" />
            <line x1="74" y1="87" x2="76" y2="96" :stroke="strokeDark" stroke-width="1.6" />
          </g>

          <!-- Hood / Collar shadow under chin -->
          <path
            d="M52,69 C57,73 71,73 76,69"
            fill="none"
            :stroke="palette.shirt.accent"
            stroke-width="2.4"
            stroke-linecap="round"
          />
        </g>

        <!-- Front Arm (Right arm overlapping body) -->
        <g :transform="`translate(0 0) rotate(${pose.rArmA} 79 74)`">
          <rect
            x="76"
            y="72"
            width="11"
            height="14"
            rx="5"
            :fill="palette.shirtStyle === 'varsity' ? '#f8fafc' : `url(#${uid}-shirt)`"
            :stroke="strokeDark"
            stroke-width="2.4"
          />
          <rect
            v-if="palette.shirtStyle === 'cyberHoodie'"
            x="77"
            y="81"
            width="9"
            height="2.8"
            rx="1"
            :fill="palette.shirt.accent"
          />
          <circle
            cx="81.5"
            cy="88"
            r="4.3"
            :fill="palette.skin.base"
            :stroke="strokeDark"
            stroke-width="2.2"
          />
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- 4. CHIBI ANIME HEAD + FACE + HAIR + HEADPHONES        -->
      <!-- ===================================================== -->
      <g :transform="`translate(0 ${pose.headY}) rotate(${pose.headTilt} 64 50)`">
        <!-- Neck -->
        <rect x="59" y="64" width="10" height="8" rx="3" :fill="palette.skin.shadow" :stroke="strokeDark" stroke-width="2" />

        <!-- Ears -->
        <ellipse cx="37" cy="49" rx="4.5" ry="6" :fill="palette.skin.shadow" :stroke="strokeDark" stroke-width="2.2" />
        <ellipse cx="91" cy="49" rx="4.5" ry="6" :fill="palette.skin.base" :stroke="strokeDark" stroke-width="2.2" />

        <!-- Back of hair cap behind face -->
        <path
          d="M34,42 C34,20 46,12 64,12 C82,12 94,20 94,42 C94,54 88,63 79,66 L49,66 C40,63 34,54 34,42 Z"
          :fill="palette.hair.shadow"
          :stroke="strokeDark"
          stroke-width="2.6"
        />

        <!-- Chibi Rounded Face Base -->
        <path
          d="M38,40 C38,24 50,19 64,19 C78,19 90,24 90,40 C90,56 79,66 64,66 C49,66 38,56 38,40 Z"
          :fill="`url(#${uid}-skin)`"
          :stroke="strokeDark"
          stroke-width="2.6"
        />

        <!-- Cheek Blush -->
        <g v-if="showBlush" opacity="0.6">
          <ellipse cx="47.5" cy="54" rx="4.8" ry="2.4" :fill="palette.skin.blush" />
          <ellipse cx="81.5" cy="54" rx="4.8" ry="2.4" :fill="palette.skin.blush" />
        </g>

        <!-- FACE EXPRESSIONS & EYES -->
        <!-- Left & Right Anime Eyes -->
        <g v-if="effectiveFace === 'hurt'">
          <!-- >< hurt eyes -->
          <path d="M47,43 L55,47 L47,51" fill="none" :stroke="strokeDark" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M81,43 L73,47 L81,51" fill="none" :stroke="strokeDark" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Open grimace mouth -->
          <path d="M58,57 Q64,53 70,57 Q67,61 64,61 Q61,61 58,57 Z" fill="#9f1239" :stroke="strokeDark" stroke-width="1.8" />
        </g>

        <g v-else-if="effectiveFace === 'blink'">
          <!-- Happy/soft curved closed eyes -->
          <path d="M46,47 Q51.5,42 57,47" fill="none" :stroke="strokeDark" stroke-width="2.8" stroke-linecap="round" />
          <path d="M71,47 Q76.5,42 82,47" fill="none" :stroke="strokeDark" stroke-width="2.8" stroke-linecap="round" />
          <path d="M60,56 Q64.5,60 69,56" fill="none" :stroke="strokeDark" stroke-width="2.2" stroke-linecap="round" />
        </g>

        <g v-else>
          <!-- LEFT EYE -->
          <g>
            <!-- Sclera -->
            <ellipse cx="51.5" cy="46.5" rx="5.5" ry="6.8" fill="#ffffff" />
            <!-- Iris -->
            <ellipse cx="52" cy="47" rx="4.2" ry="5.6" :fill="palette.eye.color" />
            <!-- Pupil -->
            <ellipse cx="52" cy="47.5" rx="2.1" ry="2.8" fill="#110c18" />
            <!-- Glossy Highlights -->
            <circle cx="50.2" cy="44.2" r="1.8" fill="#ffffff" />
            <circle cx="53.8" cy="49.8" r="1" :fill="palette.eye.shine" />
            <!-- Upper lash -->
            <path d="M45.5,43 C48,39.2 54.5,39.2 57.2,43" fill="none" :stroke="strokeDark" stroke-width="2.7" stroke-linecap="round" />
          </g>

          <!-- RIGHT EYE (or wink) -->
          <g v-if="effectiveFace === 'wink'">
            <path d="M71,47 Q76.5,42 82,47" fill="none" :stroke="strokeDark" stroke-width="2.8" stroke-linecap="round" />
          </g>
          <g v-else>
            <ellipse cx="77" cy="46.5" rx="5.5" ry="6.8" fill="#ffffff" />
            <ellipse cx="76.5" cy="47" rx="4.2" ry="5.6" :fill="palette.eye.color" />
            <ellipse cx="76.5" cy="47.5" rx="2.1" ry="2.8" fill="#110c18" />
            <circle cx="74.8" cy="44.2" r="1.8" fill="#ffffff" />
            <circle cx="78.3" cy="49.8" r="1" :fill="palette.eye.shine" />
            <path d="M71.2,43 C74,39.2 80.5,39.2 83,43" fill="none" :stroke="strokeDark" stroke-width="2.7" stroke-linecap="round" />
          </g>

          <!-- Eyebrows -->
          <path
            :d="effectiveFace === 'cool' ? 'M46,37 L57,39' : 'M46,37 Q51.5,35 56.5,37'"
            fill="none"
            :stroke="palette.hair.shadow"
            stroke-width="2.2"
            stroke-linecap="round"
          />
          <path
            :d="effectiveFace === 'cool' ? 'M82,37 L71,39' : 'M72,37 Q77,35 82.5,37'"
            fill="none"
            :stroke="palette.hair.shadow"
            stroke-width="2.2"
            stroke-linecap="round"
          />

          <!-- Nose dot -->
          <circle cx="64.5" cy="51.5" r="1" :fill="palette.skin.shadow" />

          <!-- Mouth -->
          <path
            v-if="effectiveFace === 'hype' || effectiveFace === 'smile'"
            d="M59,55.5 Q64.5,62 70,55.5 Z"
            fill="#e11d48"
            :stroke="strokeDark"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <path
            v-else-if="effectiveFace === 'cool'"
            d="M61,57.5 L68,56.5"
            fill="none"
            :stroke="strokeDark"
            stroke-width="2.1"
            stroke-linecap="round"
          />
          <path
            v-else
            d="M60.5,56 Q64.5,59.5 68.5,56"
            fill="none"
            :stroke="strokeDark"
            stroke-width="2.1"
            stroke-linecap="round"
          />
        </g>

        <!-- FACE ACCESSORIES (Glasses / Cyber Visor) -->
        <g v-if="palette.faceStyle === 'glasses'">
          <rect x="44" y="40" width="15.5" height="12.5" rx="3.5" fill="#bae6fd" fill-opacity="0.25" :stroke="strokeDark" stroke-width="2.2" />
          <rect x="69" y="40" width="15.5" height="12.5" rx="3.5" fill="#bae6fd" fill-opacity="0.25" :stroke="strokeDark" stroke-width="2.2" />
          <line x1="59.5" y1="45" x2="69" y2="45" :stroke="strokeDark" stroke-width="2.2" />
          <line x1="47" y1="43" x2="51" y2="49" stroke="#ffffff" stroke-width="1.4" opacity="0.7" stroke-linecap="round" />
        </g>

        <g v-else-if="palette.faceStyle === 'cyberVisor'">
          <path
            d="M42,39 L86,39 C89,39 90,41 89,45 L86,51 C85,53 71,52 64,49 C57,52 44,53 43,51 L40,45 C39,41 40,39 42,39 Z"
            fill="#0ea5e9"
            fill-opacity="0.72"
            :stroke="strokeDark"
            stroke-width="2.2"
          />
          <path d="M47,42 L57,42 M71,42 L82,42" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" />
        </g>

        <!-- LAYERED ANIME HAIR FRONT & TOP -->
        <!-- Fluffy Bob / Default Hero Bangs -->
        <g v-if="palette.hairStyle === 'headphone' || palette.hairStyle === 'bob'">
          <path
            d="M32,44 C31,20 46,10 64,10 C82,10 97,20 96,44 C93,37 90,34 86,36 C85,43 82,47 79,48 C79,40 76,34 71,30 C69,38 66,43 63,46 C62,38 60,33 56,29 C53,37 49,43 46,47 C43,40 41,35 39,34 C36,37 34,40 32,44 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.6"
            stroke-linejoin="round"
          />
          <!-- Side locks for Bob -->
          <path
            v-if="palette.hairStyle === 'bob'"
            d="M34,38 C32,50 34,60 40,65 C43,58 43,49 41,40 Z M94,38 C96,50 94,60 88,65 C85,58 85,49 87,40 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.4"
          />
        </g>

        <!-- Spiky Anime Hair -->
        <g v-else-if="palette.hairStyle === 'spiky'">
          <path
            d="M31,42 L26,28 L38,24 L37,11 L52,18 L63,5 L74,17 L89,11 L87,25 L100,29 L94,43 C90,35 85,33 81,36 L77,46 L71,31 L63,47 L57,30 L47,46 L42,35 C38,34 34,37 31,42 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.6"
            stroke-linejoin="round"
          />
        </g>

        <!-- Curly Hair -->
        <g v-else-if="palette.hairStyle === 'curly'">
          <path
            d="M33,44 C26,38 27,25 35,21 C37,12 49,8 57,12 C64,7 75,10 80,16 C90,14 97,23 95,33 C98,40 94,48 89,50 C86,41 81,34 75,32 C72,39 67,43 63,43 C58,42 54,37 51,31 C45,35 41,42 39,50 C35,48 33,46 33,44 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.6"
            stroke-linejoin="round"
          />
        </g>

        <!-- Twintails / Ponytail front bangs -->
        <g v-else>
          <path
            d="M33,43 C33,19 47,11 64,11 C81,11 95,19 95,43 C91,35 86,33 81,35 L77,45 C75,37 72,32 67,29 C65,37 62,42 59,45 C57,37 55,32 51,29 C48,37 44,43 41,46 C38,39 36,36 33,43 Z"
            :fill="`url(#${uid}-hair)`"
            :stroke="strokeDark"
            stroke-width="2.6"
            stroke-linejoin="round"
          />
        </g>

        <!-- Anime Glossy Hair Highlight Arc -->
        <path
          d="M46,23 Q55,18 65,20 M72,21 Q77,22 81,25"
          fill="none"
          :stroke="palette.hair.highlight"
          stroke-width="2.8"
          stroke-linecap="round"
          opacity="0.9"
        />

        <!-- CYBERPUNK NEON HEADPHONES (On 'headphone' style) -->
        <g v-if="palette.hairStyle === 'headphone'">
          <!-- Headband over crown -->
          <path
            d="M33,43 C33,15 47,9 64,9 C81,9 95,15 95,43"
            fill="none"
            stroke="#1e293b"
            stroke-width="6"
            stroke-linecap="round"
          />
          <path
            d="M33,43 C33,15 47,9 64,9 C81,9 95,15 95,43"
            fill="none"
            :stroke="strokeDark"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path
            d="M42,16 Q64,8 86,16"
            fill="none"
            stroke="#38bdf8"
            stroke-width="2.2"
            stroke-linecap="round"
            :opacity="pose.glow"
          />

          <!-- Left Ear Cup -->
          <rect x="27" y="38" width="11" height="19" rx="5" fill="#0f172a" :stroke="strokeDark" stroke-width="2.3" />
          <circle cx="32.5" cy="47.5" r="4.2" fill="#0ea5e9" :opacity="pose.glow" />
          <circle cx="32.5" cy="47.5" r="2" fill="#e0f2fe" />

          <!-- Right Ear Cup -->
          <rect x="90" y="38" width="11" height="19" rx="5" fill="#0f172a" :stroke="strokeDark" stroke-width="2.3" />
          <circle cx="95.5" cy="47.5" r="4.2" fill="#0ea5e9" :opacity="pose.glow" />
          <circle cx="95.5" cy="47.5" r="2" fill="#e0f2fe" />
        </g>
      </g>

      <!-- ===================================================== -->
      <!-- 5. ACTION FX LAYER (Notes, Speed Lines, Dust, Sparks) -->
      <!-- ===================================================== -->
      <g v-if="pose.fx === 'note'" opacity="0.92">
        <path d="M100,40 L100,28 L108,26 L108,37" fill="none" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="98" cy="41" r="2.8" fill="#38bdf8" />
        <circle cx="106" cy="38" r="2.8" fill="#38bdf8" />
      </g>

      <g v-else-if="pose.fx === 'speed'" opacity="0.85">
        <line x1="10" y1="62" x2="32" y2="62" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" />
        <line x1="6" y1="74" x2="26" y2="74" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round" />
        <line x1="14" y1="86" x2="30" y2="86" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" />
      </g>

      <g v-else-if="pose.fx === 'wind'" opacity="0.8">
        <path d="M22,102 Q30,114 38,102" fill="none" stroke="#bae6fd" stroke-width="2.4" stroke-linecap="round" />
        <path d="M88,102 Q96,114 104,102" fill="none" stroke="#bae6fd" stroke-width="2.4" stroke-linecap="round" />
      </g>

      <g v-else-if="pose.fx === 'dust'" opacity="0.9">
        <ellipse cx="36" cy="112" rx="10" ry="5" fill="#e2e8f0" :stroke="strokeDark" stroke-width="1.6" />
        <ellipse cx="92" cy="112" rx="10" ry="5" fill="#e2e8f0" :stroke="strokeDark" stroke-width="1.6" />
        <circle cx="28" cy="107" r="4" fill="#f8fafc" />
        <circle cx="100" cy="107" r="4" fill="#f8fafc" />
      </g>

      <g v-else-if="pose.fx === 'spark'">
        <path d="M100,44 L109,38 L105,48 L115,47 L103,54" fill="none" stroke="#fb7185" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M20,44 L28,48 L21,54" fill="none" stroke="#f43f5e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.avatar64-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  flex-shrink: 0;
}

.chibi-svg {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  overflow: visible;
  filter: drop-shadow(0 6px 10px rgba(15, 23, 42, 0.25));
}

.underfoot-layer {
  position: absolute;
  bottom: 4%;
  left: 50%;
  transform: translateX(-50%);
  width: 72%;
  height: 18%;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 1;
}

.uf-shadow {
  width: 72%;
  height: 55%;
  border-radius: 9999px;
  background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.45) 0%, rgba(15, 23, 42, 0) 75%);
}

.uf-cyber-ring {
  width: 82%;
  height: 70%;
  border-radius: 9999px;
  border: 2px solid #06b6d4;
  box-shadow: 0 0 12px rgba(6, 182, 212, 0.75), inset 0 0 8px rgba(6, 182, 212, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulseRing 1.8s ease-in-out infinite;
}

.uf-cyber-inner {
  width: 68%;
  height: 62%;
  border-radius: 9999px;
  border: 1.5px dashed #38bdf8;
}

.uf-magic-circle {
  position: relative;
  width: 88%;
  height: 74%;
  border-radius: 9999px;
  border: 2px solid #a855f7;
  box-shadow: 0 0 14px rgba(168, 85, 247, 0.8), inset 0 0 10px rgba(192, 132, 252, 0.45);
  animation: pulseRing 2.2s ease-in-out infinite;
}

.uf-magic-rune {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 66%;
  height: 66%;
  border: 1.5px solid #e879f9;
  transform: translate(-50%, -50%) rotate(45deg);
}

.uf-magic-rune.r2 {
  transform: translate(-50%, -50%) rotate(15deg);
  border-color: #c084fc;
}

.uf-flame-aura {
  position: relative;
  width: 82%;
  height: 85%;
  border-radius: 9999px;
  background: radial-gradient(ellipse at center, rgba(249, 115, 22, 0.5) 0%, rgba(239, 68, 68, 0) 72%);
}

.flame-tongue {
  position: absolute;
  bottom: 20%;
  width: 10px;
  height: 16px;
  border-radius: 50% 50% 20% 20%;
  background: linear-gradient(to top, #ef4444, #facc15);
  animation: flicker 0.55s ease-in-out infinite alternate;
}

.flame-tongue.f1 { left: 16%; }
.flame-tongue.f2 { left: 46%; height: 20px; animation-delay: 0.15s; }
.flame-tongue.f3 { right: 16%; animation-delay: 0.3s; }

.uf-ice-crystals {
  position: relative;
  width: 84%;
  height: 75%;
  border-radius: 9999px;
  background: radial-gradient(ellipse at center, rgba(56, 189, 248, 0.42) 0%, transparent 72%);
  border: 1.5px solid rgba(125, 211, 252, 0.8);
}

.ice-shard {
  position: absolute;
  bottom: 25%;
  width: 7px;
  height: 14px;
  background: linear-gradient(to top, #0284c7, #e0f2fe);
  clip-path: polygon(50% 0%, 100% 60%, 75% 100%, 25% 100%, 0% 60%);
}

.ice-shard.s1 { left: 12%; transform: rotate(-18deg); }
.ice-shard.s2 { left: 48%; height: 17px; }
.ice-shard.s3 { right: 12%; transform: rotate(18deg); }

.uf-star-sparkle {
  position: relative;
  width: 86%;
  height: 75%;
  border-radius: 9999px;
  background: radial-gradient(ellipse at center, rgba(250, 204, 21, 0.36) 0%, transparent 72%);
}

.star-dot {
  position: absolute;
  width: 7px;
  height: 7px;
  background: #fde047;
  transform: rotate(45deg);
  box-shadow: 0 0 8px #facc15;
  animation: twinkle 1.2s ease-in-out infinite alternate;
}

.star-dot.d1 { left: 12%; top: 20%; }
.star-dot.d2 { left: 32%; bottom: 18%; animation-delay: 0.25s; }
.star-dot.d3 { right: 28%; top: 15%; animation-delay: 0.5s; }
.star-dot.d4 { right: 10%; bottom: 24%; animation-delay: 0.75s; }

@keyframes pulseRing {
  0%, 100% { transform: scale(0.95); opacity: 0.85; }
  50% { transform: scale(1.04); opacity: 1; }
}

@keyframes flicker {
  from { transform: scaleY(0.85) translateY(1px); opacity: 0.8; }
  to { transform: scaleY(1.15) translateY(-3px); opacity: 1; }
}

@keyframes twinkle {
  from { transform: rotate(45deg) scale(0.6); opacity: 0.45; }
  to { transform: rotate(45deg) scale(1.2); opacity: 1; }
}
</style>
