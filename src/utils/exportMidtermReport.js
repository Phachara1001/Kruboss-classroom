// Official Midterm Score Report Generator (DOCX + PDF)
// Uses TH SarabunPSK typography matching formal Thai academic documents.

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipBytes(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  const now = new Date();
  const dosTime =
    ((now.getHours() & 0x1f) << 11) |
    ((now.getMinutes() & 0x3f) << 5) |
    ((now.getSeconds() >> 1) & 0x1f);
  const dosDate =
    (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) |
    (((now.getMonth() + 1) & 0x0f) << 5) |
    (now.getDate() & 0x1f);

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes =
      typeof file.content === "string"
        ? encoder.encode(file.content)
        : file.content;
    const crc = crc32(dataBytes);

    // Local file header (30 bytes + filename)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lhv = new DataView(lh.buffer);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true); // version needed 2.0
    lhv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lhv.setUint16(8, 0, true); // compression: 0 (store)
    lhv.setUint16(10, dosTime, true);
    lhv.setUint16(12, dosDate, true);
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, dataBytes.length, true);
    lhv.setUint32(22, dataBytes.length, true);
    lhv.setUint16(26, nameBytes.length, true);
    lhv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, dataBytes);

    // Central directory header (46 bytes + filename)
    const ch = new Uint8Array(46 + nameBytes.length);
    const chv = new DataView(ch.buffer);
    chv.setUint32(0, 0x02014b50, true);
    chv.setUint16(4, 20, true); // version made by
    chv.setUint16(6, 20, true); // version needed
    chv.setUint16(8, 0x0800, true);
    chv.setUint16(10, 0, true);
    chv.setUint16(12, dosTime, true);
    chv.setUint16(14, dosDate, true);
    chv.setUint32(16, crc, true);
    chv.setUint32(20, dataBytes.length, true);
    chv.setUint32(24, dataBytes.length, true);
    chv.setUint16(28, nameBytes.length, true);
    chv.setUint16(30, 0, true);
    chv.setUint16(32, 0, true);
    chv.setUint16(34, 0, true);
    chv.setUint16(36, 0, true);
    chv.setUint32(38, 0, true);
    chv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);

    centralParts.push(ch);
    offset += lh.length + dataBytes.length;
  }

  let cdSize = 0;
  for (const part of centralParts) cdSize += part.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + cdSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let ptr = 0;
  for (const p of localParts) {
    out.set(p, ptr);
    ptr += p.length;
  }
  for (const p of centralParts) {
    out.set(p, ptr);
    ptr += p.length;
  }
  out.set(eocd, ptr);
  return out;
}

function escXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeRun(text, { sz = 28, bold = false, color = "" } = {}) {
  const t = String(text ?? "");
  const preserve = /^\s|\s$/.test(t) ? ' xml:space="preserve"' : "";
  const bXml = bold ? "<w:b/><w:bCs/>" : "";
  const cXml = color ? `<w:color w:val="${color}"/>` : "";
  return `<w:r><w:rPr><w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK" w:hint="cs"/>${bXml}${cXml}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t${preserve}>${escXml(t)}</w:t></w:r>`;
}

function makePara(
  runsXml,
  { jc = "", before = 0, after = 40, line = 240, pBdrBottom = false } = {},
) {
  const jcXml = jc ? `<w:jc w:val="${jc}"/>` : "";
  const bdrXml = pBdrBottom
    ? '<w:pBdr><w:bottom w:val="double" w:sz="6" w:space="4" w:color="1E293B"/></w:pBdr>'
    : "";
  const spXml = `<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>`;
  return `<w:p><w:pPr>${bdrXml}${spXml}${jcXml}<w:rPr><w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:pPr>${runsXml}</w:p>`;
}

