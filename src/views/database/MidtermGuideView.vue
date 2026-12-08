<script setup>
import {
  FileText,
  Database,
  Layers,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  BookOpen,
  ChevronRight,
  Printer,
  Target
} from '@lucide/vue'

const examTopics = [
  {
    num: 'หัวข้อที่ 1',
    title: 'ชนิดข้อมูล (Data Types)',
    desc: 'การเลือกใช้ชนิดข้อมูลให้เหมาะสมกับลักษณะข้อมูลแต่ละฟิลด์ เช่น INT, BIGINT, VARCHAR, TEXT, NUMERIC / DECIMAL, DATE และ TIMESTAMPTZ รวมถึงเหตุผลในการเลือกใช้ข้อความ (VARCHAR) แทนตัวเลข (INT) สำหรับเบอร์โทรศัพท์หรือรหัสที่มีตัวอักษรผสม'
  },
  {
    num: 'หัวข้อที่ 2',
    title: 'ข้อกำหนดความถูกต้อง (Constraints)',
    desc: 'การกำหนด PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, CHECK, DEFAULT และ SERIAL / AUTO_INCREMENT เพื่อควบคุมความถูกต้องของข้อมูลตั้งแต่ระดับโครงสร้างตาราง'
  },
  {
    num: 'หัวข้อที่ 3',
    title: 'ความสัมพันธ์ระหว่างตาราง (Relationships & Cardinality)',
    desc: 'การวิเคราะห์ความสัมพันธ์แบบ 1:1, 1:N และ N:M การโยงเส้นเชื่อมระหว่าง PK กับ FK ข้ามตาราง และเหตุผลที่ต้องแยกตารางกลาง (Junction Table) เมื่อความสัมพันธ์เป็นแบบ N:M'
  },
  {
    num: 'หัวข้อที่ 4',
    title: 'การสร้างตารางและจัดการข้อมูล (DDL & DML พื้นฐาน)',
    desc: 'การเขียนคำสั่ง CREATE TABLE พร้อมระบุชนิดข้อมูลและ Constraints รวมถึงคำสั่ง INSERT INTO, UPDATE ... WHERE และ DELETE FROM ... WHERE อย่างระมัดระวังไม่ให้กระทบทั้งตาราง'
  },
  {
    num: 'หัวข้อที่ 5',
    title: 'การสืบค้น กรอง เรียงลำดับ และจัดกลุ่มข้อมูล',
    desc: 'การเขียนคำสั่ง SELECT ร่วมกับเงื่อนไข WHERE, BETWEEN, LIKE / ILIKE, ORDER BY (ASC / DESC) และการใช้ Aggregate Functions (COUNT, SUM) คู่กับ GROUP BY'
  },
  {
    num: 'หัวข้อที่ 6',
    title: 'การเชื่อมโยงข้อมูลข้ามตาราง (SQL JOIN)',
    desc: 'การใช้ INNER JOIN เชื่อม 2 ตารางและเชื่อมหลายตารางต่อกัน รวมถึงการใช้ LEFT JOIN ร่วมกับ IS NULL เพื่อค้นหาข้อมูลฝั่งหลักที่ยังไม่มีรายการเชื่อมโยงในตารางรอง'
  }
]

const reviewWeeks = [
  {
    week: 'สัปดาห์ที่ 1',
    to: '/course/31901-2007/week/1',
    title: 'แนะนำเทคโนโลยีการจัดการฐานข้อมูลและ Cloud DBMS',
    detail: 'ทบทวนแนวคิด Table / Row / Column, บทบาทของ Primary Key และ Foreign Key'
  },
  {
    week: 'สัปดาห์ที่ 2',
    to: '/course/31901-2007/week/2',
    title: 'ชนิดข้อมูล คีย์หลัก และข้อกำหนดใน Supabase',
    detail: 'ทบทวนการเลือกใช้ BIGINT, INT, VARCHAR, NUMERIC, DATE, TIMESTAMPTZ และ Constraints (PK, NOT NULL, UNIQUE, CHECK)'
  },
  {
    week: 'สัปดาห์ที่ 3',
    to: '/course/31901-2007/week/3',
    title: 'การจัดการและสืบค้นข้อมูล (CRUD Operations & Filtering)',
    detail: 'ทบทวนโครงสร้าง INSERT, SELECT, UPDATE ... WHERE, DELETE ... WHERE, BETWEEN, LIKE / ILIKE, ORDER BY และ GROUP BY'
  },
  {
    week: 'สัปดาห์ที่ 4',
    to: '/course/31901-2007/week/4',
    title: 'การออกแบบความสัมพันธ์ของข้อมูลและ Cardinality',
    detail: 'ทบทวนการดูความสัมพันธ์ 1:1, 1:N, N:M และเหตุผลของการสร้างตารางกลาง (Junction Table)'
  },
  {
    week: 'สัปดาห์ที่ 5',
    to: '/course/31901-2007/week/5',
    title: 'ปฏิบัติการสร้างฐานข้อมูลเชิงสัมพันธ์และ SQL JOIN',
    detail: 'ทบทวนการเชื่อม Foreign Key, การเขียน INNER JOIN หลายตาราง และ LEFT JOIN ... WHERE IS NULL'
  },
  {
    week: 'สัปดาห์ที่ 6',
    to: '/course/31901-2007/week/6',
    title: 'ทบทวนพื้นฐานและสอบย่อยปฏิบัติก่อนกลางภาค',
    detail: 'ทบทวนแบบฝึกปฏิบัติ SQL ครบทุกคำสั่งจากสถานการณ์จำลอง'
  },
  {
    week: 'สัปดาห์ที่ 7',
    to: '/course/31901-2007/week/7',
    title: 'เตรียมสอบกลางภาค: จัดทำใบสรุปความรู้ 1 แผ่น A4',
    detail: 'จัดทำกระดาษสรุปลายมือ 1 แผ่น A4 (เขียนได้ทั้งด้านหน้าและด้านหลัง) เพื่อนำเข้าห้องสอบ'
  }
]

