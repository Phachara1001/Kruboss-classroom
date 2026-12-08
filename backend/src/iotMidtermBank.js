const IOT_MIDTERM_COURSE_ID = "21901-2007";
const IOT_MIDTERM_GATE_ASSIGNMENT_ID = "exam-gate-iot-midterm";

const IOT_MIDTERM_PROBLEMS = [
  {
    id: "q1",
    order: 1,
    tier: "medium",
    tierLabel: "ปานกลาง",
    points: 5,
    title: "เครื่องส่งสัญญาณขอความช่วยเหลือรหัสมอร์ส (SOS Morse Code Beacon)",
    summary:
      "จำลองไฟและเสียงส่งสัญญาณขอความช่วยเหลือฉุกเฉินรหัส S-O-S (... --- ...) โดยบังคับใช้คำสั่ง for Loop แยกช่วงรหัสสั้น-ยาวอย่างถูกต้อง",
    components: [
      "Arduino Uno R3",
      "LED แดง x1",
      "Piezo Buzzer x1",
      "ตัวต้านทาน 220 โอห์ม x1",
    ],
    skills: ["for Loop Repeat Pattern", "tone() / noTone()", "Serial Monitor"],
    requirements: [
      "ส่งสัญญาณรหัส S-O-S วนซ้ำ: ช่วง S กะพริบและส่งเสียงสั้น 3 ครั้ง (ติด 200ms / ดับ 200ms), ช่วง O ยาว 3 ครั้ง (ติด 600ms / ดับ 200ms), ช่วง S สั้น 3 ครั้ง แล้วหยุดพัก 1,500ms ก่อนเริ่มรอบใหม่",
      "บังคับใช้ for Loop ในแต่ละช่วงรหัส S และ O (ห้ามเขียนคำสั่ง digitalWrite ซ้ำทีละบรรทัดโดยไม่ใช้ Loop)",
      'พิมพ์ตัวอักษร "S", "O", "S" ออกทาง Serial Monitor ให้ตรงกับจังหวะที่กำลังส่งสัญญาณ',
    ],
  },
  {
    id: "q2",
    order: 2,
    tier: "medium",
    tierLabel: "ปานกลาง",
    points: 5,
    title: "เครื่องนับจำนวนผู้เข้าชมงานนิทรรศการ (Event Visitor Counter)",
    summary:
      "สร้างเครื่องกดนับจำนวนผู้เข้าชมห้องแสดงผลงานจำกัดความจุไม่เกิน 5 คน พร้อมตรวจจับการกดปุ่มทีละครั้งไม่ให้นับรัวเมื่อกดปุ่มค้าง",
    components: [
      "Arduino Uno R3",
      "Push Button x2 (BTN_IN, BTN_RESET)",
      "LED เขียว x1",
      "LED แดง x1",
      "Piezo Buzzer x1",
    ],
    skills: [
      "Edge Detection (prevBtn vs currBtn)",
      "INPUT_PULLUP",
      "Counter Limit & Reset",
    ],
    requirements: [
      'กดปุ่ม BTN_IN 1 ครั้งนับเพิ่ม 1 คน (ต้องตรวจจับขอบขาลง หากกดปุ่มค้างไว้เลขต้องไม่วิ่งรัว) และพิมพ์ "Visitors: X / 5" ทาง Serial Monitor',
      "ขณะจำนวนผู้เข้าชมน้อยกว่า 5 คน: LED สีเขียวติดค้าง (ยังเข้าได้), เมื่อครบ 5 คน: LED สีแดงติดค้าง + ส่งเสียงเตือน 1 ครั้ง และห้ามนับเพิ่มเกิน 5",
      "กดปุ่ม BTN_RESET เพื่อล้างตัวนับกลับเป็น 0 และคืนสถานะไฟเขียวพร้อมนับรอบใหม่",
    ],
  },
  {
    id: "q3",
    order: 3,
    tier: "medium",
    tierLabel: "ปานกลาง",
    points: 5,
    title: "เครื่องจับเวลาต้มไข่นับถอยหลัง 4 ช่วง (4-Stage Egg Timer)",
    summary:
      "ออกแบบเครื่องจับเวลาถอยหลังแบบมีแถบไฟแสดงเวลา 4 ช่วง เมื่อกดเริ่มทำงานจะดับไฟถอยหลังทีละดวงด้วย for Loop จนครบกำหนดแล้วส่งเสียงเตือน",
    components: [
      "Arduino Uno R3",
      "Push Button x1 (BTN_START)",
      "LED x4 ดวง",
      "Piezo Buzzer x1",
      "ตัวต้านทาน 220 โอห์ม x4",
    ],
    skills: [
      "Countdown for Loop",
      "Array of LEDs",
      "Start Trigger & Buzzer Alert",
    ],
    requirements: [
      "สถานะเริ่มต้น: LED ทั้ง 4 ดวงดับรอรับคำสั่ง เมื่อกด BTN_START ให้ติดไฟครบทั้ง 4 ดวงทันที",
      "ใช้ for Loop ดับไฟถอยหลังทีละ 1 ดวงทุก 1 วินาที (จาก 4 -> 3 -> 2 -> 1 -> 0) พร้อมพิมพ์เวลาที่เหลือออก Serial Monitor",
      "เมื่อนับถอยหลังครบ 0: ส่งเสียง Buzzer เตือน 3 จังหวะ แล้วกลับสู่สถานะรอเริ่มจับเวลารอบถัดไป",
    ],
  },
  {
    id: "q4",
    order: 4,
    tier: "hard",
    tierLabel: "ยาก",
    points: 10,
    title:
      "ตู้กดบัตรคิวธนาคารพร้อมแถบไฟแสดงจำนวนคิวรอ (Bank Queue Dispenser)",
    summary:
      "พัฒนาระบบจัดคิว 2 ปุ่ม (กดรับบัตรคิว และเรียกคิวเข้าช่องบริการ) โดยแสดงจำนวนคิวคงค้างแบบเรียลไทม์บนแถบ LED 6 ดวง",
    components: [
      "Arduino Uno R3",
      "Push Button x2 (BTN_TAKE, BTN_CALL)",
      "LED x6 ดวง",
      "Piezo Buzzer x1",
      "ตัวต้านทาน 220 โอห์ม x6",
    ],
    skills: [
      "Up/Down Queue Counter",
      "for Loop LED Bar Display",
      "Dual-Tone Call Chime",
    ],
    requirements: [
      "กด BTN_TAKE เพื่อรับบัตรคิว (เพิ่ม queue +1 สูงสุด 6 คิว) พร้อมเสียงโทนสูง 1 ครั้ง, กด BTN_CALL เพื่อเรียกคิวถัดไป (ลด queue -1 ห้ามต่ำกว่า 0) พร้อมเสียง 2 โทน (ติ๊ง-ต่อง)",
      "ใช้ for Loop อัปเดตแถบ LED 6 ดวงให้ติดสว่างตรงตามจำนวนคิวที่รอจริง (เช่น รอ 3 คิว ติดดวงที่ 1-3)",
      'หากกดรับบัตรคิวขณะคิวเต็ม 6 แล้ว ให้พิมพ์ "QUEUE FULL" + ส่งเสียงเตือนโทนต่ำ และรายงานจำนวนคิวคงเหลือทาง Serial Monitor ทุกครั้งที่กด',
    ],
  },
  {
    id: "q5",
    order: 5,
    tier: "hard",
    tierLabel: "ยาก",
    points: 10,
    title:
      "เครื่องวัดส่วนสูงอัตโนมัติพร้อมหาค่าเฉลี่ย (Smart Height Measurement Station)",
    summary:
      "จำลองเสาวัดส่วนสูงอัตโนมัติด้วยเซนเซอร์ Ultrasonic ติดเพดาน กดปุ่มเพื่อสุ่มอ่านระยะ 5 ครั้งแล้วหาค่าเฉลี่ยคำนวณส่วนสูงและจำแนกช่วงความสูง",
    components: [
      "Arduino Uno R3",
      "Ultrasonic HC-SR04",
      "Push Button x1 (BTN_MEASURE)",
      "LED เขียว / เหลือง",
      "Piezo Buzzer x1",
    ],
    skills: [
      "Ultrasonic Sensor Math (200 - distance)",
      "for Loop Sampling Average",
      "Threshold Classification",
    ],
    requirements: [
      "สมมติเซนเซอร์ติดตั้งสูงจากพื้น 200 cm คำนวณส่วนสูงจากสูตร height = 200 - distance โดยปกติให้เปิดไฟสีเหลืองรอตรวจวัด",
      "เมื่อกดปุ่ม BTN_MEASURE: ใช้ for Loop อ่านค่าระยะทางจาก HC-SR04 จำนวน 5 ครั้งแล้วคำนวณค่าเฉลี่ยเพื่อความแม่นยำ",
      'หากไม่พบคนยืนวัด (height <= 0 cm): ส่งเสียงเตือนผิดพลาดและพิมพ์ "No person detected", หากวัดสำเร็จ: เปิดไฟสีเขียว 2 วินาที + เสียงยืนยัน + พิมพ์ส่วนสูงและช่วงเกณฑ์ (<150 ระดับเล็ก / 150-175 มาตรฐาน / >175 สูง) ทาง Serial Monitor',
    ],
  },
  {
    id: "q6",
    order: 6,
    tier: "hard",
    tierLabel: "ยาก",
    points: 10,
    title:
      "กล่องดนตรีเปียโนจิ๋ว 2 ปุ่มพร้อมโหมดเล่นเพลงอัตโนมัติ (Mini 2-Key Piano & Auto-Melody)",
    summary:
      "สร้างเปียโนอิเล็กทรอนิกส์ที่รองรับทั้งการกดทีละปุ่มเพื่อเล่นโน้ตเดี่ยว และการกด 2 ปุ่มพร้อมกันเพื่อเรียกทำนองเพลงอัตโนมัติจาก Array",
    components: [
      "Arduino Uno R3",
      "Push Button x2 (BTN_1, BTN_2)",
      "LED x3 ดวง (ต่างสี)",
      "Piezo Buzzer x1",
    ],
    skills: [
      "Multi-Button Combo Logic",
      "Frequency Array Playback (for Loop)",
      "Real-time Tone Control",
    ],
    requirements: [
      "กด BTN_1 อย่างเดียว: เล่นโน้ตโด (262Hz) คู่ไฟดวงที่ 1 ติด, กด BTN_2 อย่างเดียว: เล่นโน้ตมี (330Hz) คู่ไฟดวงที่ 2 ติด",
      "กด BTN_1 และ BTN_2 พร้อมกัน: เล่นทำนองพิเศษ 5 โน้ตจาก Array ความถี่ {262, 294, 330, 392, 523} ด้วย for Loop คู่ไฟดวงที่ 3 กะพริบตามจังหวะโน้ต",
      'ปล่อยปุ่มทั้งหมดให้หยุดเสียง (noTone) และดับไฟทันที พร้อมพิมพ์ชื่อโน้ตหรือ "AUTO MELODY" ทาง Serial Monitor',
    ],
  },
  {
    id: "q7",
    order: 7,
    tier: "challenge",
    tierLabel: "ท้าทาย",
    points: 15,
    title:
      "เครื่องนับจำนวนครั้งวิดพื้นอัตโนมัติ (Ultrasonic Push-Up Rep Counter)",
    summary:
      "ใช้ HC-SR04 จับจังหวะการลง-ขึ้นของการวิดพื้นครบเซ็ต 5 ครั้ง ป้องกันการนอนแช่แล้วนับซ้ำด้วย while Loop พร้อมแถบ LED แสดงจำนวนครั้งที่ทำได้",
    components: [
      "Arduino Uno R3",
      "Ultrasonic HC-SR04",
      "LED x5 ดวง",
      "Push Button x1 (BTN_RESET)",
      "Piezo Buzzer x1",
    ],
    skills: [
      "Threshold Hysteresis (Down < 20 / Up > 35)",
      "while Loop State Wait + Safe Exit",
      "for Loop Progress Display",
    ],
    requirements: [
      "เป้าหมายเซ็ตละ 5 ครั้ง: เมื่อหน้าอกลงมาใกล้เซนเซอร์ (< 20 cm) ให้เข้า while Loop รอจนกว่าจะดันตัวขึ้นพ้น (> 35 cm) จึงนับเพิ่ม 1 ครั้ง (reps++) เพื่อป้องกันการนอนค้างแล้วตัวเลขวิ่งซ้ำ",
      "ภายใน while Loop ต้องคอยเช็กปุ่ม BTN_RESET เพื่อให้ออกจาก Loop ได้ตลอดเวลาหากต้องการเริ่มใหม่ (ห้ามค้าง)",
      'ทุกครั้งที่นับได้: ส่งเสียงบี๊บ + ใช้ for Loop ติด LED ตามจำนวนครั้งที่ทำได้ + พิมพ์ "Rep X / 5", และเมื่อครบ 5 ครั้งให้เล่นเสียงฉลอง 3 โทนคู่ไฟกะพริบ 3 รอบ แล้วรอจนกว่าจะกด BTN_RESET',
    ],
  },
  {
    id: "q8",
    order: 8,
    tier: "challenge",
    tierLabel: "ท้าทาย",
    points: 15,
    title:
      "ตู้กดน้ำดื่มอัตโนมัติแบบเลือกขนาดแก้วและตัดน้ำเมื่อดึงแก้วออก (Smart Auto Water Dispenser)",
    summary:
      "จำลองตู้กดน้ำดื่มที่มีปุ่มเลือกขนาดแก้ว ตรวจเช็กแก้วจริงด้วย Ultrasonic ก่อนปล่อยน้ำ และตัดการจ่ายน้ำกลางคันทันทีด้วย while Loop หากผู้ใช้นำแก้วออกก่อนเต็ม",
    components: [
      "Arduino Uno R3",
      "Ultrasonic HC-SR04",
      "Push Button x2 (BTN_SIZE, BTN_POUR)",
      "LED x4 ดวง",
      "Piezo Buzzer x1",
    ],
    skills: [
      "Cup Presence Guard",
      "while Loop Real-time Abort (break)",
      "Size State Machine",
    ],
    requirements: [
      "ปุ่ม BTN_SIZE สลับขนาดแก้วด้วย State Machine: SMALL (เป้าหมาย 2 ระดับ LED) หรือ LARGE (เป้าหมาย 4 ระดับ LED) โดยแสดงผลผ่าน Serial Monitor",
      'เมื่อกด BTN_POUR ต้องตรวจ HC-SR04 ก่อนว่ามีแก้ววางอยู่ (< 15 cm) หากไม่มีแก้วห้ามเติม ให้ส่งเสียงเตือนและพิมพ์ "ERROR: No Cup!"',
      'หากมีแก้ว: เข้าสู่ while Loop จำลองระดับน้ำโดยติด LED ทีละดวงทุก 700ms พร้อมตรวจระยะแก้วตลอดเวลา หากดึงแก้วออกกลางคัน (>= 15 cm) ต้องหยุดเติมและออกจาก Loop ทันที + พิมพ์ "STOPPED: Cup Removed!", ถ้าเติมครบระดับให้ส่งเสียงเสร็จสิ้น 2 จังหวะและพิมพ์ "DISPENSE COMPLETE"',
    ],
  },
  {
    id: "q9",
    order: 9,
    tier: "extreme",
    tierLabel: "ท้าทายมากๆ",
    points: 20,
    title: "เกมทดสอบความจำสีและเสียง 4 ด่าน (Simon Says Memory Game)",
    summary:
      "สร้างเกมฝึกความจำ Simon Says 4 ด่านบน Arduino ใช้ทั้ง Array เก็บลำดับโจทย์, State Machine 4 สถานะ, for Loop เล่นโจทย์ และ while Loop รอตรวจคำตอบของผู้เล่น",
    components: [
      "Arduino Uno R3",
      "LED x3 ดวง (แดง/เขียว/น้ำเงิน)",
      "Push Button x3 ตัว (ตรงสี)",
      "Piezo Buzzer x1",
    ],
    skills: [
      "4-State Game Engine",
      "Array Sequence Matching",
      "for Loop Playback + while Loop Input",
    ],
    requirements: [
      "กำหนดลำดับสีเป้าหมาย 4 จังหวะใน Array พร้อมเสียงประจำสี (แดง 400Hz, เขียว 600Hz, น้ำเงิน 800Hz) และแบ่งระบบเป็น 4 สถานะ: SHOW_PATTERN, WAIT_INPUT, WIN, GAME_OVER",
      "ใน SHOW_PATTERN: ใช้ for Loop เล่นไฟและเสียงตั้งแต่ด่าน 1 (1 จังหวะ) เพิ่มความยาวขึ้นทีละด่านจนถึงด่าน 4 (4 จังหวะ)",
      "ใน WAIT_INPUT: ใช้ while Loop รอผู้เล่นกดปุ่มตามลำดับทีละขั้นพร้อม Debounce หากกดถูกครบทุกจังหวะของด่านให้ขึ้นด่านถัดไป จนครบ 4 ด่านเข้าสถานะ WIN (เล่นเพลงฉลอง + ไฟกะพริบ)",
      "หากกดผิดแม้แต่ครั้งเดียว: เข้าสู่ GAME_OVER ทันทีพร้อมเสียงเตือนยาวและพิมพ์สรุปด่านที่ทำได้ลง Serial Monitor แล้วรอผู้เล่นกดปุ่มใดก็ได้เพื่อเริ่มเกมใหม่",
    ],
  },
  {
    id: "q10",
    order: 10,
    tier: "extreme",
    tierLabel: "ท้าทายมากๆ",
    points: 20,
    title:
      "สายพานคัดแยกขนาดพัสดุและนับสต็อกลงลังอัตโนมัติ (Smart Parcel Sorter & Batch Counter)",
    summary:
      "จำลองระบบคัดแยกกล่องพัสดุ 3 ขนาด (S/M/L) บนสายพานด้วยเซนเซอร์ Ultrasonic พร้อมนับจำนวนกล่องลงลังครบ 4 ชิ้นแล้วหยุดรอกดส่งลังและสรุปยอดสะสมตลอดวัน",
    components: [
      "Arduino Uno R3",
      "Ultrasonic HC-SR04",
      "LED ขนาด 3 สี (S/M/L)",
      "LED นับลัง x4 ดวง",
      "Push Button x2 (BTN_MODE, BTN_DISPATCH)",
      "Piezo Buzzer x1",
    ],
    skills: [
      "3-Mode Conveyor State Machine",
      "Sensor Averaging + Size Classification",
      "Anti-Double-Count while Wait + Batch Lock",
    ],
    requirements: [
      "ปุ่ม BTN_MODE สลับ 3 โหมด: AUTO_SCAN (สแกนคัดแยก), SUMMARY (พิมพ์ยอดสะสมแยกขนาด S, M, L และยอดรวมทั้งหมดออก Serial Monitor), MAINTENANCE (หยุดสายพานกะพริบไฟช้า)",
      "ใน AUTO_SCAN เมื่อพบกล่อง (< 90 cm): ใช้ for Loop อ่านค่าเฉลี่ย 3 ครั้งแล้วจำแนกขนาด (< 30 cm = Size L, 30-59 cm = Size M, 60-89 cm = Size S) เปิด LED สีประจำขนาด + เสียงแยกโทน + นับลงลัง (batchCount++)",
      "หลังคัดแยกแล้ว ใช้ while Loop รอจนกว่ากล่องจะผ่านพ้นเซนเซอร์ (>= 95 cm) เพื่อป้องกันการนับกล่องเดิมซ้ำ (โดยสามารถกด BTN_MODE ออกจาก Loop ได้เสมอ)",
      "ใช้ for Loop ติดไฟ LED นับลัง 1-4 ดวง เมื่อครบ 4 กล่องให้ล็อกสายพานเข้า while Loop แจ้งเตือนลังเต็มจนกว่าจะกด BTN_DISPATCH เพื่อปล่อยลังและรีเซ็ตลังใหม่เป็น 0 (ยอดสะสมใน SUMMARY ต้องยังอยู่ครบ)",
    ],
  },
];

function parseExamGateMeta(record) {
  const defaultMeta = {
    isOpen: false,
    openedAt: null,
    closedAt: null,
    updatedBy: null,
  };
  if (!record) return defaultMeta;

  if (record.customDescription) {
    try {
      const parsed = JSON.parse(record.customDescription);
      if (parsed && typeof parsed === "object") {
        return {
          isOpen: Boolean(parsed.isOpen),
          openedAt: parsed.openedAt || null,
          closedAt: parsed.closedAt || null,
          updatedBy: parsed.updatedBy || null,
        };
      }
    } catch {
      // Fallback to workType check below
    }
  }

  return {
    isOpen: record.workType === "open",
    openedAt: null,
    closedAt: null,
    updatedBy: null,
  };
}

module.exports = {
  IOT_MIDTERM_COURSE_ID,
  IOT_MIDTERM_GATE_ASSIGNMENT_ID,
  IOT_MIDTERM_PROBLEMS,
  parseExamGateMeta,
};
