<script setup>
import { ref, computed } from 'vue'
import {
  Database,
  Table,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Target,
  Lightbulb,
  Clock,
  Layers,
  CheckSquare,
  Check,
  Link,
  Award,
  ShieldCheck,
  ArrowRight,
  Eye,
  Folder
} from '@lucide/vue'

import AssignmentSection from '@/components/AssignmentSection.vue'

// Course & Week Context
const currentCourseId = '31901-2007'
const currentWeek = 7

// Interactive 10-Item Coverage Checklist (Weeks 1-5)
const summaryTopics = [
  { id: 1, week: 'สัปดาห์ 1', title: 'โครงสร้าง Relational DB vs Cloud DBMS (Supabase) & Table / Row / Column', hint: 'จดนิยาม PK, FK, Schema และวิธีสร้างตารางเบื้องต้น' },
  { id: 2, week: 'สัปดาห์ 2', title: 'ชนิดข้อมูล (Data Types): BIGINT, INT, VARCHAR, TEXT, NUMERIC(10,2), DATE, TIMESTAMPTZ', hint: 'จดตัวอย่างว่าเก็บราคา ใช้ NUMERIC(10,2) ส่วน id ใช้ BIGINT' },
  { id: 3, week: 'สัปดาห์ 2', title: 'ข้อกำหนดความถูกต้อง (Constraints): PRIMARY KEY, UNIQUE, NOT NULL, CHECK, DEFAULT', hint: 'เช่น CHECK (price >= 0) และ DEFAULT NOW()' },
  { id: 4, week: 'สัปดาห์ 3', title: 'คำสั่ง CRUD พื้นฐาน: INSERT INTO, SELECT, UPDATE ... WHERE, DELETE ... WHERE', hint: 'เน้นกติกาต้องใส่ WHERE ก่อนสั่ง UPDATE / DELETE เสมอ' },
  { id: 5, week: 'สัปดาห์ 3', title: 'ตัวกรองข้อมูลขั้นสูง: BETWEEN, IN (...), ILIKE \'%...%\', ORDER BY, LIMIT', hint: 'จดความแตกต่างระหว่าง LIKE (สนพิมพ์ใหญ่-เล็ก) กับ ILIKE (ไม่สน)' },
  { id: 6, week: 'สัปดาห์ 3', title: 'Aggregate & Grouping: COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING', hint: 'สรุปยอดรวม/ค่าเฉลี่ยแยกตามกลุ่มข้อมูล' },
  { id: 7, week: 'สัปดาห์ 4', title: 'ความสัมพันธ์ของข้อมูล (Cardinality): 1:1, 1:N, N:1 และ N:M', hint: 'วาดแผนภาพประกอบสั้นๆ ว่าทำไม N:M ต้องแตกเป็น Junction Table' },
  { id: 8, week: 'สัปดาห์ 5', title: 'การเชื่อมตารางด้วย Foreign Key (REFERENCES + ON DELETE / UPDATE)', hint: 'จดลำดับการสร้าง: สร้างตารางแม่ (Parent) ก่อนตารางลูก (Child)' },
  { id: 9, week: 'สัปดาห์ 5', title: 'การดึงข้อมูลข้ามตารางด้วย INNER JOIN และ LEFT JOIN', hint: 'จดโครงสร้าง JOIN ... ON และความต่างว่า LEFT JOIN เก็บแถวฝั่งซ้ายครบ' },
  { id: 10, week: 'สัปดาห์ 5', title: 'การ JOIN หลายตารางต่อกัน (เช่น borrow -> members & books)', hint: 'จดตัวอย่างการตั้งชื่อย่อตาราง (Alias) เพื่อให้อ่านโค้ดง่ายเวลาสอบ' }
]

const checkedTopics = ref(Array(summaryTopics.length).fill(false))
const checkedCount = computed(() => checkedTopics.value.filter(Boolean).length)

// A4 Layout Guide Tab switcher for mobile readability ('both' | 'front' | 'back')
const activeSideView = ref('both')
</script>

