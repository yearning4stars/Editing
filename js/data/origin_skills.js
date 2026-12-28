"use strict";
/* สกิลประจำที่มา — ที่มาละ 1 ท่า ใช้ได้ตั้งแต่เลเวล 1 (คีย์ = G.originKey เช่น "fixer", "wing:j")
   ฟิลด์เดียวกับ js/data/skills.js และเอฟเฟกต์เสริม:
     use:{hp,sp,energy}  ได้ทันทีที่ใช้     guard: ดาเมจที่ได้รับรอบนี้เหลือกี่เท่า (0.3 = ลด 70%)
     win:{sp,energy,ahn} ได้เมื่อโจมตีเข้า  head: โอกาสออกหัวเพิ่ม (0.2 = +20%)   crit: โอกาสคริเพิ่ม (%)
     drain: ฟื้น HP ตามสัดส่วนดาเมจ         pen: เมินการตั้งรับ        dot:{n,t} เสียเลือด n ต่อรอบ t รอบ
     weak: ดาเมจศัตรูเหลือกี่เท่า (ครั้งเดียวต่อตัว)   low: พลังเพิ่มเมื่อ HP เราต่ำกว่า 40%
     luck: สุ่มพลังเพิ่ม 0 ถึงค่านี้         opener: ตัวคูณเมื่อศัตรูเลือดเต็ม   finish: ตัวคูณเมื่อศัตรูเลือดไม่เกินครึ่ง
     payAhn: ต้องจ่าย Ahn      recoil: เสีย HP ตัวเอง (ไม่ถึงตาย)      kind "buff" = ท่าเสริม ไม่โจมตี */
