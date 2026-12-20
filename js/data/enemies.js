"use strict";
/* ศัตรู
   tier = ระดับ (ใช้เลือกตามเวฟ) · init = ความเร็ว · res = ตัวคูณดาเมจตามประเภท (>1 = จุดอ่อน)
   sprite = id ภาพ (assets/chars/<id>.png หรือ SVG ใน js/art/sprites.js)
   drops = ของที่อาจดรอป [{ id, chance (0-1), n: [min,max] }] */
G.ENEMIES = [
  { name: "สมาชิกแก๊ง Rats", sprite: "rats", tier: 1, hp: 17, atk: 3, init: 4, xp: 3,
    res: { slash: 1, pierce: 1.25, blunt: 1 }, flavor: "คนของกลุ่มที่ใช้ชื่อ Rats เดินกันเป็นกลุ่มเล็กๆ ในซอยหลัง",
    drops: [{ id: "torn_cloak", chance: 0.6, n: [1, 1] }, { id: "gang_token", chance: 0.35, n: [1, 2] }] },
  { name: "ก้อนหินเดินได้", sprite: "golem", tier: 1, hp: 30, atk: 4, init: 1, xp: 4,
    res: { slash: 0.75, pierce: 0.75, blunt: 1.5 }, flavor: "หินที่ใครสักคนสาปให้ขยับได้",
    drops: [{ id: "rock", chance: 0.75, n: [1, 2] }] },
  { name: "นักเลงตรอกหลัง", sprite: "thug", tier: 1, hp: 24, atk: 4, init: 2, xp: 4,
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "ขวางทางด้วยท่อนเหล็ก",
    drops: [{ id: "scrap", chance: 0.35, n: [1, 1] }] },
  { name: "สมาชิกแก๊ง Stray Dogs", sprite: "strays", tier: 1, hp: 20, atk: 5, init: 5, xp: 4,
    res: { slash: 1.25, pierce: 1, blunt: 0.75 }, flavor: "คนของกลุ่มที่ใช้ชื่อ Stray Dogs สายตาดุและไม่ยอมใคร",
    drops: [{ id: "chipped_knife", chance: 0.5, n: [1, 1] }] },

  { name: "ฟิกเซอร์ฟรีแลนซ์", sprite: "freelancer", tier: 2, hp: 34, atk: 6, init: 4, xp: 8,
    res: { slash: 0.75, pierce: 1.25, blunt: 1 }, flavor: "รับงานเก็บหัวเพื่อค่าเช่า",
    drops: [{ id: "scrap", chance: 0.5, n: [1, 2] }] },
  { name: "สัตว์ประหลาดดิสทอร์ชัน", sprite: "distortion", tier: 2, hp: 38, atk: 7, init: 3, xp: 9,
    res: { slash: 1.25, pierce: 0.75, blunt: 1 }, flavor: "ร่างบิดเบี้ยวจากแสงที่ผิดเพี้ยน",
    drops: [{ id: "shard", chance: 0.6, n: [1, 1] }] },

  { name: "หน่วยเก็บหนี้ (กลุ่มเถื่อน)", sprite: "collector", tier: 3, hp: 48, atk: 8, init: 2, xp: 13,
    res: { slash: 1, pierce: 1, blunt: 1.5 }, flavor: "ใส่เกราะหนา เดินเป็นแถว",
    drops: [{ id: "scrap", chance: 0.6, n: [1, 2] }] },
  { name: "ร่างลอกเลียนโลหะ", sprite: "mimic", tier: 3, hp: 52, atk: 9, init: 5, xp: 14,
    res: { slash: 0.5, pierce: 1.5, blunt: 1.25 }, flavor: "เสียงเหล็กขูดดังไปทั้งซอย",
    drops: [{ id: "scrap", chance: 0.7, n: [1, 2] }, { id: "shard", chance: 0.3, n: [1, 1] }] }
];

/* บอส (key = เลขเวฟ) */
G.BOSSES = {
  5:  { name: "เจ้าของซอย 'หัวตะปู'", sprite: "boss5", hp: 80, atk: 8, init: 3, xp: 30, boss: true,
        res: { slash: 1, pierce: 1.25, blunt: 0.75 }, flavor: "ผู้ปกครองย่านเล็กๆ ที่ไม่ยอมใครง่ายๆ",
        drops: [{ id: "iron_pipe", chance: 1, n: [1, 1] }] },
  10: { name: "เงาอาฆาตแห่งเมือง", sprite: "boss10", hp: 120, atk: 11, init: 4, xp: 60, boss: true,
        res: { slash: 1.25, pierce: 1, blunt: 1 }, flavor: "สิ่งที่เมืองสร้างขึ้นจากความอาฆาตของคนนับพัน",
        drops: [{ id: "shard", chance: 1, n: [2, 3] }] }
};

/* แผนแต่ละเวฟ (index 0 = เวฟ 1): n = จำนวนศัตรูธรรมดา · boss = เวฟบอส · adds = ลูกกระจ๊อกที่มากับบอส */
G.WAVE_PLAN = [
  { n: 1 }, { n: 2 }, { n: 2 }, { n: 2 },
  { boss: 5, adds: 1 },
  { n: 3 }, { n: 3 }, { n: 3 }, { n: 2 },
  { boss: 10, adds: 2 }
];

/* การปรับตัวเลขตามเวฟ (ไม่นับบอส) */
G.WAVE_SCALE = { hp: 0.08, atk: 0.04 };
