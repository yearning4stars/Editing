"use strict";
/* ค่าสถานะของผู้เล่น (คำนวณจากเลเวล ค่าสถานะ และอุปกรณ์) + กระเป๋า + เลเวลอัป */
G.P = {
  /* ---------- ค่าสถานะ ---------- */
  mod(k) {            // ผลรวมโบนัสจากอุปกรณ์ที่สวมอยู่
    let t = 0;
    for (const slot in G.S.equip) {
      const id = G.S.equip[slot];
      if (id) t += (G.ITEMS[id].mods || {})[k] || 0;
    }
    return t;
  },
  stat(k) { return G.S.stats[k] + this.mod(k); },
  maxHp() { return 50 + this.stat("con") * 6 + (G.S.level - 1) * 5 + this.mod("hp"); },
  maxEnergy() { return 6 + Math.floor(this.stat("int") / 3); },
  atk() { const w = G.weaponOf(G.S); return this.stat("str") + this.mod("atk") + (w ? Math.floor(this.stat(w.scale) / 2) : 0); },
  armor() { return this.mod("def"); },
  armorPct() { return Math.min(40, this.armor() * 6); },     // เกราะลดดาเมจต่อเหรียญ (สูงสุด 40%)
  initiative() { return this.stat("dex") + G.rnd(3, 6); },
  initRange() { return [this.stat("dex") + 3, this.stat("dex") + 6]; },
  critChance() { return 5 + this.stat("lck") * 1.5; },        // เปอร์เซ็นต์
  critDmg() { return 130 + this.stat("str") * 2; },           // เปอร์เซ็นต์
  dodge() { return 5 + this.stat("dex"); },                   // เปอร์เซ็นต์
  headChance() { return G.clamp(0.5 + G.S.sp / 100 + this.stat("fth") * 0.01, 0.05, 0.95); },
  xpNeed(level) { return 8 + level * 6; },

  /* ---------- เปลี่ยนค่า ---------- */
  clampHp() { G.S.hp = G.clamp(G.S.hp, 0, this.maxHp()); },
  heal(n) { G.S.hp = G.clamp(G.S.hp + n, 0, this.maxHp()); },
  dmg(n) { G.S.hp = G.clamp(G.S.hp - n, 0, this.maxHp()); },
  sanity(n) { G.S.sp = G.clamp(G.S.sp + n, -45, 45); },
  energy(n) { G.S.energy = G.clamp(G.S.energy + n, 0, this.maxEnergy()); },
  ahn(n) { G.S.ahn = Math.max(0, G.S.ahn + n); },

  /* เพิ่ม XP คืนค่าข้อความเลเวลอัป (ถ้ามี) */
  gainXp(n) {
    const S = G.S, msgs = [];
    S.xp += n;
    while (S.level < G.CONFIG.MAX_LEVEL && S.xp >= this.xpNeed(S.level)) {
      S.xp -= this.xpNeed(S.level);
      S.level++;
      S.points += G.CONFIG.POINTS_PER_LEVEL + (S.origin === "fixer" ? 1 : 0);
      this.heal(10);
      msgs.push("เลเวลอัป! เลเวล " + S.level + " (แต้มอัปเกรด +" + (G.CONFIG.POINTS_PER_LEVEL + (S.origin === "fixer" ? 1 : 0)) + ")");
    }
    return msgs;
  },
  invest(k) {
    const S = G.S;
    if (S.points <= 0) return false;
    S.points--; S.stats[k]++;
    if (k === "con") this.heal(6);
    return true;
  },

  /* ---------- กระเป๋า ---------- */
  count(id) { return G.S.inv[id] || 0; },
  addItem(id, n) { G.S.inv[id] = this.count(id) + (n || 1); },
  removeItem(id, n) {
    n = n || 1;
    if (this.count(id) < n) return false;
    G.S.inv[id] -= n;
    if (G.S.inv[id] <= 0) delete G.S.inv[id];
    return true;
  },

  /* ---------- อุปกรณ์ ---------- */
  slotFor(item) {   // เลือกช่องที่จะใส่ (เครื่องราง = ช่องว่างช่องแรก ถ้าเต็มทับช่อง 1)
    if (item.slot !== "charm") return item.slot;
    return ["charm1", "charm2", "charm3"].find(s => !G.S.equip[s]) || "charm1";
  },
  /* ค่าสถานะที่ยังไม่ถึงเกณฑ์ของอุปกรณ์ชิ้นนั้น (ว่าง = สวมได้) */
  unmet(id) {
    const req = G.ITEMS[id].req || {};
    if ((G.S.fit || []).includes(id)) return [];
    return Object.keys(req).filter(k => G.S.stats[k] < req[k]);
  },
  reqText(id) {
    const req = G.ITEMS[id].req;
    return req ? "ต้อง " + Object.keys(req).map(k => G.statTh(k) + " " + req[k]).join(", ") : "";
  },
  reqHtml(id) {
    const req = G.ITEMS[id].req;
    if (!req) return "";
    if ((G.S.fit || []).includes(id)) return "<div class='l-good'>ของติดตัว สวมได้เสมอ</div>";
    const bad = this.unmet(id);
    return "<div>ต้องมี " + Object.keys(req).map(k => "<b class='" + (bad.includes(k) ? "l-bad" : "l-good") + "'>" + G.statTh(k) + " " + req[k] + "</b> (มี " + G.S.stats[k] + ")").join(", ") + "</div>";
  },
  equip(id) {
    const item = G.ITEMS[id];
    if (!item || item.type !== "equip" || this.unmet(id).length || !this.removeItem(id)) return false;
    const slot = this.slotFor(item);
    const old = G.S.equip[slot];
    if (old) this.addItem(old);
    G.S.equip[slot] = id;
    this.clampHp();
    return true;
  },
  unequip(slot) {
    const id = G.S.equip[slot];
    if (!id) return false;
    G.S.equip[slot] = null;
    this.addItem(id);
    this.clampHp();
    return true;
  },

  /* ---------- ซื้อ / ขาย ---------- */
  buy(id) {
    const it = G.ITEMS[id];
    if (G.S.ahn < it.price) return false;
    this.ahn(-it.price); this.addItem(id); G.Sfx.play("buy");
    return true;
  },
  /* ---------- คราฟ ---------- */
  fee(r) { return G.Assoc.id() === "tres" ? Math.floor(r.fee / 2) : r.fee; },
  canCraft(r) {
    return G.S.ahn >= this.fee(r) && Object.keys(r.need).every(id => this.count(id) >= r.need[id]);
  },
  craft(r) {
    if (!this.canCraft(r)) return false;
    Object.keys(r.need).forEach(id => this.removeItem(id, r.need[id]));
    this.ahn(-this.fee(r));
    this.addItem(r.id, r.n); G.Sfx.play("craft");
    G.log("คราฟ " + G.ITEMS[r.id].name + (r.n > 1 ? " ×" + r.n : "") + " สำเร็จ", "good");
    return true;
  },
  sellPrice(id) { return Math.max(1, Math.floor(G.ITEMS[id].price / 2)); },
  sell(id) {
    if (!this.removeItem(id)) return false;
    this.ahn(this.sellPrice(id)); G.Sfx.play("buy");
    return true;
  }
};
