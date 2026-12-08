<script setup>
import {
  FileText,
  BarChart3,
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
    title: 'กระบวนการวิเคราะห์ข้อมูล และ Data vs Insight',
    desc: 'ลำดับขั้นตอนการทำงานของนักวิเคราะห์ข้อมูล (Data Analytics Workflow) ตั้งแต่การรวบรวม ตรวจสอบคุณภาพ ทำความสะอาด วิเคราะห์ จนถึงการนำเสนอ รวมถึงความแตกต่างระหว่างข้อมูลดิบ (Data) กับข้อค้นพบเชิงลึก (Insight)'
  },
  {
    num: 'หัวข้อที่ 2',
    title: 'ประเภทของข้อมูล และการแยกชีต Master_Data',
    desc: 'การจำแนกข้อมูลเชิงปริมาณ (Numerical Data) กับข้อมูลเชิงคุณภาพ (Categorical Data) รวมถึงเหตุผลและขั้นตอนการสำรองข้อมูลต้นฉบับ (Master_Data) ก่อนลงมือทำความสะอาดข้อมูล'
  },
  {
    num: 'หัวข้อที่ 3',
    title: 'มิติคุณภาพข้อมูลและการทำความสะอาดข้อมูล (Data Quality & Cleaning)',
    desc: 'ความหมายและผลกระทบของมิติคุณภาพข้อมูล 4 ด้าน ได้แก่ Accuracy, Completeness, Consistency และ Duplicate การตรวจจับความผิดปกติในตารางข้อมูลดิบ (เช่น วันที่ต่างรูปแบบ ช่องว่างเกิน แถวซ้ำ ค่าว่าง ค่าติดลบ ค่าโดด) พร้อมวิธีแก้ไข'
  },
  {
    num: 'หัวข้อที่ 4',
    title: 'สถิติเชิงพรรณนาและค่าผิดปกติ (Outlier vs MEDIAN / AVERAGE)',
    desc: 'การวิเคราะห์ผลกระทบของค่าผิดปกติ (Outlier) ต่อค่าเฉลี่ย (AVERAGE) เหตุผลที่ต้องเลือกใช้ค่ามัธยฐาน (MEDIAN) เป็นตัวแทนข้อมูลเมื่อข้อมูลมีค่าสูงโดด และการวัดการกระจายตัวด้วยส่วนเบี่ยงเบนมาตรฐาน (STDEV.S)'
  },
  {
    num: 'หัวข้อที่ 5',
    title: 'สูตร Excel พื้นฐาน การตรวจความสะอาด และตรรกะ IF',
    desc: 'การเขียนสูตร Excel / Google Sheets ขึ้นต้นด้วยเครื่องหมาย = ได้แก่ SUM, AVERAGE, MEDIAN, MIN, MAX, STDEV.S, COUNTBLANK, TRIM และฟังก์ชันเงื่อนไข IF สำหรับจัดระดับข้อมูล'
  },
  {
    num: 'หัวข้อที่ 6',
    title: 'สูตรสรุปข้อมูลแบบมีเงื่อนไข และการเขียน Insight + Recommendation',
    desc: 'การเขียนสูตรแบบ 1 เงื่อนไข (COUNTIF, SUMIF, AVERAGEIF) และหลายเงื่อนไข (COUNTIFS, SUMIFS, AVERAGEIFS) ให้ถูกลำดับพารามิเตอร์ รวมถึงการวิเคราะห์รายงานธุรกิจเพื่อสรุป Insight และข้อเสนอแนะเชิงปฏิบัติการ'
  }
]

