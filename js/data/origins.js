"use strict";
/* ที่มา (BACKGROUND ORIGIN) — เลือก 1 ในใบสมัคร ฟรีทุกอย่าง
   ข้อมูลอ้างอิงจาก Limbus Company Wiki, โบนัสเป็นการออกแบบเกม แก้ตัวเลขได้ที่นี่
   Wings / Syndicates / Associations มีตัวเลือกย่อย (sub) ให้เลือกต่ออีกชั้น
   ฟิลด์: stats ahn sp inv equip points, fixer:true = ได้แต้มเสริม +1 ตอนเลเวลอัป/ฝึกซ้อม */
G.ORIGINS = [
  { id: "backstreets", icon: "🏚", name: "Backstreets", note: "เกิดและโตในซอยหลัง ไม่มีใครช่วย ไม่มีใครรู้จัก", perk: "ไม่มีโบนัส", stats: {}, ahn: 0, inv: {}, equip: {} },
  { id: "fixer", icon: "🧰", name: "Washed Up Fixer", note: "อดีต Fixer ที่ตกงาน ยังจำท่าฝึกได้ขึ้นใจ", perk: "ได้แต้มอัปเกรดเสริม +1 ตอนเลเวลอัปหรือฝึกซ้อม", stats: {}, ahn: 0, inv: {}, equip: {}, fixer: true },
  { id: "nest", icon: "🏙", name: "Nests", note: "โตมาในเขตที่ Wing ดูแล มีเงินติดตัวและการศึกษาดี", perk: "Ahn +500, INT +5", stats: { int: 5 }, ahn: 500, inv: {}, equip: {} },
  { id: "wing", icon: "🪽", name: "Wings", note: "เคยเป็น \"ขนนก\" (Feather) ในบริษัทยักษ์ใหญ่แห่งหนึ่ง", sub: "wings" },
  { id: "syndicate", icon: "🐀", name: "Syndicates", note: "โตมากับองค์กรนอกกฎหมายของ Backstreets", sub: "syndicates" },
  { id: "association", icon: "📋", name: "Association", note: "เคยอยู่ใต้ร่มของ Association ที่คุมระบบ Fixer", sub: "associations" }
];

