# ListGet

วิดเจ็ตบนเดสก์ท็อป Windows สำหรับติดตามค่าสมาชิกรายเดือน (Subscription) และค่าผ่อน Shopee PayLater พร้อมกราฟสัดส่วนรายจ่าย ปฏิทินวันจ่าย และราคาหุ้นสหรัฐฯ

สร้างด้วย [Tauri](https://tauri.app) + React + TypeScript

## ฟีเจอร์

- หน้า 1: รายการ Subscription + PayLater, แถบงบประมาณรายเดือน, แท็กทดลองฟรี
- หน้า 2: กราฟวงกลมสัดส่วนรายจ่าย + ปฏิทินวันตัดบิล
- หน้า 3: ราคาหุ้นสหรัฐฯ พร้อมกราฟเส้นย่อ (sparkline)
- แจ้งเตือนก่อนถึงวันตัดบิล (ตั้งจำนวนวันล่วงหน้าได้)
- แปลงสกุลเงิน USD → THB อัตโนมัติ (อัปเดตทุก 6 ชั่วโมง)
- ธีมสว่าง/มืด, ปรับรูปทรง/สี/ความโปร่งใส/ขนาดได้อิสระ, ซ่อน/แสดงแต่ละส่วนได้
- สำรอง/นำเข้าข้อมูลเป็นไฟล์ .json
- ย่อไปอยู่ที่ system tray ได้ (ไอคอนถาดระบบ: แสดงหน้าต่าง / ออกจากโปรแกรม)

## ดาวน์โหลด

ตัว .exe/.msi ถูกสร้างอัตโนมัติทุกครั้งที่มีการ push ขึ้น `main` โดย GitHub Actions
ไปที่แท็บ **Actions** ของ repo นี้ → เลือก workflow run ล่าสุดที่ผ่าน → ดาวน์โหลดไฟล์จากส่วน **Artifacts** (`listget-windows`)

หรือถ้า push แท็กแบบ `v1.0.0` จะมีการสร้าง GitHub Release พร้อมไฟล์ติดตั้งให้อัตโนมัติ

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
