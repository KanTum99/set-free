# omo + FreeLLMAPI บน Termux (Fresh Install)

คำแนะนำสำหรับการติดตั้งและใช้งาน **Oh-My-OpenAgent (omo)** ร่วมกับ **FreeLLMAPI** บนสภาพแวดล้อม **Termux** เริ่มต้นใหม่

## 📋 เตรียมพร้อมก่อนติดตั้ง

```bash
# อัปเดต Termux และติดตั้งพื้นฐาน
pkg update && pkg upgrade -y
pkg install proot-distro git curl nodejs -y
```

## 🏗️ ขั้นตอนติดตั้งครบวงจร

### 1. ติดตั้ง Ubuntu ผ่าน Proot-distro
```bash
proot-distro install ubuntu
```

### 2. โคลนโปรเจกต์ FreeLLMAPI
```bash
git clone https://github.com/KanTum99/set-free.git
cd set-free
```

### 3. ติดตั้ง dependencies และ Build
```bash
npm install
npm run build
```

### 4. ติดตั้ง OMP (Oh-My-OpenAgent)
```bash
npm install -g oh-my-openagent
# หรือ
npx omp
```

### 5. ตั้งค่าคอนฟิก omo ให้กับ freellmapi
```bash
# สร้างโฟลเดอร์ config
mkdir -p /root/.omp

# สร้างไฟล์ omo.jsonc ที่มีโปรไฟล์ freellmapi/auto
cat > /root/.omp/omo.jsonc << 'EOF'
{
  "$schema": "https://raw.githubusercontent.com/code-yeongyu/oh-my-openagent/dev/assets/omo.schema.json",
  "model_profile": "freellmapi/auto",
  "categories": {
    "explore": { "model": "freellmapi/auto" },
    "librarian": { "model": "freellmapi/auto" },
    "plan-consultant": { "model": "freellmapi/auto" },
    "plan-reviewer": { "model": "freellmapi/auto" },
    "architect": { "model": "freellmapi/auto" },
    "artistry": { "model": "freellmapi/auto" },
    "deep-high": { "model": "freellmapi/auto" },
    "deep-low": { "model": "freellmapi/auto" },
    "quick": { "model": "freellmapi/auto" },
    "ultrabrain": { "model": "freellmapi/auto" },
    "unspecified-high": { "model": "freellmapi/auto" },
    "unspecified-low": { "model": "freellmapi/auto" },
    "visual-engineering": { "model": "freellmapi/auto" },
    "writing": { "model": "freellmapi/auto" }
  },
  "_migrations": [
    "2026-07-opencode-config-unification",
    "2026-08-reasoning-unification",
    "2026-09-opencode-routing-notice"
  ]
}
EOF

# คัดลอกไปที่ /root/.omo/ เพื่อความสะดวก
mkdir -p /root/.omo
cp /root/.omp/omo.jsonc /root/.omo/omo.jsonc
```

## 🚀 ใช้งานหลังติดตั้ง

### รัน omo แบบง่าย
```bash
omo
```

### หรือรันพร้อม FreeLLMAPI server
```bash
# เริ่ม server (ทำครั้งเดียว)
npm run dev

# ใช้ omo
omo
```

### ตรวจสอบการทำงาน
```bash
# ตรวจสอบ omo version
omo --version

# ตรวจสอบ FreeLLMAPI models
curl http://localhost:3001/v1/models
```

## 💡 ทิปสั้นๆ

- **ครั้งแรก**: รัน `npx freellmapi setup-full` จะติดตั้งครบ (Node, Proot, Ubuntu, FreeLLMAPI, OMP)
- **ครั้งต่อไป**: รัน `omo` ได้ทันที (เพราะ config ไว้แล้ว)
- **เปลี่ยนโปรไฟล์**: แก้ไข `/root/.omp/omo.jsonc` ปรับ `model_profile` ตามต้องการ
- **ลบและติดตั้งใหม่**: 
  ```bash
  rm -rf /root/.omp /root/.omo
  npx freellmapi setup-full
  ```

## 🛠️ คำสั่งด่วน (Quick Commands)

```bash
# ติดตั้งใหม่ทั้งหมด (Fresh Termux)
npx freellmapi setup-full

# ใช้ omo เฉยๆ (หลังตั้งค่าแล้ว)
omo

# ตั้งค่าโปรไฟล์ใหม่
npx freellmapi setup-full --profile auto
```