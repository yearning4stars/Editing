"use strict";
/* สายอาวุธ: ท่าโจมตีเปลี่ยนตามอาวุธที่ "ถืออยู่" · ฟิลด์ของท่าเหมือน js/data/skills.js + เอฟเฟกต์ใน origin_skills.js
   main  = ค่าสถานะหลักที่แนะนำ     scale = ค่าสถานะประจำอาวุธ ทุก 2 แต้ม = ดาเมจ +1 (เพิ่มจาก STR ปกติ)
   item  = อาวุธที่ได้ตอนเลือกเป็นอาวุธเริ่มต้น */
G.WEAPONS = (function () {
  const atk = (id, name, type, power, coins, cp, cost, cd, unlock, desc, fx) =>
    Object.assign({ id, name, type, power, coins, cp, cost, cd, unlock, target: "one", desc }, fx);
  return {
    sword: {
      name: "ดาบ", item: "simple_sword", main: "str", scale: "fth", note: "สมดุล ปะทะเก่ง",
      why: "STR เพิ่มดาเมจทุกท่า ส่วน FTH เพิ่มดาเมจและโอกาสเหรียญออกหัว จึงชนะ Clash บ่อยขึ้น",
      skills: [
        atk("slash", "ฟันพื้นฐาน", "slash", 3, 2, 2, 0, 0, 1, "เหรียญเยอะ ปะทะได้ดี"),
        atk("sw_riposte", "ฟันสวน", "slash", 4, 2, 3, 1, 1, 2, "ออกหัว +10%", { head: 0.1 }),
        atk("sw_cleave", "ผ่าลง", "blunt", 7, 1, 6, 2, 2, 3, "เหรียญเดียวแต่หนัก"),
        atk("sweep", "ฟันกวาด", "slash", 2, 2, 2, 3, 3, 4, "โจมตีทุกตัว (ไม่เกิด Clash)", { target: "all" })
      ]
    },
    knife: {
      name: "มีด", item: "work_knife", main: "dex", scale: "dex", sub: "lck", note: "เร็ว หลายเหรียญ หวังคริ",
      why: "DEX เพิ่มดาเมจ ความเร็ว และการหลบ ส่วน LCK เพิ่มโอกาสคริ",
      skills: [
        atk("kn_quick", "กรีดไว", "slash", 2, 3, 1, 0, 0, 1, "3 เหรียญ เบาแต่ต่อเนื่อง"),
        atk("kn_stab", "แทงต่อเนื่อง", "pierce", 2, 3, 2, 1, 1, 2, "3 เหรียญ สู้ Clash ยืดเยื้อได้"),
        atk("kn_vital", "เชือดจุดอ่อน", "pierce", 3, 2, 3, 2, 2, 3, "คริ +30%", { crit: 30 }),
        atk("kn_dance", "ระบำมีด", "slash", 1, 4, 1, 3, 3, 4, "ทุกตัว, เลือดไหล 2×3", { target: "all", dot: { n: 2, t: 3 } })
      ]
    },
    club: {
      name: "ไม้กระบอง", item: "short_pipe", main: "str", scale: "con", note: "ตีหนัก ยืนทน",
      why: "STR เพิ่มดาเมจทุกท่า ส่วน CON เพิ่มทั้ง HP และดาเมจ",
      skills: [
        atk("cl_bash", "ฟาด", "blunt", 4, 1, 4, 0, 0, 1, "เหรียญเดียว"),
        atk("cl_brace", "กระแทกตั้งหลัก", "blunt", 3, 2, 3, 1, 1, 2, "ลดดาเมจที่ได้รับ 30%", { guard: 0.7 }),
        atk("cl_crush", "ทุบหนัก", "blunt", 8, 1, 6, 2, 2, 3, "เหรียญเดียวแต่หนักมาก"),
        atk("cl_swing", "เหวี่ยงรอบตัว", "blunt", 4, 1, 4, 3, 3, 4, "โจมตีทุกตัว (ไม่เกิด Clash)", { target: "all" })
      ]
    },
    spear: {
      name: "หอก", item: "work_spear", main: "int", scale: "int", sub: "dex", note: "คุมพลังงาน ใช้ท่าใหญ่ได้บ่อย",
      why: "INT เพิ่มดาเมจและพลังงานสูงสุด ส่วน DEX ช่วยให้ออกก่อนและหลบได้",
      skills: [
        atk("sp_thrust", "จิ้ม", "pierce", 3, 2, 2, 0, 0, 1, "ท่าพื้นฐาน"),
        atk("sp_butt", "ปัดด้าม", "blunt", 3, 2, 2, 1, 1, 2, "เข้าเป้า พลังงาน +2", { win: { energy: 2 } }),
        atk("sp_pierce", "พุ่งทะลวง", "pierce", 6, 1, 6, 2, 2, 3, "เมินตั้งรับ", { pen: true }),
        atk("sp_sweep", "กวาดหอก", "slash", 3, 2, 2, 2, 3, 4, "โจมตีทุกตัว (ไม่เกิด Clash)", { target: "all" })
      ]
    }
  };
})();

/* มือเปล่า (ถอดอาวุธ) ใช้ท่ากลางชุดเดิมใน skills.js */
G.weaponKind = S => { const it = S.equip && G.ITEMS[S.equip.weapon]; return (it && it.kind) || null; };
G.weaponOf = S => G.WEAPONS[G.weaponKind(S)] || null;
G.statTh = k => (G.STATS.find(s => s.k === k) || {}).th || "";
/* "STR, FTH" = สายที่ควรอัพของอาวุธนั้น */
G.weaponBuild = w => [w.main, w.sub || (w.scale !== w.main ? w.scale : null)].filter(Boolean).map(G.statTh).join(", ");

