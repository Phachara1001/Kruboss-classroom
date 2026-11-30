<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { SPRITE_WIDTH, SPRITE_HEIGHT, HERO_ANIMATIONS } from '@/data/pixelHeroSprites'

const props = defineProps({
  action: {
    type: String,
    default: 'idle' // 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'hurt'
  },
  facing: {
    type: String,
    default: 'right' // 'right' | 'left'
  },
  scale: {
    type: Number,
    default: 5
  },
  fps: {
    type: Number,
    default: null
  },
  speedMultiplier: {
    type: Number,
    default: 1
  },
  manualFrame: {
    type: Number,
    default: null
  },
  paused: {
    type: Boolean,
    default: false
  },
  showShadow: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['frame-change'])

const internalFrame = ref(0)
let timerId = null

const currentAnimation = computed(() => {
  return HERO_ANIMATIONS[props.action] || HERO_ANIMATIONS.idle
})

const activeFrameIndex = computed(() => {
  const len = currentAnimation.value.frames.length
  if (props.manualFrame !== null && props.manualFrame !== undefined) {
    return ((props.manualFrame % len) + len) % len
  }
  return internalFrame.value % len
})

const currentFrameData = computed(() => {
  return currentAnimation.value.frames[activeFrameIndex.value] || currentAnimation.value.frames[0]
})

const effectiveFps = computed(() => {
  const base = props.fps || currentAnimation.value.defaultFps || 8
  return Math.max(1, base * (props.speedMultiplier || 1))
})

function stopLoop() {
  if (timerId !== null) {
    clearInterval(timerId)
    timerId = null
  }
}

function startLoop() {
  stopLoop()
  if (props.paused || props.manualFrame !== null) return
  const intervalMs = Math.max(30, Math.round(1000 / effectiveFps.value))
  timerId = setInterval(() => {
    const len = currentAnimation.value.frames.length
    internalFrame.value = (internalFrame.value + 1) % len
    emit('frame-change', internalFrame.value)
  }, intervalMs)
}

watch(
  () => props.action,
  () => {
    internalFrame.value = 0
    emit('frame-change', 0)
    startLoop()
  }
)

watch(
  [effectiveFps, () => props.paused, () => props.manualFrame],
  () => {
    startLoop()
  }
)

onMounted(() => {
  startLoop()
})

onUnmounted(() => {
  stopLoop()
})

const wrapperStyle = computed(() => ({
  width: `${Math.round(SPRITE_WIDTH * props.scale)}px`,
  height: `${Math.round(SPRITE_HEIGHT * props.scale)}px`
}))

const stageTransform = computed(() => {
  const flipX = props.facing === 'left' ? -1 : 1
  const tilt = currentFrameData.value.tiltDeg || 0
  return {
    width: `${SPRITE_WIDTH}px`,
    height: `${SPRITE_HEIGHT}px`,
    transform: `scale(${props.scale}) scaleX(${flipX}) rotate(${tilt}deg)`
  }
})
</script>

<template>
  <div
    class="relative inline-flex items-center justify-center select-none pointer-events-none"
    :style="wrapperStyle"
  >
    <!-- Soft ground shadow -->
    <div
      v-if="showShadow"
      class="absolute bottom-0.5 rounded-full bg-slate-950/45 blur-[2px] transition-all duration-100"
      :style="{
        width: `${Math.round(SPRITE_WIDTH * scale * 0.42)}px`,
        height: `${Math.max(5, Math.round(scale * 3.5))}px`
      }"
    ></div>

    <!-- Pure-CSS box-shadow pixel sprite -->
    <div
      class="pixel-hero-stage relative shrink-0 origin-center transition-transform duration-75"
      :style="stageTransform"
    >
      <div
        class="pixel-hero-emitter"
        :style="{ boxShadow: currentFrameData.boxShadow }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.pixel-hero-stage {
  image-rendering: pixelated;
  line-height: 1;
}

.pixel-hero-emitter {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  background: transparent;
}
</style>
