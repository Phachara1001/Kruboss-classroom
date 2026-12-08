const MIDTERM_REVIEW_BANKS = {
  "31901-2007": {
    courseCode: "31901-2007",
    courseName: "เทคโนโลยีการจัดการฐานข้อมูล",
    classroom: "ปวส.1/1",
    academicTerm: "ภาคเรียนที่ 2 ปีการศึกษา 2569",
    gateAssignmentId: "exam-gate-midterm-review-31901-2007",
    scoringSummary: {
      part1Label: "ส่วนที่ 1: การออกแบบโครงสร้างฐานข้อมูล",
      part1Max: 20,
      part1RawMax: 24,
      part2Label: "ส่วนที่ 2: การเขียนคำสั่ง SQL",
      part2Max: 20,
      part2RawMax: 36,
      finalMax: 20,
      ruleNote:
        "คะแนนสุทธิกลางภาคเต็ม 20 คะแนน คิดจากค่าเฉลี่ยของส่วนที่ 1 (เต็ม 20) และส่วนที่ 2 (เต็ม 20) หรือคะแนนที่ครูผู้สอนประเมิน",
    },
    part1: {
      title: "เฉลยส่วนที่ 1: การออกแบบโครงสร้างฐานข้อมูล (Database Design)",
      maxScore: 20,
      rawMaxScore: 24,
      schemaTables: [
        {
          tableName: "customers",
          label: "1) ตาราง customers (4 คะแนน — ฟิลด์ละ 1 คะแนน)",
          points: 4,
          columns: [
            {
              field: "customer_id",
              dataType: "INT / BIGINT / SERIAL",
              constraints: "PRIMARY KEY, NOT NULL",
              note: "ต้องมี PK",
            },
            {
              field: "fullname",
              dataType: "VARCHAR(100) / TEXT",
              constraints: "NOT NULL",
              note: "เก็บข้อความ",
            },
            {
              field: "phone",
              dataType: "VARCHAR(15) / VARCHAR(20)",
              constraints: "NOT NULL / UNIQUE",
              note: "ห้ามใช้ INT (เลข 0 หาย)",
            },
            {
              field: "email",
              dataType: "VARCHAR(100) / TEXT",
              constraints: "UNIQUE, NOT NULL",
              note: "ไม่ซ้ำกัน",
            },
          ],
        },
        {
          tableName: "orders",
          label: "2) ตาราง orders (4 คะแนน — ฟิลด์ละ 1 คะแนน)",
          points: 4,
          columns: [
            {
              field: "order_id",
              dataType: "INT / BIGINT / SERIAL",
              constraints: "PRIMARY KEY, NOT NULL",
              note: "ต้องมี PK",
            },
            {
              field: "customer_id",
              dataType: "INT / BIGINT",
              constraints: "FOREIGN KEY -> customers(customer_id), NOT NULL",
              note: "ต้องระบุ FK เชื่อม customers",
            },
            {
              field: "order_date",
              dataType: "DATE / TIMESTAMPTZ",
              constraints: "NOT NULL, DEFAULT CURRENT_DATE",
              note: "ชนิดวันที่/เวลา",
            },
            {
              field: "total_price",
              dataType: "NUMERIC(10,2) / DECIMAL(10,2) / INT",
              constraints: "NOT NULL, CHECK (total_price >= 0)",
              note: "จำนวนเงินไม่ติดลบ",
            },
          ],
        },
        {
          tableName: "products",
          label: "3) ตาราง products (4 คะแนน — ฟิลด์ละ 1 คะแนน)",
          points: 4,
          columns: [
            {
              field: "product_id",
              dataType: "VARCHAR(10)",
              constraints: "PRIMARY KEY, NOT NULL",
              note: "รหัส P001 ต้องเป็นข้อความ",
            },
            {
              field: "product_name",
              dataType: "VARCHAR(100) / TEXT",
              constraints: "NOT NULL",
              note: "ห้ามว่าง",
            },
            {
              field: "price",
              dataType: "NUMERIC(10,2) / DECIMAL(10,2) / INT",
              constraints: "NOT NULL, CHECK (price >= 0)",
              note: "ราคาไม่ติดลบ",
            },
            {
              field: "stock",
              dataType: "INT",
              constraints: "NOT NULL, CHECK (stock >= 0)",
              note: "จำนวนคงคลังเป็นจำนวนเต็ม",
            },
          ],
        },
        {
          tableName: "order_details",
          label: "4) ตาราง order_details (4 คะแนน — ฟิลด์ละ 1 คะแนน)",
          points: 4,
          columns: [
            {
              field: "detail_id",
              dataType: "INT / BIGINT / SERIAL",
              constraints: "PRIMARY KEY, NOT NULL",
              note: "ต้องมี PK",
            },
            {
              field: "order_id",
              dataType: "INT / BIGINT",
              constraints: "FOREIGN KEY -> orders(order_id), NOT NULL",
              note: "ต้องระบุ FK เชื่อม orders",
            },
            {
              field: "product_id",
              dataType: "VARCHAR(10)",
              constraints: "FOREIGN KEY -> products(product_id), NOT NULL",
              note: "ต้องระบุ FK เชื่อม products",
            },
            {
              field: "quantity",
              dataType: "INT",
              constraints: "NOT NULL, CHECK (quantity > 0)",
              note: "จำนวนที่สั่ง > 0",
            },
          ],
        },
      ],
      relationships: [
        {
          order: 1,
          pkSide: "customers.customer_id (PK)",
          cardinality: "1 : N",
          fkSide: "orders.customer_id (FK)",
          fromTable: "customers",
          fromField: "customer_id",
          toTable: "orders",
          toField: "customer_id",
          color: "#059669",
          routeSide: "center",
        },
        {
          order: 2,
          pkSide: "orders.order_id (PK)",
          cardinality: "1 : N",
          fkSide: "order_details.order_id (FK)",
          fromTable: "orders",
          fromField: "order_id",
          toTable: "order_details",
          toField: "order_id",
          color: "#4f46e5",
          routeSide: "right",
        },
        {
          order: 3,
          pkSide: "products.product_id (PK)",
          cardinality: "1 : N",
          fkSide: "order_details.product_id (FK)",
          fromTable: "products",
          fromField: "product_id",
          toTable: "order_details",
          toField: "product_id",
          color: "#d97706",
          routeSide: "center",
        },
      ],
      analysisQuestions: [
        {
          id: "db-a1",
          order: 1,
          points: 2,
          prompt:
            "เหตุใดฟิลด์ phone (เบอร์โทรศัพท์) ในตาราง customers และ product_id (รหัสสินค้า) ในตาราง products จึงควรกำหนดชนิดข้อมูลเป็น VARCHAR (ข้อความ) แทนที่จะเป็น INT (จำนวนเต็ม)",
          answerPoints: [
            "ฟิลด์ phone (เบอร์โทรศัพท์): ต้องใช้ VARCHAR เพราะเบอร์โทรศัพท์ขึ้นต้นด้วยเลข 0 (เช่น 0812345678) หากใช้ INT เลข 0 ตัวหน้าจะถูกตัดทิ้ง และเบอร์โทรศัพท์ไม่ได้นำไปคำนวณบวกลบคูณหาร",
            "ฟิลด์ product_id (รหัสสินค้า): ต้องใช้ VARCHAR เพราะรหัสสินค้ามีตัวอักษรผสมกับตัวเลข (เช่น P001, P002) จึงไม่สามารถเก็บในชนิด INT ที่รับได้เฉพาะตัวเลขล้วน",
          ],
          rubric: "ประเด็นละ 1 คะแนน รวม 2 คะแนน",
        },
        {
          id: "db-a2",
          order: 2,
          points: 2,
          prompt:
            "เหตุใดระบบร้านค้าออนไลน์จึงต้องแยกตาราง order_details ออกมาเป็นตารางกลาง (Junction Table) ระหว่างตาราง orders และ products",
          answerPoints: [
            "ความสัมพันธ์แบบ Many-to-Many (N:M): คำสั่งซื้อ 1 รายการ (orders) สั่งซื้อสินค้าได้หลายชิ้น และสินค้า 1 ชิ้น (products) สามารถอยู่ในหลายคำสั่งซื้อได้",
            "เหตุผลที่ต้องแยกตารางกลาง (Junction Table): เพื่อลดความซ้ำซ้อนของข้อมูลให้เป็นไปตามหลัก 1NF และมีพื้นที่เก็บข้อมูลเฉพาะของแต่ละรายการ เช่น จำนวนสินค้าที่สั่งซื้อ (quantity) ได้อย่างเป็นระบบ",
          ],
          rubric: "ระบุ N:M และเหตุผลเรื่องข้อมูลซ้ำซ้อน/การเก็บ quantity ครบถ้วน 2 คะแนน",
        },
      ],
    },
    part2: {
      title: "เฉลยส่วนที่ 2: การเขียนคำสั่ง SQL (SQL Operations)",
      maxScore: 20,
      rawMaxScore: 36,
      introNote:
        "เลือกทำและตรวจตามเกณฑ์คะแนนเต็ม 20 คะแนน จากคะแนนรวมทั้งหมด 36 คะแนน",
      questions: [
        {
          id: "db-q1",
          order: 1,
          points: 2,
          prompt:
            "เพิ่มสมาชิกรหัส 4 กิตติพงษ์ ตั้งใจเรียน โทร 0891112233 อีเมล kittipong@email.com ลงตาราง customers",
          code: "INSERT INTO customers (customer_id, fullname, phone, email)\nVALUES (4, 'กิตติพงษ์ ตั้งใจเรียน', '0891112233', 'kittipong@email.com');",
          result: "เพิ่มข้อมูลลูกค้า 1 แถว (customer_id = 4)",
          rubric:
            "อนุโลมไม่ระบุชื่อคอลัมน์หลัง customers หากเรียงค่าครบทั้ง 4 ฟิลด์ถูกต้อง, phone และ email ต้องใส่เครื่องหมายคำพูดเดี่ยว",
        },
        {
          id: "db-q2",
          order: 2,
          points: 2,
          prompt:
            "เพิ่มสินค้ารหัส P005 ชื่อ Webcam ราคา 1,200 จำนวน 12 ชิ้น ลงตาราง products",
          code: "INSERT INTO products (product_id, product_name, price, stock)\nVALUES ('P005', 'Webcam', 1200, 12);",
          result: "เพิ่มสินค้า P005 (Webcam) ราคา 1200 คงเหลือ 12",
          rubric:
            "ห้ามใส่เครื่องหมายจุลภาคในตัวเลข 1200 (หากใส่ 1,200 จะ Error หัก 0.5 คะแนน)",
        },
        {
          id: "db-q3",
          order: 3,
          points: 2,
          prompt: "ดึงข้อมูลสินค้าทั้งหมดทุกฟิลด์จากตาราง products",
          code: "SELECT * FROM products;",
          result: "แสดงรายการสินค้าทั้งหมด 4 แถว (P001 - P004)",
          rubric:
            "อนุโลมกรณีระบุชื่อทั้ง 4 ฟิลด์ (product_id, product_name, price, stock) แทน *",
        },
        {
          id: "db-q4",
          order: 4,
          points: 2,
          prompt:
            "แสดงชื่อสินค้าและราคาที่มีราคาตั้งแต่ 500 บาทขึ้นไป เรียงราคาจากมากไปน้อย",
          code: "SELECT product_name, price\nFROM products\nWHERE price >= 500\nORDER BY price DESC;",
          result: "Monitor (4500), Headset (890), Keyboard (590)",
          rubric:
            "เกณฑ์ 1 คะแนนสำหรับ WHERE price >= 500 และ 1 คะแนนสำหรับ ORDER BY price DESC",
        },
        {
          id: "db-q5",
          order: 5,
          points: 2,
          prompt:
            "ปรับปรุงหมายเลขโทรศัพท์ลูกค้ารหัส 2 ในตาราง customers เป็น 0819998888",
          code: "UPDATE customers\nSET phone = '0819998888'\nWHERE customer_id = 2;",
          result: "อัปเดตเบอร์โทรของ customer_id = 2 เป็น 0819998888",
          rubric:
            "หากลืมใส่ WHERE customer_id = 2 ให้หักอย่างน้อย 1 คะแนน (เพราะจะทับเบอร์ลูกค้าทั้งตาราง)",
        },
        {
          id: "db-q6",
          order: 6,
          points: 2,
          prompt:
            "ปรับปรุงราคาสินค้ารหัส P002 ในตาราง products เป็น 300 บาท",
          code: "UPDATE products\nSET price = 300\nWHERE product_id = 'P002';",
          result: "อัปเดตราคาสินค้า P002 เป็น 300",
          rubric:
            "P002 เป็นข้อความต้องมี single quote ล้อมรอบ และต้องมี WHERE product_id",
        },
        {
          id: "db-q7",
          order: 7,
          points: 2,
          prompt: "ลบข้อมูลสินค้ารหัส P005 ออกจากตาราง products",
          code: "DELETE FROM products\nWHERE product_id = 'P005';",
          result: "ลบแถวของสินค้า P005 ออกจากตาราง products",
          rubric: "ต้องมี WHERE เพื่อไม่ให้ลบข้อมูลทั้งตาราง",
        },
        {
          id: "db-q8",
          order: 8,
          points: 2,
          prompt: "ลบข้อมูลลูกค้ารหัส 4 ออกจากตาราง customers",
          code: "DELETE FROM customers\nWHERE customer_id = 4;",
          result: "ลบแถวของลูกค้า customer_id = 4 ออกจากตาราง customers",
          rubric:
            "ต้องระบุ DELETE FROM customers (ไม่ใส่ FROM ถือว่าผิดไวยากรณ์ SQL)",
        },
        {
          id: "db-q9",
          order: 9,
          points: 3,
          prompt:
            "แสดงรหัสคำสั่งซื้อ ชื่อ-นามสกุลลูกค้า และวันที่สั่งซื้อ โดยเชื่อมตาราง customers และ orders",
          code: "SELECT o.order_id, c.fullname, o.order_date\nFROM orders o\nINNER JOIN customers c ON o.customer_id = c.customer_id;",
          result: "แสดงรายการสั่งซื้อคู่กับชื่อลูกค้าที่สั่งซื้อ",
          rubric:
            "อนุโลมเขียน JOIN เฉยๆ แทน INNER JOIN และไม่บังคับใช้ Alias หากเขียนชื่อตารางเต็มถูกต้อง",
        },
        {
          id: "db-q10",
          order: 10,
          points: 4,
          prompt:
            "แสดงรหัสคำสั่งซื้อ ชื่อลูกค้า ชื่อสินค้า จำนวน และราคาต่อหน่วย (price จาก products) เชื่อมครบทุกตาราง",
          code: "SELECT o.order_id, c.fullname, p.product_name, od.quantity, p.price\nFROM orders o\nINNER JOIN customers c ON o.customer_id = c.customer_id\nINNER JOIN order_details od ON o.order_id = od.order_id\nINNER JOIN products p ON od.product_id = p.product_id;",
          result: "แสดงรายละเอียดรายการสินค้าในแต่ละคำสั่งซื้อครบทั้ง 4 ตาราง",
          rubric:
            "SELECT ตรงครบ 1 คะแนน + เชื่อมครบ 3 JOIN เงื่อนไข ON ถูกต้อง 3 คะแนน",
        },
        {
          id: "db-q11",
          order: 11,
          points: 2,
          prompt:
            'ค้นหาสินค้าราคาอยู่ระหว่าง 300 ถึง 1,500 บาท และมีตัวอักษร "o" โดยไม่สนตัวพิมพ์เล็ก-ใหญ่',
          code: "SELECT product_name, price\nFROM products\nWHERE price BETWEEN 300 AND 1500\n  AND product_name ILIKE '%o%';",
          result: "Keyboard (590)",
          rubric:
            "อนุโลม (price >= 300 AND price <= 1500) และ LOWER(product_name) LIKE '%o%'",
        },
        {
          id: "db-q12",
          order: 12,
          points: 3,
          prompt:
            "สรุปจำนวนคำสั่งซื้อและยอดเงินรวมของลูกค้าแต่ละรายจากตาราง orders ด้วย GROUP BY",
          code: "SELECT customer_id, COUNT(order_id) AS order_count, SUM(total_price) AS total_spent\nFROM orders\nGROUP BY customer_id;",
          result: "รหัส 1 = 2 ครั้ง (2,320) | รหัส 2 = 1 ครั้ง (4,500)",
          rubric:
            "อนุโลม COUNT(*) แทน COUNT(order_id) และไม่บังคับตั้ง Alias",
        },
        {
          id: "db-q13",
          order: 13,
          points: 4,
          prompt:
            "ค้นหารายชื่อลูกค้าที่ยังไม่เคยสั่งซื้อสินค้าเลยด้วย LEFT JOIN",
          code: "SELECT c.customer_id, c.fullname, c.email\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nWHERE o.order_id IS NULL;",
          result: "customer_id = 3 (วิชัย)",
          rubric:
            "เกณฑ์ 2 คะแนนสำหรับ LEFT JOIN ที่เอา customers ไว้ฝั่งซ้าย + 2 คะแนนสำหรับ WHERE ... IS NULL",
        },
        {
          id: "db-q14",
          order: 14,
          points: 4,
          prompt:
            "เขียนคำสั่ง CREATE TABLE products พร้อม PRIMARY KEY, NOT NULL และ CHECK >= 0",
          code: "CREATE TABLE products (\n  product_id VARCHAR(10) PRIMARY KEY,\n  product_name VARCHAR(100) NOT NULL,\n  price NUMERIC(10,2) NOT NULL CHECK (price >= 0),\n  stock INT NOT NULL CHECK (stock >= 0)\n);",
          result: "สร้างตาราง products พร้อม PK, NOT NULL และ CHECK Constraints ครบ",
          rubric:
            "โครงสร้าง CREATE TABLE + ชนิดข้อมูล 1 คะแนน, PK 1 คะแนน, NOT NULL 1 คะแนน, CHECK(price>=0 และ stock>=0) 1 คะแนน",
        },
      ],
    },
  },

  "31901-2012": {
    courseCode: "31901-2012",
    courseName: "การวิเคราะห์และนำเสนอข้อมูล",
    classroom: "ปวส.1/1",
    academicTerm: "ภาคเรียนที่ 2 ปีการศึกษา 2569",
    gateAssignmentId: "exam-gate-midterm-review-31901-2012",
    scoringSummary: {
      part1Label: "ส่วนที่ 1: ทฤษฎีและการตรวจสอบคุณภาพข้อมูล",
      part1Max: 20,
      part1RawMax: 26,
      part2Label: "ส่วนที่ 2: การเขียนสูตรและคำสั่ง Excel",
      part2Max: 20,
      part2RawMax: 36,
      finalMax: 20,
      ruleNote:
        "คะแนนสุทธิกลางภาคเต็ม 20 คะแนน คิดจากค่าเฉลี่ยของส่วนที่ 1 (เต็ม 20) และส่วนที่ 2 (เต็ม 20) หรือคะแนนที่ครูผู้สอนประเมิน",
    },
    part1: {
      title: "เฉลยส่วนที่ 1: ทฤษฎีและการตรวจสอบคุณภาพข้อมูล",
      maxScore: 20,
      rawMaxScore: 26,
      theoryQuestions: [
        {
          id: "da-t1",
          order: 1,
          points: 2,
          prompt:
            "ลำดับขั้นตอนกระบวนการวิเคราะห์ข้อมูล (Data Analytics Workflow) และความแตกต่างระหว่าง Data (ข้อมูลดิบ) กับ Insight (ข้อค้นพบเชิงลึก)",
          answerPoints: [
            "ขั้นตอน Data Analytics Workflow: 1) รวบรวมข้อมูล (Data Collection) -> 2) ตรวจสอบคุณภาพและทำความสะอาดข้อมูล (Quality & Cleaning) -> 3) วิเคราะห์ข้อมูลหาสถิติ (Data Analysis) -> 4) นำเสนอข้อมูลด้วยภาพ (Visualization) -> 5) สรุปข้อค้นพบและตัดสินใจ",
            "Data (ข้อมูลดิบ) กับ Insight (ข้อค้นพบเชิงลึก): Data คือข้อเท็จจริงดิบที่ยังไม่ผ่านการประมวลผล เช่น ยอดขายแต่ละบิล 120, 55, 60 บาท ส่วน Insight คือข้อค้นพบที่มีความหมายและนำไปตัดสินใจทางธุรกิจได้ เช่น ยอดขายเครื่องดื่มเย็นช่วงบ่ายสูงกว่าช่วงเช้า 2 เท่า จึงควรจัดโปรโมชันช่วงบ่าย",
          ],
          rubric: "ส่วนละ 1 คะแนน รวม 2 คะแนน",
        },
        {
          id: "da-t2",
          order: 2,
          points: 2,
          prompt:
            "ความแตกต่างระหว่าง Numerical Data (ข้อมูลเชิงปริมาณ) กับ Categorical Data (ข้อมูลเชิงคุณภาพ / หมวดหมู่) พร้อมตัวอย่างฟิลด์ในระบบร้านค้าออนไลน์",
          answerPoints: [
            "Numerical Data (ข้อมูลเชิงปริมาณ): คือข้อมูลตัวเลขที่นำไปคำนวณทางคณิตศาสตร์หรือหาค่าเฉลี่ยได้ เช่น price (ราคาสินค้า), qty (จำนวนชิ้นที่สั่งซื้อ), total_sales (ยอดขายรวม)",
            "Categorical Data (ข้อมูลเชิงคุณภาพ / หมวดหมู่): คือข้อมูลข้อความหรือกลุ่มที่ใช้แยกประเภทหรือนับความถี่ เช่น category (หมวดสินค้า), branch (สาขา), status (สถานะคำสั่งซื้อ)",
          ],
          rubric: "ประเภทละ 1 คะแนน รวม 2 คะแนน",
        },
        {
          id: "da-t3",
          order: 3,
          points: 4,
          prompt:
            "ความหมายและผลเสียของมิติคุณภาพข้อมูล (Data Quality) ทั้ง 4 ด้าน ได้แก่ Accuracy (ความถูกต้อง), Completeness (ความครบถ้วน), Consistency (ความสอดคล้อง) และ Duplicate (ข้อมูลซ้ำซ้อน)",
          answerPoints: [
            "1) Accuracy (ความถูกต้อง): ข้อมูลต้องถูกต้องตรงตามความเป็นจริง — ผลเสียหากผิดพลาด: เช่น ยอดขายติดลบหรือกรอกตัวเลขผิด (99999) จะทำให้สรุปยอดรวมผิดและตัดสินใจทางธุรกิจพลาด",
            "2) Completeness (ความครบถ้วน): ข้อมูลต้องครบสมบูรณ์ไม่ขาดหายหรือเป็นค่าว่าง — ผลเสียหากไม่ครบ: ทำให้ค่าเฉลี่ยและจำนวนรายการคลาดเคลื่อนจากความเป็นจริง",
            "3) Consistency (ความสอดคล้อง): ข้อมูลในคอลัมน์เดียวกันต้องใช้รูปแบบและมาตรฐานเดียวกัน — ผลเสียหากไม่สอดคล้อง: เช่น รูปแบบวันที่ต่างกันหรือสะกดชื่อสาขาไม่เหมือนกัน จะทำให้จัดกลุ่ม Filter หรือใช้สูตรนับเงื่อนไขไม่ตรง",
            "4) Duplicate / Uniqueness (ไม่ซ้ำซ้อน): ข้อมูลต้องไม่มีรายการซ้ำโดยไม่จำเป็น — ผลเสียหากซ้ำซ้อน: ทำให้ยอดขายและจำนวนคำสั่งซื้อสูงเกินจริง",
          ],
          rubric: "ด้านละ 1 คะแนน รวม 4 คะแนน",
        },
        {
          id: "da-t4",
          order: 4,
          points: 2,
          prompt:
            "เหตุใดจึงต้องแยกชีต Master_Data (ข้อมูลดิบต้นฉบับ) และห้ามแก้ไขข้อมูลต้นฉบับโดยตรง",
          answerPoints: [
            "เหตุผลที่ต้องแยก Master_Data (ข้อมูลดิบต้นฉบับ): เพื่อเก็บรักษาข้อมูลต้นฉบับไว้เป็นหลักฐานอ้างอิง ป้องกันข้อมูลเสียหายหรือถูกลบผิดพลาดระหว่างทำ Cleaning และสามารถย้อนกลับมาตรวจสอบหรือเริ่มต้นใหม่ได้เสมอ",
            "วิธีปฏิบัติก่อนทำความสะอาดข้อมูล: ต้องคัดลอก/ทำสำเนาชีต (Duplicate Sheet) ไปทำงานในชีตใหม่ เช่น Clean_Data หรือ Analysis_Data เสมอ ห้ามแก้ไขทับในชีตต้นฉบับ",
          ],
          rubric: "อธิบายเหตุผลและขั้นตอนการ Duplicate Sheet ครบถ้วน 2 คะแนน",
        },
        {
          id: "da-t5",
          order: 5,
          points: 4,
          prompt:
            "วิเคราะห์ชุดข้อมูลเงินเดือน 6 คน (15,000 / 16,000 / 16,500 / 17,000 / 18,000 / 150,000): ระบุ Outlier (ค่าผิดปกติ) และอธิบายเหตุใด MEDIAN (ค่ามัธยฐาน) จึงเหมาะสมกว่า AVERAGE (ค่าเฉลี่ย)",
          answerPoints: [
            "Outlier (ค่าผิดปกติ): คือเงินเดือน 150,000 บาท เพราะสูงโดดออกจากกลุ่มพนักงานส่วนใหญ่ (15,000–18,000 บาท) มาก",
            "AVERAGE (ค่าเฉลี่ย) กับ MEDIAN (ค่ามัธยฐาน): หากใช้ AVERAGE จะถูกค่าโดด 150,000 ดึงให้ค่าเฉลี่ยพุ่งสูงผิดจริงเป็น 38,750 บาท ซึ่งไม่สะท้อนรายได้ของพนักงานส่วนใหญ่ ส่วน MEDIAN ยึดค่าตำแหน่งกึ่งกลางได้ (16,500 + 17,000) / 2 = 16,750 บาท จึงทนต่อ Outlier และเป็นตัวแทนที่ดีกว่า",
          ],
          rubric: "ระบุ Outlier 1 คะแนน + เปรียบเทียบเหตุผล MEDIAN vs AVERAGE 3 คะแนน",
        },
      ],
      caseStudyTable: {
        id: "da-q6",
        order: 6,
        points: 6,
        title: "แนวทางการตรวจพบปัญหาคุณภาพข้อมูลจากตารางร้านกาแฟ (ควรระบุได้อย่างน้อย 4 ประเด็น)",
        rubric: "ตอบครบ 4 ปัญหาขึ้นไปพร้อมวิธีแก้ได้เต็ม 6 คะแนน",
        rows: [
          {
            order: 1,
            location: "B002 / คอลัมน์ วันที่",
            issue: "Consistency (รูปแบบวันที่ไม่ตรงกับแถวอื่น 02/11/2026)",
            solution:
              "ปรับรูปแบบวันที่ให้เป็นมาตรฐานเดียวกันทั้งหมด เช่น YYYY-MM-DD (2026-11-02)",
          },
          {
            order: 2,
            location: "B002 / คอลัมน์ สาขา",
            issue: "Consistency / Formatting (มีช่องว่างหน้า-หลังคำว่า เมืองเลย)",
            solution: "ใช้ฟังก์ชัน TRIM() ตัดช่องว่างส่วนเกินออก",
          },
          {
            order: 3,
            location: "B002 / ทั้งแถว (2 แถว)",
            issue: "Duplicate (ข้อมูลซ้ำซ้อนกันทุกคอลัมน์)",
            solution: "ใช้ Remove Duplicates ลบแถวที่ซ้ำออกให้เหลือเพียง 1 รายการ",
          },
          {
            order: 4,
            location: "B003 / คอลัมน์ จำนวน",
            issue: "Completeness (ค่าว่าง Missing Value)",
            solution:
              "ตรวจสอบบิลต้นทาง หรือใช้สูตร COUNTBLANK() ตรวจจับและเติมค่าให้สมบูรณ์ (1 แก้ว)",
          },
          {
            order: 5,
            location: "B004 / คอลัมน์ จำนวน",
            issue: "Accuracy (ค่าติดลบ -3 ไม่สมเหตุสมผล)",
            solution:
              "ตรวจสอบแก้ไขให้เป็นค่าบวกที่ถูกต้อง หรือแยกออกจากชุดคำนวณ",
          },
          {
            order: 6,
            location: "B005 / คอลัมน์ ยอดเงิน",
            issue: "Accuracy / Outlier (ยอดเงิน 99999 สูงผิดปกติต่อ 1 แก้ว)",
            solution:
              "ตรวจสอบใบเสร็จจริงและแก้ไขราคาให้ถูกต้องตามเมนูมอคค่าเย็น",
          },
        ],
      },
      caseStudyInsight: {
        id: "da-q7",
        order: 7,
        points: 6,
        title:
          "แนวทางการเขียน Insight (ข้อค้นพบเชิงลึก) และ Recommendation (ข้อเสนอแนะเชิงปฏิบัติ) จากรายงานร้านค้าออนไลน์",
        insight:
          "แม้ยอดขายรวมจะเติบโตขึ้น 20% (ซึ่งอาจมาจากลูกค้าใหม่หรือแคมเปญการตลาด) แต่ธุรกิจกำลังสูญเสียฐานลูกค้าเก่าอย่างหนัก โดยมีอัตราการกลับมาซื้อซ้ำเหลือเพียง 15% ซึ่งมีสาเหตุสำคัญมาจากปัญหาการจัดส่งล่าช้าในพื้นที่ต่างจังหวัดสูงถึง 40%",
        recommendations: [
          "ด้านการจัดส่งและปฏิบัติการ (Operations / Delivery): ปรับปรุงระบบจัดส่งหรือคัดเลือกบริษัทขนส่งใหม่ในเส้นทางต่างจังหวัดที่เกิดความล่าช้า พร้อมกำหนดเกณฑ์เวลาส่งมอบ (SLA) และระบบติดตามพัสดุอย่างใกล้ชิด",
          "ด้านการรักษาลูกค้า (Customer Retention): จัดทำแคมเปญคูปองชดเชยหรือมอบสิทธิพิเศษให้ลูกค้าที่ได้รับผลกระทบจากการส่งล่าช้า พร้อมดูแลหลังการขายเพื่อกระตุ้นให้กลับมาซื้อซ้ำ",
        ],
        rubric: "เขียน Insight ตรงจุด 3 คะแนน + Recommendation เชิงปฏิบัติ 2 ข้อ 3 คะแนน",
      },
    },
    part2: {
      title: "เฉลยส่วนที่ 2: การเขียนสูตรและคำสั่ง Excel (ชุดข้อมูล Sales_Data)",
      maxScore: 20,
      rawMaxScore: 36,
      introNote:
        "อนุโลมตัวพิมพ์เล็ก-ใหญ่ในชื่อฟังก์ชัน และอนุโลมใช้เครื่องหมาย ; แทน , หากโครงสร้างและช่วงเซลล์ถูกต้อง (คะแนนเต็ม 20 จากคะแนนรวม 36 คะแนน)",
      questions: [
        {
          id: "da-q1",
          order: 1,
          points: 2,
          prompt: "ยอดขายรวมทั้งหมด (F2 ถึง F9)",
          code: "=SUM(F2:F9)",
          result: "123,400",
          rubric: "ใส่เครื่องหมาย = และช่วงเซลล์ F2:F9 ครบถ้วน",
        },
        {
          id: "da-q2",
          order: 2,
          points: 2,
          prompt: "ยอดขายเฉลี่ยต่อคำสั่งซื้อ (F2:F9)",
          code: "=AVERAGE(F2:F9)",
          result: "15,425",
          rubric: "ต้องใช้ชื่อฟังก์ชัน AVERAGE เต็ม (ไม่ใช่ AVG)",
        },
        {
          id: "da-q3",
          order: 3,
          points: 2,
          prompt: "ค่ามัธยฐาน (Median) ของยอดขาย (F2:F9)",
          code: "=MEDIAN(F2:F9)",
          result: "7,200 (ค่ากึ่งกลางระหว่าง 4,800 กับ 9,600)",
          rubric: "ระบุช่วงเซลล์ F2:F9 ถูกต้อง",
        },
        {
          id: "da-q4",
          order: 4,
          points: 2,
          prompt: "ยอดขายสูงสุดและยอดขายต่ำสุด (2 สูตร)",
          code: "=MAX(F2:F9)\n=MIN(F2:F9)",
          result: "MAX = 46,000 | MIN = 1,800",
          rubric: "ให้สูตรละ 1 คะแนน",
        },
        {
          id: "da-q5",
          order: 5,
          points: 2,
          prompt: "นับจำนวนเซลล์ว่างในคอลัมน์ชื่อพนักงาน (B2:B9)",
          code: "=COUNTBLANK(B2:B9)",
          result: "1 (เซลล์ B8)",
          rubric: "ต้องใช้ COUNTBLANK กับช่วง B2:B9",
        },
        {
          id: "da-q6",
          order: 6,
          points: 2,
          prompt: "ตัดช่องว่างส่วนเกินออกจากเซลล์ B2",
          code: "=TRIM(B2)",
          result: '"สมชาย"',
          rubric: "ระบุ B2 ถูกต้อง",
        },
        {
          id: "da-q7",
          order: 7,
          points: 2,
          prompt: "ส่วนเบี่ยงเบนมาตรฐานแบบกลุ่มตัวอย่าง (F2:F9)",
          code: "=STDEV.S(F2:F9)",
          result: "ประมาณ 16,760.22",
          rubric: "อนุโลม =STDEV(F2:F9)",
        },
        {
          id: "da-q8",
          order: 8,
          points: 2,
          prompt: 'นับจำนวนคำสั่งซื้อในสาขา "กรุงเทพ" (C2:C9)',
          code: '=COUNTIF(C2:C9, "กรุงเทพ")',
          result: "4",
          rubric: 'เงื่อนไขข้อความต้องมีเครื่องหมาย "..." ล้อมรอบ',
        },
        {
          id: "da-q9",
          order: 9,
          points: 3,
          prompt: 'ยอดขายรวม (F2:F9) เฉพาะสถานะ "สำเร็จ" (G2:G9)',
          code: '=SUMIF(G2:G9, "สำเร็จ", F2:F9)',
          result: "113,800",
          rubric:
            "ลำดับพารามิเตอร์ SUMIF: (ช่วงเงื่อนไข, เงื่อนไข, ช่วงผลรวม) — อนุโลมใช้ SUMIFS ก็ได้",
        },
        {
          id: "da-q10",
          order: 10,
          points: 3,
          prompt: 'ยอดขายเฉลี่ย (F2:F9) เฉพาะหมวด "อุปกรณ์เสริม" (D2:D9)',
          code: '=AVERAGEIF(D2:D9, "อุปกรณ์เสริม", F2:F9)',
          result: "ประมาณ 2,166.67",
          rubric: 'อนุโลมใช้ AVERAGEIFS(F2:F9, D2:D9, "อุปกรณ์เสริม")',
        },
        {
          id: "da-q11",
          order: 11,
          points: 3,
          prompt: 'ประเมินยอดขายที่ F2: >= 10,000 แสดง "ยอดสูง" มิฉะนั้น "ยอดปกติ"',
          code: '=IF(F2>=10000, "ยอดสูง", "ยอดปกติ")',
          result: 'สำหรับ F2 = 1,800 ได้ผลลัพธ์ "ยอดปกติ"',
          rubric:
            "เกณฑ์ 1 คะแนนเงื่อนไข >=10000, 1 คะแนนค่าจริง, 1 คะแนนค่าเท็จ (ห้ามใส่ลูกน้ำใน 10000)",
        },
        {
          id: "da-q12",
          order: 12,
          points: 3,
          prompt: 'นับจำนวนคำสั่งซื้อสาขา "กรุงเทพ" (C2:C9) และหมวด "คอมพิวเตอร์" (D2:D9)',
          code: '=COUNTIFS(C2:C9, "กรุงเทพ", D2:D9, "คอมพิวเตอร์")',
          result: "2 (แถว 6 และ 9)",
          rubric: "ต้องใช้ COUNTIFS (มี S) เพราะมี 2 เงื่อนไข",
        },
        {
          id: "da-q13",
          order: 13,
          points: 4,
          prompt:
            'ยอดขายรวม (F2:F9) สาขา "กรุงเทพ", สถานะ "สำเร็จ", จำนวนชิ้น >= 2 (E2:E9)',
          code: '=SUMIFS(F2:F9, C2:C9, "กรุงเทพ", G2:G9, "สำเร็จ", E2:E9, ">=2")',
          result: "50,300 (1,800 + 2,500 + 46,000)",
          rubric:
            'ลำดับ SUMIFS: ช่วงผลรวม F2:F9 อยู่พารามิเตอร์แรกสุด ตามด้วยคู่เงื่อนไขทั้ง 3 คู่ (และ ">=2" ต้องมีฟันหนู)',
        },
        {
          id: "da-q14",
          order: 14,
          points: 4,
          prompt:
            'ยอดขายเฉลี่ย (F2:F9) หมวด "คอมพิวเตอร์", สถานะ "สำเร็จ", ยอดขาย > 25,000',
          code: '=AVERAGEIFS(F2:F9, D2:D9, "คอมพิวเตอร์", G2:G9, "สำเร็จ", F2:F9, ">25000")',
          result: "39,000 ((32,000 + 46,000) / 2)",
          rubric:
            "ลำดับ AVERAGEIFS: ช่วงหาค่าเฉลี่ย F2:F9 อยู่พารามิเตอร์แรกสุด ตามด้วยคู่เงื่อนไขทั้ง 3 คู่",
        },
      ],
    },
  },
};

function getMidtermReviewBank(courseId) {
  return MIDTERM_REVIEW_BANKS[String(courseId || "").trim()] || null;
}

function parseReviewGateMeta(record) {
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
  MIDTERM_REVIEW_BANKS,
  getMidtermReviewBank,
  parseReviewGateMeta,
};
