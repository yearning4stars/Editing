"use strict";
/* ช่วงเหตุการณ์ (phase 2): สุ่มมา 3 เหตุการณ์ ให้เลือก 1 → เลือกตัวเลือก (ผลตายตัว หรือเช็กค่าสถานะด้วยการทอยเหรียญ) */
G.Event = {
  offer: [],

  start() {
    const S = G.S;
    S.phase = "event";
    // สุ่ม 3 เหตุการณ์ที่ยังไม่เจอ (เจอหมดแล้วเริ่มวนใหม่)
    let pool = G.EVENTS.map((e, i) => i).filter(i => !G.usedEvents.includes(i));
    if (pool.length < 3) { G.usedEvents = []; pool = G.EVENTS.map((e, i) => i); }
    this.offer = [];
    while (this.offer.length < 3) this.offer.push(pool.splice(G.rnd(0, pool.length - 1), 1)[0]);
    this.renderOffer();
  },

  /* หน้าเลือกเหตุการณ์ 1 ใน 3 */
  renderOffer() {
    G.UI.top();
    const m = G.UI.clearMain();
    const evs = this.offer.map(i => G.EVENTS[i]);
    G.UI.setScene({ left: "player", npcs: evs.map((e, k) => ({ sprite: e.npc, name: e.title, idx: k })), dim: true, caption: "เลือกเหตุการณ์" });
    G.$("scene").querySelectorAll(".efig.npc").forEach(f => f.onclick = () => this.pick(this.offer[+f.dataset.idx]));
    m.appendChild(G.el("<h2>❖ เหตุการณ์ระหว่างทาง</h2><p>คุณเจอเรื่องราว 3 อย่างในเวลาเดียวกัน เลือกได้เพียงอย่างเดียว</p>"));
    const bt = G.UI.btns(m);
    this.offer.forEach(i => G.UI.addBtn(bt, G.EVENTS[i].title, G.EVENTS[i].hint, () => this.pick(i)));
  },

  /* ตัวเลือกในเหตุการณ์ที่เลือก */
  pick(idx) {
    const ev = G.EVENTS[idx];
    G.usedEvents.push(idx);
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", right: ev.npc, dim: true, caption: ev.title });
    m.appendChild(G.el("<h2>❖ " + ev.title + "</h2><p>" + ev.text + "</p>"));
    const bt = G.UI.btns(m);
    ev.choices.forEach(c => {
      if (c.check) {
        const n = this.coins(c.check.stat);
        G.UI.addBtn(bt, c.label, "[" + this.statTh(c.check.stat) + "] ทอย " + n + " เหรียญ · ต้องหัว ≥ " + c.check.need + " (" + Math.round(this.chance(n, c.check.need) * 100) + "%)", () => this.resolveCheck(c));
      } else {
        const lack = c.need && c.need.ahn > G.S.ahn;
        G.UI.addBtn(bt, c.label, this.fxText(c.fx), () => this.finish(c.text, c.fx), lack);
      }
    });
  },

  /* ---------- เช็กค่าสถานะ ---------- */
  statTh(k) { return G.STATS.find(s => s.k === k).th; },
  coins(k) { return G.clamp(2 + G.P.stat(k), 1, 9); },
  chance(n, need) {                      // ความน่าจะเป็นที่ออกหัว >= need จาก n เหรียญ
    const p = G.P.headChance(); let tot = 0;
    const comb = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return r; };
    for (let h = need; h <= n; h++) tot += comb(n, h) * Math.pow(p, h) * Math.pow(1 - p, n - h);
    return tot;
  },
  resolveCheck(c) {
    const n = this.coins(c.check.stat), p = G.P.headChance();
    const flips = []; let heads = 0;
    for (let i = 0; i < n; i++) { const h = Math.random() < p; flips.push(h); if (h) heads++; }
    const ok = heads >= c.check.need;
    const r = ok ? c.win : c.lose;
    const ev = this.apply(ok ? r.fx : null);
    const pips = flips.map((h, i) => '<span class="cpip ' + (h ? "h" : "t") + '" style="animation-delay:' + (i * 0.25) + 's">' + (h ? "●" : "○") + "</span>").join("");
    this.show('<div class="check">' + this.statTh(c.check.stat) + " Check · ต้องหัว ≥ " + c.check.need + '<div class="cpips">' + pips + "</div>" +
      "ได้หัว " + heads + " / " + n + " → <b class='" + (ok ? "l-good" : "l-bad") + "'>" + (ok ? "สำเร็จ" : "ล้มเหลว") + "</b></div>" +
      "<p>" + r.text + "</p>" + (ev ? "<p class='l-good'>" + ev + "</p>" : ""), r.text + (ev ? " (" + ev + ")" : ""), ok ? "good" : "info", n * 250 + 400);
  },

  /* ---------- ผลลัพธ์ ---------- */
  fxText(fx) {
    if (!fx) return "";
    const t = [];
    if (fx.ahn) t.push((fx.ahn > 0 ? "+" : "") + fx.ahn + " Ahn");
    if (fx.hp) t.push((fx.hp > 0 ? "+" : "") + fx.hp + " HP");
    if (fx.sp) t.push((fx.sp > 0 ? "+" : "") + fx.sp + " Sanity");
    if (fx.points) t.push("แต้มอัปเกรด +" + fx.points);
    Object.keys(fx.stats || {}).forEach(k => t.push(this.statTh(k) + " +" + fx.stats[k]));
    Object.keys(fx.items || {}).forEach(id => t.push(G.ITEMS[id].name + " ×" + fx.items[id]));
    return t.join(" · ");
  },
  apply(fx) {
    if (!fx) return "";
    if (fx.ahn) G.P.ahn(fx.ahn);
    if (fx.hp) fx.hp > 0 ? G.P.heal(fx.hp) : G.P.dmg(-fx.hp);
    if (fx.sp) G.P.sanity(fx.sp);
    if (fx.points) G.S.points += fx.points;
    Object.keys(fx.stats || {}).forEach(k => G.S.stats[k] += fx.stats[k]);
    Object.keys(fx.items || {}).forEach(id => G.P.addItem(id, fx.items[id]));
    G.P.clampHp();
    return this.fxText(fx);
  },
  finish(text, fx) {
    const eff = this.apply(fx);
    this.show("<p>" + text + "</p>" + (eff ? "<p class='l-gold'>" + eff + "</p>" : ""), text + (eff ? " (" + eff + ")" : ""), "info", 0);
  },

  /* แสดงผลลัพธ์ แล้วไปพักผ่อน */
  show(html, logText, cls, delay) {
    const S = G.S;
    G.log(logText, cls);
    if (S.hp <= 0) return G.Flow.gameOver();
    S.phase = "rest"; S.restLeft = G.CONFIG.RESTS_PER_WAVE;
    G.Save.save();
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", dim: true, caption: "ผลลัพธ์" });
    m.appendChild(G.el("<h2>ผลลัพธ์</h2>" + html));
    const b = G.UI.addBtn(G.UI.btns(m), "ไปต่อ → พักผ่อน", "", () => G.Rest.start());
    if (delay) { b.disabled = true; setTimeout(() => { b.disabled = false; }, delay); }
  }
};
