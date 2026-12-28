"use strict";
/* กลไกประจำ Association (ที่มา "Association") — ท่าประจำ + ความสามารถเฉพาะ
   แก้ตัวเลข/ท่าได้ที่ไฟล์นี้ไฟล์เดียว
   ฮุก: power = พลังเพิ่มต่อเหรียญ, mult = ตัวคูณดาเมจ, taken = ตัวคูณดาเมจที่ได้รับ,
        turn = ทุกครั้งที่เราออกท่า, chips = ปุ่มสลับโหมด (ไม่เสียเทิร์น), info = ข้อความสถานะ */
(function () {
  const sig = id => G.ORIGIN_SKILLS["association:" + id];
  const own = (key, name, extra) => Object.assign({ id: "a_" + key, name, unlock: 1, cost: 1, cd: 2, sig: true, tags: [] }, extra);
  const atk = (key, name, type, power, coins, cp, extra) => own(key, name, Object.assign({ type, power, coins, cp, target: "one" }, extra));
  const tag = (k, ...t) => { k.tags = t; k.desc = t.join(", "); return k; };

  G.ASSOC = {
    hana: {
      about: "Trigrams 4 แบบ สลับได้ฟรี (อดีตสมาชิก ปลดครบที่ LV 5) อาวุธสีดำใช้รูปร่างตามอาวุธที่เลือก",
      skills: [sig("hana")],
      chips: [
        { id: "atk", label: "☰ โจมตี", note: "พลังท่า +2", unlock: 1 },
        { id: "def", label: "☷ ป้องกัน", note: "รับดาเมจ −20%", unlock: 1 },
        { id: "mind", label: "☵ จิต", note: "Sanity +4 ต่อเทิร์น", unlock: 3 },
        { id: "en", label: "☲ พลังงาน", note: "พลังงาน +1 ต่อเทิร์น", unlock: 5 }
      ],
      power: st => st.pick === "atk" ? 2 : 0,
      taken: st => st.pick === "def" ? 0.8 : 1,
      turn: st => { if (st.pick === "mind") G.P.sanity(4); if (st.pick === "en") G.P.energy(1); }
    },
    zwei: {
      about: "We're Zwei, Your Shield! ตั้งรับหรือยกโล่แล้ว ท่าโจมตีถัดไปสวนกลับ พลัง +3",
      skills: [sig("zwei")],
      power: st => st.counter ? 3 : 0,
      used: (st, k) => { if (k.kind === "guard" || k.id === "o_association:zwei") st.counter = true; else if (k.type) st.spendCounter = true; },
      info: st => st.counter ? "พร้อมสวนกลับ +3" : "ตั้งรับเพื่อชาร์จสวนกลับ"
    },
    tres: { about: "รู้ราคาของ Workshop ค่าแรงคราฟเหลือครึ่งเดียว", skills: [sig("tres")] },
    shi: {
      about: "กฎเลข 4: ถึงเทิร์นที่ 4 หรือปะทะออกเลข 4 จะใช้อัลติได้ (LV 4)",
      skills: [sig("shi"), tag(atk("shi4", "อัลติ: เลขสี่", "slash", 4, 4, 4, { unlock: 4, cost: 0, cd: 0, four: true }), "เงื่อนไขเลข 4")],
      block: (st, k) => k.four && !(st.ready || st.n >= 3) ? "รอเลข 4" : "",
      used: (st, k) => { if (k.four) { st.ready = false; st.n = -1; } },
      clash: (st, power, heads) => { if (Math.round(power) === 4 || heads === 4) st.ready = true; },
      info: st => st.ready || st.n >= 3 ? "เลขสี่พร้อม" : "เลขสี่: อีก " + (3 - Math.max(0, st.n)) + " เทิร์น"
    },
    cinq: {
      about: "นักดวล เมื่อเหลือศัตรูตัวเดียว ดาเมจ +30%",
      skills: [sig("cinq")],
      mult: () => G.Battle.alive().length === 1 ? 1.3 : 1,
      info: () => G.Battle.alive().length === 1 ? "ดวลตัวต่อตัว ดาเมจ +30%" : "เหลือตัวเดียวจะเริ่มดวล"
    },
    liu: {
      about: "อารมณ์เป็นไฟ ยิ่ง Sanity ห่างจาก 0 (ฮึกเหิมหรือเดือดดาล) พลังยิ่งสูง สูงสุด +4",
      skills: [sig("liu")],
      power: () => Math.min(4, Math.floor(Math.abs(G.S.sp) / 8)),
      info: () => "ไฟอารมณ์ พลัง +" + Math.min(4, Math.floor(Math.abs(G.S.sp) / 8))
    },
    seven: {
      about: "สืบจุดอ่อน ศัตรูที่ถูกวิเคราะห์รับดาเมจ +15% ต่อชั้น สูงสุด 3 ชั้น",
      skills: [sig("seven"), tag(own("sev", "วิเคราะห์เป้าหมาย", { kind: "buff", cost: 0, cd: 2, mark: "ana" }), "แฟ้ม +1", "Sanity +3")],
      mult: (st, k, e) => 1 + 0.15 * (e.ana || 0),
      used: (st, k, e) => { if (k.mark === "ana" && e) { e.ana = Math.min(3, (e.ana || 0) + 1); G.P.sanity(3); } },
      info: () => { const e = G.Battle.enemy(G.B.target); return e && e.ana ? "แฟ้มเป้าหมาย " + e.ana + "/3" : "ยังไม่ได้วิเคราะห์เป้า"; }
    },
    devyat: {
      about: "กระเป๋าสารพัด สลับอุปกรณ์ได้ฟรี: GPS, ดาบใหญ่, ชุดซ่อม",
      skills: [sig("devyat")],
      chips: [
        { id: "gps", label: "GPS", note: "ได้ออกท่าก่อน", unlock: 1 },
        { id: "big", label: "ดาบใหญ่", note: "พลังท่า +2", unlock: 1 },
        { id: "kit", label: "ชุดซ่อม", note: "HP +3 ต่อเทิร์น", unlock: 3 }
      ],
      power: st => st.pick === "big" ? 2 : 0,
      turn: st => { if (st.pick === "kit") G.P.heal(3); if (st.pick === "gps") G.B.pSpeed += 30; }
    },
    dieci: {
      about: "แปลงความรู้เป็นพลัง ความรู้ที่ใช้จะหายไป ต้องอ่านตำราใหม่ (ในสนามหรือตอนพัก)",
      skills: [
        tag(atk("dfist", "หมัดแห่งความรู้", "blunt", 3, 2, 2, { cd: 1, know: 4, guard: 0.8 }), "ใช้ความรู้ ≤4", "กัน 20%"),
        tag(atk("dkey", "กุญแจขยายร่าง", "blunt", 2, 2, 2, { unlock: 3, cost: 2, cd: 3, know: 4, target: "all" }), "ใช้ความรู้ ≤4", "ทุกตัว"),
        tag(own("dread", "อ่านตำรา", { kind: "buff", cost: 0, cd: 0, read: 5 }), "ความรู้ +5", "Sanity +4")
      ],
      used: (st, k) => { if (k.read) { G.S.know = Math.min(G.Assoc.knowMax(), G.Assoc.know() + k.read); G.P.sanity(4); } },
      info: () => "ความรู้ " + G.Assoc.know() + "/" + G.Assoc.knowMax()
    },
    oufi: {
      about: "ตราสัญญา: ศัตรูที่ถูกประทับ ถ้าทำร้ายคุณ (ผิดสัญญา) จะโดนลงโทษทันที",
      skills: [sig("oufi"), tag(own("pact", "ประทับสัญญา", { kind: "buff", cost: 1, cd: 3, mark: "pact" }), "3 รอบ", "ทำร้ายคุณ = เสีย HP 4")],
      used: (st, k, e) => { if (k.mark === "pact" && e) e.pact = 3; },
      info: () => { const e = G.Battle.enemy(G.B.target); return e && e.pact ? "เป้านี้ติดสัญญาอีก " + e.pact + " รอบ" : "เป้านี้ยังไม่มีสัญญา"; }
    }
    /* Eight: ข้อมูลยังไม่พอ ใช้ท่า "พุ่งฉมวก" เดิมใน origin_skills.js */
  };
})();