const reviewWeeks = [
  {
    week: 'สัปดาห์ที่ 1',
    to: '/course/31901-2012/week/1',
    title: 'บทนำสู่การวิเคราะห์และนำเสนอข้อมูล',
    detail: 'ทบทวนบทบาท Data Analyst, Data Analytics Workflow และตัวอย่างการใช้ข้อมูลตัดสินใจทางธุรกิจ'
  },
  {
    week: 'สัปดาห์ที่ 2',
    to: '/course/31901-2012/week/2',
    title: 'การสอบถามและการเก็บรวบรวมข้อมูล',
    detail: 'ทบทวนการจำแนก Numerical Data vs Categorical Data และโครงสร้างชุดข้อมูล'
  },
  {
    week: 'สัปดาห์ที่ 3',
    to: '/course/31901-2012/week/3',
    title: 'การตรวจสอบคุณภาพข้อมูลและการทำความสะอาดข้อมูล',
    detail: 'ทบทวนมิติ Data Quality (Accuracy, Completeness, Consistency, Duplicate), ปัญหาข้อมูลสกปรก และฟังก์ชัน TRIM / COUNTBLANK'
  },
  {
    week: 'สัปดาห์ที่ 4',
    to: '/course/31901-2012/week/4',
    title: 'การวิเคราะห์เชิงสถิติและการสรุปข้อมูลแบบมีเงื่อนไข',
    detail: 'ทบทวนกับดัก Mean vs Median, STDEV.S และสูตร COUNTIF/COUNTIFS, SUMIF/SUMIFS, AVERAGEIF/AVERAGEIFS, IF'
  },
  {
    week: 'สัปดาห์ที่ 5',
    to: '/course/31901-2012/week/5',
    title: 'Mini-Project: การแยกชีต Master_Data และการเล่าเรื่อง Insight',
    detail: 'ทบทวนหลักการห้ามแก้ไขชีต Master_Data และการสรุป Insight พร้อม Recommendation ให้ผู้บริหาร'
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
    <div class="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border border-sky-200 shadow-sm relative overflow-hidden">
      <div class="absolute right-0 top-0 opacity-10 pointer-events-none text-sky-500">
        <BarChart3 class="w-72 h-72 -translate-y-12 translate-x-12" />
      </div>

      <div class="relative z-10 max-w-5xl">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-full text-xs sm:text-sm border border-amber-200 inline-flex items-center gap-1.5">
              <FileText class="w-3.5 h-3.5 text-amber-700" />
              <span>แนวข้อสอบกลางภาค</span>
            </span>
            <span class="px-3 py-1 bg-slate-900 text-white font-bold rounded-full text-xs">
              31901-2012 • ปวส.1/1
            </span>
            <span class="px-3 py-1 bg-sky-100 text-sky-800 font-bold rounded-full text-xs border border-sky-200">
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
          แนวข้อสอบกลางภาคเรียน: การวิเคราะห์และนำเสนอข้อมูล
        </h1>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed max-w-3xl">
          เอกสารสรุปรูปแบบข้อสอบแบบเขียน (เน้นทฤษฎีและการเขียนสูตร Excel บนกระดาษ ไม่มีข้อสอบปรนัย)
          กติกาการเลือกทำ ขอบเขตหัวข้อที่ออกสอบ และแนวทางการทบทวนจากสัปดาห์ที่ 1–5
        </p>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- SECTION 1: EXAM FORMAT & RULES                                      -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
      <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="p-2.5 bg-sky-100 text-sky-700 rounded-xl">
          <Target class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">1. รูปแบบข้อสอบและกติกาการสอบ</h2>
          <p class="text-xs text-slate-500">ข้อสอบอัตนัยและปฏิบัติเขียนสูตรบนกระดาษทั้งหมด ไม่มีข้อสอบกากบาท</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="rounded-2xl p-5 bg-sky-50 border border-sky-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-black text-sky-950">ส่วนที่ 1: ทฤษฎีและตรวจสอบคุณภาพข้อมูล</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-600 text-white shrink-0">เต็ม 20 คะแนน</span>
          </div>
          <p class="text-xs sm:text-sm text-sky-900/90 leading-relaxed">
            แบ่งเป็น 2 ตอนย่อยจากคะแนนรวมที่มีให้เลือกทำ <strong>26 คะแนน</strong> ได้แก่:
            ตอนที่ 1.1 คำถามทฤษฎีการวิเคราะห์ข้อมูล 5 ข้อ (14 คะแนน) และตอนที่ 1.2 กรณีศึกษาจับผิดตารางข้อมูลดิบ (Dirty Dataset) พร้อมเขียนสรุป Insight / Recommendation 2 ข้อ (12 คะแนน)
          </p>
        </div>

        <div class="rounded-2xl p-5 bg-indigo-50 border border-indigo-200 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-sm font-black text-indigo-950">ส่วนที่ 2: การเขียนสูตรและคำสั่ง Excel</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-600 text-white shrink-0">เต็ม 20 คะแนน</span>
          </div>
          <p class="text-xs sm:text-sm text-indigo-900/90 leading-relaxed">
            โจทย์เขียนสูตร Excel / Google Sheets จากตารางชุดข้อมูลตัวอย่าง <strong>14 ข้อ</strong> (คะแนนรวมที่มีให้เลือกทำ <strong>36 คะแนน</strong>)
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
        <div class="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
          <Layers class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">2. ขอบเขตเรื่องที่จะออกสอบ</h2>
          <p class="text-xs text-slate-500">6 หัวข้อหลักทั้งฝั่งทฤษฎีและการเขียนสูตร Excel</p>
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
    <!-- SECTION 3: WHAT TO REVIEW (WEEKS 1-5)                               -->
    <!-- =================================================================== -->
    <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
      <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div class="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
          <BookOpen class="w-5 h-5" />
        </div>
        <div>
          <h2 class="text-xl font-black text-slate-900">3. แนวทางการทบทวนบทเรียน (สัปดาห์ที่ 1–5)</h2>
          <p class="text-xs text-slate-500">คลิกที่แต่ละสัปดาห์เพื่อกลับไปทบทวนเนื้อหาและเตรียมจดสรุปลงกระดาษ 1 แผ่น A4</p>
        </div>
      </div>

      <div class="space-y-3">
        <router-link
          v-for="w in reviewWeeks"
          :key="w.week"
          :to="w.to"
          class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 transition-colors group"
        >
          <div class="flex flex-col sm:flex-row sm:items-start gap-3">
            <span class="px-3 py-1 rounded-xl text-xs font-extrabold bg-sky-100 text-sky-800 border border-sky-200 self-start shrink-0">
              {{ w.week }}
            </span>
            <div>
              <h3 class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-sky-800">
                {{ w.title }}
              </h3>
              <p class="text-xs text-slate-600 mt-0.5 leading-relaxed">{{ w.detail }}</p>
            </div>
          </div>

          <span class="inline-flex items-center gap-1 text-xs font-bold text-sky-700 shrink-0 self-end sm:self-center">
            <span>ไปทบทวน</span>
            <ChevronRight class="w-4 h-4" />
          </span>
        </router-link>
      </div>

      <div class="rounded-2xl p-4 bg-sky-50 border border-sky-200 flex items-start gap-3">
        <ShieldCheck class="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
        <p class="text-xs sm:text-sm text-sky-950 leading-relaxed">
          <strong>คำแนะนำก่อนสอบ:</strong> ซ้อมเขียนสูตร Excel บนกระดาษให้แม่น โดยเฉพาะลำดับพารามิเตอร์ของ
          <code>SUMIF / AVERAGEIF</code> (ช่วงเงื่อนไขขึ้นก่อน ช่วงคำนวณอยู่หลัง) กับ <code>SUMIFS / AVERAGEIFS</code> (ช่วงคำนวณขึ้นก่อน คู่เงื่อนไขตามหลัง)
          และจดรูปแบบการใช้งานของฟังก์ชันทั้งหมดลงในแผ่นสรุป A4 ของตนเองให้เรียบร้อย
        </p>
      </div>
    </section>

  </div>
</template>
