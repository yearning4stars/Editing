# CITY DAYS

เกมแฟนเมด (ไม่เป็นทางการ) ธีม Project Moon ช่วงเวลา Limbus Company Canto 10
คุณคือพลเมืองธรรมดาของ The City ใช้ชีวิตไปทีละวัน

## วิธีเล่น
- 1 เวฟ = **ต่อสู้ → เหตุการณ์ → พักผ่อน** ครบ **10 เวฟ** (เวฟ 5 และ 10 เป็นบอส)
- **ต่อสู้:** ศัตรูหลายตัว เรียงเทิร์นตามความเร็ว คลิกศัตรูในฉากเพื่อเลือกเป้าหมาย
  - ปุ่ม ต่อสู้ / ไอเทม / รวมสมาธิ · สกิลมี *ค่าพลังงาน* และ *คูลดาวน์* · สกิลใหม่ปลดล็อกตามเลเวล
  - โยนเหรียญ: ยิ่ง Sanity สูง โอกาสออกหัวยิ่งมาก · ศัตรูมีจุดอ่อนตามประเภท ฟัน/แทง/ทุบ
- **เหตุการณ์:** สุ่มจาก 9 แบบ มีตัวเลือกเสี่ยงดวง
- **พักผ่อน:** ทำได้ 2 อย่างต่อเวฟ · ร้านค้า (ซื้อ/ขาย) และกระเป๋าไม่เสียแอ็กชัน
- **กระเป๋า/อุปกรณ์:** สวมอุปกรณ์ 8 ช่อง ใช้แต้มอัปเกรดใส่ STR/DEX/CON/INT/FTH/LCK
- เซฟอัตโนมัติด้วย localStorage

## โครงสร้างโฟลเดอร์
```
index.html
css/
  base.css        สี ฟอนต์ เลย์เอาต์หลัก ปุ่ม แถบ HP
  stage.css       ฉากภาพประกอบ ตัวละคร ศัตรู ร้านค้า
  battle.css      หน้าต่อสู้ ลำดับเทิร์น การ์ดสกิล
  inventory.css   กระเป๋า อุปกรณ์ ร้านค้า
js/
  core/           util.js (ตัวช่วย) · config.js (ค่าคงที่) · state.js (สถานะ+เซฟ)
  data/           ข้อมูลล้วน แก้ได้ง่าย
    skills.js     สกิล (พลังงาน/คูลดาวน์/เลเวลปลดล็อก)
    items.js      ไอเทม ของใช้ อุปกรณ์ รายการสินค้า
    enemies.js    ศัตรู บอส แผนแต่ละเวฟ การปรับตัวเลขตามเวฟ
    events.js     เหตุการณ์
    rest.js       กิจกรรมช่วงพักผ่อน
  art/sprites.js  ภาพ SVG สำรอง (ใช้เมื่อไม่มีไฟล์ PNG)
  systems/        player.js · battle.js · event.js · rest.js · flow.js
  ui/             render.js (ฉาก/แถบสถานะ) · inventory.js (หน้ากระเป๋า)
  main.js         จุดเริ่มเกม
assets/
  bg/alley.png    พื้นหลังฉาก
  chars/          PNG ตัวละคร/ศัตรู/NPC  (<id>.png)
  shops/          PNG ฉากร้านค้า        (<id>.png)
```

## อยากแก้อะไร ไปที่ไหน
| ต้องการ | ไฟล์ |
|---|---|
| เพิ่ม/แก้สกิล | `js/data/skills.js` |
| เพิ่ม/แก้ไอเทม อุปกรณ์ ราคา | `js/data/items.js` |
| เพิ่ม/แก้ศัตรู บอส จำนวนศัตรูต่อเวฟ | `js/data/enemies.js` |
| เพิ่ม/แก้เหตุการณ์ | `js/data/events.js` |
| แก้กิจกรรมตอนพัก | `js/data/rest.js` |
| ปรับสูตรค่าสถานะ (HP, คริ, หลบ) | `js/systems/player.js` |
| ปรับกติกาการต่อสู้ | `js/systems/battle.js` |
| จำนวนเวฟ พลังงานเริ่มต้น แต้มต่อเลเวล | `js/core/config.js` |
| หน้าตา/สี | `css/*.css` |

## ใส่ภาพของตัวเอง
วางไฟล์ PNG ชื่อตรงกับ id แล้วเกมจะใช้แทน SVG สำรองอัตโนมัติ
- `assets/chars/`: `player`, `rats`, `golem`, `thug`, `strays`, `freelancer`, `distortion`, `collector`, `mimic`, `boss5`, `boss10`, `vendor`, `child`, `signboard`, `shopkeeper`, `light`, `gang`, `books`, `scrap`
- `assets/shops/`: `home`, `diner`, `tea`, `gym`, `armor`
- พื้นหลัง: `assets/bg/alley.png`

## เปิดบน GitHub Pages
1. อัปโหลดทั้งโปรเจกต์ (รวมโฟลเดอร์) ขึ้น repository
2. Settings → Pages → Source: `Deploy from branch` → `main` / `/ (root)`
3. เปิด `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`

> สคริปต์เป็นแบบธรรมดา (ไม่ใช้ ES modules) จึงเปิด `index.html` ตรงๆ จากเครื่องได้เลย
> ลำดับการโหลดสคริปต์ใน `index.html` สำคัญ: core → data → art → systems → ui → main
