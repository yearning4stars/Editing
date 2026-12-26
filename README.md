# CITY DAYS

เกมแฟนเมด (ไม่เป็นทางการ) ธีม Project Moon ช่วงเวลา Limbus Company Canto 10
คุณคือพลเมืองธรรมดาของ The City ใช้ชีวิตไปทีละวัน

## วิธีเล่น
- 1 เวฟ = **ต่อสู้ → เหตุการณ์ → พักผ่อน** ครบ **10 เวฟ** (เวฟ 5 และ 10 เป็นบอส)
- **ต่อสู้ (ระบบ Clash):** ศัตรูหลายตัว คลิกศัตรูในฉากเพื่อเลือกเป้าหมาย
  - ทุกรอบ **ศัตรูเลือกท่าล่วงหน้าและโชว์ให้เห็น** (ชื่อท่า ประเภท จำนวนเหรียญ พลัง ดาเมจโดยประมาณ ⚠ = ท่าอันตราย) แล้วผู้เล่นค่อยเลือกท่า
  - ถ้าใช้สกิล **ตัวเดียว** โจมตีศัตรู จะเกิด **Clash** กับท่าของตัวนั้น: ทั้งสองฝ่ายทอยเหรียญ พลัง = power + (จำนวนหัว × cp)
    ฝั่งพลังสูงกว่าชนะรอบนั้น ฝั่งแพ้เสียเหรียญ 1 อัน ทำซ้ำจนฝั่งใดฝั่งหนึ่งหมดเหรียญ แล้วผู้ชนะใช้เหรียญที่เหลือโจมตี (พลังเท่ากัน = ทอยใหม่)
  - สกิลโจมตีหมู่ (ฟันกวาด) ไม่เกิด Clash · ตั้งรับลดดาเมจ 50% · ศัตรูตัวอื่นที่ไม่ได้ปะทะจะโจมตีใส่คุณตรงๆ ตามลำดับความเร็ว
  - ปุ่ม ต่อสู้ / ไอเทม / รวมสมาธิ · สกิลมีค่าพลังงานและคูลดาวน์ · ปลดล็อกตามเลเวล
  - มีอนิเมชัน Clash และการโจมตี (กดข้ามได้ หรือปิดที่ช่อง "อนิเมชันการต่อสู้" ด้านล่าง)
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
    enemies.js    ศัตรู ท่าของศัตรู บอส แผนแต่ละเวฟ ตัวคูณความยาก
    events.js     เหตุการณ์
    rest.js       กิจกรรมช่วงพักผ่อน
  art/sprites.js  ภาพ SVG สำรอง (ใช้เมื่อไม่มีไฟล์ PNG)
  systems/        player.js · battle.js · event.js · rest.js · flow.js
  ui/             render.js (ฉาก/แถบสถานะ) · inventory.js (หน้ากระเป๋า) · anim.js (อนิเมชันต่อสู้/Clash)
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
| ปรับกติกาการต่อสู้/Clash | `js/systems/battle.js` |
| เงิน Ahn สะสม / ร้านสำนักงาน (ราคาที่มา = `G.ORIGIN_COST` ใน `js/data/origins.js`, อัปเกรดถาวร = `G.PERKS` ใน `js/data/jobs.js`) | `G.Meta` ใน `js/core/state.js` |
| เพิ่ม/แก้ "ที่มา" (Origin: Wings/Syndicates/Association ฯลฯ) และโบนัส/ราคา | `js/data/origins.js` |
| เหตุผลสมัคร (REASON) | `js/data/jobs.js` (หน้าตา: `js/ui/lobby.js` + `css/lobby.css`) |
| เพิ่ม/แก้เหตุการณ์ (สุ่ม 3 ให้เลือก 1 · ตัวเลือกตายตัว/เช็กค่าสถานะด้วยเหรียญ) | `js/data/events.js` (ตรรกะ: `js/systems/event.js`) |
| เสียงเอฟเฟค (เสียงสังเคราะห์ในตัว · ใส่ไฟล์เสียงของตัวเองแทนได้) | `js/core/sfx.js` / `js/data/sfx.js` + โฟลเดอร์ `assets/sfx/` |
| เพิ่ม/แก้สูตรคราฟ (วัตถุดิบ ค่าแรง ของที่ได้) | `js/data/recipes.js` (ไอเทมใหม่ใส่ที่ `js/data/items.js`) |
| ปรับหน้าตาอนิเมชัน | `js/ui/anim.js` + `css/stage.css` |
| ปรับเลย์เอาต์ UI จอเดียว (ปุ่ม/แผงล่าง/ลำดับเทิร์น) | `index.html` + `css/base.css` + `css/battle.css` |
| ไอคอนลายเส้น (แทนอีโมจิ) | `js/ui/icons.js` |
| ปรับความยากภาพรวม | `js/data/enemies.js` (`ENEMY_POWER_MULT`, `BOSS_POWER`, `WAVE_SCALE`) |
| จำนวนเวฟ พลังงานเริ่มต้น แต้มต่อเลเวล | `js/core/config.js` |
| หน้าตา/สี | `css/*.css` |

