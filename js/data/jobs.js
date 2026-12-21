"use strict";
/* ข้อมูลใบสมัครงาน (หน้า Lobby) — แก้/เพิ่มได้ที่นี่
   G.JOBS    = ประวัติการทำงานเดิม (ภูมิหลัง) เลือก 1
   G.REASONS = เหตุผลที่สมัคร เลือก 1
   stats = โบนัสค่าสถานะเริ่มต้น · ahn / sp = Ahn / Sanity เริ่มต้น
   inv = ของในกระเป๋า · equip = อุปกรณ์ที่สวมให้ทันที { slot: itemId } */
G.JOBS = [
  { id: "citizen", icon: "🧍", name: "คนธรรมดา", org: "ไม่มีสังกัด", title: "ไม่มีประวัติการทำงาน",
    note: "ใช้ชีวิตวันต่อวันมาตลอด ไม่มีใครรู้จัก ไม่มีใครตามหา",
    stats: { lck: 1 }, ahn: 25, inv: { bandage: 2 }, equip: {},
    perk: "LCK +1 · Ahn +25 · ผ้าพันแผล ×2" },
  { id: "zwei", icon: "🛡", name: "อดีตสมาชิก Zwei", org: "Zwei Association", title: "ผู้คุ้มกัน / ผู้ป้องกัน",
    note: "เคยยืนหน้าสุดของทีมเพื่อรับแรงกระแทกแทนคนอื่น ร่างกายจึงทนทาน",
    stats: { con: 2 }, ahn: 0, inv: {}, equip: { chest: "leather_vest" },
    perk: "CON +2 · สวมเสื้อกั๊กหนัง" },
  { id: "shi", icon: "⚕", name: "อดีตสมาชิก Shi", org: "Shi Association", title: "แพทย์ภาคสนาม",
    note: "เคยรักษาแผลทุกชนิดในที่ที่ไม่มีใครอยากไป ใจนิ่งกว่าคนทั่วไป",
    stats: { fth: 1, int: 1 }, ahn: 0, inv: { bandage: 3, tonic: 1 }, equip: {},
    perk: "FTH +1 · INT +1 · ผ้าพันแผล ×3 · ยาคลายเครียด ×1" },
  { id: "liu", icon: "🔥", name: "อดีตสมาชิก Liu", org: "Liu Association", title: "นักสู้แนวหน้า",
    note: "เคยบุกตะลุยแนวหน้าในนามสำนักงานใหญ่ ฝีมือยังไม่ตกแม้ตกงาน",
    stats: { str: 2 }, ahn: 0, inv: {}, equip: { weapon: "rusty_knife" },
    perk: "STR +2 · ถือมีดสนิม" },
  { id: "hana", icon: "📜", name: "อดีตสมาชิก Hana", org: "Hana Association", title: "ผู้ประสานงาน / นักเจรจา",
    note: "เคยจัดการเรื่องยุ่งยากด้วยปากและกระดาษ มีเครื่องรางประจำตัวจากครั้งเก่า",
    stats: { int: 2 }, ahn: 15, inv: {}, equip: { charm1: "calm_charm" },
    perk: "INT +2 · FTH +2 (เครื่องราง) · Ahn +15" },
  { id: "workshop", icon: "🔧", name: "อดีตช่างจากโรงงาน", org: "Backstreet Workshop", title: "ช่างซ่อม / ช่างประกอบ",
    note: "เคยซ่อมของทุกอย่างในซอยหลัง มีวัตถุดิบติดตัวและรู้วิธีทำของใช้เอง",
    stats: { dex: 1, con: 1 }, ahn: 0, inv: { scrap: 4, torn_cloak: 2, rock: 2 }, equip: {},
    perk: "DEX +1 · CON +1 · วัตถุดิบคราฟเริ่มต้น" }
];

G.REASONS = [
  { id: "money", name: "ต้องการเงินด่วน", note: "ค่าเช่าค้าง หนี้ไม่เลือกวัน", ahn: 20, stats: {}, sp: 0, perk: "Ahn +20" },
  { id: "protect", name: "มีคนที่ต้องดูแล", note: "ยังมีบ้านให้กลับไปหา", ahn: 0, stats: { con: 1 }, sp: 0, perk: "CON +1" },
  { id: "nochoice", name: "ไม่มีทางเลือกอื่น", note: "ที่อื่นปฏิเสธหมดแล้ว", ahn: 0, stats: { lck: 1 }, sp: 0, perk: "LCK +1" },
  { id: "curious", name: "อยากเห็นว่าเมืองนี้จะพาไปไหน", note: "ความอยากรู้เป็นเรื่องอันตราย", ahn: 0, stats: { int: 1 }, sp: 5, perk: "INT +1 · Sanity +5" }
];
