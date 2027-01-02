"use strict";
/* ศัตรู
   tier = ระดับ (ใช้เลือกตามเวฟ), init = ความเร็ว, res = ตัวคูณดาเมจตามประเภท (>1 = จุดอ่อน)
   sprite = id ภาพ (assets/chars/<id>.png หรือ SVG ใน js/art/sprites.js)
   skills = ท่าที่ศัตรูสุ่มใช้ในแต่ละรอบ (บอกผู้เล่นล่วงหน้า)
     name = ชื่อท่า, type = slash/pierce/blunt, coins = จำนวนเหรียญ
     power = พลังต่อเหรียญ, cp = พลังเพิ่มเมื่อออกหัว, w = น้ำหนักการสุ่ม (ค่าเริ่มต้น 1)
   drops = ของที่อาจดรอป [{ id, chance (0-1), n: [min,max] }] */
/* ลำดับความเก่งของศัตรูในด่าน Backstreets (เก่ง → กาก)
   tier 5  Zwei South Section 6 Crews (หน่วยที่อ่อนที่สุดของ Zwei แต่ยังเก่งสุดในด่านนี้ อาจมี Fixer เกรด 7-8 ปนมา)
   tier 4  Fixer เกรด 6 / Stray Dogs (อดีต The Middle ที่ตกอับ ใช้หมัดล้วนๆ)
   tier 3  Fixer เกรด 7 / Axe Gang (ขวานสองมือ)
   tier 2  Fixer เกรด 8 / Brotherhood of Iron (ดัดแปลงร่างเป็นหุ่นยนต์) / Backstreets Butchers (เชฟล่าเนื้อคน)
   tier 1  Fixer เกรด 9 / Rats / Head Hooligan (ระดับเดียวกับ Rats, มีท่า Guard) (คนจรจัดไร้สังกัด) — เกรด 9 อาจเก่งหรืออ่อนกว่า Rats ก็ได้
   แต่ละเวฟสุ่ม "ทีม" จาก G.WAVE_PLAN (บางทีมมีหลายกลุ่มมารวมกัน) */
/* ศัตรูที่มีภาพหลายท่าทาง: id ภาพ → { ท่า: ความสูงเทียบ idle } · ไฟล์ assets/chars/<id>_<ท่า>.png
   ท่า = idle (ยืนเฉย) moving (พุ่งเข้าโจมตี) slash/pierce/blunt (ท่าโจมตีตามประเภท) guard (ตั้งรับ) evade (หลบ) hurt (โดนตี) death (ตาย) */
const RATS_POSES = { idle: 1, moving: 1, slash: 1, pierce: 1, blunt: 1, guard: 1, evade: 1, hurt: 1, death: 1 };   // ทุกท่าขนาดผืนภาพเท่ากัน
/* Fixer เกรด 9 มีภาพท่าเดียว (ผืนสูงกว่าปกติเพราะอาวุธลากต่ำกว่าเท้า) */
const G9_POSES = { idle: 1.201, death: 1.201 };
const G8_POSES = { idle: 1.007, moving: 1.043, slash: 1.047, pierce: 1, blunt: 1, guard: 1, evade: 1.014, hurt: 1.004, death: 1.004 };
const G8B_POSES = { idle: 1, moving: 1.032, slash: 1.036, pierce: 1, blunt: 1, guard: 1, evade: 1, hurt: 1, death: 1 };
const G8C_POSES = { idle: 1, moving: 1, slash: 1, pierce: 1, blunt: 1, guard: 1, evade: 1, hurt: 1, death: 1 };
const IRON_POSES = { idle: 1.288, moving: 1.054, slash: 1.115, pierce: 1, blunt: 1.133, guard: 1.054, evade: 1.054, hurt: 1.068, death: 1.068 };
const IRONB_POSES = { idle: 1.054, moving: 1.014, slash: 1.227, pierce: 1.014, blunt: 1.086, guard: 1.054, evade: 1.054, hurt: 1.065, death: 1.065 };
const IRONC_POSES = { idle: 1.011, moving: 1.014, slash: 1.007, pierce: 1.007, blunt: 1.011, guard: 1.007, evade: 1.014, hurt: 1.025, death: 1.025 };
G.POSES = {
  iron: IRON_POSES, iron_b: IRONB_POSES, iron_c: IRONC_POSES,
  g8: G8_POSES, g8_b: G8B_POSES, g8c: G8C_POSES,
  g9: G9_POSES, g9_b: G9_POSES, g9_c: G9_POSES,
  head_hooligan: { idle: 1, moving: 0.72, hurt: 0.72, guard: 0.68, death: 0.31 },
  rats: RATS_POSES, rats_b: RATS_POSES, rats_c: RATS_POSES,
  // slash/evade มีปลายดาบต่ำกว่าเท้า ผืนภาพจึงสูงกว่า (ตำแหน่งชดเชยอยู่ใน css/limbus.css)
  finn: { idle: 1, moving: 1, slash: 1.187, pierce: 1, blunt: 1, guard: 1, evade: 1.061, hurt: 1, death: 1 }
};
/* ภาพที่ผืนกว้างกว่าตัว (เผื่ออาวุธยื่น): กว้าง/สูง ของพื้นที่ที่ตัวละครกินจริงบนฉาก ส่วนเกินยื่นออกด้านข้างได้ */
G.POSE_BOX = { iron: 0.66, iron_b: 0.66, iron_c: 0.66, g8: 0.66, g8_b: 0.66, g8c: 0.66, rats: 0.66, rats_b: 0.66, rats_c: 0.66, finn: 0.66, g9: 0.66, g9_b: 0.66, g9_c: 0.66 };

