# ListGet

วิดเจ็ตบนเดสก์ท็อป Windows สำหรับติดตามค่าสมาชิกรายเดือน (Subscription) และค่าผ่อน SPayLater พร้อมกราฟสัดส่วนรายจ่าย ปฏิทินวันจ่าย และราคาหุ้นสหรัฐฯ

สร้างด้วย [Tauri](https://tauri.app) + React + TypeScript

## ฟีเจอร์

- หน้า 1: รายการ Subscription + SPayLater, ยอดที่เหลือต้องจ่าย/จ่ายแล้ว และงบรายเดือน, แท็กทดลองฟรี
- หน้า 2: กราฟวงกลมสัดส่วนรายจ่าย + ปฏิทินวันตัดบิล
- หน้า 3: ราคาหุ้นสหรัฐฯ พร้อมกราฟเส้นย่อ (sparkline)
- แจ้งเตือนก่อนถึงวันตัดบิล (ตั้งจำนวนวันล่วงหน้าได้)
- แปลงสกุลเงิน USD → THB อัตโนมัติ (อัปเดตทุก 6 ชั่วโมง)
- ธีมสว่าง/มืด, ปรับรูปทรง/สี/ความโปร่งใส/ขนาดได้อิสระ, ซ่อน/แสดงแต่ละส่วนได้
- สำรอง/นำเข้าข้อมูลเป็นไฟล์ .json
- เปิดโปรแกรมอัตโนมัติเมื่อเข้า Windows
- ย่อไปอยู่ที่ system tray ได้ (ไอคอนถาดระบบ: แสดงหน้าต่าง / ออกจากโปรแกรม)

## ดาวน์โหลด

ดาวน์โหลดไฟล์ติดตั้ง (`ListGet_x.y.z_x64-setup.exe`) จากหน้า [Releases](https://github.com/intjct/ListGet/releases/latest)
หลังติดตั้งแล้ว อัปเดตได้ในโปรแกรมที่ ตั้งค่า → อัปเดตโปรแกรม

### ปล่อยเวอร์ชันใหม่

1. แก้เลขเวอร์ชันใน `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` และ `package.json`
2. push แท็กที่ตรงกับเวอร์ชัน เช่น `v0.2.0` แล้ว GitHub Actions จะสร้าง Release พร้อม `latest.json` ให้

การ build ต้องมี secret `TAURI_SIGNING_PRIVATE_KEY` สำหรับเซ็นไฟล์อัปเดต

## พัฒนาโปรเจกต์ (dev)

ต้องมี [Node.js](https://nodejs.org) และสำหรับรันแอปจริง (ไม่ใช่แค่พรีวิวหน้าเว็บ) ต้องมี [Rust + เครื่องมือของ Tauri](https://tauri.app/start/prerequisites/) ด้วย

```powershell
npm install
npm run tauri dev
```

พรีวิวเฉพาะหน้าเว็บ (ไม่ต้องลง Rust แต่หุ้น/อัตราแลกเปลี่ยนจะโหลดไม่ได้เพราะติด CORS ของเบราว์เซอร์):

```powershell
npm run dev
```

## สร้างไฟล์ติดตั้งเอง

```powershell
npm run tauri build
```

ไฟล์จะอยู่ที่ `src-tauri/target/release/bundle/`

## โครงสร้างโปรเจกต์

```
src/                 # React + TypeScript frontend
  components/         # Widget, SettingsPanel, pages (List/Charts/Stocks)
  data/                # persistence (tauri-plugin-store) + backup/import
  hooks/useAppState.ts # state หลักของแอป
  lib/                 # format, fx rate, stock fetch, notifications
src-tauri/            # Rust backend (window, tray, plugins)
.github/workflows/    # CI build .exe อัตโนมัติ
```
