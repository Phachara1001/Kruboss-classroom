// 64-Bit Chibi Anime Rig Palette Resolver & Pose Kinematics
import {
  DEFAULT_AVATAR_CONFIG,
  EYE_COLORS,
  FRAMES_PER_ANIM,
  HAIR_COLORS,
  PANTS_COLORS,
  SHIRT_COLORS,
  SHOE_COLORS,
  SKIN_TONES,
} from './avatar32Config.js'

export function resolveAvatarPalette(config = {}) {
  const merged = { ...DEFAULT_AVATAR_CONFIG, ...(config || {}) }
  const findById = (arr, id) => arr.find((item) => item.id === id) || arr[0]
  return {
    skin: findById(SKIN_TONES, merged.skin),
    hair: findById(HAIR_COLORS, merged.hairColor),
    eye: findById(EYE_COLORS, merged.eyeColor),
    shirt: findById(SHIRT_COLORS, merged.shirtColor),
    pants: findById(PANTS_COLORS, merged.pantsColor),
    shoe: findById(SHOE_COLORS, merged.shoeColor),
    hairStyle: merged.hairStyle,
    faceStyle: merged.faceStyle,
    shirtStyle: merged.shirtStyle,
    pantsStyle: merged.pantsStyle,
    shoeStyle: merged.shoeStyle,
    backAccessory: merged.backAccessory,
    underfoot: merged.underfoot,
  }
}

