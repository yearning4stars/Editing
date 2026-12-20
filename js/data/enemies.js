"use strict";
/* ศัตรู
   tier = ระดับ (ใช้เลือกตามเวฟ) · init = ความเร็ว · res = ตัวคูณดาเมจตามประเภท (>1 = จุดอ่อน)
   sprite = id ภาพ (assets/chars/<id>.png หรือ SVG ใน js/art/sprites.js)
   skills = ท่าที่ศัตรูสุ่มใช้ในแต่ละรอบ (บอกผู้เล่นล่วงหน้า)
     name = ชื่อท่า · type = slash/pierce/blunt · coins = จำนวนเหรียญ
     power = พลังต่อเหรียญ · cp = พลังเพิ่มเมื่อออกหัว · w = น้ำหนักการสุ่ม (ค่าเริ่มต้น 1)
   drops = ของที่อาจดรอป [{ id, chance (0-1), n: [min,max] }] */
G.ENEMIES = [
  { name: "สมาชิกแก๊ง Rats", sprite: "rats", tier: 1, hp: 17, init: 4, xp: 3,
    res: { slash: 1, pierce: 1.25, blunt: 1 }, flavor: "คนของกลุ่มที่ใช้ชื่อ Rats เดินกันเป็นกลุ่มเล็กๆ ในซอยหลัง",
    skills: [
      { name: "แทงมีดสั้น", type: "pierce", coins: 2, power: 2, cp: 1, w: 3 },
      { name: "ปาดข้อมือ", type: "slash", coins: 1, power: 3, cp: 3, w: 1 }
    ],
    drops: [{ id: "torn_cloak", chance: 0.6, n: [1, 1] }, { id: "gang_token", chance: 0.35, n: [1, 2] }] },
  { name: "ก้อนหินเดินได้", sprite: "golem", tier: 1, hp: 30, init: 1, xp: 4,
    res: { slash: 0.75, pierce: 0.75, blunt: 1.5 }, flavor: "หินที่ใครสักคนสาปให้ขยับได้",
    skills: [
      { name: "ทุ่มตัว", type: "blunt", coins: 1, power: 4, cp: 4, w: 3 },
      { name: "กลิ้งทับ", type: "blunt", coins: 2, power: 2, cp: 2, w: 1 }
    ],
    drops: [{ id: "rock", chance: 0.75, n: [1, 2] }] },
  { name: "นักเลงตรอกหลัง", sprite: "thug", tier: 1, hp: 24, init: 2, xp: 4,
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "ขวางทางด้วยท่อนเหล็ก",
    skills: [
      { name: "ฟาดท่อเหล็ก", type: "blunt", coins: 1, power: 3, cp: 3, w: 2 },
      { name: "ต่อยรัว", type: "blunt", coins: 3, power: 1, cp: 1, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.35, n: [1, 1] }] },
  { name: "สมาชิกแก๊ง Stray Dogs", sprite: "strays", tier: 1, hp: 20, init: 5, xp: 4,
    res: { slash: 1.25, pierce: 1, blunt: 0.75 }, flavor: "คนของกลุ่มที่ใช้ชื่อ Stray Dogs สายตาดุและไม่ยอมใคร",
    skills: [
      { name: "ฟาดไม้", type: "blunt", coins: 1, power: 3, cp: 4, w: 2 },
      { name: "ฟันแกว่ง", type: "slash", coins: 2, power: 2, cp: 2, w: 2 }
    ],
    drops: [{ id: "chipped_knife", chance: 0.5, n: [1, 1] }] },

  { name: "ฟิกเซอร์ฟรีแลนซ์", sprite: "freelancer", tier: 2, hp: 34, init: 4, xp: 8,
    res: { slash: 0.75, pierce: 1.25, blunt: 1 }, flavor: "รับงานเก็บหัวเพื่อค่าเช่า",
    skills: [
      { name: "แทงหอก", type: "pierce", coins: 2, power: 3, cp: 2, w: 2 },
      { name: "เหวี่ยงดาบ", type: "slash", coins: 2, power: 2, cp: 3, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.5, n: [1, 2] }] },
  { name: "สัตว์ประหลาดดิสทอร์ชัน", sprite: "distortion", tier: 2, hp: 38, init: 3, xp: 9,
    res: { slash: 1.25, pierce: 0.75, blunt: 1 }, flavor: "ร่างบิดเบี้ยวจากแสงที่ผิดเพี้ยน",
    skills: [
      { name: "ตะปบบิดเบี้ยว", type: "slash", coins: 3, power: 2, cp: 1, w: 2 },
      { name: "ฟาดหนวด", type: "blunt", coins: 1, power: 5, cp: 4, w: 1 }
    ],
    drops: [{ id: "shard", chance: 0.6, n: [1, 1] }] },

  { name: "หน่วยเก็บหนี้ (กลุ่มเถื่อน)", sprite: "collector", tier: 3, hp: 48, init: 2, xp: 13,
    res: { slash: 1, pierce: 1, blunt: 1.5 }, flavor: "ใส่เกราะหนา เดินเป็นแถว",
    skills: [
      { name: "ฟาดกระบองหนัก", type: "blunt", coins: 2, power: 3, cp: 3, w: 2 },
      { name: "ตั้งแถวแทง", type: "pierce", coins: 3, power: 2, cp: 2, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.6, n: [1, 2] }] },
  { name: "ร่างลอกเลียนโลหะ", sprite: "mimic", tier: 3, hp: 52, init: 5, xp: 14,
    res: { slash: 0.5, pierce: 1.5, blunt: 1.25 }, flavor: "เสียงเหล็กขูดดังไปทั้งซอย",
    skills: [
      { name: "ใบมีดโลหะ", type: "slash", coins: 3, power: 2, cp: 2, w: 2 },
      { name: "แทงเสียบ", type: "pierce", coins: 2, power: 4, cp: 2, w: 1 }
    ],
    drops: [{ id: "scrap", chance: 0.7, n: [1, 2] }, { id: "shard", chance: 0.3, n: [1, 1] }] }
];