G.ORIGIN_SUBS = {
  wings: [
    { id: "j", icon: "🎰", name: "J Corp.", note: "Nest of Gambling (เขต 10) Singularity ล็อกได้ทุกอย่าง เกิดมาเพื่อกันการซื้อขายโชค", perk: "LCK +2", stats: { lck: 2 } },
    { id: "k", icon: "💉", name: "K Corp.", note: "ของเหลว Helapoiesis ย้อนสภาพกลับ ใช้ทำแอมพูลฟื้น HP", perk: "CON +1, ผ้าพันแผล ×3", stats: { con: 1 }, inv: { bandage: 3 } },
    { id: "m", icon: "🌙", name: "M Corp.", note: "หินแสงจันทร์ป้องกันการโจมตีทางจิตใจ", perk: "FTH +1, Sanity +10", stats: { fth: 1 }, sp: 10 },
    { id: "r", icon: "🪖", name: "R Corp.", note: "กองกำลังเอกชนที่มีนักรบชั้นยอด", perk: "STR +2", stats: { str: 2 } },
    { id: "t", icon: "⏱", name: "T Corp.", note: "TimeTrack ควบคุมเวลาและแสง", perk: "DEX +2", stats: { dex: 2 } },
    { id: "w", icon: "🚆", name: "W Corp.", note: "WARP Corp. จุดเซฟที่ขายเป็นรถไฟ WARP แต่กำลังตกต่ำ", perk: "Ahn +40, FTH +1", stats: { fth: 1 }, ahn: 40 },
    { id: "q", icon: "🔣", name: "Q Corp.", note: "Glyph จารึกวัตถุให้เสกคำสาป", perk: "INT +2", stats: { int: 2 } },
    { id: "h", icon: "💊", name: "H Corp.", note: "Hongyuan Bioengineering ผลิต Bolus ที่ทั้งรักษาและกลายพันธุ์", perk: "CON +1, ผ้าพันแผล ×2, ยากระตุ้น ×1", stats: { con: 1 }, inv: { bandage: 2, stim: 1 } },
    { id: "x", icon: "⛓", name: "X Corp.", note: "โลหะผสมทนทานพิเศษที่ขุดจาก Hellhole", perk: "CON +1, สวมเสื้อคลุมปะ", stats: { con: 1 }, equip: { chest: "patch_coat" } }
  ],
  syndicates: [
    { id: "thumb", icon: "👍", name: "The Thumb", note: "ลำดับชั้นเด็ดขาด ใครขัดถูกลงโทษ ถูกมองว่าน่ากลัวที่สุดในหมู่ Fixer", perk: "STR +1, CON +1", stats: { str: 1, con: 1 } },
    { id: "index", icon: "☝", name: "The Index", note: "ศรัทธาและภักดีต่อบทบัญญัติ (Prescript) ที่ทุกคนในเขตต้องทำตาม แม้ดูสุ่มแต่เชื่อว่าชี้ชะตา", perk: "FTH +2", stats: { fth: 2 } },
    { id: "middle", icon: "🖕", name: "The Middle", note: "จัดตั้งแบบครอบครัว แก้แค้นให้คนที่ถูกดูหมิ่นไม่เลิก", perk: "CON +1, Sanity +5, ผ้าพันแผล ×2", stats: { con: 1 }, sp: 5, inv: { bandage: 2 } },
    { id: "ring", icon: "💍", name: "The Ring", note: "หมกมุ่นศิลปะ ภาพวาดและประติมากรรม มีแกลเลอรีทั่ว Backstreets", perk: "INT +1, FTH +1, Ahn +15", stats: { int: 1, fth: 1 }, ahn: 15 },
    { id: "pinky", icon: "🤙", name: "The Pinky", note: "ลึกลับ สมาชิกแฝงตัวในกลุ่มอื่น มารวมตัวเมื่อถูกเรียก", perk: "DEX +1, LCK +1, ยากระตุ้น ×1", stats: { dex: 1, lck: 1 }, inv: { stim: 1 } },
    { id: "yuro", icon: "🕯", name: "Yurodiviye", note: "ตั้งขึ้นที่ Backstreets เขต 25 มุ่งกระจายความมั่งคั่ง", perk: "FTH +1, Ahn +50", stats: { fth: 1 }, ahn: 50 },
    { id: "rats", icon: "🐀", name: "Rats", note: "แก๊งเล็กที่ยังไม่นับเป็น Syndicate เต็มตัว ถูกมองต่ำแต่สนิทกันมาก", perk: "DEX +1, Ahn +30, มีดสนิม", stats: { dex: 1 }, ahn: 30, equip: { weapon: "rusty_knife" } }
  ],
  associations: [
    { id: "hana", icon: "📜", name: "Hana", note: "หัวของทุก Association ออกใบอนุญาตและให้เกรด Fixer", perk: "INT +1, Ahn +30", stats: { int: 1 }, ahn: 30 },
    { id: "zwei", icon: "🛡", name: "Zwei", note: "คุ้มครองและรักษาความสงบ", perk: "CON +2", stats: { con: 2 } },
    { id: "tres", icon: "🔧", name: "Tres", note: "ดูแล Workshop ตรวจอาวุธและเก็บภาษี", perk: "DEX +1, INT +1, วัตถุดิบคราฟ", stats: { dex: 1, int: 1 }, inv: { scrap: 3, rock: 1 } },
    { id: "shi", icon: "🗡", name: "Shi", note: "ลอบสังหารเป็นทีมเล็ก รักษาความลับลูกค้า", perk: "DEX +2", stats: { dex: 2 } },
    { id: "cinq", icon: "⚔", name: "Cinq", note: "รับจ้างดวลตัวต่อตัว", perk: "STR +1, DEX +1", stats: { str: 1, dex: 1 } },
    { id: "liu", icon: "🔥", name: "Liu", note: "รบขนาดใหญ่ ใช้อาวุธไฟ สมาชิกสนิทกัน", perk: "STR +2", stats: { str: 2 } },
    { id: "seven", icon: "🔍", name: "Seven", note: "สืบสวน หาข่าวกรอง และจัดการหลังจบสัญญา", perk: "INT +1, LCK +1, ยากระตุ้น ×1", stats: { int: 1, lck: 1 }, inv: { stim: 1 } },
    { id: "eight", icon: "🐋", name: "Eight", note: "เกี่ยวกับ Great Lake และเรือ Pequod (ยังไม่ชัด)", perk: "INT +1, LCK +1", stats: { int: 1, lck: 1 } },
    { id: "devyat", icon: "📦", name: "Devyat'", note: "ส่งของหายากหรือแพงไปได้ทุกที่", perk: "DEX +1, Ahn +60", stats: { dex: 1 }, ahn: 60 },
    { id: "dieci", icon: "📚", name: "Dieci", note: "ความรู้ ของโบราณ และซากปรักหักพัง เลี้ยงเด็กกำพร้า", perk: "INT +2, ผ้าพันแผล ×2", stats: { int: 2 }, inv: { bandage: 2 } },
    { id: "oufi", icon: "⚖", name: "Öufi", note: "บังคับให้คู่สัญญาทำตามสัญญา ใช้ความรุนแรงได้", perk: "STR +1, CON +1", stats: { str: 1, con: 1 } }
  ]
};

