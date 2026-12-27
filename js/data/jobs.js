"use strict";
/* ข้อมูลใบสมัครงาน (หน้า Lobby) — แก้/เพิ่มได้ที่นี่
   (ประวัติการทำงานถูกแทนที่ด้วย "ที่มา" แล้ว ดู js/data/origins.js)
   G.REASONS = เหตุผลที่สมัคร เลือก 1
   stats = โบนัสค่าสถานะเริ่มต้น, ahn / sp = Ahn / Sanity เริ่มต้น
   inv = ของในกระเป๋า, equip = อุปกรณ์ที่สวมให้ทันที { slot: itemId } */

/* อัปเกรดถาวร: ซื้อครั้งเดียว มีผลกับทุกการเล่นรอบต่อไป (ซื้อที่ร้านสำนักงานในหน้า Lobby)
   effect = ค่าที่เพิ่มตอนเริ่มเกม (ahn / sp / points / stats / inv / equip) */
G.PERKS = [
  { id: "p_cash",  icon: "💴", name: "เงินติดตัว", cost: 80, desc: "เริ่มเกมด้วย Ahn +20", effect: { ahn: 20 } },
  { id: "p_kit",   icon: "🩹", name: "ชุดปฐมพยาบาล", cost: 100, desc: "ผ้าพันแผล +2, ยาคลายเครียด +1", effect: { inv: { bandage: 2, tonic: 1 } } },
  { id: "p_calm",  icon: "🍵", name: "ใจเย็นขึ้น", cost: 120, desc: "เริ่มเกมด้วย Sanity +10", effect: { sp: 10 } },
  { id: "p_lucky", icon: "🪙", name: "เหรียญนำโชคประจำตัว", cost: 150, desc: "สวมเหรียญนำโชค (LCK +2) ให้ทันที", effect: { equip: { charm2: "lucky_coin" } } },
  { id: "p_train", icon: "🏋", name: "ผ่านการฝึกมาก่อน", cost: 180, desc: "แต้มอัปเกรด +1 ตั้งแต่เริ่ม", effect: { points: 1 } },
  { id: "p_body",  icon: "💪", name: "ร่างกายแข็งแรง", cost: 200, desc: "CON +1 ตั้งแต่เริ่ม", effect: { stats: { con: 1 } } }
];