G.Assoc = {
  id(S) { S = S || G.S; return S.origin === "association" ? S.originSub : null; },
  def(S) { return G.ASSOC[this.id(S)] || null; },
  /* สถานะเฉพาะการต่อสู้ เริ่มใหม่ทุกเวฟ (อยู่ใน G.S จึงซิงก์ไปกับโหมดทีม) */
  state() {
    const S = G.S;
    if (!S.asc || S.asc.wave !== S.wave) S.asc = { wave: S.wave, n: 0, pick: (S.asc && S.asc.pick) || null };
    const d = this.def();
    if (d && d.chips && !S.asc.pick) S.asc.pick = d.chips[0].id;
    return S.asc;
  },
  knowMax() { return 6 + Math.floor(G.P.stat("int") / 2); },
  know() { return G.S.know == null ? this.knowMax() : Math.min(G.S.know, this.knowMax()); },
  call(hook, fallback, a, b) { const d = this.def(); return d && d[hook] ? d[hook](this.state(), a, b) : fallback; },
  power(k) { return this.call("power", 0, k); },
  mult(k, e) { return this.call("mult", 1, k, e); },
  taken() { return this.call("taken", 1); },
  block(k) { return this.call("block", "", k); },
  /* จ่ายความรู้ก่อนออกท่า คืนท่าที่พลังถูกปรับแล้ว */
  prepare(k) {
    if (!k.know) return k;
    const spent = Math.min(k.know, this.know());
    G.S.know = this.know() - spent;
    return Object.assign({}, k, { power: k.power + spent });
  }
};