/* อาวุธใหม่ + บอกสายของอาวุธทุกชิ้นในคำอธิบาย */
Object.assign(G.ITEMS, {
  work_knife: { name: "มีดพก",      type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
  short_pipe: { name: "ไม้กระบอง",   type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
  work_spear: { name: "หอกท่อประปา", type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
  fine_sword: { name: "ดาบตีซ้ำ",     type: "equip", slot: "weapon", price: 70, mods: { atk: 3, fth: 1 }, desc: "ดาเมจ +3, FTH +1 (คราฟ)" },
  iron_spear: { name: "หอกปลายเหล็ก", type: "equip", slot: "weapon", price: 70, mods: { atk: 3, int: 1 }, desc: "ดาเมจ +3, INT +1 (คราฟ)" }
});
[["sword", ["simple_sword", "fine_sword"]], ["knife", ["work_knife", "rusty_knife", "sharp_knife"]],
 ["club", ["short_pipe", "iron_pipe", "spiked_bat"]], ["spear", ["work_spear", "iron_spear"]]].forEach(([kind, ids]) =>
  ids.forEach(id => { const it = G.ITEMS[id]; it.kind = kind; it.desc += ", ท่าสาย" + G.WEAPONS[kind].name; }));
G.RECIPES.push(
  { id: "fine_sword", n: 1, need: { scrap: 3, shard: 1 }, fee: 20 },
  { id: "iron_spear", n: 1, need: { scrap: 4, chipped_knife: 1 }, fee: 20 }
);

/* หมัด (Cinq ทิศ East, Hana, Dieci) และ ดาบกับโล่ (Zwei) — ทุกที่มาเลือกได้ */
(function () {
  const atk = (id, name, type, power, coins, cp, cost, cd, unlock, desc, fx) =>
    Object.assign({ id, name, type, power, coins, cp, cost, cd, unlock, target: "one", desc }, fx);
  G.WEAPONS.fist = {
    name: "หมัด", item: "hand_wraps", main: "str", scale: "dex", note: "ต่อยรัว จังหวะดี",
    why: "STR เพิ่มดาเมจทุกท่า ส่วน DEX เพิ่มดาเมจ ความเร็ว และการหลบ",
    skills: [
      atk("fs_jab", "ต่อยตรง", "blunt", 2, 3, 1, 0, 0, 1, "3 เหรียญ เบาแต่ต่อเนื่อง"),
      atk("fs_palm", "ฝ่ามือผลัก", "blunt", 4, 2, 2, 1, 1, 2, "ศัตรูอ่อนแรง 10%", { weak: 0.9 }),
      atk("fs_flow", "กระบวนท่าต่อเนื่อง", "blunt", 2, 4, 2, 2, 2, 3, "4 เหรียญ, ออกหัว +10%", { head: 0.1 }),
      atk("fs_sweep", "เตะกวาด", "blunt", 3, 2, 2, 3, 3, 4, "โจมตีทุกตัว (ไม่เกิด Clash)", { target: "all" })
    ]
  };
  G.WEAPONS.shield = {
    name: "ดาบและโล่", item: "sword_shield", main: "con", scale: "con", sub: "str", note: "รับแล้วสวน",
    why: "CON เพิ่มทั้ง HP และดาเมจ ส่วน STR เพิ่มดาเมจทุกท่า",
    skills: [
      atk("sh_cut", "ฟันหลังโล่", "slash", 3, 2, 2, 0, 0, 1, "ลดดาเมจที่ได้รับ 15%", { guard: 0.85 }),
      atk("sh_bash", "กระแทกโล่", "blunt", 4, 2, 2, 1, 2, 2, "ลดดาเมจที่ได้รับ 40%", { guard: 0.6 }),
      atk("sh_thrust", "แทงสวน", "pierce", 6, 1, 6, 2, 2, 3, "ลดดาเมจที่ได้รับ 30%", { guard: 0.7 }),
      atk("sh_wall", "กำแพงโล่", "blunt", 3, 2, 2, 3, 3, 4, "ทุกตัว, ลดดาเมจ 50%", { target: "all", guard: 0.5 })
    ]
  };
  Object.assign(G.ITEMS, {
    hand_wraps:   { name: "ผ้าพันมือ",     type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
    sword_shield: { name: "ดาบกับโล่เก่า",  type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
    iron_knuckle: { name: "สนับมือเหล็ก",   type: "equip", slot: "weapon", price: 70, mods: { atk: 3, dex: 1 }, desc: "ดาเมจ +3, DEX +1 (คราฟ)" },
    tower_shield: { name: "ดาบกับโล่หนา",   type: "equip", slot: "weapon", price: 80, mods: { atk: 3, def: 1 }, desc: "ดาเมจ +3, เกราะ +1 (คราฟ)" }
  });
  [["fist", ["hand_wraps", "iron_knuckle"]], ["shield", ["sword_shield", "tower_shield"]]].forEach(([kind, ids]) =>
    ids.forEach(id => { const it = G.ITEMS[id]; it.kind = kind; it.desc += ", ท่าสาย" + G.WEAPONS[kind].name; }));
  G.RECIPES.push(
    { id: "iron_knuckle", n: 1, need: { scrap: 3, gang_token: 2 }, fee: 20 },
    { id: "tower_shield", n: 1, need: { scrap: 5, torn_cloak: 2 }, fee: 25 }
  );
})();
