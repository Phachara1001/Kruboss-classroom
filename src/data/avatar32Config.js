// 64-Bit Chibi Anime Modular Avatar Configuration & Pose Kinematics

export const AVATAR_SIZE = 64
export const FRAMES_PER_ANIM = 6

// 1. สีผิว (Skin Tones)
export const SKIN_TONES = [
  { id: 'porcelain', name: 'ขาวสว่าง', base: '#ffe7d9', highlight: '#fff5ef', shadow: '#f0bfa6', blush: '#ff8da1' },
  { id: 'fair', name: 'ขาวอมชมพู', base: '#ffd9c2', highlight: '#ffede1', shadow: '#e4ad8d', blush: '#ff7b93' },
  { id: 'natural', name: 'ผิวธรรมชาติ', base: '#f7c59f', highlight: '#ffe0c4', shadow: '#d6976c', blush: '#f47885' },
  { id: 'honey', name: 'น้ำผึ้งอุ่น', base: '#e5aa7a', highlight: '#f6c398', shadow: '#be7d4d', blush: '#df6b6f' },
  { id: 'tan', name: 'ผิวแทนสปอร์ต', base: '#c68652', highlight: '#db9d6b', shadow: '#9c6033', blush: '#c85a5e' },
  { id: 'deep', name: 'ผิวเข้มคม', base: '#8d5634', highlight: '#a96e49', shadow: '#653a1f', blush: '#ad484f' },
]

// 2. สีผม (Hair Colors)
export const HAIR_COLORS = [
  { id: 'espresso', name: 'น้ำตาลเข้มอนิเมะ', base: '#38251e', highlight: '#5c3f34', shadow: '#221510' },
  { id: 'obsidian', name: 'ดำรัตติกาล', base: '#1e2230', highlight: '#394158', shadow: '#0e111a' },
  { id: 'cyberBlue', name: 'น้ำเงินไซเบอร์', base: '#1d4ed8', highlight: '#38bdf8', shadow: '#172554' },
  { id: 'sakura', name: 'ชมพูซากุระ', base: '#db2777', highlight: '#f472b6', shadow: '#831843' },
  { id: 'gold', name: 'ทองสว่าง', base: '#d97706', highlight: '#fbbf24', shadow: '#78350f' },
  { id: 'silver', name: 'เงินแพลตินัม', base: '#94a3b8', highlight: '#e2e8f0', shadow: '#475569' },
  { id: 'crimson', name: 'แดงเพลิง', base: '#dc2626', highlight: '#f87171', shadow: '#7f1d1d' },
  { id: 'mint', name: 'เขียวมิ้นท์', base: '#059669', highlight: '#34d399', shadow: '#064e3b' },
]

// 3. ทรงผม (Hair Styles)
export const HAIR_STYLES = [
  { id: 'headphone', name: 'ทรงฮีโร่ + หูฟังไฟนีออน', rarity: 'Starter', desc: 'ทรงผมอนิเมะซอยสั้นพร้อมหูฟังนีออนคู่ใจ' },
  { id: 'spiky', name: 'ทรงชี้เท่ (Spiky Anime)', rarity: 'Common', desc: 'ปลายผมชี้แหลมสไตล์ตัวเอกสายลุย' },
  { id: 'bob', name: 'บ๊อบหน้าม้าละมุน', rarity: 'Common', desc: 'ทรงบ๊อบสั้นโค้งมนรับหน้าม้าสุดน่ารัก' },
  { id: 'twintails', name: 'ทวินเทลแกว่งพริ้ว', rarity: 'Rare', desc: 'มัดแกละสองข้างพริ้วไหวตามแรงวิ่ง' },
  { id: 'ponytail', name: 'หางม้ามัดสูง', rarity: 'Rare', desc: 'รวบผมหางม้าสูงคล่องตัวทุกท่า' },
  { id: 'curly', name: 'ลอนฟูนุ่มนิ่ม', rarity: 'Epic', desc: 'ผมหยักศกฟูมีวอลุ่มพร้อมปอยหน้าม้า' },
]

// 4. สีตา & ใบหน้า (Eye Colors & Face Styles)
export const EYE_COLORS = [
  { id: 'garnet', name: 'น้ำตาลแดงโกเมน', color: '#7f1d1d', shine: '#fca5a5' },
  { id: 'neonCyan', name: 'ฟ้านีออนไซเบอร์', color: '#0284c7', shine: '#7dd3fc' },
  { id: 'emerald', name: 'เขียวมรกต', color: '#047857', shine: '#6ee7b7' },
  { id: 'amethyst', name: 'ม่วงอเมทิสต์', color: '#6d28d9', shine: '#ddd6fe' },
  { id: 'amber', name: 'ทองอำพัน', color: '#b45309', shine: '#fde68a' },
  { id: 'ruby', name: 'แดงทับทิม', color: '#be123c', shine: '#fda4af' },
]

