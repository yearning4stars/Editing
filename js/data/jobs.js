"use strict";
/* ข้อมูลใบสมัครงาน (หน้า Lobby) — แก้/เพิ่มได้ที่นี่
   G.JOBS    = ประวัติการทำงานเดิม (ภูมิหลัง) เลือก 1
   G.REASONS = เหตุผลที่สมัคร เลือก 1
   stats = โบนัสค่าสถานะเริ่มต้น · ahn / sp = Ahn / Sanity เริ่มต้น
   inv = ของในกระเป๋า · equip = อุปกรณ์ที่สวมให้ทันที { slot: itemId } */
G.JOBS = [
  { id: "citizen", cost: 0, icon: "🧍", name: "คนธรรมดา", org: "ไม่มีสังกัด", title: "ไม่มีประวัติการทำงาน",
    note: "ใช้ชีวิตวันต่อวันมาตลอด ไม่มีใครรู้จัก ไม่มีใครตามหา",
    stats: { lck: 1 }, ahn: 25, inv: { bandage: 2 }, equip: {},
    perk: "LCK +1 · Ahn +25 · ผ้าพันแผล ×2" },
  { id: "zwei", cost: 100, icon: "🛡", name: "อดีตสมาชิก Zwei", org: "Zwei Association", title: "ผู้คุ้มกัน / ผู้ป้องกัน",
    note: "เคยยืนหน้าสุดของทีมเพื่อรับแรงกระแทกแทนคนอื่น ร่างกายจึงทนทาน",
    stats: { con: 2 }, ahn: 0, inv: {}, equip: { chest: "leather_vest" },
    perk: "CON +2 · สวมเสื้อกั๊กหนัง" },
  { id: "shi", cost: 120, icon: "⚕", name: "อดีตสมาชิก Shi", org: "Shi Association", title: "แพทย์ภาคสนาม",
    note: "เคยรักษาแผลทุกชนิดในที่ที่ไม่มีใครอยากไป ใจนิ่งกว่าคนทั่วไป",
    stats: { fth: 1, int: 1 }, ahn: 0, inv: { bandage: 3, tonic: 1 }, equip: {},
    perk: "FTH +1 · INT +1 · ผ้าพันแผล ×3 · ยาคลายเครียด ×1" },
  { id: "liu", cost: 120, icon: "🔥", name: "อดีตสมาชิก Liu", org: "Liu Association", title: "นักสู้แนวหน้า",
    note: "เคยบุกตะลุยแนวหน้าในนามสำนักงานใหญ่ ฝีมือยังไม่ตกแม้ตกงาน",
    stats: { str: 2 }, ahn: 0, inv: {}, equip: { weapon: "rusty_knife" },
    perk: "STR +2 · ถือมีดสนิม" },
  { id: "hana", cost: 150, icon: "📜", name: "อดีตสมาชิก Hana", org: "Hana Association", title: "ผู้ประสานงาน / นักเจรจา",
    note: "เคยจัดการเรื่องยุ่งยากด้วยปากและกระดาษ มีเครื่องรางประจำตัวจากครั้งเก่า",
    stats: { int: 2 }, ahn: 15, inv: {}, equip: { charm1: "calm_charm" },
    perk: "INT +2 · FTH +2 (เครื่องราง) · Ahn +15" },
  { id: "workshop", cost: 90, icon: "🔧", name: "อดีตช่างจากโรงงาน", org: "Backstreet Workshop", title: "ช่างซ่อม / ช่างประกอบ",
    note: "เคยซ่อมของทุกอย่างในซอยหลัง มีวัตถุดิบติดตัวและรู้วิธีทำของใช้เอง",
    stats: { dex: 1, con: 1 }, ahn: 0, inv: { scrap: 4, torn_cloak: 2, rock: 2 }, equip: {},
    perk: "DEX +1 · CON +1 · วัตถุดิบคราฟเริ่มต้น" }
  ,
  { id: "seven", cost: 220, icon: "🔍", name: "อดีตสมาชิก Seven", org: "Seven Association", title: "นักวิเคราะห์ / นักสืบข้อมูล",
    note: "เคยไล่ตามร่องรอยของคนหายด้วยข้อมูลเล็กๆ น้อยๆ จึงมองอะไรได้ไกลกว่าคนอื่น",
    stats: { int: 2, lck: 1 }, ahn: 0, inv: { stim: 2 }, equip: {},
    perk: "INT +2 · LCK +1 · ยากระตุ้น ×2" },
  { id: "cinq", cost: 320, icon: "⚔", name: "อดีตสมาชิก Cinq", org: "Cinq Association", title: "ทหารผ่านศึก",
    note: "ผ่านสมรภูมิมามากพอจะรู้ว่าต้องเจ็บตรงไหนถึงจะรอด",
    stats: { con: 2, str: 1 }, ahn: 0, inv: {}, equip: { weapon: "iron_pipe", chest: "leather_vest" },
    perk: "CON +2 · STR +1 · ท่อเหล็ก + เสื้อกั๊กหนัง" }
];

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
