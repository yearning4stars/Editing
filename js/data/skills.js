"use strict";
/* สกิลของผู้เล่น
   cost = พลังงานที่ใช้ · cd = จำนวนเทิร์นที่ต้องรอก่อนใช้ซ้ำ · unlock = เลเวลที่ปลดล็อก
   coins = จำนวนเหรียญ · power = พลังพื้นฐานต่อเหรียญ · cp = พลังที่เพิ่มเมื่อเหรียญออกหัว
   (power/cp ใช้ทั้งตอน Clash และตอนคิดดาเมจ)
   target: "one" ศัตรูตัวเดียว (เกิด Clash ได้) / "all" ทุกตัว (ไม่เกิด Clash) · kind: guard / heal (สกิลพิเศษ) */
G.SKILLS = [
  { id: "slash",  name: "ฟันพื้นฐาน",  type: "slash",  power: 3, coins: 2, cp: 2, cost: 0, cd: 0, unlock: 1, target: "one", desc: "เหรียญเยอะ ปะทะได้ดี" },
  { id: "guard",  name: "ตั้งรับ",      kind: "guard",  cost: 0, cd: 0, unlock: 1, desc: "ลดดาเมจที่ได้รับ 50% รอบนี้ · Sanity +6 (ไม่เกิด Clash)" },
  { id: "pierce", name: "แทงต่อเนื่อง", type: "pierce", power: 2, coins: 3, cp: 2, cost: 1, cd: 1, unlock: 2, target: "one", desc: "3 เหรียญ สู้ Clash ยืดเยื้อได้" },
  { id: "blunt",  name: "ทุบหนัก",      type: "blunt",  power: 7, coins: 1, cp: 6, cost: 2, cd: 2, unlock: 3, target: "one", desc: "เหรียญเดียวแต่หนัก เสี่ยงแพ้ Clash" },
  { id: "sweep",  name: "ฟันกวาด",      type: "slash",  power: 2, coins: 2, cp: 2, cost: 3, cd: 3, unlock: 4, target: "all", desc: "โจมตีทุกตัว (ไม่เกิด Clash)" },
  { id: "mend",   name: "กลั้นใจ",      kind: "heal",   cost: 2, cd: 4, unlock: 5, heal: 15, sp: 10, desc: "ฟื้น HP 15 · Sanity +10" }
];