export const FACE_STYLES = [
  { id: 'bright', name: 'ตาโตสดใส', rarity: 'Starter', desc: 'ดวงตาอนิเมะกลมโตมีประกาย' },
  { id: 'smile', name: 'ยิ้มหวานอารมณ์ดี', rarity: 'Common', desc: 'หน้าตาเบิกบานแก้มชมพูระเรื่อ' },
  { id: 'wink', name: 'ขยิบตาซุกซน', rarity: 'Rare', desc: 'ขยิบตาข้างหนึ่งเพิ่มความน่ารัก' },
  { id: 'cool', name: 'มาดนิ่งสายเท่', rarity: 'Rare', desc: 'คิ้วคมสายตามุ่งมั่นสไตล์นักล่า' },
  { id: 'glasses', name: 'แว่นตานักเรียนเทพ', rarity: 'Epic', desc: 'แว่นตากรอบดำใสสะท้อนแสง' },
  { id: 'cyberVisor', name: 'ไวเซอร์ไซเบอร์', rarity: 'Legendary', desc: 'หน้ากากสแกนเนอร์โปร่งแสงเรืองแสง' },
]

// 5. เสื้อ (Shirts)
export const SHIRT_COLORS = [
  { id: 'navy', name: 'กรมท่าสตรีท', base: '#1e293b', highlight: '#334155', shadow: '#0f172a', accent: '#38bdf8' },
  { id: 'carbon', name: 'ดำคาร์บอน', base: '#27272a', highlight: '#3f3f46', shadow: '#18181b', accent: '#22d3ee' },
  { id: 'burgundy', name: 'แดงเบอร์กันดี', base: '#991b1b', highlight: '#dc2626', shadow: '#450a0a', accent: '#fde047' },
  { id: 'emeraldTech', name: 'เขียวเทค', base: '#065f46', highlight: '#10b981', shadow: '#022c22', accent: '#a7f3d0' },
  { id: 'galaxy', name: 'ม่วงกาแล็กซี่', base: '#5b21b6', highlight: '#8b5cf6', shadow: '#2e1065', accent: '#f472b6' },
  { id: 'cream', name: 'ครีมสะอาด', base: '#e2e8f0', highlight: '#ffffff', shadow: '#94a3b8', accent: '#2563eb' },
  { id: 'sky', name: 'ฟ้าสกาย', base: '#0369a1', highlight: '#0ea5e9', shadow: '#082f49', accent: '#bae6fd' },
]

export const SHIRT_STYLES = [
  { id: 'cyberHoodie', name: 'แจ็คเก็ตฮู้ดไซเบอร์', rarity: 'Starter', desc: 'เสื้อแจ็คเก็ตมีซิปและแถบไฟนีออนหน้าอก' },
  { id: 'studentShirt', name: 'ชุดนักเรียน / นักศึกษา', rarity: 'Common', desc: 'เสื้อเชิ้ตปกขาวพร้อมเนกไทสุดเนี้ยบ' },
  { id: 'shopJacket', name: 'เสื้อช็อปวิศวะ', rarity: 'Rare', desc: 'เสื้อช็อปแขนยาวกระเป๋าคู่พร้อมกระดุม' },
  { id: 'varsity', name: 'แจ็คเก็ตเบสบอล', rarity: 'Rare', desc: 'แขนทูโทนสไตล์เด็กมหาลัยสายสตรีท' },
  { id: 'sweater', name: 'ไหมพรมอุ่น', rarity: 'Common', desc: 'สเวตเตอร์คอกลมลายนุ่มนิ่มใส่สบาย' },
  { id: 'knightArmor', name: 'เกราะอัศวินไซเบอร์', rarity: 'Legendary', desc: 'แผ่นเกราะไหล่พร้อมคอร์เรืองแสงกลางอก' },
]

// 6. กางเกง (Pants)
export const PANTS_COLORS = [
  { id: 'jetBlack', name: 'ดำสนิท', base: '#18181b', highlight: '#3f3f46', shadow: '#09090b' },
  { id: 'navy', name: 'กรมท่า', base: '#1e293b', highlight: '#475569', shadow: '#0f172a' },
  { id: 'denim', name: 'ยีนส์คลาสสิก', base: '#1d4ed8', highlight: '#60a5fa', shadow: '#1e3a8a' },
  { id: 'slate', name: 'เทาควันบุหรี่', base: '#475569', highlight: '#94a3b8', shadow: '#1e293b' },
  { id: 'khaki', name: 'กากีเอิร์ธโทน', base: '#a16207', highlight: '#eab308', shadow: '#713f12' },
  { id: 'frost', name: 'ขาวฟรอสต์', base: '#cbd5e1', highlight: '#f8fafc', shadow: '#64748b' },
]