## ใส่ภาพของตัวเอง
วางไฟล์ PNG ชื่อตรงกับ id แล้วเกมจะใช้แทน SVG สำรองอัตโนมัติ
- `assets/chars/`: `player`, `rats`, `g9`, `g8`, `g7`, `g6`, `iron`, `butcher`, `axegang`, `dogs`, `zwei`, `boss5`, `boss10`, `vendor`, `child`, `signboard`, `shopkeeper`, `light`, `gang`, `books`, `scrap`
- `assets/shops/`: `home`, `diner`, `tea`, `gym`, `armor`
- พื้นหลัง: `assets/bg/alley.png`

## เปิดบน GitHub Pages
1. อัปโหลดทั้งโปรเจกต์ (รวมโฟลเดอร์) ขึ้น repository
2. Settings → Pages → Source: `Deploy from branch` → `main` / `/ (root)`
3. เปิด `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`

> สคริปต์เป็นแบบธรรมดา (ไม่ใช้ ES modules) จึงเปิด `index.html` ตรงๆ จากเครื่องได้เลย
> ลำดับการโหลดสคริปต์ใน `index.html` สำคัญ: core → data → art → systems → ui → main

## ธีม UI แบบ Limbus (อัปเดตล่าสุด)
| อยากแก้... | ไฟล์ |
|---|---|
| สี/กรอบ/แผงสถานะล่าง (HP, Sanity, พลังงาน, Ahn), การ์ดท่า, หน้าร้าน/กระเป๋า | `css/limbus.css` |
| ตัวเลข/แถบสถานะในแผงล่าง | `js/ui/render.js` → `top()` |
| การ์ดท่าในต่อสู้ + ปุ่มไอเทม/สมาธิ | `js/systems/battle.js` → `mainView()` |
| การ์ดไอเทม/กรอบร้านค้า/ไอคอนไอเทม (emoji) | `js/ui/cards.js` |
| ร้านค้า / คราฟ | `js/systems/rest.js` |
| กระเป๋า (แท็บ ไอเทม/อุปกรณ์/สถานะ) | `js/ui/inventory.js` |
| เมนูหลัก (เริ่มเกม/ทำงานต่อ/ร้าน/ท่าต่างๆ) และสมุดท่า | `js/ui/lobby.js` → `renderHub()`, `renderSkills()` |
| ตัวเลือกพิเศษในเหตุการณ์ที่ขึ้นตามที่มา (Origin) / เหตุผล (Reason) | `js/data/event_specials.js` |
| ศัตรู (เรียงเก่ง→กาก, tier 1-5) และทีมที่สุ่มในแต่ละเวฟ (`G.WAVE_PLAN`) | `js/data/enemies.js` |

## ศัตรูที่มีภาพหลายท่าทาง (Head Hooligan)
ไฟล์ `assets/chars/<id>_<ท่า>.png` — ท่า: `idle` `moving` `hurt` `guard` `death` (ลงทะเบียนใน `G.POSES` ที่ js/data/enemies.js พร้อมค่าความสูงเทียบท่า idle ปรับได้)
- Head Hooligan (tier 1 เท่า Rats): Hit (blunt ×2), Heavy Hit (blunt ×1 แรง), Guard (ตั้งรับ ไม่โจมตี ดาเมจที่ได้รับลด 50% และไม่เกิด Clash)

## Rats (3 แบบ)
ไฟล์ `assets/chars/rats_<ท่า>.png`, `rats_b_<ท่า>.png`, `rats_c_<ท่า>.png` ท่า: idle moving slash pierce blunt guard evade hurt death (death ใช้ภาพเดียวกับ hurt, evade ยังไม่ถูกเรียกใช้เพราะศัตรูยังไม่มีระบบหลบ)

## ภาพประกอบเหตุการณ์
วางไฟล์ 16:9 ใน `assets/events/` แล้วใส่ `img` (และ `pos` สำหรับจุดครอปการ์ด) ให้เหตุการณ์ใน `js/data/events.js`

## ภาพพื้นหลังช่วงพักผ่อน
ไฟล์ `assets/rest/before.webp` (ก่อนพัก), `after.webp` (หลังพัก), `training.webp` (หลังฝึก) ตั้งค่าที่ `G.REST_BG` ใน `js/data/rest.js`

## บัญชีและเล่นเป็นทีม

ตั้งค่า Firebase ก่อนใช้งาน ดูขั้นตอนใน [ONLINE.md](ONLINE.md)