G.ENEMIES = [
  /* Finn: ศัตรูตัวแรกของเกมเสมอ
     flee = ถ้า HP ต่ำกว่า below แล้วยังรอดต่ออีก turns เทิร์น จะหนีไป (ผลบันทึกใน S.flags.finn = "fled" / "killed") */
  { id: "finn", faction: "fixer", name: "Finn", sprite: "finn", tier: 1, hp: 21, init: 3, xp: 4, flee: { below: 0.5, turns: 3 },
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "Finn ฟิกเซอร์เกรด 9 หน้าใหม่ที่เพิ่งได้ใบอนุญาตมาไม่นาน",
    skills: [
      { name: "ฟันตามตำรา", type: "slash", coins: 2, power: 2, cp: 2, w: 3 },
      { name: "ทุบด้วยสันดาบ", type: "blunt", coins: 1, power: 3, cp: 2, w: 2 },
      { name: "แทงตรง", type: "pierce", coins: 2, power: 2, cp: 1, w: 2 },
      { name: "ตั้งการ์ด", kind: "guard", guard: 0.5, type: "blunt", coins: 0, power: 0, cp: 0, w: 1 }
    ],
    drops: [{ id: "scrap", chance: 0.35, n: [1, 1] }, { id: "chipped_knife", chance: 0.3, n: [1, 1] }] },
  { id: "rats", faction: "rats", name: "สมาชิก Rats", sprite: "rats", tier: 1, hp: 10, init: 4, xp: 3,
    res: { slash: 1, pierce: 1.25, blunt: 1 }, flavor: "คนจรจัดไร้สังกัดที่ใช้ชื่อ Rats เดินกันเป็นกลุ่มเล็กๆ ในซอยหลัง",
    skills: [
      { name: "แทงมีดสั้น", type: "pierce", coins: 2, power: 2, cp: 1, w: 3 },
      { name: "ปาดข้อมือ", type: "slash", coins: 1, power: 3, cp: 3, w: 1 }
    ],
    /* หน้าตาของ Rats สุ่มจากรายการนี้ (ใส่ skills เพื่อให้ท่าต่างจากตัวหลักได้) */
    variants: [
      { sprite: "rats" },
      { sprite: "rats_b" },
      { sprite: "rats_c", skills: [
        { name: "ฟาดค้อน", type: "blunt", coins: 2, power: 2, cp: 1, w: 3 },
        { name: "ทุบสุดแรง", type: "blunt", coins: 1, power: 3, cp: 3, w: 1 }
      ] }
    ],
    drops: [{ id: "torn_cloak", chance: 0.6, n: [1, 1] }, { id: "gang_token", chance: 0.35, n: [1, 2] }] },
  { id: "g9", faction: "fixer", name: "ฟิกเซอร์เกรด 9", sprite: "g9", tier: 1, hp: 21, init: 3, xp: 4,
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "ฟิกเซอร์เกรดต่ำสุด ฝีมืออาจพอๆ กับ Rats หรือแย่กว่า",
    skills: [
      { name: "ฟาดไม้ตะปู", type: "blunt", coins: 2, power: 2, cp: 2, w: 2 },
      { name: "เกี่ยวด้วยตะปู", type: "pierce", coins: 1, power: 3, cp: 2, w: 1 }
    ],
    /* หน้าตาสุ่มตามอาวุธ: ไม้ตะปู (ท่าหลัก) / ท่อนเหล็ก / ไม้พันลวดหนาม */
    variants: [
      { sprite: "g9" },
      { sprite: "g9_b", skills: [
        { name: "หวดท่อนเหล็ก", type: "blunt", coins: 2, power: 2, cp: 2, w: 2 },
        { name: "ฟาดสุดแรง", type: "blunt", coins: 1, power: 3, cp: 3, w: 1 }
      ] },
      { sprite: "g9_c", skills: [
        { name: "หวดลวดหนาม", type: "blunt", coins: 2, power: 2, cp: 2, w: 2 },
        { name: "ลากหนามกรีด", type: "slash", coins: 1, power: 3, cp: 2, w: 1 }
      ] }
    ],
    drops: [{ id: "scrap", chance: 0.35, n: [1, 1] }, { id: "chipped_knife", chance: 0.3, n: [1, 1] }] },

  { id: "hooligan", faction: "hooligan", name: "Head Hooligan", sprite: "head_hooligan", tier: 1, hp: 23, init: 3, xp: 4,
    res: { slash: 1, pierce: 1, blunt: 0.75 }, flavor: "หัวโจกอันธพาลหน้ากากแดง ถือกระบองหนามเดินนำลูกกระจ๊อกในซอยหลัง",
    skills: [
      { name: "Hit", type: "blunt", coins: 2, power: 2, cp: 2, w: 3 },
      { name: "Heavy Hit", type: "blunt", coins: 1, power: 5, cp: 3, w: 2 },
      { name: "Guard", kind: "guard", guard: 0.5, type: "blunt", coins: 0, power: 0, cp: 0, w: 2 }
    ],
    drops: [{ id: "spiked_bat", chance: 0.07, n: [1, 1] }, { id: "torn_cloak", chance: 0.5, n: [1, 1] }, { id: "gang_token", chance: 0.3, n: [1, 2] }] },

  { id: "g8", faction: "fixer", name: "ฟิกเซอร์เกรด 8", sprite: "g8", tier: 2, hp: 30, init: 4, xp: 7,
    res: { slash: 1, pierce: 1.25, blunt: 1 }, flavor: "สมัครเล่นการต่อสู้นิดหน่อย พอมีหมัดมีมีดติดตัว",
    skills: [
      { name: "ฟันสวน", type: "slash", coins: 2, power: 3, cp: 2, w: 2 },
      { name: "แทงตรง", type: "pierce", coins: 2, power: 3, cp: 1, w: 2 }
    ],
    /* หน้าตาสุ่ม: ผมเขียว (กระบอง) / ผมดำ (ดาบ) ท่าและค่าพลังเหมือนกัน */
    variants: [{ sprite: "g8" }, { sprite: "g8_b" }],
    drops: [{ id: "scrap", chance: 0.5, n: [1, 2] }, { id: "bandage", chance: 0.2, n: [1, 1] }] },
  { id: "g8c", faction: "fixer", name: "Capable Fixer Grade 8", sprite: "g8c", tier: 2, hp: 34, init: 5, xp: 10,
    res: { slash: 1, pierce: 1.25, blunt: 1 }, flavor: "ฟิกเซอร์เกรด 8 ฝีมือดี ใช้ดาบคู่ได้คล่อง",
    skills: [
      { name: "ดาบคู่ไขว้", type: "slash", coins: 2, power: 3, cp: 2, w: 2 },
      { name: "แทงซ้อน", type: "pierce", coins: 2, power: 3, cp: 2, w: 2 },
      { name: "กระแทกด้าม", type: "blunt", coins: 1, power: 4, cp: 3, w: 1 }
    ],
    drops: [{ id: "scrap", chance: 0.6, n: [1, 2] }, { id: "bandage", chance: 0.25, n: [1, 1] }] },
  { id: "iron", faction: "iron", name: "Brotherhood of Iron", sprite: "iron", tier: 2, hp: 36, init: 2, xp: 9,
    res: { slash: 0.5, pierce: 1.5, blunt: 1.25 }, flavor: "ผู้ดัดแปลงอวัยวะตัวเองเป็นหุ่นยนต์เพื่อเสริมความแกร่ง",
    skills: [
      { name: "ฟาดสันเลื่อย", type: "blunt", coins: 1, power: 5, cp: 3, w: 2 },
      { name: "เลื่อยโซ่กวาด", type: "slash", coins: 3, power: 2, cp: 2, w: 2 },
      { name: "กระทุ้งเลื่อย", type: "pierce", coins: 2, power: 3, cp: 2, w: 1 }
    ],
    /* หน้าตาสุ่ม 3 แบบ ค่าพลังเหมือนกัน · volt = ตอนโจมตีมีสายฟ้าสีเหลือง (js/ui/anim.js) */
    volt: true,
    variants: [{ sprite: "iron" }, { sprite: "iron_b" }, { sprite: "iron_c" }],
    drops: [{ id: "scrap", chance: 0.75, n: [1, 2] }, { id: "shard", chance: 0.2, n: [1, 1] }] },
  { id: "butcher", faction: "butcher", name: "Backstreets Butchers", sprite: "butcher", tier: 2, hp: 31, init: 4, xp: 8,
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "เชฟที่ล่าเนื้อคนมาทำอาหาร มีดโต๊ะเปื้อนเลือดไม่เคยล้าง",
    skills: [
      { name: "สับด้วยมีดโต๊ะ", type: "slash", coins: 2, power: 3, cp: 3, w: 2 },
      { name: "เสียบเกี่ยวเนื้อ", type: "pierce", coins: 1, power: 5, cp: 4, w: 1 }
    ],
    drops: [{ id: "chipped_knife", chance: 0.5, n: [1, 1] }, { id: "bandage", chance: 0.25, n: [1, 1] }] },

  { id: "g7", faction: "fixer", name: "ฟิกเซอร์เกรด 7", sprite: "g7", tier: 3, hp: 35, init: 4, xp: 11,
    res: { slash: 0.75, pierce: 1.25, blunt: 1 }, flavor: "ฟิกเซอร์ที่มีฝีมือนิดหน่อย รับงานเก็บหัวเป็นอาชีพ",
    skills: [
      { name: "แทงหอก", type: "pierce", coins: 3, power: 2, cp: 2, w: 2 },
      { name: "เหวี่ยงดาบ", type: "slash", coins: 2, power: 3, cp: 3, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.5, n: [1, 2] }, { id: "sharp_knife", chance: 0.08, n: [1, 1] }] },
  { id: "axe", faction: "axe", name: "Axe Gang", sprite: "axegang", tier: 3, hp: 40, init: 2, xp: 12,
    res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "แก๊งชวนซิ่งที่ใช้ขวานใหญ่สองมือ",
    skills: [
      { name: "ฟันขวานสองมือ", type: "slash", coins: 1, power: 6, cp: 5, w: 2 },
      { name: "ควงขวาน", type: "slash", coins: 3, power: 2, cp: 2, w: 1 }
    ],
    drops: [{ id: "scrap", chance: 0.6, n: [1, 2] }, { id: "spiked_bat", chance: 0.06, n: [1, 1] }] },

  { id: "g6", faction: "fixer", name: "ฟิกเซอร์เกรด 6", sprite: "g6", tier: 4, hp: 46, init: 5, xp: 15,
    res: { slash: 0.75, pierce: 1, blunt: 1.25 }, flavor: "ฟิกเซอร์มีฝีมือจริง ไม่ใช่คนที่ควรเจอตอนตัวเปล่า",
    skills: [
      { name: "ฟันต่อเนื่อง", type: "slash", coins: 3, power: 3, cp: 2, w: 2 },
      { name: "แทงทะลวง", type: "pierce", coins: 2, power: 4, cp: 3, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.6, n: [1, 2] }, { id: "tonic", chance: 0.2, n: [1, 1] }] },
  { id: "dogs", faction: "dogs", name: "สมาชิก Stray Dogs", sprite: "dogs", tier: 4, hp: 42, init: 6, xp: 14,
    res: { slash: 1.25, pierce: 1, blunt: 0.75 }, flavor: "อดีต The Middle ที่ตกอับตกต่ำ ไม่มีอาวุธเหลือแล้ว ใช้ร่างกายตัวเองต่อยตี",
    skills: [
      { name: "ต่อยรัว", type: "blunt", coins: 3, power: 2, cp: 2, w: 2 },
      { name: "ศอกกระแทก", type: "blunt", coins: 1, power: 6, cp: 4, w: 1 },
      { name: "เตะหมุน", type: "blunt", coins: 2, power: 3, cp: 3, w: 1 }
    ],
    drops: [{ id: "gang_token", chance: 0.5, n: [1, 2] }, { id: "bandage", chance: 0.25, n: [1, 1] }] },

  { id: "zwei", faction: "fixer", name: "Zwei South Section 6", sprite: "zwei", tier: 5, hp: 52, init: 3, xp: 20,
    res: { slash: 0.75, pierce: 1.25, blunt: 1 }, flavor: "ทีมในสังกัด Zwei Association หน่วยที่อ่อนที่สุดของสมาคม แต่ก็เก่งที่สุดในซอยนี้",
    skills: [
      { name: "กระแทกโล่", type: "blunt", coins: 2, power: 4, cp: 3, w: 2 },
      { name: "ทิ่มหอกประสาน", type: "pierce", coins: 3, power: 3, cp: 2, w: 2 }
    ],
    drops: [{ id: "scrap", chance: 0.7, n: [1, 2] }, { id: "leather_vest", chance: 0.08, n: [1, 1] }, { id: "tonic", chance: 0.25, n: [1, 1] }] }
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

/* แผนแต่ละเวฟ (index 0 = เวฟ 1): squads = ทีมที่สุ่มได้ (ลิสต์ id ศัตรู)
   ศัตรูในทีมเดียวกันต้องมี faction เดียวกันเสมอ (Zwei นับเป็นฝั่ง fixer)
   boss = เวฟบอส (squads = ลูกกระจ๊อกที่มากับบอส) */
G.WAVE_PLAN = [
  { squads: [["finn"]] },   // เวฟแรกเจอ Finn เสมอ
  { squads: [["rats", "rats"], ["rats", "rats", "rats"], ["g9", "g9"], ["hooligan"]] },
  { squads: [["rats", "rats", "rats"], ["g9", "g8"], ["hooligan", "hooligan"], ["iron"], ["butcher"]] },
  { squads: [["g8", "g7"], ["g8c", "g8"], ["g7", "g9"], ["iron", "iron"], ["butcher", "butcher"]] },
  { boss: 5, squads: [["hooligan"], ["rats", "rats", "rats"]] },
  { squads: [["g9", "g9", "g9"], ["g8", "g8"], ["hooligan", "hooligan", "hooligan"], ["iron", "iron"], ["butcher", "butcher"]] },
  { squads: [["g8c", "g8", "g9"], ["g7", "g8"], ["iron", "iron"], ["butcher", "butcher"], ["hooligan", "hooligan", "hooligan"]] },
  { squads: [["g7", "g8", "g9"], ["g8c", "g8"], ["axe", "axe"], ["iron", "iron"]] },
  { squads: [["g6", "g8"], ["g8c", "g7"], ["dogs", "dogs"], ["axe", "axe"]] },
  { boss: 10, squads: [["zwei", "g8"], ["g6", "g7"], ["dogs", "dogs"]] }
];

/* การปรับตัวเลขตามเวฟ (ไม่นับบอส): hp = เลือด · atk = พลังของท่าศัตรู */
G.WAVE_SCALE = { hp: 0.08, atk: 0.1 };

/* ตัวคูณพลังท่าศัตรูทั้งหมด (ใช้ปรับความยากภาพรวม) */
G.ENEMY_POWER_MULT = 1.2;

/* ตัวคูณพลังท่าของบอส (ไม่ปรับตามเวฟ) */
G.BOSS_POWER = 1.35;
