"use strict";
/* สกิลของผู้เล่น
   cost = พลังงานที่ใช้ · cd = จำนวนเทิร์นที่ต้องรอก่อนใช้ซ้ำ · unlock = เลเวลที่ปลดล็อก
   coins = จำนวนเหรียญ · base = ดาเมจพื้นฐาน · cp = ดาเมจเพิ่มต่อเหรียญที่ออกหัว
   target: "one" ศัตรูตัวเดียว / "all" ทุกตัว · kind: guard / heal (สกิลพิเศษ) */
G.SKILLS = [
  { id: "slash",  name: "ฟันพื้นฐาน",  type: "slash",  base: 5, coins: 2, cp: 3, cost: 0, cd: 0, unlock: 1, target: "one", desc: "2 เหรียญ" },
  { id: "guard",  name: "ตั้งรับ",      kind: "guard",  cost: 0, cd: 0, unlock: 1, desc: "ลดดาเมจที่ได้รับ 50% รอบนี้ · Sanity +6" },
  { id: "pierce", name: "แทงต่อเนื่อง", type: "pierce", base: 4, coins: 3, cp: 2, cost: 1, cd: 1, unlock: 2, target: "one", desc: "3 เหรียญ" },
  { id: "blunt",  name: "ทุบหนัก",      type: "blunt",  base: 7, coins: 1, cp: 7, cost: 2, cd: 2, unlock: 3, target: "one", desc: "1 เหรียญหนัก" },
  { id: "sweep",  name: "ฟันกวาด",      type: "slash",  base: 3, coins: 2, cp: 2, cost: 3, cd: 3, unlock: 4, target: "all", desc: "โจมตีทุกตัว" },
  { id: "mend",   name: "กลั้นใจ",      kind: "heal",   cost: 2, cd: 4, unlock: 5, heal: 15, sp: 10, desc: "ฟื้น HP 15 · Sanity +10" }
];
