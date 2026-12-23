"use strict";
/* ข้อมูลใบสมัครงาน (หน้า Lobby) — แก้/เพิ่มได้ที่นี่
   (ประวัติการทำงานถูกแทนที่ด้วย "ที่มา" แล้ว ดู js/data/origins.js)
   G.REASONS = เหตุผลที่สมัคร เลือก 1
   stats = โบนัสค่าสถานะเริ่มต้น · ahn / sp = Ahn / Sanity เริ่มต้น
   inv = ของในกระเป๋า · equip = อุปกรณ์ที่สวมให้ทันที { slot: itemId } */

/* อัปเกรดถาวร: ซื้อครั้งเดียว มีผลกับทุกการเล่นรอบต่อไป (ซื้อที่ร้านสำนักงานในหน้า Lobby)
   effect = ค่าที่เพิ่มตอนเริ่มเกม (ahn / sp / points / stats / inv / equip) */
G.PERKS = [
  { id: "p_cash",  icon: "💴", name: "เงินติดตัว", cost: 80, desc: "เริ่มเกมด้วย Ahn +20", effect: { ahn: 20 } },
  { id: "p_kit",   icon: "🩹", name: "ชุดปฐมพยาบาล", cost: 100, desc: "ผ้าพันแผล +2 · ยาคลายเครียด +1", effect: { inv: { bandage: 2, tonic: 1 } } },
  { id: "p_calm",  icon: "🍵", name: "ใจเย็นขึ้น", cost: 120, desc: "เริ่มเกมด้วย Sanity +10", effect: { sp: 10 } },
  { id: "p_lucky", icon: "🪙", name: "เหรียญนำโชคประจำตัว", cost: 150, desc: "สวมเหรียญนำโชค (LCK +2) ให้ทันที", effect: { equip: { charm2: "lucky_coin" } } },
  { id: "p_train", icon: "🏋", name: "ผ่านการฝึกมาก่อน", cost: 180, desc: "แต้มอัปเกรด +1 ตั้งแต่เริ่ม", effect: { points: 1 } },
  { id: "p_body",  icon: "💪", name: "ร่างกายแข็งแรง", cost: 200, desc: "CON +1 ตั้งแต่เริ่ม", effect: { stats: { con: 1 } } }
];

G.REASONS = [
  { id: "money", name: "ต้องการเงินด่วน", note: "ค่าเช่าค้าง หนี้ไม่เลือกวัน", ahn: 20, stats: {}, sp: 0, perk: "Ahn +20" },
  { id: "protect", name: "มีคนที่ต้องดูแล", note: "ยังมีบ้านให้กลับไปหา", ahn: 0, stats: { con: 1 }, sp: 0, perk: "CON +1" },
  { id: "nochoice", name: "ไม่มีทางเลือกอื่น", note: "ที่อื่นปฏิเสธหมดแล้ว", ahn: 0, stats: { lck: 1 }, sp: 0, perk: "LCK +1" },
  { id: "curious", name: "อยากเห็นว่าเมืองนี้จะพาไปไหน", note: "ความอยากรู้เป็นเรื่องอันตราย", ahn: 0, stats: { int: 1 }, sp: 5, perk: "INT +1 · Sanity +5" }
];