<template>
  <div class="w-full space-y-10 pb-10 px-4 md:px-8">

    <!-- =================================================================== -->
    <!-- HEADER BANNER                                                       -->
    <!-- =================================================================== -->
    <div
      class="bg-white rounded-2xl p-8 md:p-12 border border-emerald-100 shadow-sm relative overflow-hidden flex flex-col justify-center min-h-[250px]"
    >
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none text-emerald-500">
        <FileText class="w-[420px] h-[420px] -translate-y-20 translate-x-20" />
      </div>

      <div class="relative z-10 w-full md:w-3/4 lg:w-2/3">
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <span class="px-4 py-1.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-sm uppercase tracking-wider shadow-sm">
            สัปดาห์ที่ 7
          </span>
          <span class="px-3 py-1 bg-teal-100 text-teal-800 font-semibold rounded-full text-xs">
            เตรียมสอบกลางภาค • คะแนนเก็บ 5 คะแนน
          </span>
          <span class="px-3 py-1 bg-amber-100 text-amber-900 font-semibold rounded-full text-xs">
            ส่งผ่านลิงก์ Google Drive
          </span>
        </div>

        <h1 class="text-3xl md:text-5xl font-bold text-emerald-950 mb-4 leading-tight">
          เตรียมสอบกลางภาค: จดสรุป 1 แผ่น A4 (หน้า-หลัง)<br />
          <span class="text-xl md:text-3xl text-emerald-700">(Pre-Midterm Handwritten Cheat Sheet • 5 คะแนน)</span>
        </h1>

        <p class="text-gray-600 text-base md:text-lg leading-relaxed">
          สำหรับนักศึกษาที่ทบทวนเนื้อหาสัปดาห์ที่ 6 เสร็จเรียบร้อยแล้ว ให้สรุปสาระสำคัญจาก <strong>สัปดาห์ที่ 1–5</strong>
          ลงบนกระดาษ <strong>A4 จำนวน 1 แผ่น (เขียนได้ทั้งด้านหน้าและด้านหลัง)</strong> ด้วยลายมือตนเองสำหรับนำเข้าห้องสอบ
          จากนั้นถ่ายภาพให้ชัดเจนทั้ง 2 ด้าน อัปโหลดลง <strong>Google Drive</strong> แล้วแนบลิงก์ส่งท้ายหน้านี้
        </p>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- SECTION 1: PURE CSS MOCK A4 BLUEPRINT (FRONT & BACK SIDE-BY-SIDE)   -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-emerald-100 rounded-xl text-emerald-700 shadow-sm">
            <Layers class="w-6 h-6" />
          </div>
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">1. ตัวอย่างการจัดหน้ากระดาษ A4 (หน้า-หลัง) แบบเห็นภาพ</h2>
            <p class="text-sm text-gray-500 mt-0.5">แนวทางแบ่งโซนจดสรุป 1 แผ่น ให้ครบทุกเรื่องสำคัญและหยิบดูเวลาสอบได้ทันที</p>
          </div>
        </div>

        <!-- View Filter Pills -->
        <div class="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 self-start md:self-auto">
          <button
            type="button"
            @click="activeSideView = 'both'"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            :class="activeSideView === 'both' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            ดูทั้ง 2 ด้าน
          </button>
          <button
            type="button"
            @click="activeSideView = 'front'"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            :class="activeSideView === 'front' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            เฉพาะด้านหน้า
          </button>
          <button
            type="button"
            @click="activeSideView = 'back'"
            class="px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            :class="activeSideView === 'back' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            เฉพาะด้านหลัง
          </button>
        </div>
      </div>

      <div
        class="grid gap-6"
        :class="activeSideView === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-3xl mx-auto'"
      >
        <!-- FRONT SIDE A4 MOCKUP -->
        <div
          v-if="activeSideView === 'both' || activeSideView === 'front'"
          class="bg-white rounded-3xl p-6 sm:p-7 border-2 border-emerald-200 shadow-md relative overflow-hidden space-y-5"
          style="background-image: linear-gradient(to bottom, rgba(16, 185, 129, 0.05) 1px, transparent 1px); background-size: 100% 26px;"
        >
          <!-- Paper Top Header -->
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-emerald-500">
            <div>
              <span class="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white text-[11px] font-black uppercase">ด้านหน้า (FRONT PAGE)</span>
              <h3 class="text-base sm:text-lg font-black text-emerald-950 mt-1">โครงสร้าง, ชนิดข้อมูล &amp; การออกแบบความสัมพันธ์ (สัปดาห์ 1–2, 4)</h3>
            </div>
            <div class="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-mono text-emerald-900">
              มุมขวาบน: ชื่อ-สกุล / รหัส นศ.
            </div>
          </div>

          <!-- Zone 1: Constraints Badges -->
          <div class="p-4 rounded-2xl bg-white/95 border border-emerald-200 space-y-2.5 shadow-2xs">
            <div class="text-xs font-black text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
              <ShieldCheck class="w-4 h-4 text-emerald-600" />
              <span>โซนที่ 1: กฎควบคุมความถูกต้องของตาราง (Constraints)</span>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div class="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                <div class="font-mono font-black text-emerald-900">PRIMARY KEY</div>
                <div class="text-[11px] text-gray-600">คีย์หลัก ห้ามซ้ำ ห้ามว่าง</div>
              </div>
              <div class="p-2 rounded-xl bg-teal-50 border border-teal-200">
                <div class="font-mono font-black text-teal-900">FOREIGN KEY</div>
                <div class="text-[11px] text-gray-600">เชื่อมอ้างอิงไปตารางแม่</div>
              </div>
              <div class="p-2 rounded-xl bg-sky-50 border border-sky-200">
                <div class="font-mono font-black text-sky-900">NOT NULL</div>
                <div class="text-[11px] text-gray-600">บังคับต้องกรอก ห้ามเว้นว่าง</div>
              </div>
              <div class="p-2 rounded-xl bg-indigo-50 border border-indigo-200">
                <div class="font-mono font-black text-indigo-900">UNIQUE</div>
                <div class="text-[11px] text-gray-600">ค่าในคอลัมน์ห้ามซ้ำกัน</div>
              </div>
              <div class="p-2 rounded-xl bg-amber-50 border border-amber-200">
                <div class="font-mono font-black text-amber-900">CHECK (...)</div>
                <div class="text-[11px] text-gray-600">ตรวจเงื่อนไข เช่น price &gt;= 0</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-100 border border-slate-300">
                <div class="font-mono font-black text-slate-800">DEFAULT</div>
                <div class="text-[11px] text-gray-600">กำหนดค่าเริ่มต้นอัตโนมัติ</div>
              </div>
            </div>
          </div>

          <!-- Zone 2: Data Types Cheat Grid -->
          <div class="p-4 rounded-2xl bg-white/95 border border-emerald-200 space-y-2 shadow-2xs">
            <div class="text-xs font-black text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
              <Table class="w-4 h-4 text-emerald-600" />
              <span>โซนที่ 2: ชนิดข้อมูล (PostgreSQL Data Types) ที่ออกสอบบ่อย</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              <div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                <code class="font-mono font-bold text-emerald-800">BIGINT / INT</code>
                <span class="text-gray-600">เลข id / จำนวน, ปี พ.ศ.</span>
              </div>
              <div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                <code class="font-mono font-bold text-emerald-800">NUMERIC(10,2)</code>
                <span class="text-gray-600">ราคา / เงินทศนิยมเป๊ะ</span>
              </div>
              <div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                <code class="font-mono font-bold text-emerald-800">VARCHAR(n)/TEXT</code>
                <span class="text-gray-600">ชื่อ, รหัส, คำอธิบายยาว</span>
              </div>
              <div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-2">
                <code class="font-mono font-bold text-emerald-800">DATE/TIMESTAMPTZ</code>
                <span class="text-gray-600">วันเกิด / เวลาบันทึก</span>
              </div>
            </div>
          </div>

          <!-- Zone 3: Cardinality & CREATE TABLE Snippet -->
          <div class="p-4 rounded-2xl bg-white/95 border border-emerald-200 space-y-2.5 shadow-2xs">
            <div class="text-xs font-black text-emerald-800 uppercase tracking-wide">โซนที่ 3: ความสัมพันธ์ (1:1, 1:N, N:M) &amp; ตัวอย่าง CREATE TABLE</div>
            <div class="flex flex-wrap gap-2 text-[11px]">
              <span class="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold">1:1 (1 ต่อ 1)</span>
              <span class="px-2.5 py-1 rounded-lg bg-teal-100 text-teal-900 font-bold">1:N (แม่ 1 ลูกหลายแถว — ใส่ FK ฝั่ง N)</span>
              <span class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-bold">N:M (ต้องสร้าง Junction Table กลาง)</span>
            </div>
            <pre class="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">CREATE TABLE members (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  dept_id BIGINT NOT NULL REFERENCES departments(id),
  price NUMERIC(10,2) NOT NULL CHECK (price &gt;= 0)
);</pre>
          </div>
        </div>

        <!-- BACK SIDE A4 MOCKUP -->
        <div
          v-if="activeSideView === 'both' || activeSideView === 'back'"
          class="bg-white rounded-3xl p-6 sm:p-7 border-2 border-teal-200 shadow-md relative overflow-hidden space-y-5"
          style="background-image: linear-gradient(to bottom, rgba(20, 184, 166, 0.05) 1px, transparent 1px); background-size: 100% 26px;"
        >
          <!-- Paper Top Header -->
          <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-teal-500">
            <div>
              <span class="px-2.5 py-0.5 rounded-md bg-teal-600 text-white text-[11px] font-black uppercase">ด้านหลัง (BACK PAGE)</span>
              <h3 class="text-base sm:text-lg font-black text-teal-950 mt-1">คำสั่ง SQL ปฏิบัติ: CRUD, กรองข้อมูล &amp; SQL JOIN (สัปดาห์ 3, 5)</h3>
            </div>
            <div class="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-[11px] font-mono text-teal-900">
              เน้นโครงสร้าง + ตัวอย่าง
            </div>
          </div>

          <!-- Zone 1: CRUD Syntax -->
          <div class="p-4 rounded-2xl bg-white/95 border border-teal-200 space-y-2 shadow-2xs">
            <div class="text-xs font-black text-teal-800 uppercase tracking-wide flex items-center gap-1.5">
              <Database class="w-4 h-4 text-teal-600" />
              <span>โซนที่ 1: คำสั่งจัดการข้อมูล (CRUD) — อย่าลืม WHERE</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
              <div class="p-2.5 rounded-xl bg-slate-950 text-cyan-300 leading-relaxed">
                <div class="text-slate-400 font-sans font-bold mb-0.5">เพิ่มแถวใหม่ (INSERT):</div>
                INSERT INTO books (title, price)<br />
                VALUES ('SQL 101', 350.00);
              </div>
              <div class="p-2.5 rounded-xl bg-slate-950 text-amber-300 leading-relaxed">
                <div class="text-slate-400 font-sans font-bold mb-0.5">แก้ไข / ลบ (ต้องใส่ WHERE):</div>
                UPDATE books SET price = 390 WHERE id = 1;<br />
                DELETE FROM books WHERE id = 1;
              </div>
            </div>
          </div>

          <!-- Zone 2: Filtering & Aggregation -->
          <div class="p-4 rounded-2xl bg-white/95 border border-teal-200 space-y-2 shadow-2xs">
            <div class="text-xs font-black text-teal-800 uppercase tracking-wide">โซนที่ 2: การกรองข้อมูล (SELECT) &amp; ฟังก์ชันสรุปผล</div>
            <div class="grid grid-cols-2 gap-2 text-[11px]">
              <div class="p-2 rounded-lg bg-teal-50 border border-teal-200">
                <code class="font-mono font-bold text-teal-900">BETWEEN 100 AND 500</code>
                <div class="text-gray-600">กรองช่วงเลข/วันที่ (รวมขอบ)</div>
              </div>
              <div class="p-2 rounded-lg bg-teal-50 border border-teal-200">
                <code class="font-mono font-bold text-teal-900">ILIKE '%sql%'</code>
                <div class="text-gray-600">ค้นหาคำ (ไม่สนตัวพิมพ์เล็ก-ใหญ่)</div>
              </div>
              <div class="p-2 rounded-lg bg-teal-50 border border-teal-200">
                <code class="font-mono font-bold text-teal-900">IN ('A', 'B') / LIMIT 5</code>
                <div class="text-gray-600">ตรงกับหลายค่า / จำกัดแถว</div>
              </div>
              <div class="p-2 rounded-lg bg-teal-50 border border-teal-200">
                <code class="font-mono font-bold text-teal-900">COUNT / SUM / GROUP BY</code>
                <div class="text-gray-600">นับจำนวน / หาผลรวมรายกลุ่ม</div>
              </div>
            </div>
          </div>

          <!-- Zone 3: Pure CSS Venn-Style JOIN Recap -->
          <div class="p-4 rounded-2xl bg-white/95 border border-teal-200 space-y-3 shadow-2xs">
            <div class="text-xs font-black text-teal-800 uppercase tracking-wide">โซนที่ 3: ภาพจำ SQL JOIN &amp; แพตเทิร์นเชื่อมหลายตาราง</div>

            <!-- Pure CSS Venn Diagrams -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px]">
              <!-- INNER JOIN -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="flex items-center justify-center">
                  <div class="relative w-14 h-8 flex items-center justify-center">
                    <span class="w-7 h-7 rounded-full border-2 border-slate-400 bg-white -mr-2"></span>
                    <span class="w-4 h-6 rounded-full bg-emerald-500 z-10 -mx-1"></span>
                    <span class="w-7 h-7 rounded-full border-2 border-slate-400 bg-white -ml-2"></span>
                  </div>
                </div>
                <div class="font-mono font-black text-emerald-800">INNER JOIN</div>
                <div class="text-[10px] text-gray-500">เอาเฉพาะที่จับคู่กัน</div>
              </div>

              <!-- LEFT JOIN -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="flex items-center justify-center">
                  <div class="relative w-14 h-8 flex items-center justify-center">
                    <span class="w-7 h-7 rounded-full border-2 border-teal-600 bg-teal-500/80 -mr-2 z-10"></span>
                    <span class="w-7 h-7 rounded-full border-2 border-slate-400 bg-white -ml-2"></span>
                  </div>
                </div>
                <div class="font-mono font-black text-teal-800">LEFT JOIN</div>
                <div class="text-[10px] text-gray-500">เก็บฝั่งซ้ายครบทุกแถว</div>
              </div>

              <!-- RIGHT JOIN -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="flex items-center justify-center">
                  <div class="relative w-14 h-8 flex items-center justify-center">
                    <span class="w-7 h-7 rounded-full border-2 border-slate-400 bg-white -mr-2"></span>
                    <span class="w-7 h-7 rounded-full border-2 border-sky-600 bg-sky-500/80 -ml-2 z-10"></span>
                  </div>
                </div>
                <div class="font-mono font-black text-sky-800">RIGHT JOIN</div>
                <div class="text-[10px] text-gray-500">เก็บฝั่งขวาครบทุกแถว</div>
              </div>

              <!-- FULL JOIN -->
              <div class="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div class="flex items-center justify-center">
                  <div class="relative w-14 h-8 flex items-center justify-center">
                    <span class="w-7 h-7 rounded-full border-2 border-indigo-600 bg-indigo-500/75 -mr-2"></span>
                    <span class="w-7 h-7 rounded-full border-2 border-indigo-600 bg-indigo-500/75 -ml-2"></span>
                  </div>
                </div>
                <div class="font-mono font-black text-indigo-800">FULL JOIN</div>
                <div class="text-[10px] text-gray-500">เก็บครบทั้ง 2 ตาราง</div>
              </div>
            </div>

            <pre class="p-3 rounded-xl bg-slate-950 text-teal-300 font-mono text-[11px] overflow-x-auto leading-relaxed">SELECT m.full_name, b.book_title
