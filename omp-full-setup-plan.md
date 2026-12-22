# แผนการติดตั้งแบบครบวงจร: Proot-Distro + Ubuntu + FreeLLMAPI + OMP Setup (`npx freellmapi setup-full`)

เอกสารฉบับนี้บันทึกขั้นตอนและแผนการทำงานของคำสั่งอัตโนมัติ `npx freellmapi setup-full` สำหรับมือบนเครื่องเปล่า (เช่น Termux / Linux environment) เพื่อติดตั้งทุกอย่างจบในคำสั่งเดียว

---

## 🏗️ ขั้นตอนการทำงานของสคริปต์อัตโนมัติ (`setup-full`)

### 1. ตรวจสอบและติดตั้ง Environment พื้นฐาน (Proot-Distro & Ubuntu)
- ตรวจสอบว่ารันอยู่บนสภาพแวดล้อมที่รองรับ (เช่น Termux / Linux)
- ติดตั้งแพ็กเกจจำเป็น เช่น `proot-distro`, `git`, `curl`, `node` (Node.js >= 20)
- ติดตั้งและล็อกอินเข้าสู่ Ubuntu instance ผ่าน `proot-distro` (หากยังไม่ได้ติดตั้ง)

### 2. โคลนและติดตั้ง FreeLLMAPI
- โคลนโปรเจกต์ FreeLLMAPI จาก Repository เข้าสู่โฟลเดอร์เป้าหมาย
- รันคำสั่งติดตั้ง dependencies และ build ระบบ:
  ```bash
  npm install
  npm run build
  ```

### 3. ติดตั้งและตั้งค่า Oh-My-OpenAgent (OMP)
- ติดตั้ง `omp` CLI อย่างเป็นทางการลงในระบบ
- สร้างโครงสร้างโฟลเดอร์คอนฟิกที่ `/root/.omp/`

### 4. เชื่อมประสานระบบ (Cross-Integration)
- เขียนไฟล์คอนฟิก `/root/.omp/omo.jsonc` กำหนดให้ `omp` ใช้โหมด `freellmapi/auto` เป็นค่าเริ่มต้น
- ผูกเส้นทาง API Gateway ของ FreeLLMAPI เข้ากับตัวรัน Agent ของ OMP

---

## 🛠️ รูปแบบคำสั่งที่จะใช้งานจริง (เมื่อเผยแพร่หรือรันโลคัล)

```bash
npx freellmapi setup-full
```
หรือระบุตัวเลือกเพิ่มเติม:
```bash
npx freellmapi setup-full --profile auto --port 3000
```