G.ORIGIN_SKILLS = (function () {
  const atk = (name, type, power, coins, cp, cost, cd, fx) => Object.assign({ name, type, power, coins, cp, cost, cd, unlock: 1, target: "one" }, fx);
  const buff = (name, cost, cd, fx) => Object.assign({ name, kind: "buff", cost, cd, unlock: 1 }, fx);
  const list = {
    "backstreets": atk("ดิ้นรนเอาตัวรอด", "blunt", 3, 2, 2, 1, 2, { low: 4 }),
    "fixer": atk("ท่าจากโรงฝึก", "slash", 4, 2, 3, 1, 2, { head: 0.1 }),
    "nest": buff("จ้างคนคุ้มกัน", 1, 3, { payAhn: 10, guard: 0.3 }),

    "wing:j": atk("เทหมดหน้าตัก", "blunt", 3, 1, 5, 1, 2, { luck: 7 }),
    "wing:k": buff("แอมพูลย้อนสภาพ", 2, 4, { use: { hp: 18 } }),
    "wing:m": buff("แสงจันทร์ปลอบใจ", 1, 3, { use: { sp: 20 }, guard: 0.7 }),
    "wing:r": atk("คำสั่งบุก", "pierce", 4, 3, 2, 2, 3),
    "wing:t": atk("หน่วงเวลา", "pierce", 2, 3, 2, 2, 3, { weak: 0.8 }),
    "wing:w": atk("ตัดมิติ", "slash", 4, 2, 3, 2, 3, { pen: true }),
    "wing:q": atk("อักขระสาป", "blunt", 4, 2, 2, 2, 3, { dot: { n: 4, t: 3 } }),
    "wing:h": buff("โบลัสกลายพันธุ์", 0, 3, { use: { energy: 3 }, recoil: 6 }),
    "wing:x": atk("ฟาดโลหะผสม", "blunt", 5, 2, 3, 2, 3, { guard: 0.7 }),

    "syndicate:thumb": atk("คำสั่งจากเบื้องบน", "pierce", 5, 2, 4, 2, 3, { win: { sp: 8 } }),
    "syndicate:index": atk("ทำตามบทบัญญัติ", "slash", 2, 4, 2, 2, 3, { head: 0.15 }),
    "syndicate:middle": atk("เปิดบัญชีแค้น", "blunt", 4, 2, 3, 1, 2, { low: 5 }),
    "syndicate:ring": atk("ระบายสีด้วยเลือด", "slash", 3, 3, 2, 2, 3, { dot: { n: 3, t: 3 } }),
    "syndicate:pinky": atk("แทงจากในเงา", "pierce", 3, 2, 3, 1, 2, { crit: 40 }),
    "syndicate:yuro": buff("แบ่งปันกัน", 1, 3, { use: { hp: 8, sp: 12 }, guard: 0.7 }),
    "syndicate:rats": atk("ฉกกระเป๋า", "pierce", 2, 2, 2, 0, 2, { win: { ahn: 12 } }),

    "association:hana": atk("ประเมินเกรด", "slash", 4, 2, 2, 1, 2, { weak: 0.85 }),
    "association:zwei": buff("โล่ผู้คุ้มครอง", 1, 3, { guard: 0.25, use: { sp: 5 } }),
    "association:tres": atk("อาวุธจาก Workshop", "blunt", 5, 2, 3, 2, 3, { pen: true }),
    "association:shi": atk("ลอบสังหาร", "pierce", 5, 1, 7, 2, 3, { opener: 1.6 }),
    "association:cinq": atk("ดวลตัวต่อตัว", "pierce", 3, 3, 3, 2, 2, { head: 0.2 }),
    "association:liu": atk("ไฟเผาแนวรบ", "slash", 2, 2, 2, 3, 3, { target: "all", dot: { n: 3, t: 2 } }),
    "association:seven": atk("หาจุดอ่อน", "pierce", 3, 2, 3, 1, 2, { win: { energy: 2 } }),
    "association:eight": atk("พุ่งฉมวก", "pierce", 6, 1, 6, 2, 3, { finish: 1.6 }),
    "association:devyat": atk("ส่งด่วน", "blunt", 3, 2, 2, 0, 2, { use: { energy: 1 } }),
    "association:dieci": buff("เปิดตำราโบราณ", 0, 4, { use: { sp: 15, energy: 2 } }),
    "association:oufi": atk("บังคับตามสัญญา", "blunt", 4, 2, 3, 2, 3, { drain: 0.5 })
  };

  /* คำอธิบายสร้างจากตัวเลขจริง แก้ค่าด้านบนแล้วข้อความเปลี่ยนตาม */
  const gain = o => [o.hp && "HP +" + o.hp, o.sp && "Sanity +" + o.sp, o.energy && "พลังงาน +" + o.energy, o.ahn && "Ahn +" + o.ahn].filter(Boolean).join(", ");
  const off = x => Math.round((1 - x) * 100) + "%";
  for (const key in list) {
    const k = list[key];
    k.id = "o_" + key; k.sig = true;
    k.tags = [
      k.payAhn && "จ่าย " + k.payAhn + " Ahn",
      k.use && gain(k.use),
      k.recoil && "เสีย HP " + k.recoil,
      k.guard && "ลดดาเมจ " + off(k.guard),
      k.pen && "เมินตั้งรับ",
      k.dot && "เลือดไหล " + k.dot.n + "×" + k.dot.t,
      k.weak && "ศัตรูอ่อนแรง " + off(k.weak),
      k.drain && "ดูดเลือด " + Math.round(k.drain * 100) + "%",
      k.head && "ออกหัว +" + Math.round(k.head * 100) + "%",
      k.crit && "คริ +" + k.crit + "%",
      k.low && "HP ต่ำ พลัง +" + k.low,
      k.luck && "สุ่มพลัง +0–" + k.luck,
      k.opener && "เลือดเต็ม ×" + k.opener,
      k.finish && "เลือดครึ่ง ×" + k.finish,
      k.win && "เข้าเป้า " + gain(k.win),
      k.target === "all" && "ทุกตัว"
    ].filter(Boolean);
    k.desc = k.tags.join(", ") || "โจมตีหนักหลายเหรียญ";
  }
  return list;
})();

G.originSkill = S => G.ORIGIN_SKILLS[G.originKey(S.origin, S.originSub)] || G.ORIGIN_SKILLS[S.origin] || null;
/* สกิลที่ตัวละครใช้ได้ตอนนี้: ท่ากลางตามเลเวล + ท่าประจำที่มา (ต่อจากตั้งรับ) */
G.playerSkills = S => {
  // ชุดท่าตามอาวุธที่ถือ (ตั้งรับ/กลั้นใจใช้ได้ทุกอาวุธ) · มือเปล่าใช้ชุดกลาง
  const w = G.weaponOf(S), shared = id => G.SKILLS.find(k => k.id === id);
  const set = w ? [w.skills[0], shared("guard")].concat(w.skills.slice(1), shared("mend")) : G.SKILLS;
  const out = set.filter(k => k.unlock <= S.level), a = G.Assoc.def(S), own = G.originSkill(S);
  const extra = a ? a.skills.filter(k => k.unlock <= S.level) : own ? [own] : [];
  out.splice(2, 0, ...extra);
  return out;
};