// Frame-by-frame pose kinematics for the 128x128 chibi anime SVG rig (0..5)
const POSE_TABLE = {
  idle: [
    { bodyY: 0, bodyTilt: 0, headY: 0, headTilt: 0, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 6, rArmA: -6, wingFlap: 0, scarfWave: 0, glow: 0.75, crouch: 0, face: null, fx: null },
    { bodyY: 1.5, bodyTilt: 0.5, headY: 2, headTilt: 1, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 8, rArmA: -4, wingFlap: -4, scarfWave: 2, glow: 0.9, crouch: 0.04, face: 'blink', fx: 'note' },
    { bodyY: 2.2, bodyTilt: 0.5, headY: 2.6, headTilt: 1.5, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 10, rArmA: -3, wingFlap: -6, scarfWave: 4, glow: 1.0, crouch: 0.06, face: 'blink', fx: null },
    { bodyY: 1.4, bodyTilt: 0, headY: 1.6, headTilt: 0.5, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 8, rArmA: -5, wingFlap: -2, scarfWave: 2, glow: 0.85, crouch: 0.03, face: null, fx: 'note' },
    { bodyY: 0.4, bodyTilt: -0.5, headY: 0.5, headTilt: -0.5, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 5, rArmA: -7, wingFlap: 3, scarfWave: -1, glow: 0.75, crouch: 0, face: null, fx: null },
    { bodyY: 0, bodyTilt: 0, headY: 0, headTilt: 0, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 6, rArmA: -6, wingFlap: 1, scarfWave: 0, glow: 0.75, crouch: 0, face: null, fx: null },
  ],
  walk: [
    { bodyY: -1.5, bodyTilt: 4, headY: -1.5, headTilt: 2, lLegA: 26, rLegA: -26, lLegY: -2, rLegY: 0, lArmA: -26, rArmA: 26, wingFlap: 4, scarfWave: 6, glow: 0.85, crouch: 0, face: null, fx: null },
    { bodyY: 1.5, bodyTilt: 5, headY: 1.5, headTilt: 3, lLegA: 12, rLegA: -10, lLegY: 0, rLegY: -1, lArmA: -14, rArmA: 14, wingFlap: 0, scarfWave: 9, glow: 0.9, crouch: 0.03, face: null, fx: null },
    { bodyY: -0.5, bodyTilt: 3, headY: -0.5, headTilt: 1.5, lLegA: -8, rLegA: 10, lLegY: -2, rLegY: 0, lArmA: 12, rArmA: -12, wingFlap: -4, scarfWave: 7, glow: 0.95, crouch: 0, face: 'wink', fx: null },
    { bodyY: -1.5, bodyTilt: 4, headY: -1.5, headTilt: 2, lLegA: -26, rLegA: 26, lLegY: 0, rLegY: -2, lArmA: 26, rArmA: -26, wingFlap: 2, scarfWave: 10, glow: 0.85, crouch: 0, face: null, fx: null },
    { bodyY: 1.5, bodyTilt: 5, headY: 1.5, headTilt: 3, lLegA: -12, rLegA: 10, lLegY: -1, rLegY: 0, lArmA: 14, rArmA: -14, wingFlap: -2, scarfWave: 8, glow: 0.9, crouch: 0.03, face: null, fx: null },
    { bodyY: -0.5, bodyTilt: 3, headY: -0.5, headTilt: 1.5, lLegA: 10, rLegA: -8, lLegY: 0, rLegY: -2, lArmA: -12, rArmA: 12, wingFlap: 4, scarfWave: 5, glow: 0.85, crouch: 0, face: null, fx: null },
  ],
  run: [
    { bodyY: -3, bodyTilt: 16, headY: -2, headTilt: 8, lLegA: 42, rLegA: -44, lLegY: -4, rLegY: 0, lArmA: -48, rArmA: 46, wingFlap: 10, scarfWave: 18, glow: 1.0, crouch: 0.04, face: 'hype', fx: 'speed' },
    { bodyY: -6, bodyTilt: 18, headY: -5, headTilt: 10, lLegA: 22, rLegA: -24, lLegY: -6, rLegY: -3, lArmA: -30, rArmA: 28, wingFlap: -10, scarfWave: 24, glow: 1.0, crouch: 0, face: 'hype', fx: 'speed' },
    { bodyY: 1, bodyTilt: 17, headY: 1.5, headTilt: 9, lLegA: -16, rLegA: 18, lLegY: -1, rLegY: -5, lArmA: 18, rArmA: -18, wingFlap: -14, scarfWave: 22, glow: 0.95, crouch: 0.06, face: 'hype', fx: 'speed' },
    { bodyY: -3, bodyTilt: 16, headY: -2, headTilt: 8, lLegA: -42, rLegA: 44, lLegY: 0, rLegY: -4, lArmA: 48, rArmA: -46, wingFlap: 8, scarfWave: 26, glow: 1.0, crouch: 0.04, face: 'hype', fx: 'speed' },
    { bodyY: -6, bodyTilt: 18, headY: -5, headTilt: 10, lLegA: -24, rLegA: 22, lLegY: -3, rLegY: -6, lArmA: 30, rArmA: -28, wingFlap: -12, scarfWave: 24, glow: 1.0, crouch: 0, face: 'hype', fx: 'speed' },
    { bodyY: 1, bodyTilt: 17, headY: 1.5, headTilt: 9, lLegA: 18, rLegA: -16, lLegY: -5, rLegY: -1, lArmA: -18, rArmA: 18, wingFlap: 10, scarfWave: 20, glow: 0.95, crouch: 0.06, face: 'hype', fx: 'speed' },
  ],
  jump: [
    { bodyY: 9, bodyTilt: 8, headY: 8, headTilt: 4, lLegA: 16, rLegA: -14, lLegY: -2, rLegY: -2, lArmA: 34, rArmA: -22, wingFlap: 14, scarfWave: 6, glow: 0.9, crouch: 0.14, face: null, fx: null },
    { bodyY: -6, bodyTilt: -4, headY: -7, headTilt: -4, lLegA: -18, rLegA: 24, lLegY: -4, rLegY: -7, lArmA: -115, rArmA: 110, wingFlap: -18, scarfWave: -10, glow: 1.0, crouch: 0, face: 'hype', fx: 'wind' },
    { bodyY: -14, bodyTilt: -2, headY: -15, headTilt: -3, lLegA: -22, rLegA: 20, lLegY: -6, rLegY: -8, lArmA: -135, rArmA: 130, wingFlap: -22, scarfWave: -16, glow: 1.0, crouch: 0, face: 'hype', fx: 'wind' },
    { bodyY: -12, bodyTilt: 2, headY: -13, headTilt: 1, lLegA: 18, rLegA: -16, lLegY: -5, rLegY: -7, lArmA: -120, rArmA: 115, wingFlap: -12, scarfWave: -14, glow: 1.0, crouch: 0, face: 'hype', fx: null },
    { bodyY: -4, bodyTilt: 6, headY: -4, headTilt: 4, lLegA: 14, rLegA: -14, lLegY: -2, rLegY: -3, lArmA: -70, rArmA: 70, wingFlap: 8, scarfWave: -6, glow: 0.9, crouch: 0.02, face: null, fx: null },
    { bodyY: 8, bodyTilt: 10, headY: 8, headTilt: 6, lLegA: 14, rLegA: -12, lLegY: -2, rLegY: -2, lArmA: 28, rArmA: -28, wingFlap: 16, scarfWave: 8, glow: 0.85, crouch: 0.14, face: 'blink', fx: 'dust' },
  ],
  fall: [
    { bodyY: -10, bodyTilt: 4, headY: -11, headTilt: -5, lLegA: 16, rLegA: -18, lLegY: -4, rLegY: -3, lArmA: -95, rArmA: 95, wingFlap: -18, scarfWave: -18, glow: 0.9, crouch: 0, face: 'hype', fx: 'wind' },
    { bodyY: -6, bodyTilt: 7, headY: -6, headTilt: -3, lLegA: 20, rLegA: -20, lLegY: -3, rLegY: -3, lArmA: -85, rArmA: 85, wingFlap: -14, scarfWave: -20, glow: 0.9, crouch: 0, face: 'hype', fx: 'wind' },
    { bodyY: -1, bodyTilt: 9, headY: -1, headTilt: 0, lLegA: 14, rLegA: -14, lLegY: -1, rLegY: -2, lArmA: -75, rArmA: 75, wingFlap: -6, scarfWave: -14, glow: 0.95, crouch: 0.04, face: null, fx: null },
    { bodyY: 7, bodyTilt: 12, headY: 7, headTilt: 5, lLegA: 12, rLegA: -12, lLegY: -1, rLegY: -1, lArmA: -45, rArmA: 45, wingFlap: 12, scarfWave: 4, glow: 1.0, crouch: 0.12, face: 'blink', fx: 'dust' },
    { bodyY: 11, bodyTilt: 15, headY: 11, headTilt: 8, lLegA: 18, rLegA: -16, lLegY: -2, rLegY: -2, lArmA: 25, rArmA: -25, wingFlap: 18, scarfWave: 10, glow: 0.85, crouch: 0.18, face: 'hurt', fx: 'dust' },
    { bodyY: 9, bodyTilt: 11, headY: 9, headTilt: 6, lLegA: 12, rLegA: -12, lLegY: -1, rLegY: -1, lArmA: 20, rArmA: -20, wingFlap: 12, scarfWave: 6, glow: 0.85, crouch: 0.14, face: 'blink', fx: 'dust' },
  ],
  hurt: [
    { bodyY: 2, bodyTilt: -14, headY: 1, headTilt: -12, lLegA: -18, rLegA: 22, lLegY: 0, rLegY: -2, lArmA: -60, rArmA: 65, wingFlap: 16, scarfWave: -14, glow: 0.5, crouch: 0.05, face: 'hurt', fx: 'spark' },
    { bodyY: 4, bodyTilt: -18, headY: 3, headTilt: -15, lLegA: -22, rLegA: 28, lLegY: -2, rLegY: -4, lArmA: -75, rArmA: 80, wingFlap: 20, scarfWave: -18, glow: 0.4, crouch: 0.08, face: 'hurt', fx: 'spark' },
    { bodyY: 3, bodyTilt: -15, headY: 2, headTilt: -12, lLegA: -16, rLegA: 24, lLegY: -1, rLegY: -3, lArmA: -65, rArmA: 70, wingFlap: 14, scarfWave: -14, glow: 0.45, crouch: 0.07, face: 'hurt', fx: 'spark' },
    { bodyY: 2, bodyTilt: -10, headY: 1, headTilt: -8, lLegA: -10, rLegA: 16, lLegY: 0, rLegY: -1, lArmA: -40, rArmA: 45, wingFlap: 8, scarfWave: -8, glow: 0.6, crouch: 0.05, face: 'hurt', fx: 'spark' },
    { bodyY: 3, bodyTilt: -5, headY: 3, headTilt: -3, lLegA: -4, rLegA: 8, lLegY: 0, rLegY: 0, lArmA: 16, rArmA: -16, wingFlap: 2, scarfWave: -2, glow: 0.7, crouch: 0.04, face: 'blink', fx: null },
    { bodyY: 1, bodyTilt: -2, headY: 1, headTilt: -1, lLegA: 0, rLegA: 0, lLegY: 0, rLegY: 0, lArmA: 10, rArmA: -10, wingFlap: 0, scarfWave: 0, glow: 0.8, crouch: 0.02, face: 'blink', fx: null },
  ],
}

export function getAnimationPose(action = 'idle', frameIdx = 0) {
  const list = POSE_TABLE[action] || POSE_TABLE.idle
  const normalized = ((Math.floor(frameIdx) % FRAMES_PER_ANIM) + FRAMES_PER_ANIM) % FRAMES_PER_ANIM
  return {
    animId: POSE_TABLE[action] ? action : 'idle',
    frameIdx: normalized,
    ...list[normalized],
  }
}
