<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { FRAMES_PER_ANIM, HERO_ANIMATIONS } from './heroSprites.js'
import sheetUrl from './hero-spritesheet.png'

const props = defineProps({
  animation: { type: String, default: 'idle' },
  size: { type: Number, default: 128 },          // displayed size (px) of one cell
  fps: { type: Number, default: 0 },             // 0 = use animation default
  speedMultiplier: { type: Number, default: 1 }, // speed multiplier when playing
  flip: { type: Boolean, default: false },       // face left
  paused: { type: Boolean, default: false },
  manualFrame: { type: Number, default: null },  // lock to exact frame index (0..5)
  forceLoop: { type: Boolean, default: false }   // loop even non-looping anims (jump/fall/hurt)
})

const emit = defineEmits(['finished', 'frame-change'])

const frame = ref(0)
let timer = null

const anim = computed(() => HERO_ANIMATIONS[props.animation] || HERO_ANIMATIONS.idle)

const activeFrame = computed(() => {
  const count = anim.value.frameCount || FRAMES_PER_ANIM
  if (props.manualFrame !== null && props.manualFrame !== undefined) {
    return ((props.manualFrame % count) + count) % count
  }
  return frame.value % count
})

const effectiveFps = computed(() => {
  const base = props.fps || anim.value.defaultFps || 8
  return Math.max(1, base * (props.speedMultiplier || 1))
})

const style = computed(() => {
  const sheetPx = props.size * FRAMES_PER_ANIM
  return {
    width: `${props.size}px`,
    height: `${props.size}px`,
    backgroundImage: `url(${sheetUrl})`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${sheetPx}px ${sheetPx}px`,
    backgroundPosition: `-${activeFrame.value * props.size}px -${anim.value.row * props.size}px`,
    transform: props.flip ? 'scaleX(-1)' : 'none',
    imageRendering: 'auto'
  }
})

function stop() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function start() {
  stop()
  if (props.paused || props.manualFrame !== null) return
  const intervalMs = Math.max(30, Math.round(1000 / effectiveFps.value))
  timer = setInterval(() => {
    const count = anim.value.frameCount || FRAMES_PER_ANIM
    const next = frame.value + 1
    if (next >= count) {
      if (anim.value.loop || props.forceLoop) {
        frame.value = 0
        emit('frame-change', 0)
      } else {
        frame.value = count - 1
        emit('frame-change', frame.value)
        stop()
        emit('finished', anim.value.id)
      }
    } else {
      frame.value = next
      emit('frame-change', next)
    }
  }, intervalMs)
}

watch(
  () => props.animation,
  () => {
    frame.value = 0
    emit('frame-change', 0)
    start()
  }
)

watch(
  [effectiveFps, () => props.paused, () => props.manualFrame, () => props.forceLoop],
  () => {
    start()
  }
)

onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <div class="hero-sprite select-none pointer-events-none" :style="style" />
</template>

<style scoped>
.hero-sprite {
  flex-shrink: 0;
}
</style>
