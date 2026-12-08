const { getMidtermReviewBank } = require("./midtermAnswerBank");

const SUPPORTED_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.1-pro",
  "gemini-2.5-flash",
  "gemini-2.5-pro",
];
const MODEL_NAME_PATTERN = /^[a-zA-Z0-9._-]{3,80}$/;

function sanitizeModelName(model) {
  const cleaned = String(model || "")
    .trim()
    .replace(/^models\//i, "")
    .trim();
  return MODEL_NAME_PATTERN.test(cleaned) ? cleaned : "";
}

const DEFAULT_MODEL =
  sanitizeModelName(process.env.GEMINI_MODEL) || "gemini-3.5-flash-lite";

function normalizeNameText(text) {
  return String(text || "")
    .replace(/^(นาย|นางสาว|นาง|ว่าที่ร้อยตรี|ด\.ช\.|ด\.ญ\.)\s*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function buildBuiltInRubricText(courseId) {
  const bank = getMidtermReviewBank(courseId);
  if (!bank) return "";

  if (courseId === "31901-2007") {
    const lines = [
      `รายวิชา: ${bank.courseName} (${bank.courseCode}) ระดับชั้น ${bank.classroom}`,
      "โครงสร้างคะแนน: แบ่งเป็น 2 ส่วน (ส่วนที่ 1 เต็ม 20 คะแนน, ส่วนที่ 2 เต็ม 20 คะแนน) และคะแนนสุทธิกลางภาคเต็ม 20 คะแนน = ค่าเฉลี่ย (ส่วนที่ 1 + ส่วนที่ 2) / 2",
      "",
      "=== ส่วนที่ 1: การออกแบบโครงสร้างฐานข้อมูล (คะแนนเต็ม 20 จากคะแนนดิบ 24) ===",
      "1.1 ตารางทั้ง 4 ตาราง (ตารางละ 4 คะแนน ฟิลด์ละ 1 คะแนน = 16 คะแนน):",
    ];

    bank.part1.schemaTables.forEach((tbl) => {
      lines.push(`- ${tbl.label}`);
      tbl.columns.forEach((col) => {
        lines.push(
          `  * ${col.field} | ${col.dataType} | ${col.constraints} | เกณฑ์: ${col.note}`,
        );
      });
    });

    lines.push("1.2 เส้นความสัมพันธ์ข้ามตาราง (4 คะแนน):");
    bank.part1.relationships.forEach((rel) => {
      lines.push(
        `  * เส้นที่ ${rel.order}: ${rel.pkSide} --(${rel.cardinality})--> ${rel.fkSide}`,
      );
    });

    lines.push("1.3 คำถามวิเคราะห์การออกแบบฐานข้อมูล (2 ข้อ ข้อละ 2 คะแนน = 4 คะแนน):");
    bank.part1.analysisQuestions.forEach((q) => {
      lines.push(
        `  * ข้อ ${q.order} (${q.points} คะแนน): ${q.prompt}\n    แนวคำตอบ: ${q.answerPoints.join(" / ")}\n    เกณฑ์: ${q.rubric}`,
      );
    });

    lines.push(
      "",
      "=== ส่วนที่ 2: การเขียนคำสั่ง SQL (คะแนนเต็ม 20 จากคะแนนดิบ 36 — นักศึกษาเลือกทำหรือทำรวมแล้วปัดเพดานที่ 20) ===",
    );
    bank.part2.questions.forEach((q) => {
      lines.push(
        `  * ข้อ ${q.order} (${q.points} คะแนน): ${q.prompt}\n    คำสั่งเฉลย: ${q.code.replace(/\n/g, " ")}\n    ผลลัพธ์คาดหวัง: ${q.result}\n    เกณฑ์: ${q.rubric}`,
      );
    });

    return lines.join("\n");
  }

  if (courseId === "31901-2012") {
    const lines = [
      `รายวิชา: ${bank.courseName} (${bank.courseCode}) ระดับชั้น ${bank.classroom}`,
      "โครงสร้างคะแนน: แบ่งเป็น 2 ส่วน (ส่วนที่ 1 เต็ม 20 คะแนน, ส่วนที่ 2 เต็ม 20 คะแนน) และคะแนนสุทธิกลางภาคเต็ม 20 คะแนน = ค่าเฉลี่ย (ส่วนที่ 1 + ส่วนที่ 2) / 2",
      "",
      "=== ส่วนที่ 1: ทฤษฎีและการตรวจสอบคุณภาพข้อมูล (คะแนนเต็ม 20 จากคะแนนดิบ 26) ===",
      "1.1 ทฤษฎีข้อที่ 1-5 (รวม 14 คะแนน):",
    ];

    bank.part1.theoryQuestions.forEach((q) => {
      lines.push(
        `  * ข้อ ${q.order} (${q.points} คะแนน): ${q.prompt}\n    แนวคำตอบ: ${q.answerPoints.join(" / ")}\n    เกณฑ์: ${q.rubric}`,
      );
    });

    const cs6 = bank.part1.caseStudyTable;
    lines.push(`1.2 กรณีศึกษาข้อที่ ${cs6.order} (${cs6.points} คะแนน): ${cs6.title} [เกณฑ์: ${cs6.rubric}]`);
    cs6.rows.forEach((r) => {
      lines.push(`  * ${r.order}) ${r.location} -> ${r.issue} -> แก้ไข: ${r.solution}`);
    });

    const cs7 = bank.part1.caseStudyInsight;
    lines.push(
      `1.3 กรณีศึกษาข้อที่ ${cs7.order} (${cs7.points} คะแนน): ${cs7.title}`,
      `  * Insight: ${cs7.insight}`,
      `  * Recommendations: ${cs7.recommendations.join(" / ")}`,
      `  * เกณฑ์: ${cs7.rubric}`,
      "",
      "=== ส่วนที่ 2: การเขียนสูตรและคำสั่ง Excel (คะแนนเต็ม 20 จากคะแนนดิบ 36 — นักศึกษาเลือกทำหรือทำรวมแล้วปัดเพดานที่ 20) ===",
    );

    bank.part2.questions.forEach((q) => {
      lines.push(
        `  * ข้อ ${q.order} (${q.points} คะแนน): ${q.prompt}\n    สูตรเฉลย: ${q.code.replace(/\n/g, " | ")}\n    ผลลัพธ์: ${q.result}\n    เกณฑ์: ${q.rubric}`,
      );
    });

    return lines.join("\n");
  }

  return "";
}

function matchStudentFromRoster(roster, detectedId, detectedName, filename) {
  if (!Array.isArray(roster) || roster.length === 0) return null;

  const cleanId = String(detectedId || "").trim();
  const digitsId = cleanId.replace(/\D/g, "");
  const cleanFile = String(filename || "");
  const cleanFileLower = cleanFile.toLowerCase();

  // 1. Exact ID match
  if (cleanId) {
    const exact = roster.find(
      (s) => String(s.studentId || "").trim().toLowerCase() === cleanId.toLowerCase(),
    );
    if (exact) {
      return {
        studentId: exact.studentId,
        name: exact.name,
        classroom: exact.classroom || "",
        matchedBy: "studentId_exact",
      };
    }
  }

  // 2. Digit-extracted ID match (when OCR/handwriting wraps spaces or prefix)
  if (digitsId.length >= 4) {
    const byDigits = roster.find((s) => {
      const sDigits = String(s.studentId || "").replace(/\D/g, "");
      return sDigits && (sDigits === digitsId || digitsId.includes(sDigits));
    });
    if (byDigits) {
      return {
        studentId: byDigits.studentId,
        name: byDigits.name,
        classroom: byDigits.classroom || "",
        matchedBy: "studentId_digits",
      };
    }
  }

  // 3. Filename contains studentId
  if (cleanFileLower) {
    const byFile = roster.find((s) => {
      const sId = String(s.studentId || "").trim().toLowerCase();
      return sId.length >= 4 && cleanFileLower.includes(sId);
    });
    if (byFile) {
      return {
        studentId: byFile.studentId,
        name: byFile.name,
        classroom: byFile.classroom || "",
        matchedBy: "filename_id",
      };
    }
  }

  // 4. Name matching (exact or token overlap)
  const targetName = normalizeNameText(detectedName);
  if (targetName.length >= 2) {
    const exactName = roster.find(
      (s) => normalizeNameText(s.name) === targetName,
    );
    if (exactName) {
      return {
        studentId: exactName.studentId,
        name: exactName.name,
        classroom: exactName.classroom || "",
        matchedBy: "name_exact",
      };
    }

    const tokens = targetName.split(" ").filter((t) => t.length >= 2);
    if (tokens.length > 0) {
      const partial = roster.find((s) => {
        const sNorm = normalizeNameText(s.name);
        if (!sNorm) return false;
        if (sNorm.includes(targetName) || targetName.includes(sNorm)) return true;
        return tokens.length >= 2 && tokens.every((t) => sNorm.includes(t));
      });
      if (partial) {
        return {
          studentId: partial.studentId,
          name: partial.name,
          classroom: partial.classroom || "",
          matchedBy: "name_partial",
        };
      }
    }
  }

  return null;
}

function extractJsonFromText(rawText) {
  const trimmed = String(rawText || "").trim();
  if (!trimmed) {
    throw new Error("AI ไม่ได้ส่งข้อความผลลัพธ์กลับมา");
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("รูปแบบผลลัพธ์จาก AI ไม่ใช่ JSON ที่ถูกต้อง");
  }
}

function clampScore(val, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 0;
  return Math.min(max, Math.max(0, Math.round(num * 10) / 10));
}

function normalizeAiGradeResult(parsed, { mode, maxScore = 20 } = {}) {
  const isTwoPart = mode === "31901-2007" || mode === "31901-2012";
  const effectiveMax = isTwoPart ? 20 : Math.max(1, Number(maxScore) || 20);

  const items = Array.isArray(parsed?.items)
    ? parsed.items.map((it, idx) => {
        const itemMax = Math.max(0, Number(it?.maxScore) || 0);
        const earned =
          itemMax > 0
            ? clampScore(it?.earnedScore, itemMax)
            : Math.max(0, Math.round((Number(it?.earnedScore) || 0) * 10) / 10);
        const validStatuses = ["correct", "partial", "wrong", "blank"];
        const status = validStatuses.includes(it?.status)
          ? it.status
          : earned <= 0
            ? "wrong"
            : itemMax > 0 && earned >= itemMax
              ? "correct"
              : "partial";
        return {
          part: String(it?.part || (isTwoPart ? "ส่วนที่ 1" : "ข้อสอบ")),
          questionNo: String(it?.questionNo || idx + 1),
          topic: String(it?.topic || `ข้อที่ ${idx + 1}`),
          studentAnswerSummary: String(it?.studentAnswerSummary || "-"),
          earnedScore: earned,
          maxScore: itemMax,
          status,
          reason: String(it?.reason || "-"),
        };
      })
    : [];

  let part1Score = null;
  let part2Score = null;
  let finalScore = 0;

  if (isTwoPart) {
    part1Score = clampScore(parsed?.part1Score, 20);
    part2Score = clampScore(parsed?.part2Score, 20);
    finalScore = clampScore((part1Score + part2Score) / 2, 20);
  } else {
    finalScore = clampScore(parsed?.finalScore, effectiveMax);
  }

  const conf = ["high", "medium", "low"].includes(parsed?.matchConfidence)
    ? parsed.matchConfidence
    : "medium";

  return {
    isTwoPart,
    maxScore: effectiveMax,
    detectedStudentId: String(parsed?.detectedStudentId || "").trim(),
    detectedStudentName: String(parsed?.detectedStudentName || "").trim(),
    matchConfidence: conf,
    part1Score,
    part2Score,
    finalScore,
    overallFeedback: String(parsed?.overallFeedback || "").trim(),
    handwritingWarning: String(parsed?.handwritingWarning || "").trim(),
    items,
  };
}

function buildStrictnessText(strictness) {
  if (strictness === "lenient") {
    return "ระดับความเข้มงวด: อนุโลมเน้นเข้าใจหลักการ หากนักศึกษาสะกดคำสั่ง/ชื่อฟังก์ชันคลาดเคลื่อนเล็กน้อยหรือเขียนลายมือพออ่านเจตนาได้ว่าเข้าใจถูกต้อง ให้คะแนนบางส่วนหรือเต็มตามความเหมาะสม";
  }
  if (strictness === "strict") {
    return "ระดับความเข้มงวด: เข้มงวดตามไวยากรณ์และโครงสร้างคำตอบ ต้องระบุคำสำคัญ ไวยากรณ์ SQL/Excel หรือเงื่อนไขให้ครบถ้วนจึงจะได้คะแนนเต็ม";
  }
  return "ระดับความเข้มงวด: มาตรฐานตามเกณฑ์ตรวจ ยึดความถูกต้องเชิงหลักการและไวยากรณ์หลัก หากถูกบางส่วนให้แบ่งคะแนนตามสัดส่วน";
}

function extractSuggestedReplacementModel(errBodyText) {
  const text = String(errBodyText || "");
  const explicitMatch = text.match(/use\s+models\/([a-zA-Z0-9._-]+)/i);
  if (explicitMatch) {
    return sanitizeModelName(explicitMatch[1]);
  }
  if (/update your code|instead/i.test(text)) {
    const fallbackMatch = text.match(/models\/(gemini-[a-zA-Z0-9._-]+)/i);
    if (fallbackMatch) {
      return sanitizeModelName(fallbackMatch[1]);
    }
  }
  return "";
}

async function listAvailableGeminiModels(apiKey) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, { method: "GET" });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(mapGeminiHttpError(response.status, errText));
  }

  const data = await response.json().catch(() => ({}));
  const rawModels = Array.isArray(data?.models) ? data.models : [];
  const filtered = [];
  const seen = new Set();

  for (const m of rawModels) {
    const name = String(m?.name || "");
    const methods = Array.isArray(m?.supportedGenerationMethods)
      ? m.supportedGenerationMethods
      : [];
    if (!name.startsWith("models/gemini-")) continue;
    if (!methods.includes("generateContent")) continue;
    if (/(embedding|imagen|veo|tts|live|aqa)/i.test(name)) continue;
    const clean = sanitizeModelName(name);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    filtered.push(clean);
  }

  const rankModel = (id) => {
    if (id === "gemini-3.5-flash-lite") return 0;
    if (id === "gemini-3.6-flash") return 1;
    if (id.startsWith("gemini-3.")) return 2;
    return 3;
  };
  filtered.sort((a, b) => rankModel(a) - rankModel(b) || a.localeCompare(b));

  return {
    models: filtered.length > 0 ? filtered : [...SUPPORTED_MODELS],
    source: "live",
  };
}