G.REASONS = [
  { id: "money", name: "ต้องการเงินด่วน", note: "ค่าเช่าค้าง หนี้ไม่เลือกวัน", ahn: 20, stats: {}, sp: 0, perk: "Ahn +20" },
  { id: "protect", name: "มีคนที่ต้องดูแล", note: "ยังมีบ้านให้กลับไปหา", ahn: 0, stats: { con: 1 }, sp: 0, perk: "CON +1" },
  { id: "nochoice", name: "ไม่มีทางเลือกอื่น", note: "ที่อื่นปฏิเสธหมดแล้ว", ahn: 0, stats: { lck: 1 }, sp: 0, perk: "LCK +1" },
  { id: "curious", name: "อยากเห็นว่าเมืองนี้จะพาไปไหน", note: "ความอยากรู้เป็นเรื่องอันตราย", ahn: 0, stats: { int: 1 }, sp: 5, perk: "INT +1, Sanity +5" },
  { id: "revenge", name: "ต้องการแก้แค้น", note: "มีชื่อบางชื่อที่ยังจำได้ไม่ลืม", ahn: 0, stats: { str: 1 }, sp: -5, perk: "STR +1, Sanity -5" },
  { id: "debt", name: "หนีหนี้ก้อนโต", note: "คนทวงหนี้ตามมาถึงหน้าประตู จึงต้องหาทางไปให้ไกล", ahn: 0, stats: { dex: 1 }, sp: 0, perk: "DEX +1" },
  { id: "missing", name: "ตามหาคนที่หายไป", note: "ไม่มีใครบอกว่าเขาไปไหน แต่คุณไม่ยอมแพ้", ahn: 0, stats: { int: 1, fth: 1 }, sp: -5, perk: "INT +1, FTH +1, Sanity -5" },
  { id: "dream", name: "อยากย้ายเข้า Nest", note: "ชีวิตที่ดีกว่ามีอยู่จริง แค่ต้องไปให้ถึง", ahn: 10, stats: { int: 1 }, sp: 0, perk: "INT +1, Ahn +10" },
  { id: "fame", name: "อยากมีชื่อเสียง", note: "ใครสักคนต้องจำชื่อคุณให้ได้", ahn: 0, stats: { str: 1, lck: 1 }, sp: -5, perk: "STR +1, LCK +1, Sanity -5" },
  { id: "faith", name: "เชื่อว่าโชคชะตาพามา", note: "ทุกอย่างเกิดขึ้นด้วยเหตุผลบางอย่างเสมอ", ahn: 0, stats: { fth: 2 }, sp: 0, perk: "FTH +2" },
  { id: "bored", name: "เบื่อชีวิตซ้ำๆ", note: "อะไรก็ได้ที่ไม่ใช่วันเดิมๆ", ahn: 0, stats: { dex: 1, lck: 1 }, sp: 0, perk: "DEX +1, LCK +1" },
  { id: "lost", name: "สูญเสียทุกอย่างไปแล้ว", note: "ไม่เหลืออะไรให้เสียอีก จึงไม่กลัวอะไร", ahn: 0, stats: { con: 2 }, sp: -10, perk: "CON +2, Sanity -10" },
  { id: "debtor", name: "ติดค้างบุญคุณใครบางคน", note: "ต้องตอบแทนให้ได้สักวัน", ahn: 0, stats: { fth: 1, con: 1 }, sp: 0, perk: "FTH +1, CON +1" },
  { id: "escape", name: "หนีจากอดีต", note: "ที่เดิมไม่ปลอดภัยอีกต่อไป ชื่อเก่าจึงถูกทิ้ง", ahn: 0, stats: { dex: 2 }, sp: 5, perk: "DEX +2, Sanity +5" },
  { id: "family", name: "ทำตามคำสั่งเสียครอบครัว", note: "มีสิ่งหนึ่งที่ต้องทำให้สำเร็จ", ahn: 30, stats: {}, sp: 5, perk: "Ahn +30, Sanity +5" },
  { id: "thrill", name: "ชอบความเสี่ยง", note: "ยิ่งอันตรายยิ่งรู้สึกว่ายังมีชีวิต", ahn: 0, stats: { str: 1, dex: 1 }, sp: -5, perk: "STR +1, DEX +1, Sanity -5" }
];

/* เหตุผลปลดล็อกจากการเล่นเท่านั้น (ไม่ขาย) ทำสำเร็จแล้วใช้ได้ทันที · เริ่มต้นมีแค่ "ไม่มีทางเลือกอื่น"
   ข้อความคือวิธีปลดล็อกที่แสดงในหน้าความทรงจำ (ตัวปลดจริงอยู่ใน fx.unlock ของ events.js และ G.Meta.payout) */
G.REASON_HOW = {
  money: "รับงานเบาๆ จากป้ายประกาศรับงาน",
  protect: "ปลอบเด็กหลงทางจนได้ทางกลับบ้าน",
  missing: "พาเด็กหลงทางไปส่งที่ตลาด",
  revenge: "ขู่กลับสำเร็จตอนถูกไถเงิน",
  debt: "ยอมจ่ายตอนถูกไถเงิน",
  curious: "อ่านตำราในห้องสมุดร้างจนเข้าใจ",
  faith: "จ้องแสงประหลาดได้สำเร็จ",
  escape: "หลับตาเดินหนีจากแสงประหลาด",
  bored: "ช่วยล้างจานที่ร้านบะหมี่",
  family: "ช่วยงานหมอคลินิกเถื่อนสำเร็จ",
  debtor: "ถามผู้เฒ่าถึงวิธีเอาตัวรอดสำเร็จ",
  thrill: "ชนะเดิมพันที่โต๊ะริมถนน",
  lost: "ล้มลงในเมืองสักครั้ง",
  fame: "ผ่านบอสเวฟ 5",
  dream: "รอดครบ 10 เวฟ"
};