function makeCell(
  innerXml,
  widthDxa,
  {
    fill = "",
    vAlign = "center",
    marginTop = 70,
    marginBottom = 70,
    marginLeft = 100,
    marginRight = 100,
    gridSpan = 1,
  } = {},
) {
  const spanXml = gridSpan > 1 ? `<w:gridSpan w:val="${gridSpan}"/>` : "";
  const shdXml = fill
    ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>`
    : "";
  const vaXml = vAlign ? `<w:vAlign w:val="${vAlign}"/>` : "";
  return `<w:tc><w:tcPr><w:tcW w:w="${widthDxa}" w:type="dxa"/>${spanXml}${shdXml}<w:tcMar><w:top w:w="${marginTop}" w:type="dxa"/><w:bottom w:w="${marginBottom}" w:type="dxa"/><w:left w:w="${marginLeft}" w:type="dxa"/><w:right w:w="${marginRight}" w:type="dxa"/></w:tcMar>${vaXml}</w:tcPr>${innerXml}</w:tc>`;
}

function normalizeMeta(reportData = {}) {
  const schoolName =
    reportData.schoolName?.trim() ||
    "................................................................";
  const departmentName =
    reportData.departmentName?.trim() || "แผนกวิชาเทคโนโลยีสารสนเทศ";
  const academicTerm =
    reportData.academicTerm?.trim() || "ภาคเรียนที่ 2 ปีการศึกษา 2569";
  const courseCode = reportData.courseCode?.trim() || "21901-2007";
  const courseName =
    reportData.courseName?.trim() || "เทคโนโลยีระบบสมองกลฝังตัวและไอโอที";
  const classroom = reportData.classroom?.trim() || "ปวช.3/2";
  const maxScore = Number(reportData.maxScore || 20);
  const documentDate =
    reportData.documentDate?.trim() ||
    ".......... / ............................ / ..............";
  const docTitle =
    reportData.docTitle?.trim() || "แบบบันทึกผลคะแนนสอบกลางภาคปฏิบัติ";
  const instructorName = reportData.instructorName?.trim() || "";
  const instructorPosition =
    reportData.instructorPosition?.trim() || "ครูผู้สอน";
  const subjectTeacherName = reportData.subjectTeacherName?.trim() || "";
  const subjectTeacherPosition =
    reportData.subjectTeacherPosition?.trim() || "ครูประจำวิชา";
  const rows = Array.isArray(reportData.rows) ? reportData.rows : [];
  const stats = reportData.stats || {
    totalCount: rows.length,
    gradedCount: 0,
    avg: "0.0",
    max: "0",
    min: "0",
  };

  return {
    schoolName,
    departmentName,
    academicTerm,
    courseCode,
    courseName,
    classroom,
    maxScore,
    documentDate,
    docTitle,
    instructorName,
    instructorPosition,
    subjectTeacherName,
    subjectTeacherPosition,
    rows,
    stats,
  };
}

export function buildDocxBytes(reportData) {
  const m = normalizeMeta(reportData);

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK"/>
        <w:sz w:val="28"/>
        <w:szCs w:val="28"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:before="0" w:after="40" w:line="240" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:rPr>
      <w:rFonts w:ascii="TH SarabunPSK" w:hAnsi="TH SarabunPSK" w:cs="TH SarabunPSK"/>
      <w:sz w:val="28"/>
      <w:szCs w:val="28"/>
    </w:rPr>
  </w:style>
  <w:style w:type="table" w:styleId="TableGrid">
    <w:name w:val="Table Grid"/>
    <w:tblPr>
      <w:tblBorders>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        <w:left w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        <w:right w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="334155"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="334155"/>
      </w:tblBorders>
    </w:tblPr>
  </w:style>
</w:styles>`;

  // ==========================================
  // PAGE 1: ใบจ่าหน้าและส่วนลงนามรับรอง
  // ==========================================
  const parts = [];
  parts.push(
    makePara(
      makeRun("เอกสารบันทึกผลคะแนนสอบกลางภาค", { sz: 24, color: "475569" }),
      {
        jc: "right",
        after: 120,
      },
    ),
  );
  parts.push(
    makePara(makeRun(m.docTitle, { sz: 44, bold: true, color: "0F172A" }), {
      jc: "center",
      before: 240,
      after: 60,
    }),
  );
  parts.push(
    makePara(
      makeRun(m.schoolName, {
        sz: 34,
        bold: true,
        color: "1E293B",
      }),
      { jc: "center", after: 30 },
    ),
  );
  parts.push(
    makePara(
      makeRun(m.departmentName, {
        sz: 32,
        bold: true,
        color: "1E293B",
      }),
      { jc: "center", after: 30 },
    ),
  );
  parts.push(
    makePara(
      makeRun(m.academicTerm, { sz: 30, bold: false, color: "334155" }),
      {
        jc: "center",
        after: 180,
        pBdrBottom: true,
      },
    ),
  );
  parts.push(makePara(makeRun("", { sz: 24 }), { after: 120 }));

  // Cover Page Exam Information & Statistics Summary Table (9638 dxa total)
  const coverInfoRow = (label, value, isBoldVal = false) => {
    const pLabel = makePara(makeRun(label, { sz: 28, bold: true, color: "1E293B" }), {
      after: 0,
    });
    const pVal = makePara(
      makeRun(value, { sz: 28, bold: isBoldVal, color: "0F172A" }),
      { after: 0 },
    );
    return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${makeCell(pLabel, 3100, {
      fill: "F1F5F9",
      marginTop: 100,
      marginBottom: 100,
      marginLeft: 140,
      marginRight: 140,
    })}${makeCell(pVal, 6538, {
      marginTop: 100,
      marginBottom: 100,
      marginLeft: 140,
      marginRight: 140,
    })}</w:tr>`;
  };

  const coverInfoTableXml = `<w:tbl>
    <w:tblPr>
      <w:tblStyle w:val="TableGrid"/>
      <w:tblW w:w="9638" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="475569"/>
        <w:left w:val="single" w:sz="6" w:space="0" w:color="475569"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="475569"/>
        <w:right w:val="single" w:sz="6" w:space="0" w:color="475569"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="3100"/><w:gridCol w:w="6538"/></w:tblGrid>
    ${coverInfoRow("รายวิชา", m.courseName)}
    ${coverInfoRow("รหัสวิชา", m.courseCode)}
    ${coverInfoRow("ระดับชั้น / กลุ่มเรียน", m.classroom)}
    ${coverInfoRow("รูปแบบการสอบ", "สอบปฏิบัติบน Tinkercad Circuits (เลือกทำอิสระ 10 ข้อ 4 ระดับความท้าทาย)")}
    ${coverInfoRow("เกณฑ์คะแนนเต็ม", `${m.maxScore} คะแนน (คิดคะแนนรวมสูงสุดไม่เกิน ${m.maxScore} คะแนน)`)}
    ${coverInfoRow("วันที่ออกเอกสาร", m.documentDate)}
    ${coverInfoRow("จำนวนนักศึกษาทั้งหมด", `${m.stats.totalCount} คน (ประเมินผลแล้ว ${m.stats.gradedCount} คน)`)}
    ${coverInfoRow("สรุปสถิติคะแนนสอบ", `คะแนนเฉลี่ย ${m.stats.avg} คะแนน   |   สูงสุด ${m.stats.max} คะแนน   |   ต่ำสุด ${m.stats.min} คะแนน`, true)}
  </w:tbl>`;
  parts.push(coverInfoTableXml);

  // Certification & Dual Signature Block on Page 1
  parts.push(
    makePara(
      makeRun(
        "ขอรับรองว่าผลการประเมินคะแนนสอบกลางภาคปฏิบัติตามรายละเอียดในตารางหน้าถัดไป เป็นความจริงและถูกต้องตามเกณฑ์การวัดผลประเมินผลทุกประการ",
        { sz: 28, color: "334155" },
      ),
      { jc: "center", before: 300, after: 220, line: 280 },
    ),
  );

  const makeSignColumn = (roleLabel, nameVal, posVal) => {
    const line1 = makePara(
      makeRun(
        `ลงชื่อ ............................................................ ${roleLabel}`,
        { sz: 28 },
      ),
      { jc: "center", after: 60 },
    );
    const displayName = nameVal
      ? `( ${nameVal} )`
      : "( ................................................................ )";
    const line2 = makePara(
      makeRun(displayName, { sz: 28, bold: Boolean(nameVal) }),
      {
        jc: "center",
        after: 40,
      },
    );
    const displayPos = posVal
      ? `ตำแหน่ง ${posVal}`
      : "ตำแหน่ง ........................................................";
    const line3 = makePara(makeRun(displayPos, { sz: 26 }), {
      jc: "center",
      after: 40,
    });
    const line4 = makePara(
      makeRun(
        "วันที่ ............ / .............................. / ................",
        { sz: 26 },
      ),
      { jc: "center", after: 20 },
    );
    return line1 + line2 + line3 + line4;
  };

  const sigTableXml = `<w:tbl>
    <w:tblPr>
      <w:tblW w:w="9638" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid><w:gridCol w:w="4819"/><w:gridCol w:w="4819"/></w:tblGrid>
    <w:tr><w:trPr><w:cantSplit/></w:trPr>
      ${makeCell(makeSignColumn("ครูผู้สอน", m.instructorName, m.instructorPosition), 4819, { vAlign: "top", marginTop: 120, marginBottom: 40, marginLeft: 80, marginRight: 80 })}
      ${makeCell(makeSignColumn("ครูประจำวิชา", m.subjectTeacherName, m.subjectTeacherPosition), 4819, { vAlign: "top", marginTop: 120, marginBottom: 40, marginLeft: 80, marginRight: 80 })}
    </w:tr>
  </w:tbl>`;
  parts.push(sigTableXml);

  // ==========================================
  // PAGE BREAK -> PAGE 2+: ตารางการลงคะแนนสอบ
  // ==========================================
  parts.push("<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>");

  parts.push(
    makePara(
      makeRun("ตารางบันทึกผลคะแนนสอบกลางภาคปฏิบัติ", {
        sz: 34,
        bold: true,
        color: "0F172A",
      }),
      { jc: "center", after: 20 },
    ),
  );
  parts.push(
    makePara(
      makeRun(
        `รายวิชา ${m.courseName} (${m.courseCode})   กลุ่มเรียน ${m.classroom}   ${m.academicTerm}`,
        { sz: 26, color: "334155" },
      ),
      { jc: "center", after: 100, pBdrBottom: true },
    ),
  );

  // Student Score Roster Table (9638 dxa total)
  const colW = [520, 1400, 2300, 3118, 1000, 1300];
  const hdrRow = `<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>
    ${makeCell(makePara(makeRun("ที่", { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[0], { fill: "E2E8F0" })}
    ${makeCell(makePara(makeRun("รหัสนักศึกษา", { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[1], { fill: "E2E8F0" })}
    ${makeCell(makePara(makeRun("ชื่อ - นามสกุล", { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[2], { fill: "E2E8F0" })}
    ${makeCell(makePara(makeRun("รายละเอียดข้อสอบที่ปฏิบัติและคะแนนที่ได้", { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[3], { fill: "E2E8F0" })}
    ${makeCell(makePara(makeRun(`คะแนน (${m.maxScore})`, { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[4], { fill: "E2E8F0" })}
    ${makeCell(makePara(makeRun("หมายเหตุ", { sz: 26, bold: true }), { jc: "center", after: 0 }), colW[5], { fill: "E2E8F0" })}
  </w:tr>`;

  const bodyRowsXml = (
    m.rows.length > 0
      ? m.rows
      : [
          {
            index: 1,
            studentId: "-",
            name: "ยังไม่มีข้อมูลนักศึกษา",
            breakdownText: "ยังไม่ได้รับการประเมิน",
            finalScoreText: "-",
            noteText: "-",
          },
        ]
  )
    .map((r, i) => {
      const rowFill = r.aiDetected ? "FFF1F2" : i % 2 === 1 ? "F8FAFC" : "";
      const scoreColor = r.aiDetected ? "BE123C" : "0F172A";
      return `<w:tr><w:trPr><w:cantSplit/></w:trPr>
        ${makeCell(makePara(makeRun(String(r.index), { sz: 25 }), { jc: "center", after: 0 }), colW[0], { fill: rowFill })}
        ${makeCell(makePara(makeRun(r.studentId, { sz: 25 }), { jc: "center", after: 0 }), colW[1], { fill: rowFill })}
        ${makeCell(makePara(makeRun(r.name, { sz: 25 }), { after: 0 }), colW[2], { fill: rowFill })}
        ${makeCell(makePara(makeRun(r.breakdownText || "-", { sz: 24, color: "334155" }), { after: 0 }), colW[3], { fill: rowFill })}
        ${makeCell(makePara(makeRun(r.finalScoreText, { sz: 26, bold: true, color: scoreColor }), { jc: "center", after: 0 }), colW[4], { fill: rowFill })}
        ${makeCell(makePara(makeRun(r.noteText || "-", { sz: 24, color: r.aiDetected ? "BE123C" : "475569" }), { jc: r.noteText ? "" : "center", after: 0 }), colW[5], { fill: rowFill })}
      </w:tr>`;
    })
    .join("");

  const summaryRow = `<w:tr><w:trPr><w:cantSplit/></w:trPr>
    ${makeCell(
      makePara(
        makeRun(
          `สรุปผลการสอบ:  ตรวจแล้ว ${m.stats.gradedCount} / ${m.stats.totalCount} คน   |   คะแนนเฉลี่ย ${m.stats.avg}   |   สูงสุด ${m.stats.max}   |   ต่ำสุด ${m.stats.min}`,
          { sz: 25, bold: true, color: "0F172A" },
        ),
        { jc: "center", after: 0 },
      ),
      9638,
      { fill: "F1F5F9", gridSpan: 6 },
    )}
  </w:tr>`;

  const rosterTableXml = `<w:tbl>
    <w:tblPr>
      <w:tblStyle w:val="TableGrid"/>
      <w:tblW w:w="9638" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="single" w:sz="6" w:space="0" w:color="334155"/>
        <w:left w:val="single" w:sz="6" w:space="0" w:color="334155"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="334155"/>
        <w:right w:val="single" w:sz="6" w:space="0" w:color="334155"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
        <w:insideV w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid>${colW.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>
    ${hdrRow}
    ${bodyRowsXml}
    ${summaryRow}
  </w:tbl>`;
  parts.push(rosterTableXml);

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${parts.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1000" w:right="1134" w:bottom="1000" w:left="1134" w:header="600" w:footer="600" w:gutter="0"/>
      <w:cols w:space="708"/>
      <w:docGrid w:linePitch="360"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  return createZipBytes([
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: rootRelsXml },
    { name: "word/_rels/document.xml.rels", content: docRelsXml },
    { name: "word/styles.xml", content: stylesXml },
    { name: "word/document.xml", content: documentXml },
  ]);
}

export function exportMidtermDocx(reportData) {
  const m = normalizeMeta(reportData);
  const zipBytes = buildDocxBytes(m);
  const blob = new Blob([zipBytes], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const safeRoom = m.classroom.replace(/[/\\:*?"<>|]/g, "-");
  const filename = `หน้ารับคะแนนสอบกลางภาค_${m.courseCode}_${safeRoom}.docx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function buildMidtermReportHtml(reportData) {
  const m = normalizeMeta(reportData);

  const rowsHtml = (
    m.rows.length > 0
      ? m.rows
      : [
          {
            index: 1,
            studentId: "-",
            name: "ยังไม่มีข้อมูลนักศึกษา",
            breakdownText: "ยังไม่ได้รับการประเมิน",
            finalScoreText: "-",
            noteText: "-",
          },
        ]
  )
    .map((r, i) => {
      const trBg = r.aiDetected
        ? "#fff1f2"
        : i % 2 === 1
          ? "#f8fafc"
          : "#ffffff";
      const scoreColor = r.aiDetected ? "#be123c" : "#0f172a";
      const noteColor = r.aiDetected ? "#be123c" : "#475569";
      return `<tr style="background:${trBg}; break-inside: avoid;">
        <td style="text-align:center;">${escHtml(r.index)}</td>
        <td style="text-align:center; white-space:nowrap;">${escHtml(r.studentId)}</td>
        <td>${escHtml(r.name)}</td>
        <td style="color:#334155; font-size:13pt; line-height:1.35;">${escHtml(r.breakdownText || "-")}</td>
        <td style="text-align:center; font-weight:700; color:${scoreColor};">${escHtml(r.finalScoreText)}</td>
        <td style="color:${noteColor}; text-align:${r.noteText ? "left" : "center"}; font-size:13pt;">${escHtml(r.noteText || "-")}</td>
      </tr>`;
    })
    .join("");

  const renderSigBox = (role, name, pos) => {
    const displayName = name
      ? `( ${escHtml(name)} )`
      : "( ............................................................ )";
    const displayPos = pos
      ? `ตำแหน่ง ${escHtml(pos)}`
      : "ตำแหน่ง ..................................................";
    return `<div class="sig-col">
      <div>ลงชื่อ ...................................................... ${escHtml(role)}</div>
      <div style="margin-top:6px; font-weight:${name ? "700" : "400"};">${displayName}</div>
      <div style="margin-top:3px;">${displayPos}</div>
      <div style="margin-top:3px;">วันที่ ......... / ........................ / ............</div>
    </div>`;
  };

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <title>หน้ารับคะแนนสอบกลางภาค_${escHtml(m.courseCode)}_${escHtml(m.classroom)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 16mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "TH SarabunPSK", "TH Sarabun New", "Sarabun", "Tahoma", sans-serif;
      font-size: 14pt;
      line-height: 1.35;
      color: #0f172a;
      background: #ffffff;
    }
    .cover-page {
      page-break-after: always;
      break-after: page;
      min-height: 258mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .doc-tag {
      text-align: right;
      font-size: 12pt;
      color: #475569;
      margin-bottom: 12px;
    }
    .cover-header {
      text-align: center;
      border-bottom: 3px double #1e293b;
      padding-bottom: 14px;
      margin-bottom: 22px;
    }
    .cover-header h1 {
      margin: 0;
      font-size: 23pt;
      font-weight: 700;
      line-height: 1.2;
    }
    .cover-header .org {
      font-size: 17pt;
      font-weight: 700;
      color: #1e293b;
      margin-top: 4px;
    }
    .cover-header .dept {
      font-size: 16pt;
      font-weight: 700;
      color: #1e293b;
    }
    .cover-header .term {
      font-size: 15pt;
      color: #334155;
      margin-top: 2px;
    }
    .cover-info-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14.5pt;
    }
    .cover-info-table td {
      border: 1px solid #475569;
      padding: 8px 12px;
      vertical-align: top;
    }
    .cover-info-table td.lbl {
      width: 32%;
      background: #f1f5f9;
      font-weight: 700;
      color: #1e293b;
    }
    .cert-block {
      break-inside: avoid;
      padding-top: 18px;
    }
    .cert-text {
      text-align: center;
      font-size: 14.5pt;
      margin-bottom: 34px;
      color: #334155;
    }
    .sig-row {
      display: flex;
      justify-content: space-between;
      gap: 20px;
    }
    .sig-col {
      width: 48%;
      text-align: center;
      font-size: 14.5pt;
    }
    .scores-header {
      text-align: center;
      border-bottom: 3px double #1e293b;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .scores-header h2 {
      margin: 0;
      font-size: 18pt;
      font-weight: 700;
    }
    .scores-header .sub {
      font-size: 14pt;
      color: #334155;
      margin-top: 2px;
    }
    .roster {
      width: 100%;
      border-collapse: collapse;
      font-size: 14pt;
    }
    .roster th, .roster td {
      border: 1px solid #334155;
      padding: 4px 7px;
      vertical-align: middle;
    }
    .roster thead {
      display: table-header-group;
    }
    .roster thead th {
      background: #e2e8f0;
      font-weight: 700;
      text-align: center;
    }
    .roster tfoot td {
      background: #f1f5f9;
      font-weight: 700;
      text-align: center;
    }
  </style>
</head>
<body>
  <section class="cover-page">
    <div>
      <div class="doc-tag">เอกสารบันทึกผลคะแนนสอบกลางภาค</div>
      <div class="cover-header">
        <h1>${escHtml(m.docTitle)}</h1>
        <div class="org">${escHtml(m.schoolName)}</div>
        <div class="dept">${escHtml(m.departmentName)}</div>
        <div class="term">${escHtml(m.academicTerm)}</div>
      </div>

      <table class="cover-info-table">
        <tr>
          <td class="lbl">รายวิชา</td>
          <td>${escHtml(m.courseName)}</td>
        </tr>
        <tr>
          <td class="lbl">รหัสวิชา</td>
          <td>${escHtml(m.courseCode)}</td>
        </tr>
        <tr>
          <td class="lbl">ระดับชั้น / กลุ่มเรียน</td>
          <td>${escHtml(m.classroom)}</td>
        </tr>
        <tr>
          <td class="lbl">รูปแบบการสอบ</td>
          <td>สอบปฏิบัติบน Tinkercad Circuits (เลือกทำอิสระ 10 ข้อ 4 ระดับความท้าทาย)</td>
        </tr>
        <tr>
          <td class="lbl">เกณฑ์คะแนนเต็ม</td>
          <td>${m.maxScore} คะแนน (คิดคะแนนรวมสูงสุดไม่เกิน ${m.maxScore} คะแนน)</td>
        </tr>
        <tr>
          <td class="lbl">วันที่ออกเอกสาร</td>
          <td>${escHtml(m.documentDate)}</td>
        </tr>
        <tr>
          <td class="lbl">จำนวนนักศึกษาทั้งหมด</td>
          <td>${m.stats.totalCount} คน (ประเมินผลแล้ว ${m.stats.gradedCount} คน)</td>
        </tr>
        <tr>
          <td class="lbl">สรุปสถิติคะแนนสอบ</td>
          <td><strong>คะแนนเฉลี่ย ${m.stats.avg} คะแนน &nbsp;|&nbsp; สูงสุด ${m.stats.max} คะแนน &nbsp;|&nbsp; ต่ำสุด ${m.stats.min} คะแนน</strong></td>
        </tr>
      </table>
    </div>

    <div class="cert-block">
      <div class="cert-text">ขอรับรองว่าผลการประเมินคะแนนสอบกลางภาคปฏิบัติตามรายละเอียดในตารางหน้าถัดไป เป็นความจริงและถูกต้องตามเกณฑ์การวัดผลประเมินผลทุกประการ</div>
      <div class="sig-row">
        ${renderSigBox("ครูผู้สอน", m.instructorName, m.instructorPosition)}
        ${renderSigBox("ครูประจำวิชา", m.subjectTeacherName, m.subjectTeacherPosition)}
      </div>
    </div>
  </section>

  <section class="scores-page">
    <div class="scores-header">
      <h2>ตารางบันทึกผลคะแนนสอบกลางภาคปฏิบัติ</h2>
      <div class="sub">
        รายวิชา ${escHtml(m.courseName)} (${escHtml(m.courseCode)})
        &nbsp;&nbsp; กลุ่มเรียน ${escHtml(m.classroom)}
        &nbsp;&nbsp; ${escHtml(m.academicTerm)}
      </div>
    </div>

    <table class="roster">
      <thead>
        <tr>
          <th style="width:6%;">ที่</th>
          <th style="width:14%;">รหัสนักศึกษา</th>
          <th style="width:23%;">ชื่อ - นามสกุล</th>
          <th style="width:32%;">รายละเอียดข้อสอบที่ปฏิบัติและคะแนนที่ได้</th>
          <th style="width:11%;">คะแนน (${m.maxScore})</th>
          <th style="width:14%;">หมายเหตุ</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
      <tfoot>
        <tr>
          <td colspan="6">
            สรุปผลการสอบ: &nbsp; ตรวจแล้ว ${m.stats.gradedCount} / ${m.stats.totalCount} คน
            &nbsp;&nbsp;|&nbsp;&nbsp; คะแนนเฉลี่ย ${m.stats.avg}
            &nbsp;&nbsp;|&nbsp;&nbsp; สูงสุด ${m.stats.max}
            &nbsp;&nbsp;|&nbsp;&nbsp; ต่ำสุด ${m.stats.min}
          </td>
        </tr>
      </tfoot>
    </table>
  </section>
</body>
</html>`;
}

export function exportMidtermPdf(reportData) {
  const html = buildMidtermReportHtml(reportData);
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 2000);
    }
  }, 250);
}
