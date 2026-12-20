# CITY DAYS

เกมแฟนเมด (ไม่เป็นทางการ) ธีม Project Moon ช่วงเวลา Limbus Company Canto 10
คุณคือพลเมืองธรรมดาของ The City ใช้ชีวิตไปทีละวัน

## วิธีเล่น
- 1 เวฟ = **ต่อสู้ → เหตุการณ์ → พักผ่อน**
- เล่นครบ **10 เวฟ** (เวฟ 5 และ 10 เป็นบอส)
- ต่อสู้แบบผลัดกันเล่น: เลือกสกิล ฟัน / แทง / ทุบ แล้วโยนเหรียญ ยิ่ง Sanity สูง โอกาสออกหัวยิ่งมาก
- ศัตรูมีจุดอ่อนต่างกันตามประเภทการโจมตี
- ช่วงพักมี 2 แอ็กชันต่อเวฟ ใช้ฟื้น HP / Sanity หรืออัปเกรด
- เกมเซฟอัตโนมัติด้วย localStorage

## เปิดบน GitHub Pages
1. สร้าง repository ใหม่ แล้วอัปโหลด `index.html`, `style.css`, `game.js`, `sprites.js`, `README.md` และโฟลเดอร์ `assets/`
2. ไปที่ Settings → Pages → Source: `Deploy from branch` → branch `main` / folder `/ (root)`
3. รอสักครู่แล้วเปิดลิงก์ `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`

## ปรับแต่ง
ทุกอย่างอยู่ใน `game.js`: ศัตรู (`ENEMIES`, `BOSSES`), เหตุการณ์ (`EVENTS`), สกิล (`SKILLS`)

## ภาพประกอบ
- พื้นหลังฉาก: `assets/bg-alley.png`
- ตัวละคร/ศัตรู/NPC: วางไฟล์ PNG ที่ `assets/chars/<id>.png` (id เช่น `player`, `thug`, `hound`, `freelancer`, `distortion`, `collector`, `mimic`, `boss5`, `boss10`, `vendor`, `child`, `signboard`, `shopkeeper`, `light`, `gang`, `books`)
- ร้านค้า: `assets/shops/<id>.png` (`home`, `diner`, `tea`, `gym`, `armor`)
- ถ้าไม่มีไฟล์ PNG เกมจะใช้ภาพ SVG ในตัวจาก `sprites.js` แทนอัตโนมัติ
