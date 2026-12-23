"use strict";
/* กิจกรรมช่วงพักผ่อน: เลือกทำได้ "แค่ 1 อย่าง" ต่อเวฟ และไม่เสีย Ahn
   shop = id ฉากที่โชว์ · run() ทำผลลัพธ์ · ร้านค้า/คราฟ ย้ายไปเป็นเหตุการณ์แล้ว (js/data/events.js) */
G.REST_ACTIONS = [
  { id: "sleep", shop: "home", label: "😴 พักผ่อน", sub: "HP +30 · Sanity +20", cost: 0,
    run: () => { G.P.heal(30); G.P.sanity(20); G.log("คุณพักผ่อนเต็มที่ HP +30, Sanity +20", "good"); } },
  { id: "gym", shop: "gym", label: "💪 ฝึกซ้อม", sub: "แต้มอัปเกรด +1 (Fixer เก่า +2) · HP +5", cost: 0,
    run: () => { const n = G.S.origin === "fixer" ? 2 : 1; G.S.points += n; G.P.heal(5); G.log("ฝึกหนักขึ้น ได้แต้มอัปเกรด +" + n + (n > 1 ? " (โบนัส Washed Up Fixer)" : "") + " (ใช้ได้ที่กระเป๋า)", "good"); } }
];

/* ฉากร้านค้า (ใช้ตอนเปิดร้านในเหตุการณ์) */
G.SHOP_SCENE = "armor";