FROM borrow_records br
INNER JOIN members m ON br.member_id = m.id
INNER JOIN books   b ON br.book_id   = b.id;</pre>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 2: INTERACTIVE 10-ITEM COVERAGE CHECKLIST (WEEKS 1-5)       -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl p-6 md:p-8 border border-emerald-200 shadow-sm space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div class="p-3 bg-emerald-100 rounded-xl text-emerald-700 shadow-sm">
            <CheckSquare class="w-6 h-6" />
          </div>
          <div>
            <h2 class="text-xl sm:text-2xl font-bold text-gray-800">2. เช็กลิสต์เนื้อหาที่ควรจดลง A4 (ติ๊กเช็กขณะจดจริง)</h2>
            <p class="text-xs sm:text-sm text-gray-500 mt-0.5">ครอบคลุมหัวข้อสำคัญจากสัปดาห์ที่ 1–5 ทั้งหมดที่ใช้ออกสอบกลางภาค</p>
          </div>
        </div>

        <span
          class="px-4 py-2 rounded-2xl text-xs sm:text-sm font-black border self-start sm:self-auto shadow-2xs"
          :class="checkedCount === summaryTopics.length ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-emerald-50 text-emerald-800 border-emerald-200'"
        >
          จดลง A4 แล้ว {{ checkedCount }} / {{ summaryTopics.length }} หัวข้อ
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          v-for="(item, idx) in summaryTopics"
          :key="item.id"
          type="button"
          @click="checkedTopics[idx] = !checkedTopics[idx]"
          class="p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer"
          :class="checkedTopics[idx] ? 'bg-emerald-50/70 border-emerald-400' : 'bg-slate-50/70 border-slate-200 hover:border-emerald-300'"
        >
          <div
            class="w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors"
            :class="checkedTopics[idx] ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-emerald-300 text-emerald-700 text-xs font-black'"
          >
            <Check v-if="checkedTopics[idx]" class="w-3.5 h-3.5" />
            <span v-else>{{ item.id }}</span>
          </div>
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">{{ item.week }}</span>
              <span class="text-xs sm:text-sm font-bold text-slate-900 leading-snug">{{ item.title }}</span>
            </div>
            <p class="text-[11px] text-gray-500 leading-relaxed">{{ item.hint }}</p>
          </div>
        </button>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 3: EXAM RULES (DO vs DON'T) & 5-POINT RUBRIC                -->
    <!-- =================================================================== -->
    <section class="space-y-6">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-emerald-100 rounded-xl text-emerald-700 shadow-sm">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">3. กติกาใบสรุปเข้าห้องสอบ &amp; เกณฑ์การให้คะแนน (5 คะแนน)</h2>
          <p class="text-sm text-gray-500 mt-0.5">อ่านข้อตกลงให้ชัดเจนก่อนลงมือเขียน เพื่อให้ตรวจผ่านได้คะแนนเต็มและนำเข้าห้องสอบได้</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Do & Don't Cards -->
        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="bg-white rounded-3xl p-6 border-2 border-emerald-200 shadow-sm space-y-3">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
              <CheckCircle2 class="w-4 h-4" />
              <span>สิ่งที่ทำได้ (อนุญาต)</span>
            </div>
            <ul class="space-y-2 text-xs sm:text-sm text-gray-700 list-disc pl-4 leading-relaxed">
              <li>ใช้กระดาษ <strong>A4 จำนวน 1 แผ่น</strong> เท่านั้น</li>
              <li>เขียนสรุปได้ <strong>ทั้งด้านหน้าและด้านหลัง (2 หน้า)</strong></li>
              <li>เขียนด้วย <strong>ลายมือตนเองเท่านั้น</strong> ใช้ปากกาสี/ไฮไลต์ได้</li>
              <li>เขียน <strong>ชื่อ-สกุล, รหัส นศ. และห้องเรียน</strong> ที่มุมขวาบนด้านหน้า</li>
              <li>เขียนคำสั่ง SQL ตัวอย่าง, โน้ตเตือน และวาดผังความสัมพันธ์ได้</li>
            </ul>
          </div>

          <div class="bg-white rounded-3xl p-6 border-2 border-rose-200 shadow-sm space-y-3">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black">
              <XCircle class="w-4 h-4" />
              <span>สิ่งที่ห้ามทำ (ไม่อนุญาต)</span>
            </div>
            <ul class="space-y-2 text-xs sm:text-sm text-gray-700 list-disc pl-4 leading-relaxed">
              <li><strong>ห้ามพิมพ์จากคอมพิวเตอร์</strong> หรือย่อฟอนต์แล้วปรินต์มาแปะ</li>
              <li><strong>ห้ามถ่ายเอกสาร / ซีร็อกซ์</strong> แผ่นสรุปของเพื่อนมาใช้เด็ดขาด</li>
              <li>ห้ามเย็บเล่ม แปะ Post-it ซ้อน หรือติดแผ่นกระดาษเสริมเกิน 1 แผ่น</li>
              <li>ห้ามถ่ายภาพเบลอ มืด หรือถ่ายมาเพียงด้านเดียว (ถ้าจด 2 ด้าน)</li>
              <li>ห้ามส่งลิงก์ Google Drive ที่ยังไม่เปิดสิทธิ์ดู (ติดขอสิทธิ์ Access)</li>
            </ul>
          </div>
        </div>

        <!-- 5-Point Rubric Card -->
        <div class="lg:col-span-5 bg-slate-900 rounded-3xl p-6 text-white border border-emerald-500/30 shadow-md space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-emerald-300 flex items-center gap-2">
              <Award class="w-5 h-5" />
              <span>เกณฑ์ประเมินคะแนนใบสรุป A4</span>
            </h3>
            <span class="px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-xs">รวม 5 คะแนน</span>
          </div>

          <div class="space-y-2.5 text-xs">
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <span>1. เนื้อหาครบคลุมสัปดาห์ 1–5 (Data Types, PK/FK, CRUD, JOIN)</span>
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">2 คะแนน</span>
            </div>
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <span>2. เขียนด้วยลายมือตนเองจริง บน A4 1 แผ่น (หน้า-หลัง)</span>
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">1 คะแนน</span>
            </div>
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <span>3. จัดระเบียบอ่านง่าย แยกหัวข้อชัดเจนและมีตัวอย่าง SQL</span>
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">1 คะแนน</span>
            </div>
            <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-between gap-2">
              <span>4. ภาพถ่ายคมชัดครบทั้ง 2 ด้าน และเปิดสิทธิ์ดู Google Drive</span>
              <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">1 คะแนน</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 4: PHOTOGRAPH -> GOOGLE DRIVE -> SHARE LINK GUIDE           -->
    <!-- =================================================================== -->
    <section class="space-y-5">
      <div class="flex items-center gap-3">
        <div class="p-3 bg-emerald-100 rounded-xl text-emerald-700 shadow-sm">
          <Link class="w-6 h-6" />
        </div>
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-gray-800">4. ขั้นตอนถ่ายภาพ อัปโหลดลง Google Drive และส่งงาน</h2>
          <p class="text-sm text-gray-500 mt-0.5">ทำตาม 4 ขั้นตอนด้านล่างเพื่อให้ครูเปิดตรวจภาพได้อย่างชัดเจน</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm space-y-2.5">
          <span class="w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs font-black flex items-center justify-center">1</span>
          <h3 class="font-bold text-gray-800 text-sm">ถ่ายภาพ A4 ด้านหน้า &amp; ด้านหลัง</h3>
          <p class="text-xs text-gray-600 leading-relaxed">วางกระดาษบนโต๊ะที่มีแสงสว่างพอ ถ่ายมุมตรงเต็มแผ่นแยก 2 รูป (หรือสแกนรวมเป็นไฟล์ PDF 2 หน้า)</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-teal-100 shadow-sm space-y-2.5">
          <span class="w-7 h-7 rounded-lg bg-teal-600 text-white text-xs font-black flex items-center justify-center">2</span>
          <h3 class="font-bold text-gray-800 text-sm">อัปโหลดลง Google Drive</h3>
          <p class="text-xs text-gray-600 leading-relaxed">สร้างโฟลเดอร์ชื่อ <code class="font-mono font-bold text-teal-800">รหัส นศ._ใบสรุปA4</code> แล้วอัปโหลดรูปทั้ง 2 ด้านเข้าไปในโฟลเดอร์นั้น</p>
        </div>

        <div class="bg-amber-50 rounded-2xl p-5 border-2 border-amber-300 shadow-sm space-y-2.5">
          <span class="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center">3</span>
          <h3 class="font-bold text-amber-950 text-sm">ตั้งค่าสิทธิ์แชร์ (สำคัญที่สุด!)</h3>
          <p class="text-xs text-amber-900 leading-relaxed">
            กดคลิกขวาที่โฟลเดอร์/ไฟล์ -&gt; แชร์ (Share) -&gt; เปลี่ยนจาก &quot;จำกัด&quot; เป็น
            <strong>&quot;ทุกคนที่มีลิงก์ (Anyone with the link)&quot;</strong> สิทธิ์ <strong>ผู้มีสิทธิ์อ่าน (Viewer)</strong>
          </p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-emerald-100 shadow-sm space-y-2.5">
          <span class="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-black flex items-center justify-center">4</span>
          <h3 class="font-bold text-gray-800 text-sm">คัดลอกลิงก์มาส่งด้านล่าง</h3>
          <p class="text-xs text-gray-600 leading-relaxed">กดคัดลอกลิงก์ Google Drive มาวางส่งในแบบฟอร์มใบงานที่ 7 ด้านล่าง แล้วเก็บแผ่น A4 ตัวจริงไว้นำเข้าห้องสอบกลางภาค</p>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 5: ASSIGNMENT SUBMISSION                                    -->
    <!-- =================================================================== -->
    <section>
      <AssignmentSection
        :course-id="currentCourseId"
        assignment-id="asm-7"
        assignment-title="ใบงานที่ 7: จดสรุปเตรียมสอบกลางภาค 1 แผ่น A4 (หน้า-หลัง) ส่งลิงก์ Google Drive"
        :max-score="5"
        work-type="individual"
      >
        <template #number>7</template>
        <template #description>
          <p class="leading-relaxed">
            ให้นักศึกษาจัดทำใบสรุปความรู้สำหรับนำเข้าห้องสอบกลางภาค ลงบนกระดาษ <strong>A4 จำนวน 1 แผ่น (เขียนได้ทั้งด้านหน้าและด้านหลัง)</strong>
            ด้วยลายมือตนเองให้ครอบคลุมเนื้อหาสัปดาห์ที่ 1–5 จากนั้นถ่ายภาพให้คมชัดทั้ง 2 ด้าน อัปโหลดลง
            <strong>Google Drive</strong> ตั้งค่าสิทธิ์ <em>&quot;ทุกคนที่มีลิงก์สามารถดูได้ (Viewer)&quot;</em> และแนบลิงก์ส่งในแบบฟอร์มด้านล่าง
          </p>
        </template>

        <template #tasks>
          <div class="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-xs sm:text-sm text-emerald-950">
            <div class="font-black flex items-center gap-2 text-emerald-900">
              <Folder class="w-4 h-4 text-emerald-700" />
              <span>รายการที่ต้องแนบในลิงก์ Google Drive (5 คะแนน)</span>
            </div>
            <ol class="list-decimal list-inside space-y-1 text-stone-700 leading-relaxed">
              <li>ภาพถ่ายกระดาษ A4 <strong>ด้านหน้า</strong> (เห็นมุมขวาบนระบุ ชื่อ-นามสกุล, รหัสนักศึกษา และห้องเรียนชัดเจน)</li>
              <li>ภาพถ่ายกระดาษ A4 <strong>ด้านหลัง</strong> (หรือไฟล์ PDF รวม 2 หน้าในลิงก์เดียวกัน)</li>
              <li>ตรวจสอบสิทธิ์การเข้าถึงเป็น <strong>Anyone with the link (Viewer)</strong> ก่อนกดส่งงาน</li>
            </ol>
          </div>
        </template>
      </AssignmentSection>
    </section>

  </div>
</template>