export const PANTS_STYLES = [
  { id: 'joggers', name: 'กางเกงจ็อกเกอร์แถบข้าง', rarity: 'Starter', desc: 'กางเกงขายาวทรงเท่พร้อมแถบสตรีท' },
  { id: 'jeans', name: 'ยีนส์พับขา', rarity: 'Common', desc: 'ยีนส์เดินตะเข็บพร้อมขอบพับที่ข้อเท้า' },
  { id: 'shorts', name: 'กางเกงขาสั้น', rarity: 'Common', desc: 'ขาสั้นคล่องตัวรับหน้าร้อน' },
  { id: 'pleated', name: 'กระโปรงพลีท', rarity: 'Rare', desc: 'กระโปรงจีบรอบตัวสไตล์อนิเมะนักเรียน' },
  { id: 'cyberGreaves', name: 'สนับแข้งไซเบอร์', rarity: 'Legendary', desc: 'เกราะขานีออนเรืองแสงล้ำยุค' },
]

// 7. รองเท้า (Shoes)
export const SHOE_COLORS = [
  { id: 'neonCyan', name: 'ฟ้านีออน', accent: '#06b6d4', sole: '#f8fafc' },
  { id: 'sportRed', name: 'แดงสตรีท', accent: '#ef4444', sole: '#ffffff' },
  { id: 'cleanWhite', name: 'ขาวคลีน', accent: '#cbd5e1', sole: '#f1f5f9' },
  { id: 'darkLeather', name: 'น้ำตาลหนังแท้', accent: '#78350f', sole: '#292524' },
  { id: 'legendGold', name: 'ทองตำนาน', accent: '#f59e0b', sole: '#fef08a' },
  { id: 'neonPurple', name: 'ม่วงไซเบอร์', accent: '#a855f7', sole: '#f3e8ff' },
]

export const SHOE_STYLES = [
  { id: 'cyberSneakers', name: 'สนีกเกอร์ไซเบอร์', rarity: 'Starter', desc: 'รองเท้าผ้าใบล้ำสมัยพร้อมแถบเรืองแสง' },
  { id: 'highTops', name: 'ผ้าใบหุ้มข้อ', rarity: 'Common', desc: 'หุ้มข้อเชือกขาวสไตล์สตรีท' },
  { id: 'loafers', name: 'คัทชูนักเรียน', rarity: 'Common', desc: 'รองเท้าหนังเรียบหรูใส่คู่ชุดนักเรียน' },
  { id: 'boots', name: 'บูทลุยสนาม', rarity: 'Rare', desc: 'รองเท้าบูทพื้นหนาพร้อมสายรัดข้อ' },
  { id: 'legendBoots', name: 'บูทติดปีกตำนาน', rarity: 'Legendary', desc: 'บูทพลังสูงแต่งปีกเรืองแสงด้านข้าง' },
]

// 8. เครื่องประดับหลัง (Back Accessories)
export const BACK_ACCESSORIES = [
  { id: 'none', name: 'ไม่สวมใส่', rarity: 'Starter', desc: 'โชว์ทรงเสื้อและผมด้านหลังเต็มๆ' },
  { id: 'cyberScarf', name: 'ผ้าพันคอลอยตัว', rarity: 'Rare', desc: 'ผ้าพันคอไซเบอร์พลิ้วตามแรงวิ่ง' },
  { id: 'angelWings', name: 'ปีกนางฟ้าสีขาว', rarity: 'Epic', desc: 'ปีกขนนกสีขาวบริสุทธิ์ขยับกระพือ' },
  { id: 'devilWings', name: 'ปีกปีศาจรัตติกาล', rarity: 'Epic', desc: 'ปีกค้างคาวสีเข้มสายดาร์กสุดเท่' },
  { id: 'jetpack', name: 'เจ็ตแพ็คเทอร์โบ', rarity: 'Legendary', desc: 'เครื่องยนต์ไอพ่นคู่หลังพร้อมเปลวไฟ' },
  { id: 'katana', name: 'ดาบซามูไรคู่หลัง', rarity: 'Legendary', desc: 'ฝักดาบคาตานะสะพายไขว้หลัง' },
  { id: 'backpack', name: 'กระเป๋าเป้นักเรียน', rarity: 'Common', desc: 'เป้คู่ใจสำหรับนักเรียนสายขยัน' },
]