const printPage = () => {
  if (typeof window !== 'undefined') window.print()
}
</script>

<template>
  <div class="w-full space-y-8 pb-12 px-4 md:px-8">

    <!-- =================================================================== -->
    <!-- HEADER BANNER                                                       -->
    <!-- =================================================================== -->
    <div class="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-emerald-200 shadow-sm relative overflow-hidden">
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none text-emerald-500">
        <Database class="w-72 h-72 -translate-y-12 translate-x-12" />
      </div>

      <div class="relative z-10 max-w-5xl">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-full text-xs sm:text-sm border border-amber-200 inline-flex items-center gap-1.5">
              <FileText class="w-3.5 h-3.5 text-amber-700" />
              <span>แนวข้อสอบกลางภาค</span>
            </span>
            <span class="px-3 py-1 bg-slate-900 text-white font-bold rounded-full text-xs">
              31901-2007 • ปวส.1
            </span>
            <span class="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs border border-emerald-200">
              คะแนนเต็ม 40 คะแนน (ส่วนละ 20 คะแนน)
            </span>
          </div>

          <button
            type="button"
            @click="printPage"
            class="print:hidden px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer class="w-3.5 h-3.5" />
            <span>พิมพ์ / บันทึก PDF</span>
          </button>
        </div>

        <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 mb-3 leading-tight">
          แนวข้อสอบกลางภาคเรียน: เทคโนโลยีการจัดการฐานข้อมูล
        </h1>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
          เอกสารสรุปรูปแบบข้อสอบ กติกาการเลือกทำ ขอบเขตหัวข้อที่ออกสอบ และจุดที่ควรทบทวนจากสัปดาห์ที่ 1–7
          เพื่อให้นักศึกษาเตรียมตัวและจัดทำใบสรุป A4 ได้ตรงประเด็นก่อนเข้าห้องสอบ
        </p>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- SECTION 1: EXAM FORMAT & RULES                                      -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl">
          <Target class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">1. รูปแบบข้อสอบและกติกาการสอบ</h2>
          <p class="text-xs text-slate-500">ข้อสอบเขียนและปฏิบัติบนกระดาษทั้งหมด ไม่มีข้อสอบปรนัย (เลือกทำอิสระส่วนละไม่เกิน 20 คะแนน)</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl p-5 bg-emerald-50 border border-emerald-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-black text-emerald-900">ส่วนที่ 1: การออกแบบโครงสร้างฐานข้อมูล</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white shrink-0">เต็ม 20 คะแนน</span>
          </div>
          <p class="text-xs sm:text-sm text-emerald-900/90 leading-relaxed">
            แบ่งเป็น 2 ส่วนย่อยจากคะแนนรวมที่มีให้เลือกทำ <strong>24 คะแนน</strong> ได้แก่:
            ออกแบบโครงสร้าง 4 ตาราง (กำหนด Data Type, Constraints), โยงเส้นแสดงความสัมพันธ์ PK/FK (1:N), และตอบคำถามวิเคราะห์การออกแบบ 2 ข้อ
          </p>
        </div>

        <div class="rounded-2xl p-5 bg-teal-50 border border-teal-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-black text-teal-900">ส่วนที่ 2: การเขียนคำสั่ง SQL</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-teal-600 text-white shrink-0">เต็ม 20 คะแนน</span>
          </div>
          <p class="text-xs sm:text-sm text-teal-900/90 leading-relaxed">
            โจทย์เขียนคำสั่ง SQL จากตารางข้อมูลตัวอย่างร้านค้าออนไลน์ จำนวน <strong>14 ข้อ</strong> (คะแนนรวมที่มีให้เลือกทำ <strong>36 คะแนน</strong>)
            นักศึกษาสามารถเลือกทำข้อใดและจำนวนกี่ข้อก็ได้ตามความถนัด
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl p-4 bg-slate-50 border border-slate-200 flex items-start gap-3">
          <CheckCircle2 class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div class="text-xs sm:text-sm text-slate-700 leading-relaxed">
            <strong>เกณฑ์เพดานคะแนน:</strong> ในแต่ละส่วนคิดคะแนนรวมสูงสุดไม่เกิน <strong>20 คะแนน</strong>
            หากนักศึกษาเลือกทำหลายข้อแล้วได้คะแนนดิบเกิน 20 คะแนน จะปัดลดเหลือสูงสุดเพียง 20 คะแนนต่อส่วน
          </div>
        </div>

        <div class="rounded-2xl p-4 bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div class="text-xs sm:text-sm text-amber-900 leading-relaxed">
            <strong>ระเบียบห้องสอบ:</strong> อนุญาตให้นำ <strong>เอกสารสรุปด้วยลายมือตนเอง 1 แผ่น A4 (เขียนได้ทั้งหน้า-หลัง)</strong>
            เข้าห้องสอบเท่านั้น ห้ามเอกสารพิมพ์/ถ่ายเอกสาร และห้ามใช้โทรศัพท์มือถือ คอมพิวเตอร์ หรือเครื่องมือสื่อสารทุกชนิด
          </div>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 2: EXAM TOPICS                                              -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="p-2.5 bg-teal-100 text-teal-700 rounded-xl">
          <Layers class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">2. ขอบเขตเรื่องที่จะออกสอบ</h2>
          <p class="text-xs text-slate-500">6 หัวข้อหลักที่ควรเข้าใจโครงสร้างและไวยากรณ์อย่างแม่นยำ</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="t in examTopics"
          :key="t.num"
          class="rounded-2xl p-5 bg-slate-50 border border-slate-200 space-y-2"
        >
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-900 text-white">
            {{ t.num }}
          </span>
          <h3 class="text-base font-black text-slate-900">{{ t.title }}</h3>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">{{ t.desc }}</p>
        </div>
      </div>
    </section>

    <!-- =================================================================== -->
    <!-- SECTION 3: WHAT TO REVIEW (WEEKS 1-7)                               -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
      <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">3. แนวทางการทบทวนบทเรียน (สัปดาห์ที่ 1–7)</h2>
          <p class="text-xs text-slate-500">คลิกที่แต่ละสัปดาห์เพื่อกลับไปทบทวนเนื้อหาและเตรียมจดลงกระดาษสรุป 1 แผ่น A4</p>
        </div>
      </div>

      <div class="space-y-3">
        <router-link
          v-for="w in reviewWeeks"
          :key="w.week"
          :to="w.to"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-colors group"
        >
          <div class="flex flex-col sm:flex-row sm:items-start gap-3">
            <span class="px-3 py-1 rounded-xl text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 self-start shrink-0">
              {{ w.week }}
            </span>
            <div>
              <h3 class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-emerald-800">
                {{ w.title }}
              </h3>
              <p class="text-xs text-slate-600 mt-0.5 leading-relaxed">{{ w.detail }}</p>
            </div>
          </div>

          <span class="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0 self-end sm:self-center">
            <span>ไปทบทวน</span>
            <ChevronRight class="w-4 h-4" />
          </span>
        </router-link>
      </div>

      <div class="rounded-2xl p-4 bg-emerald-50 border border-emerald-200 flex items-start gap-3">
        <ShieldCheck class="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <p class="text-xs sm:text-sm text-emerald-900 leading-relaxed">
          <strong>คำแนะนำก่อนสอบ:</strong> ซ้อมเขียนคำสั่ง SQL บนกระดาษด้วยตนเองโดยเฉพาะเครื่องหมาย Single Quote รอบข้อความ
          เงื่อนไข <code>WHERE</code> ใน <code>UPDATE / DELETE</code> และลำดับการเขียน <code>JOIN ... ON</code> รวมถึงตรวจดูว่าใส่รายละเอียดครบลงในแผ่นสรุป A4 สัปดาห์ที่ 7 แล้ว
        </p>
      </div>
    </section>

  </div>
</template>