/* รวมผลของที่มา (+ตัวเลือกย่อย) เป็นก้อนเดียว: { name, icon, note, perk, stats, ahn, sp, inv, equip, fixer } */
G.originEffect = function (originId, subId) {
  const o = G.ORIGINS.find(x => x.id === originId) || G.ORIGINS[0];
  const s = o.sub ? (G.ORIGIN_SUBS[o.sub].find(x => x.id === subId) || G.ORIGIN_SUBS[o.sub][0]) : null;
  const src = s || o;
  return { id: o.id, sub: s ? s.id : null, org: s ? s.name : (o.id === "backstreets" ? "ไม่มีสังกัด" : o.name), name: s ? o.name + ", " + s.name : o.name, icon: s ? s.icon : o.icon,
    note: src.note, perk: src.perk, stats: src.stats || {}, ahn: src.ahn || 0, sp: src.sp || 0, inv: src.inv || {}, equip: src.equip || {}, fixer: !!o.fixer };
};

/* ราคาปลดล็อก (Ahn สะสม) — ไม่ระบุ = ฟรี · คีย์ = id หรือ "หมวด:id ย่อย" เช่น "wing:j"
   ทุกหมวดมีตัวเลือกย่อยฟรี 1 อัน (W Corp. / Rats / Zwei) */
G.ORIGIN_COST = {
  fixer: 150, nest: 400,
  "wing:j": 150, "wing:k": 120, "wing:m": 130, "wing:r": 180, "wing:t": 160, "wing:q": 150, "wing:h": 140, "wing:x": 100,
  "syndicate:thumb": 220, "syndicate:index": 160, "syndicate:middle": 160, "syndicate:ring": 140, "syndicate:pinky": 140, "syndicate:yuro": 120,
  "association:hana": 150, "association:tres": 100, "association:shi": 150, "association:cinq": 200, "association:liu": 150,
  "association:seven": 160, "association:eight": 120, "association:devyat": 150, "association:dieci": 160, "association:oufi": 150,
  "wing:w": 130, "syndicate:rats": 80, "association:zwei": 100
};

/* รายการที่ปลดล็อกได้ทั้งหมดแบบแบน: { id(key), cat, icon, name, cost, perk } — ใช้กับร้านสำนักงานและ G.Meta */
G.originEntries = function () {
  const out = [];
  G.ORIGINS.forEach(o => {
    if (!o.sub) out.push({ id: o.id, cat: o.id, icon: o.icon, name: o.name, perk: o.perk, cost: G.ORIGIN_COST[o.id] || 0 });
    else G.ORIGIN_SUBS[o.sub].forEach(x => { const k = o.id + ":" + x.id; out.push({ id: k, cat: o.id, icon: x.icon, name: o.name + ", " + x.name, perk: x.perk, cost: G.ORIGIN_COST[k] || 0 }); });
  });
  return out;
};
G.originKey = (o, sub) => sub ? o + ":" + sub : o;
G.originOwned = (o, sub) => {
  if (!sub && (G.ORIGINS.find(x => x.id === o) || {}).sub) return false;   // หมวดที่มีสังกัดย่อย ต้องระบุสังกัด
  return G.Meta.hasJob({ id: G.originKey(o, sub), cost: G.ORIGIN_COST[G.originKey(o, sub)] || 0 });
};
/* เหตุผลใช้คีย์ "reason:<id>" เก็บรวมกับที่มาใน G.Meta */
G.reasonEntry = r => ({ id: "reason:" + r.id, name: r.name, perk: r.perk, cost: G.REASON_HOW[r.id] ? 1 : 0 });   // cost = 1 แค่บอกว่ายังล็อก ซื้อไม่ได้
G.reasonOwned = id => G.Meta.hasJob(G.reasonEntry(G.REASONS.find(r => r.id === id)));
/* หาข้อมูลของสิ่งที่ปลดล็อกได้จากคีย์ (ที่มา หรือ เหตุผล) */
G.unlockEntry = key => key.startsWith("reason:") ? G.reasonEntry(G.REASONS.find(r => r.id === key.slice(7))) : G.originEntries().find(e => e.id === key);
G.unlockLabel = key => (key.startsWith("reason:") ? "เหตุผล " : "ที่มา ") + G.unlockEntry(key).name;
