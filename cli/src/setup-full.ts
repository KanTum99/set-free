import { execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

export async function runSetupFull() {
  console.log('🚀 [FreeLLMAPI + OMP] เริ่มต้นกระบวนการติดตั้งแบบครบวงจร (Full Setup)...');

  // 1. ตรวจสอบ Node.js
  try {
    const nodeVersion = process.version;
    const major = parseInt(nodeVersion.replace('v', '').split('.')[0], 10);
    if (major < 20) {
      console.error(`❌ Node.js เวอร์ชันปัจจุบันคือ ${nodeVersion} แต่ต้องการ Node.js >= 20`);
      process.exit(1);
    }
    console.log(`✓ ตรวจพบ Node.js ${nodeVersion}`);
  } catch {
    console.error('❌ ไม่พบ Node.js กรุณาติดตั้ง Node.js >= 20 ก่อน');
    process.exit(1);
  }

  // 2. จำลอง/ตรวจสอบ Proot-distro / Ubuntu environment
  console.log('📦 ตรวจสอบสภาพแวดล้อม Proot-distro และ Ubuntu...');
  try {
    // ตรวจสอบไฟล์ระบบพื้นฐานหรือติดตั้งเครื่องมือจำเป็นถ้าอยู่ใน Termux
    if (fs.existsSync('/data/data/com.termux')) {
      console.log('📱 ตรวจพบสภาพแวดล้อม Termux กำลังตรวจสอบ proot-distro...');
      try {
        execSync('proot-distro --version', { stdio: 'inherit' });
      } catch {
        console.log('⚙️ กำลังติดตั้ง proot-distro และ ubuntu...');
        execSync('pkg update -y && pkg install proot-distro -y', { stdio: 'inherit' });
        try {
          execSync('proot-distro install ubuntu', { stdio: 'inherit' });
        } catch (e) {
          console.log('ℹ️ Ubuntu อาจถูกติดตั้งไว้แล้ว ข้ามขั้นตอนติดตั้งซ้ำ');
        }
      }
    } else {
      console.log('✓ รันบน Linux Standard Environment ปกติ');
    }
  } catch (err) {
    console.warn('⚠️ คำเตือนเรื่อง Proot-distro:', err);
  }

  // 3. Clone หรือตั้งค่า FreeLLMAPI workspace
  const targetDir = process.cwd();
  console.log(`📂 โฟลเดอร์ทำงานปัจจุบัน: ${targetDir}`);

  console.log('📥 กำลังติดตั้ง Dependencies และ Build FreeLLMAPI...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✓ Build FreeLLMAPI สำเร็จ');
  } catch (err) {
    console.error('❌ เกิดข้อผิดพลาดในการ Build FreeLLMAPI:', err);
    process.exit(1);
  }

  // 4. ติดตั้ง OMP (Oh-My-OpenAgent)
  console.log('🤖 กำลังตรวจสอบและติดตั้ง OMP (Oh-My-OpenAgent)...');
  try {
    execSync('npm install -g oh-my-openagent || npm install oh-my-openagent', { stdio: 'inherit' });
  } catch {
    console.log('ℹ️ OMP อาจติดตั้งอยู่แล้ว หรือจะใช้งานผ่าน npx แทน');
  }

  // 5. เชื่อมประสาน OMP Config (/root/.omp/omo.jsonc)
  const ompDir = path.join(process.env.HOME || '/root', '.omp');
  if (!fs.existsSync(ompDir)) {
    fs.mkdirSync(ompDir, { recursive: true });
  }

  const omoConfigPath = path.join(ompDir, 'omo.jsonc');
  const omoConfigContent = `{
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
  "_migrations": ["2026-07-opencode-config-unification", "2026-08-reasoning-unification", "2026-09-opencode-routing-notice"]
}
`;

  fs.writeFileSync(omoConfigPath, omoConfigContent, 'utf-8');
  console.log(`✓ บันทึกไฟล์ตั้งค่าเชื่อมโยง OMP ที่: ${omoConfigPath}`);

  console.log('\n✨ ติดตั้งและเชื่อมโยงระบบ "omp + freellmapi" สำเร็จเรียบร้อยแล้ว!');
  console.log('💡 คุณสามารถเริ่มใช้งานได้ทันทีด้วยคำสั่ง: npm run dev หรือ omo');
}