// 9. เอฟเฟกต์ใต้เท้า (Underfoot Effects)
export const UNDERFOOT_EFFECTS = [
  { id: 'shadow', name: 'เงาพื้นฐาน', rarity: 'Starter', desc: 'เงาตกกระทบพื้นเรียบง่ายสบายตา' },
  { id: 'cyberRing', name: 'วงแหวนไซเบอร์', rarity: 'Rare', desc: 'วงแสงโฮโลแกรมหมุนรอบฝ่าเท้า' },
  { id: 'magicCircle', name: 'วงเวทย์รูนเรืองแสง', rarity: 'Epic', desc: 'อักขระเวทย์สีม่วงหมุนต่อเนื่อง' },
  { id: 'flameAura', name: 'ออร่าเปลวไฟ', rarity: 'Legendary', desc: 'เปลวเพลิงลุกโชติช่วงใต้รองเท้า' },
  { id: 'iceCrystals', name: 'ผลึกน้ำแข็งคริสตัล', rarity: 'Epic', desc: 'เกล็ดน้ำแข็งเย็นเยือกส่องประกาย' },
  { id: 'starSparkle', name: 'ละอองดาวนำโชค', rarity: 'Legendary', desc: 'ประกายดาวสีทองลอยรอบตัว' },
]

export const DEFAULT_AVATAR_CONFIG = {
  skin: 'fair',
  hairColor: 'espresso',
  hairStyle: 'headphone',
  eyeColor: 'garnet',
  faceStyle: 'bright',
  shirtColor: 'navy',
  shirtStyle: 'cyberHoodie',
  pantsColor: 'jetBlack',
  pantsStyle: 'joggers',
  shoeColor: 'neonCyan',
  shoeStyle: 'cyberSneakers',
  backAccessory: 'cyberScarf',
  underfoot: 'cyberRing',
}

export function randomizeAvatarConfig() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id
  return {
    skin: pick(SKIN_TONES),
    hairColor: pick(HAIR_COLORS),
    hairStyle: pick(HAIR_STYLES),
    eyeColor: pick(EYE_COLORS),
    faceStyle: pick(FACE_STYLES),
    shirtColor: pick(SHIRT_COLORS),
    shirtStyle: pick(SHIRT_STYLES),
    pantsColor: pick(PANTS_COLORS),
    pantsStyle: pick(PANTS_STYLES),
    shoeColor: pick(SHOE_COLORS),
    shoeStyle: pick(SHOE_STYLES),
    backAccessory: pick(BACK_ACCESSORIES),
    underfoot: pick(UNDERFOOT_EFFECTS),
  }
}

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

export const AVATAR_ANIMATIONS = {
  idle: {
    id: 'idle',
    label: 'Idle',
    thaiLabel: 'ยืนพักเฉยๆ',
    loop: true,
    fps: 6,
    badgeColor: '#0ea5e9',
    description: 'ท่าเตรียมพร้อม ยืนหายใจเบาๆ กะพริบตาเป็นจังหวะ',
  },
  walk: {
    id: 'walk',
    label: 'Walk',
    thaiLabel: 'เดินซ้าย / ขวา (A / D)',
    loop: true,
    fps: 9,
    badgeColor: '#0284c7',
    description: 'ก้าวขาซ้ายขวาสมดุล แขนแกว่งพริ้วตามลำตัว',
  },
  run: {
    id: 'run',
    label: 'Run',
    thaiLabel: 'วิ่งเร็ว (A / D + Shift)',
    loop: true,
    fps: 13,
    badgeColor: '#6366f1',
    description: 'โน้มตัวพุ่งไปข้างหน้า สปรินต์เต็มสปีดพร้อมลมตี',
  },
  jump: {
    id: 'jump',
    label: 'Jump',
    thaiLabel: 'กระโดด (W / Spacebar)',
    loop: false,
    fps: 11,
    badgeColor: '#2563eb',
    description: 'ย่อตัวเตรียมดีดตัว ชูแขนลอยกลางอากาศและลงสู่พื้น',
  },
  fall: {
    id: 'fall',
    label: 'Fall',
    thaiLabel: 'ร่วงลง & ลงพื้นฝุ่นฟุ้ง',
    loop: false,
    fps: 10,
    badgeColor: '#7c3aed',
    description: 'กางแขนทรงตัวกลางอากาศ ย่อเข่ารับแรงกระแทกพร้อมควันฝุ่น',
  },
  hurt: {
    id: 'hurt',
    label: 'Hurt',
    thaiLabel: 'โดนดาเมจ (กด H)',
    loop: false,
    fps: 10,
    badgeColor: '#e11d48',
    description: 'ผงะถอยหลัง หลับตาปี๋พร้อมเอฟเฟกต์ประกายสายฟ้า',
  },
}

export const AVATAR_ANIMATION_LIST = Object.values(AVATAR_ANIMATIONS)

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