/* 4 ทิศ + Section ของ Association
   Section เริ่มที่ 6 เลื่อนขึ้น 1 ขั้นทุก 3 เลเวล (เลขน้อย = เก่งกว่า) ยิ่งสูง Ahn จากการสู้ยิ่งมาก
   โบนัสทิศ North ยังไม่มีข้อมูลเนื้อเรื่อง ตั้งไว้ชั่วคราว */
G.DIRS = {
  west:  { name: "West",  note: "แนวยุโรปตะวันตก", perk: "รับดาเมจ −10%", taken: 0.9 },
  north: { name: "North", note: "ทิศเหนือ", perk: "พลังท่า +1", power: 1 },
  east:  { name: "East",  note: "แนวเอเชียตะวันออก", perk: "ออกหัว +5%", head: 0.05 },
  south: { name: "South", note: "พัฒนาช้ากว่าทิศอื่น", perk: "โบนัสสู้ไม่มี แต่เริ่มด้วย Ahn +40", ahn: 40 }
};
/* สไตล์เฉพาะของบาง Association ในแต่ละทิศ (แทนโบนัสทิศปกติ) · first = ยังไม่ได้ออกท่าในการต่อสู้นี้ */
G.DIR_STYLE = {
  "zwei:south": { perk: "ปลอมตัวกลมกลืน: ท่าแรกของการต่อสู้ ดาเมจ ×1.5", mult: c => c.first ? 1.5 : 1 },
  "zwei:west":  { perk: "อัศวินองครักษ์: รับดาเมจ −20%", taken: () => 0.8 },
  "shi:south":  { perk: "คาตานะปรับตามสถานการณ์: HP เกินครึ่ง พลัง +1, ต่ำกว่าครึ่ง รับดาเมจ −20%", power: c => c.high ? 1 : 0, taken: c => c.high ? 1 : 0.8 },
  "shi:east":   { perk: "Bowblade ยิงเปิด: เทิร์นแรกรับดาเมจ −50%", taken: c => c.first ? 0.5 : 1 },
  "cinq:south": { perk: "ดาบดวลหมวกขนนก: ถือดาบ พลัง +1", power: c => c.weapon === "sword" ? 1 : 0 },
  "cinq:west":  { perk: "ดาบดวลผ้าคลุม: ถือดาบ พลัง +1", power: c => c.weapon === "sword" ? 1 : 0 },
  "cinq:east":  { perk: "กระบวนท่ากำไลหยก: ใช้หมัด พลัง +1", power: c => c.weapon === "fist" ? 1 : 0 },
  "liu:south":  { perk: "ง้าว ทวน และลูกเตะ: ถือหอก ดาบ หรือหมัด พลัง +1", power: c => ["spear", "sword", "fist"].includes(c.weapon) ? 1 : 0 }
};

Object.assign(G.Assoc, {
  section(S) { S = S || G.S; return Math.max(1, 6 - Math.floor((S.level - 1) / 3)); },
  dirKey(S) { S = S || G.S; return this.id(S) && G.DIRS[S.dir] ? S.dir : null; },
  style(id, dir) { return G.DIR_STYLE[id + ":" + dir] || null; },
  perkOf(id, dir) { const s = this.style(id, dir); return s ? s.perk : G.DIRS[dir].perk; },
  /* ค่าโบนัสจากทิศ: kind = power / mult / taken / head */
  dirBonus(kind, fallback) {
    const dir = this.dirKey(); if (!dir) return fallback;
    const s = this.style(this.id(), dir);
    if (!s) return G.DIRS[dir][kind] == null ? fallback : G.DIRS[dir][kind];
    if (!s[kind]) return fallback;
    const st = this.state();
    return s[kind]({ first: st.n === 0, high: G.S.hp >= G.P.maxHp() / 2, weapon: G.weaponKind(G.S) });
  },
  power(k) { return this.call("power", 0, k) + this.dirBonus("power", 0); },
  mult(k, e) { return this.call("mult", 1, k, e) * this.dirBonus("mult", 1); },
  taken() { return this.call("taken", 1) * this.dirBonus("taken", 1); },
  head() { return this.dirBonus("head", 0); },
  winAhn() { return this.id() ? (6 - this.section()) * 3 : 0; }
});
