"use strict";
/* เหตุการณ์ — แต่ละตัวเลือก run() คืนค่า [ข้อความ, สี] (สี: good / bad / info)
   npc = id ภาพที่แสดงในฉาก · ใช้ G.P.* แก้สถานะผู้เล่น */
G.EVENTS = [
  {
    title: "พ่อค้าเร่ริมถนน", npc: "vendor",
    text: "ชายใส่หน้ากากเสนอ 'ยาชูกำลังสูตรลับ' ราคาไม่แพง กลิ่นมันแปลกๆ",
    choices: [
      { label: "ซื้อ (−25 Ahn)", run: () => {
          if (G.S.ahn < 25) return ["เงินไม่พอ เขาโบกมือไล่", "bad"];
          G.P.ahn(-25);
          if (Math.random() < 0.6) { G.P.heal(25); return ["ยาออกฤทธิ์ดี! HP +25", "good"]; }
          G.P.dmg(8); return ["ท้องไส้ปั่นป่วน HP −8", "bad"];
      } },
      { label: "เดินผ่าน", run: () => ["คุณเดินจากไปเงียบๆ", "info"] }
    ]
  },
  {
    title: "เด็กหลงทางในซอย", npc: "child",
    text: "เด็กคนหนึ่งร้องไห้อยู่ข้างถังขยะ ในเมืองนี้ความใจดีมักมีราคา",
    choices: [
      { label: "พาไปส่ง", run: () => {
          if (Math.random() < 0.7) { G.P.ahn(30); G.P.sanity(8); return ["ผู้ปกครองขอบคุณและให้เงิน Ahn +30, Sanity +8", "good"]; }
          G.P.dmg(10); return ["มันเป็นกับดักของแก๊งข้างทาง HP −10", "bad"];
      } },
      { label: "ไม่ยุ่ง", run: () => { G.P.sanity(-5); return ["คุณเลือกไม่ยุ่ง ใจแอบหนักอึ้ง Sanity −5", "bad"]; } }
    ]
  },
  {
    title: "ป้ายประกาศรับงาน", npc: "signboard",
    text: "ป้ายติดผนังเขียนว่า 'ต้องการคนคุ้มกันสินค้า จ่ายสด'",
    choices: [
      { label: "รับงาน", run: () => {
          if (Math.random() < 0.65) { G.P.ahn(55); return ["งานเรียบร้อย Ahn +55", "good"]; }
          G.P.dmg(12); G.P.ahn(20); return ["ถูกซุ่มโจมตีระหว่างทาง HP −12 แต่ได้ค่าจ้างบางส่วน Ahn +20", "bad"];
      } },
      { label: "ข้าม", run: () => ["งานไม่ใช่ทางของคุณวันนี้", "info"] }
    ]
  },
  {
    title: "ร้านขายอาวุธมือสอง", npc: "shopkeeper",
    text: "เจ้าของร้านขาเป๋ ยื่นมีดสนิมกับถุงมือหนังให้ดู",
    choices: [
      { label: "ซื้อมีดสนิม (−40 Ahn)", run: () => {
          if (G.S.ahn < 40) return ["เงินไม่พอ", "bad"];
          G.P.ahn(-40); G.P.addItem("rusty_knife"); return ["ได้ มีดสนิม ใส่ไว้ในกระเป๋า", "good"];
      } },
      { label: "ซื้อหมวกหนัง (−30 Ahn)", run: () => {
          if (G.S.ahn < 30) return ["เงินไม่พอ", "bad"];
          G.P.ahn(-30); G.P.addItem("leather_cap"); return ["ได้ หมวกหนัง ใส่ไว้ในกระเป๋า", "good"];
      } },
      { label: "ไม่ซื้อ", run: () => ["คุณแค่ดูเฉยๆ", "info"] }
    ]
  },
  {
    title: "แสงประหลาดบนท้องฟ้า", npc: "light",
    text: "แสงสีแปลกพาดผ่านระหว่างตึก มีคนเดินเข้าไปหามันเหมือนต้องมนต์",
    choices: [
      { label: "มองตรงๆ", run: () => {
          if (Math.random() < 0.5) { G.P.sanity(15); return ["กลับรู้สึกสงบอย่างบอกไม่ถูก Sanity +15", "good"]; }
          G.P.sanity(-18); return ["หัวคุณแทบแตก Sanity −18", "bad"];
      } },
      { label: "หลับตาเดินหนี", run: () => ["ปลอดภัยดี", "info"] }
    ]
  },
  {
    title: "ร้านบะหมี่ข้างทาง", npc: "shopkeeper",
    text: "ลุงเจ้าของร้านถามว่าหิวไหม กลิ่นน้ำซุปหอมมาก",
    choices: [
      { label: "สั่งชาม (−15 Ahn)", run: () => {
          if (G.S.ahn < 15) { G.P.sanity(3); return ["เงินไม่พอ ลุงให้น้ำซุปแทน Sanity +3", "info"]; }
          G.P.ahn(-15); G.P.heal(15); G.P.sanity(10); return ["อิ่มท้อง HP +15, Sanity +10", "good"];
      } },
      { label: "ปฏิเสธ", run: () => ["ท้องร้องแต่ไปต่อ", "info"] }
    ]
  },
  {
    title: "ถูกไถเงิน", npc: "gang",
    text: "เด็กวัยรุ่นสามคนเข้ามาล้อม 'ฝากเงินหน่อยสิ'",
    choices: [
      { label: "จ่ายให้ (−30 Ahn)", run: () => {
          const p = Math.min(30, G.S.ahn); G.P.ahn(-p); return ["จ่ายไป " + p + " Ahn ได้ทางผ่าน", "bad"];
      } },
      { label: "ขู่กลับ", run: () => {
          if (Math.random() < 0.5) { G.P.ahn(15); G.P.sanity(6); return ["พวกมันกลัวหนีไป เก็บเงินที่ทำหล่นได้ Ahn +15, Sanity +6", "good"]; }
          G.P.dmg(9); return ["โดนรุมก่อนหนีได้ HP −9", "bad"];
      } }
    ]
  },
  {
    title: "ห้องสมุดร้าง", npc: "books",
    text: "หนังสือเก่าครึ่งหนึ่งไหม้ไปแล้ว มีเล่มหนึ่งเขียนวิธีฝึกร่างกายไว้",
    choices: [
      { label: "อ่านและฝึกตาม", run: () => {
          if (Math.random() < 0.55) { G.S.stats.con += 1; G.P.heal(6); return ["ร่างกายแข็งแรงขึ้น CON +1", "good"]; }
          G.P.sanity(-10); return ["ตัวอักษรเลื้อยไปมาจนมึนหัว Sanity −10", "bad"];
      } },
      { label: "เก็บไว้ขาย (+20 Ahn)", run: () => { G.P.ahn(20); return ["ขายต่อได้ Ahn +20", "good"]; } }
    ]
  },
  {
    title: "กองเศษเหล็กหลังโรงงาน", npc: "scrap",
    text: "กองเหล็กเก่าสูงเท่าตึก มีของพอขายได้ถ้ายอมเสี่ยงคุ้ย",
    choices: [
      { label: "คุ้ยหาของ", run: () => {
          if (Math.random() < 0.7) { const n = G.rnd(1, 3); G.P.addItem("scrap", n); return ["เจอ เศษโลหะ ×" + n, "good"]; }
          G.P.dmg(7); return ["เศษเหล็กบาดมือ HP −7", "bad"];
      } },
      { label: "ไม่คุ้ม", run: () => ["คุณเดินผ่านไป", "info"] }
    ]
  }
];
