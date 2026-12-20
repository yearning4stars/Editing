"use strict";
/* กิจกรรมช่วงพักผ่อน (ใช้ 1 แอ็กชันต่อครั้ง)
   shop = id ฉากร้านที่โชว์ · cost = ราคา Ahn · run() ทำผลลัพธ์ */
G.REST_ACTIONS = [
  { id: "sleep", shop: "home", label: "นอนหลับ", sub: "HP +25 · Sanity +15 · ฟรี", cost: 0,
    run: () => { G.P.heal(25); G.P.sanity(15); G.log("คุณงีบหลับในห้องเช่า HP +25, Sanity +15", "good"); } },
  { id: "diner", shop: "diner", label: "กินข้าวร้านประจำ", sub: "−20 Ahn · HP +40", cost: 20,
    run: () => { G.P.heal(40); G.log("อิ่มอร่อย HP +40", "good"); } },
  { id: "tea", shop: "tea", label: "จิบชาเงียบๆ", sub: "−15 Ahn · Sanity +25", cost: 15,
    run: () => { G.P.sanity(25); G.log("ใจสงบลง Sanity +25", "good"); } },
  { id: "gym", shop: "gym", label: "ฝึกซ้อม", sub: "−45 Ahn · แต้มอัปเกรด +1", cost: 45,
    run: () => { G.S.points += 1; G.log("ฝึกหนักขึ้น ได้แต้มอัปเกรด +1 (ใช้ได้ที่กระเป๋า)", "good"); } }
];

/* ฉากร้านค้า (ปุ่ม "ไปร้านค้า") */
G.SHOP_SCENE = "armor";