/* บอส (key = เลขเวฟ) */
G.BOSSES = {
  5:  { name: "เจ้าของซอย 'หัวตะปู'", sprite: "boss5", hp: 80, init: 3, xp: 30, boss: true,
        res: { slash: 1, pierce: 1.25, blunt: 0.75 }, flavor: "ผู้ปกครองย่านเล็กๆ ที่ไม่ยอมใครง่ายๆ",
        skills: [
          { name: "ฟาดตะปู", type: "pierce", coins: 3, power: 2, cp: 2, w: 2 },
          { name: "ทุบหัวตะปู", type: "blunt", coins: 2, power: 4, cp: 3, w: 2 }
        ],
        drops: [{ id: "iron_pipe", chance: 1, n: [1, 1] }] },
  10: { name: "เงาอาฆาตแห่งเมือง", sprite: "boss10", hp: 120, init: 4, xp: 60, boss: true,
        res: { slash: 1.25, pierce: 1, blunt: 1 }, flavor: "สิ่งที่เมืองสร้างขึ้นจากความอาฆาตของคนนับพัน",
        skills: [
          { name: "เงาจู่โจม", type: "slash", coins: 3, power: 3, cp: 2, w: 2 },
          { name: "ฟาดเงา", type: "blunt", coins: 2, power: 5, cp: 3, w: 2 },
          { name: "อาฆาตแทงทะลุ", type: "pierce", coins: 4, power: 2, cp: 2, w: 1 }
        ],
        drops: [{ id: "shard", chance: 1, n: [2, 3] }] }
};

/* แผนแต่ละเวฟ (index 0 = เวฟ 1): n = จำนวนศัตรูธรรมดา · boss = เวฟบอส · adds = ลูกกระจ๊อกที่มากับบอส */
G.WAVE_PLAN = [
  { n: 1 }, { n: 2 }, { n: 2 }, { n: 2 },
  { boss: 5, adds: 1 },
  { n: 3 }, { n: 3 }, { n: 3 }, { n: 2 },
  { boss: 10, adds: 2 }
];

/* การปรับตัวเลขตามเวฟ (ไม่นับบอส): hp = เลือด · atk = พลังของท่าศัตรู */
G.WAVE_SCALE = { hp: 0.08, atk: 0.1 };

/* ตัวคูณพลังท่าศัตรูทั้งหมด (ใช้ปรับความยากภาพรวม) */
G.ENEMY_POWER_MULT = 1.2;

/* ตัวคูณพลังท่าของบอส (ไม่ปรับตามเวฟ) */
G.BOSS_POWER = 1.35;
