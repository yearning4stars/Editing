"use strict";
/* ระบบต่อสู้: ศัตรูหลายตัว ลำดับเทิร์นตามความเร็ว พลังงาน/คูลดาวน์ + เหรียญ (Sanity) */
G.Battle = {
  /* ---------- เริ่มการต่อสู้ ---------- */
  start() {
    const S = G.S, wave = S.wave, plan = G.WAVE_PLAN[wave - 1];
    S.phase = "battle";
    const enemies = [];
    const make = (base, boss) => {
      const hp = Math.round(base.hp * (boss ? 1 : 1 + G.WAVE_SCALE.hp * (wave - 1)));
      return {
        uid: "e" + enemies.length, base, name: base.name, sprite: base.sprite, boss: !!boss,
        hp, maxHp: hp, atk: Math.round(base.atk * (boss ? 1 : 1 + G.WAVE_SCALE.atk * (wave - 1))),
        init: base.init, res: base.res, alive: true, heavy: false
      };
    };
    const tier = wave <= 3 ? 1 : wave <= 8 ? 2 : 3;
    const pool = G.ENEMIES.filter(e => e.tier <= tier && e.tier >= Math.max(1, tier - 1));
    const count = plan.adds || plan.n;
    for (let i = 0; i < count; i++) enemies.push(make(G.pick(pool), false));
    if (plan.boss) enemies.push(make(G.BOSSES[plan.boss], true));
    // ตั้งชื่อ A/B/C ถ้าชื่อซ้ำ
    const seen = {};
    enemies.forEach(e => {
      const same = enemies.filter(x => x.base.name === e.base.name);
      if (same.length > 1) { seen[e.base.name] = (seen[e.base.name] || 0) + 1; e.name = e.base.name + " " + "ABCD"[seen[e.base.name] - 1]; }
    });

    G.B = {
      round: 0, enemies, order: [], initMap: {}, idx: -1, cd: {}, guard: 1, over: false, panicked: false,
      target: enemies[0].uid, view: "main", loot: { ahn: 0, xp: 0, items: {} }
    };
    S.energy = Math.min(G.CONFIG.START_ENERGY, G.P.maxEnergy());
    G.log("— เวฟ " + wave + ": เจอ " + enemies.map(e => e.name).join(", ") + " —", "gold");
    G.log(enemies[enemies.length - 1].base.flavor, "info");
    this.newRound();
    this.advance();
  },

  alive() { return G.B.enemies.filter(e => e.alive); },
  enemy(uid) { return G.B.enemies.find(e => e.uid === uid); },

  /* ---------- รอบและลำดับเทิร์น ---------- */
  newRound() {
    const B = G.B;
    B.round++;
    const arr = [{ id: "p", v: G.P.initiative() + Math.random() * 0.01 }];
    this.alive().forEach(e => {
      e.heavy = Math.random() < 0.25;
      arr.push({ id: e.uid, v: e.init + G.rnd(0, 3) + Math.random() * 0.01 });
    });
    arr.sort((a, b) => b.v - a.v);
    B.order = arr.map(x => x.id);
    B.initMap = {};
    arr.forEach(x => { B.initMap[x.id] = Math.floor(x.v); });
    B.idx = -1;
    G.log("— รอบที่ " + B.round + " —", "gold");
  },

  /* เดินหน้าไปเทิร์นถัดไป: ศัตรูตีอัตโนมัติ จนถึงตาผู้เล่นแล้วหยุดรอ */
  advance() {
    const B = G.B;
    while (true) {
      B.idx++;
      if (B.idx >= B.order.length) { this.newRound(); continue; }
      const id = B.order[B.idx];
      if (id === "p") {
        if (this.playerTurnStart()) { this.render(); return; }
        continue;
      }
      const e = this.enemy(id);
      if (!e || !e.alive) continue;
      this.enemyAct(e);
      if (G.S.hp <= 0) return this.end(false);
    }
  },

  /* คืนค่า true ถ้าผู้เล่นได้เล่นตานี้ (false = ตื่นตระหนก เสียเทิร์น) */
  playerTurnStart() {
    const S = G.S, B = G.B;
    if (S.sp <= -45 && !B.panicked) {
      B.panicked = true; S.sp = -20;
      G.log("คุณตื่นตระหนก! เสียเทิร์นนี้ Sanity ฟื้นเป็น −20", "bad");
      return false;
    }
    G.P.energy(1);
    for (const k in B.cd) if (B.cd[k] > 0) B.cd[k]--;
    B.guard = 1;
    B.view = "main";
    if (!this.enemy(B.target) || !this.enemy(B.target).alive) B.target = this.alive()[0].uid;
    return true;
  },

  /* ---------- ศัตรูโจมตี ---------- */
  enemyAct(e) {
    const B = G.B;
    const raw = Math.round(e.atk * (e.heavy ? 1.6 : 1));
    if (Math.random() * 100 < G.P.dodge()) {
      G.log(e.name + " โจมตี แต่คุณหลบได้!", "good");
      G.P.sanity(1);
      return;
    }
    let d = Math.max(1, raw - G.P.armor());
    if (B.guard < 1) d = Math.max(1, Math.floor(d * B.guard));
    G.P.dmg(d);
    G.P.sanity(-2);
    G.log(e.name + (e.heavy ? " โจมตีหนัก" : " โจมตี") + " ใส่คุณ " + d + " HP" + (B.guard < 1 ? " (ลดดาเมจ)" : ""), "bad");
  },

  /* ---------- การกระทำของผู้เล่น ---------- */
  useSkill(skill) {
    const B = G.B, S = G.S;
    if (B.over || S.energy < skill.cost || (B.cd[skill.id] || 0) > 0) return;
    S.energy -= skill.cost;
    B.cd[skill.id] = skill.cd > 0 ? skill.cd + 1 : 0;

    if (skill.kind === "guard") {
      B.guard = 0.5; G.P.sanity(6);
      G.log("คุณตั้งท่าป้องกัน", "info");
      return this.advance();
    }
    if (skill.kind === "heal") {
      G.P.heal(skill.heal); G.P.sanity(skill.sp);
      G.log("คุณสูดหายใจลึก HP +" + skill.heal + ", Sanity +" + skill.sp, "good");
      return this.advance();
    }

    const targets = skill.target === "all" ? this.alive() : [this.enemy(B.target)];
    targets.forEach(e => this.hit(skill, e));
    if (this.alive().length === 0) return this.end(true);
    this.advance();
  },

  hit(skill, e) {
    const P = G.P;
    let heads = 0;
    const p = P.headChance();
    for (let i = 0; i < skill.coins; i++) if (Math.random() < p) heads++;
    const mult = e.res[skill.type];
    const crit = Math.random() * 100 < P.critChance();
    const raw = skill.base + heads * skill.cp + P.atk();
    const d = Math.max(1, Math.round(raw * mult * (crit ? P.critDmg() / 100 : 1)));
    e.hp = Math.max(0, e.hp - d);
    P.sanity(heads * 2 - (skill.coins - heads) * 2);
    G.log("คุณใช้ " + skill.name + " ใส่ " + e.name + " (หัว " + heads + "/" + skill.coins + ") → " + d + " ดาเมจ" +
      (crit ? " คริติคอล!" : "") + (mult > 1 ? " (จุดอ่อน!)" : mult < 1 ? " (ต้านทาน)" : ""), heads >= skill.coins / 2 ? "good" : "info");
    if (e.hp <= 0) this.kill(e);
  },

  kill(e) {
    const B = G.B, w = G.S.wave;
    e.alive = false;
    G.log(e.name + " ล้มลง", "good");
    B.loot.xp += e.base.xp + (e.boss ? 0 : w);
    B.loot.ahn += G.rnd(8, 14) + w * 2 + (e.boss ? 60 : 0);
    (e.base.drops || []).forEach(d => {
      if (Math.random() < d.chance) {
        const n = G.rnd(d.n[0], d.n[1]);
        B.loot.items[d.id] = (B.loot.items[d.id] || 0) + n;
      }
    });
  },

  useItem(id) {
    const it = G.ITEMS[id], u = it.use || {};
    if (!G.P.removeItem(id)) return;
    if (u.hp) G.P.heal(u.hp);
    if (u.sp) G.P.sanity(u.sp);
    if (u.energy) G.P.energy(u.energy);
    G.log("คุณใช้ " + it.name + " (" + it.desc + ")", "good");
    this.advance();
  },

  focus() {
    G.P.energy(2); G.P.sanity(3);
    G.B.guard = 0.75;
    G.log("คุณรวมสมาธิ พลังงาน +2, Sanity +3 (ลดดาเมจ 25%)", "info");
    this.advance();
  },

  /* ---------- จบการต่อสู้ ---------- */
  end(win) {
    const B = G.B, S = G.S;
    B.over = true;
    if (!win) return G.Flow.gameOver();
    const L = B.loot;
    G.P.ahn(L.ahn);
    for (const id in L.items) G.P.addItem(id, L.items[id]);
    G.P.sanity(6);
    const lv = G.P.gainXp(L.xp);
    G.log("ชนะ! Ahn +" + L.ahn + ", XP +" + L.xp, "good");
    lv.forEach(m => G.log(m, "gold"));
    S.phase = "event";
    G.Save.save();

    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ left: "player", dim: true, caption: "ชัยชนะ" })));
    const loot = Object.keys(L.items).map(id => G.ITEMS[id].name + " ×" + L.items[id]).join(", ") || "ไม่มี";
    m.appendChild(G.el("<h2>ชัยชนะ</h2><p>Ahn +" + L.ahn + " · XP +" + L.xp + "</p><p>ของที่ได้: " + loot + "</p>" +
      lv.map(x => "<p class='l-gold'>" + x + "</p>").join("")));
    G.UI.addBtn(G.UI.btns(m), "ไปต่อ → เหตุการณ์", "", () => G.Event.start());
  },

  /* ---------- วาดหน้าจอต่อสู้ ---------- */
  render() {
    const B = G.B, S = G.S, P = G.P;
    G.UI.top();
    const m = G.UI.clearMain();

    m.appendChild(G.el(G.UI.stage({
      left: "player", caption: "ซอยหลังเมือง · เวฟ " + S.wave + " · รอบ " + B.round,
      enemies: B.enemies.map(e => ({
        uid: e.uid, sprite: e.sprite, name: e.name, hp: e.hp, max: e.maxHp,
        boss: e.boss, heavy: e.heavy, selected: e.uid === B.target && e.alive, dead: !e.alive
      }))
    })));
    // คลิกที่ศัตรูในฉากเพื่อเลือกเป้าหมาย
    m.querySelectorAll(".efig").forEach(f => {
      f.onclick = () => { const e = this.enemy(f.dataset.uid); if (e && e.alive) { B.target = e.uid; this.render(); } };
    });

    const grid = document.createElement("div"); grid.className = "battle-grid"; m.appendChild(grid);
    grid.appendChild(this.orderPanel());

    const panel = document.createElement("div"); panel.className = "action-panel"; grid.appendChild(panel);
    panel.appendChild(G.el(this.targetInfo()));
    panel.appendChild(G.el(
      '<div class="pinfo"><b>ตัวเรา · เลเวล ' + S.level + "</b> (" + S.xp + "/" + P.xpNeed(S.level) + ")" +
      G.UI.bar("hp", S.hp, P.maxHp()) +
      G.UI.bar("en", S.energy, P.maxEnergy(), "พลังงาน " + S.energy + " / " + P.maxEnergy()) + "</div>"));

    const box = document.createElement("div"); panel.appendChild(box);
    if (B.view === "skills") this.skillsView(box);
    else if (B.view === "items") this.itemsView(box);
    else this.mainView(box);
  },

  mainView(box) {
    const bt = G.UI.btns(box);
    G.UI.addBtn(bt, "ต่อสู้", "เลือกสกิล", () => { G.B.view = "skills"; this.render(); });
    const cons = Object.keys(G.S.inv).filter(id => G.ITEMS[id].type === "consumable");
    G.UI.addBtn(bt, "ไอเทม", cons.length ? "ของใช้ " + cons.length + " ชนิด" : "ไม่มีของใช้", () => { G.B.view = "items"; this.render(); }, !cons.length);
    G.UI.addBtn(bt, "รวมสมาธิ", "พลังงาน +2 · ลดดาเมจ 25%", () => this.focus());
  },

  skillsView(box) {
    const B = G.B, S = G.S;
    const grid = document.createElement("div"); grid.className = "skillgrid"; box.appendChild(grid);
    G.SKILLS.filter(k => k.unlock <= S.level).forEach(k => {
      const cd = B.cd[k.id] || 0, noEn = S.energy < k.cost;
      const b = document.createElement("button");
      b.className = "skill";
      b.disabled = cd > 0 || noEn;
      b.innerHTML = "<b>" + k.name + "</b><small>พลังงาน " + k.cost + " | คูลดาวน์ " + k.cd + "</small>" +
        "<small>" + (k.type ? G.TYPE_TH[k.type] + " · " : "") + k.desc + "</small>" +
        (cd > 0 ? '<em>คูลดาวน์: ' + cd + "</em>" : noEn ? "<em>พลังงานไม่พอ</em>" : "");
      b.onclick = () => this.useSkill(k);
      grid.appendChild(b);
    });
    G.UI.addBtn(G.UI.btns(box), "← กลับ", "", () => { B.view = "main"; this.render(); });
  },

  itemsView(box) {
    const bt = G.UI.btns(box);
    Object.keys(G.S.inv).filter(id => G.ITEMS[id].type === "consumable").forEach(id =>
      G.UI.addBtn(bt, G.ITEMS[id].name + " ×" + G.S.inv[id], G.ITEMS[id].desc, () => this.useItem(id)));
    G.UI.addBtn(bt, "← กลับ", "", () => { G.B.view = "main"; this.render(); });
  },

  /* รายการลำดับเทิร์น (แถบซ้าย) */
  orderPanel() {
    const B = G.B, S = G.S, P = G.P;
    const d = document.createElement("aside"); d.className = "order";
    let h = "<h3>รอบที่ " + B.round + "</h3>";
    B.order.forEach((id, i) => {
      const cur = i === B.idx ? " cur" : "";
      if (id === "p") {
        h += '<div class="oitem me' + cur + '"><b>คุณ</b> <small>' + B.initMap.p + "</small>" + G.UI.bar("hp", S.hp, P.maxHp(), " ") + "</div>";
      } else {
        const e = this.enemy(id);
        h += '<div class="oitem' + cur + (e.alive ? "" : " dead") + '"><b>' + e.name + "</b> <small>" + B.initMap[id] + "</small>" + G.UI.bar("ehp", e.hp, e.maxHp, " ") + "</div>";
      }
    });
    d.innerHTML = h;
    return d;
  },

  targetInfo() {
    const e = this.enemy(G.B.target);
    if (!e) return "";
    const wk = Object.keys(e.res).map(k => G.TYPE_TH[k] + " ×" + e.res[k]).join(" · ");
    const dm = Math.max(1, Math.round(e.atk * (e.heavy ? 1.6 : 1)) - G.P.armor());
    return '<div class="enemy"><b>เป้าหมาย: ' + e.name + "</b> HP " + e.hp + " / " + e.maxHp +
      '<div class="weak">ดาเมจตามประเภท: ' + wk + "</div>" +
      '<div class="intent">เตรียม' + (e.heavy ? "โจมตีหนัก" : "โจมตี") + " ≈ " + dm + " ดาเมจ · คลิกศัตรูในฉากเพื่อเปลี่ยนเป้าหมาย</div></div>";
  }
};