function mapGeminiHttpError(status, errBodyText) {
  if (status === 400) {
    return "คำขอไม่ถูกต้อง (ไฟล์ PDF อาจเสียหาย หรือคีย์/โมเดลไม่รองรับคำขอนี้)";
  }
  if (status === 401 || status === 403) {
    return "GEMINI_API_KEY ไม่ถูกต้อง หมดอายุ หรือไม่มีสิทธิ์เรียกใช้ Gemini API";
  }
  if (status === 429) {
    return "เกินโควตาคำขอของ Gemini API ชั่วคราว (Rate Limit) กรุณารอสักครู่แล้วกดตรวจใหม่";
  }
  if (status >= 500) {
    return "เซิร์ฟเวอร์ Google Gemini ขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง";
  }
  return `Gemini API ตอบกลับสถานะ ${status}: ${errBodyText.slice(0, 180)}`;
}

async function gradeExamPdfWithGemini({
  apiKey,
  model,
  mode,
  examFile,
  answerKeyFile = null,
  customTitle = "",
  customMaxScore = 20,
  customRubricText = "",
  strictness = "standard",
  extraInstruction = "",
  roster = [],
}) {
  const safeModel = sanitizeModelName(model) || DEFAULT_MODEL;
  const isTwoPart = mode === "31901-2007" || mode === "31901-2012";
  const builtInRubric = isTwoPart ? buildBuiltInRubricText(mode) : "";

  const rosterHint =
    Array.isArray(roster) && roster.length > 0
      ? roster
          .slice(0, 80)
          .map((s) => `${s.studentId} : ${s.name}${s.classroom ? ` (${s.classroom})` : ""}`)
          .join("\n")
      : "ไม่มีรายชื่อในระบบ — ให้อ่านรหัสนักศึกษาและชื่อจากหัวกระดาษคำตอบโดยตรง";

  const rubricSection = isTwoPart
    ? builtInRubric
    : [
        `ชื่อชุดข้อสอบ: ${customTitle || "ข้อสอบทั่วไป"}`,
        `คะแนนเต็มทั้งหมด: ${Number(customMaxScore) || 20} คะแนน`,
        customRubricText
          ? `เฉลยและเกณฑ์การให้คะแนนที่ครูกำหนด:\n${customRubricText}`
          : "เฉลยอ้างอิง: ให้ดูจากไฟล์เฉลยที่แนบมา หรือประเมินตามความถูกต้องทางวิชาการของโจทย์ในข้อสอบ",
      ].join("\n\n");

  const scoreSchemaHint = isTwoPart
    ? `"part1Score": number (คะแนนส่วนที่ 1 เต็ม 20), "part2Score": number (คะแนนส่วนที่ 2 เต็ม 20), "finalScore": number (ค่าเฉลี่ย (part1Score + part2Score)/2 เต็ม 20)`
    : `"part1Score": null, "part2Score": null, "finalScore": number (คะแนนรวมเต็ม ${Number(customMaxScore) || 20})`;

  const promptText = [
    "คุณคือผู้ช่วยตรวจข้อสอบมืออาชีพที่มีความเชี่ยวชาญในการอ่านไฟล์ PDF ข้อสอบลายมือภาษาไทย/อังกฤษ สัญลักษณ์สูตร และโค้ดจากภาพสแกน",
    "",
    "ภารกิจของคุณ:",
    "1) อ่านหัวกระดาษคำตอบทุกหน้าของไฟล์ PDF เพื่อระบุ 'รหัสนักศึกษา' และ 'ชื่อ-นามสกุล' แล้วเทียบกับรายชื่อในห้องด้านล่าง",
    "2) ตรวจคำตอบของนักศึกษาทุกข้อในไฟล์ PDF เทียบกับเฉลยและเกณฑ์การให้คะแนน",
    "3) หากข้อไหนนักศึกษาไม่ได้เขียนตอบหรือเว้นว่าง ให้ระบุ status เป็น \"blank\" และให้ 0 คะแนน",
    "4) หากหน้าไหนภาพไม่ชัดหรือลายมืออ่านไม่ออก ให้ระบุข้อสังเกตใน handwritingWarning ด้วย",
    "5) ใช้ภาษาไทยล้วนในการอธิบายเหตุผลและข้อเสนอแนะ (ห้ามใส่อิโมจิเด็ดขาด)",
    "",
    buildStrictnessText(strictness),
    extraInstruction ? `คำสั่งเพิ่มเติมจากครูผู้สอน: ${extraInstruction}` : "",
    "",
    "=== รายชื่อนักศึกษาในห้อง (สำหรับช่วยจับคู่รหัสและชื่อ) ===",
    rosterHint,
    "",
    "=== เฉลยและเกณฑ์การให้คะแนนอ้างอิง ===",
    rubricSection,
    "",
    "=== รูปแบบ JSON ที่ต้องตอบกลับเท่านั้น (ห้ามอธิบายนอก JSON) ===",
    `{
  "detectedStudentId": "รหัสนักศึกษาที่อ่านได้จากกระดาษ (ถ้าไม่พบให้ใส่ค่าว่าง)",
  "detectedStudentName": "ชื่อ-นามสกุลที่อ่านได้จากกระดาษ (ถ้าไม่พบให้ใส่ค่าว่าง)",
  "matchConfidence": "high | medium | low",
  ${scoreSchemaHint},
  "overallFeedback": "ข้อเสนอแนะภาพรวมถึงนักศึกษาแบบกระชับภาษาไทย 1-3 ประโยค",
  "handwritingWarning": "คำเตือนหากลายมืออ่านยาก ภาพเบลอ หรือขาดหน้า (ถ้าไม่มีให้ใส่ค่าว่าง)",
  "items": [
    {
      "part": "ส่วนที่ 1 หรือ ส่วนที่ 2 หรือ หมวดข้อสอบ",
      "questionNo": "เลขข้อหรือชื่อตาราง เช่น 1.1 customers, วิเคราะห์ข้อ 1, ข้อ 4",
      "topic": "สรุปหัวข้อคำถามสั้นๆ",
      "studentAnswerSummary": "ถอดความคำตอบที่นักศึกษาเขียนมาอย่างกระชับ (หากไม่ตอบให้ระบุว่า ไม่ได้ตอบ)",
      "earnedScore": 0,
      "maxScore": 2,
      "status": "correct | partial | wrong | blank",
      "reason": "เหตุผลการให้คะแนนหรือจุดที่ขาดหายภาษาไทย"
    }
  ]
}`,
  ]
    .filter(Boolean)
    .join("\n");

  const parts = [];
  if (answerKeyFile && answerKeyFile.buffer) {
    const akMime = String(answerKeyFile.mimetype || "");
    if (akMime.startsWith("text/") || answerKeyFile.originalname?.endsWith(".txt")) {
      parts.push({
        text: `=== เนื้อหาไฟล์เฉลยอ้างอิงจากครู ===\n${answerKeyFile.buffer.toString("utf8")}`,
      });
    } else {
      parts.push({
        text: "ไฟล์ด้านล่างนี้คือ 'ไฟล์เฉลย/เกณฑ์ตรวจอ้างอิง' ของครู:",
      });
      parts.push({
        inline_data: {
          mime_type: akMime || "application/pdf",
          data: answerKeyFile.buffer.toString("base64"),
        },
      });
    }
  }

  parts.push({
    text: `ไฟล์ด้านล่างนี้คือ 'กระดาษคำตอบของนักศึกษา' (ชื่อไฟล์: ${examFile.originalname || "exam.pdf"}):`,
  });
  parts.push({
    inline_data: {
      mime_type: examFile.mimetype || "application/pdf",
      data: examFile.buffer.toString("base64"),
    },
  });
  parts.push({ text: promptText });

  const requestModel = async (targetModel) => {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
    });
    const errText = res.ok ? "" : await res.text().catch(() => "");
    return { res, errText };
  };

  let usedModel = safeModel;
  let { res: response, errText } = await requestModel(usedModel);

  if (!response.ok && response.status === 404) {
    const fallbackModel =
      extractSuggestedReplacementModel(errText) ||
      (safeModel !== DEFAULT_MODEL ? DEFAULT_MODEL : "");
    if (fallbackModel && fallbackModel !== safeModel) {
      usedModel = fallbackModel;
      ({ res: response, errText } = await requestModel(usedModel));
    }
  }

  if (!response.ok) {
    throw new Error(mapGeminiHttpError(response.status, errText));
  }

  const payload = await response.json();
  const textParts = payload?.candidates?.[0]?.content?.parts || [];
  const rawText = textParts.map((p) => p?.text || "").join("\n").trim();

  if (!rawText) {
    const blockReason = payload?.candidates?.[0]?.finishReason || "EMPTY";
    throw new Error(`AI ไม่สามารถประมวลผลไฟล์นี้ได้ (สาเหตุ: ${blockReason})`);
  }

  const parsed = extractJsonFromText(rawText);
  const result = normalizeAiGradeResult(parsed, {
    mode,
    maxScore: customMaxScore,
  });

  const matchedStudent = matchStudentFromRoster(
    roster,
    result.detectedStudentId,
    result.detectedStudentName,
    examFile.originalname,
  );

  return {
    result,
    matchedStudent,
    modelUsed: usedModel,
  };
}

module.exports = {
  SUPPORTED_MODELS,
  DEFAULT_MODEL,
  sanitizeModelName,
  extractSuggestedReplacementModel,
  listAvailableGeminiModels,
  buildBuiltInRubricText,
  matchStudentFromRoster,
  extractJsonFromText,
  normalizeAiGradeResult,
  gradeExamPdfWithGemini,
};
