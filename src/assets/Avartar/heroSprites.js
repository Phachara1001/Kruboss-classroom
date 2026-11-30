// Hero sprite config — uses the real sprite sheet image (hero-spritesheet.png)
// Sheet: 6 columns x 6 rows, each cell 208x208px, transparent background.
// Row order = idle, walk, run, jump, fall, hurt. All frames are foot-aligned.

export const CELL_SIZE = 208
export const FRAMES_PER_ANIM = 6

export const HERO_ANIMATIONS = {
  idle: { id: 'idle', label: 'Idle', thaiLabel: 'ยืนพักเฉยๆ', defaultFps: 6, row: 0, frameCount: 6, loop: true },
  walk: { id: 'walk', label: 'Walk', thaiLabel: 'เดินซ้าย / ขวา (A / D)', defaultFps: 10, row: 1, frameCount: 6, loop: true },
  run: { id: 'run', label: 'Run', thaiLabel: 'วิ่งเร็ว (A / D + Shift)', defaultFps: 13, row: 2, frameCount: 6, loop: true },
  jump: { id: 'jump', label: 'Jump', thaiLabel: 'กระโดด (W / Spacebar)', defaultFps: 10, row: 3, frameCount: 6, loop: false },
  fall: { id: 'fall', label: 'Fall', thaiLabel: 'ร่วงลง & ลงพื้นฝุ่นฟุ้ง', defaultFps: 10, row: 4, frameCount: 6, loop: false },
  hurt: { id: 'hurt', label: 'Hurt', thaiLabel: 'โดนดาเมจ (กด H)', defaultFps: 10, row: 5, frameCount: 6, loop: false }
}

export const ANIMATION_LIST = Object.values(HERO_ANIMATIONS)
