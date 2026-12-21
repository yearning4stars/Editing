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

  /* ---------- โครงหน้าเหตุการณ์ (ซ้าย: ภาพ / ขวา: ข้อความ + ตัวเลือก) ---------- */
  view(o) {
    const S = G.S, P = G.P;
    G.UI.top();
    G.UI.clearMain();
    G.$("game").classList.add("evmode");
    const ev = G.$("eventview"); ev.hidden = false;
    ev.innerHTML =
      '<div class="ev-top"><b>เวฟ ' + S.wave + " / " + G.CONFIG.MAX_WAVE + '</b><span>❖ เหตุการณ์</span><span class="r">HP <b>' + Math.round(S.hp) + "/" + P.maxHp() +
      "</b> · Ahn <b class='l-gold'>" + S.ahn + "</b> · Sanity <b>" + S.sp + "</b> (หัว " + Math.round(P.headChance() * 100) + "%)</span></div>" +
      '<div class="ev-body"><div class="ev-frame"><div class="ev-scene">' + G.UI.stage(o.scene) + '</div><div class="ev-cap">' + (o.scene.caption || "") + "</div></div>" +
      '<div class="ev-side"><h2 class="ev-title">' + o.title + '</h2><div class="ev-text">' + (o.text || "") + '</div><div class="ev-choices" id="evChoices"></div></div></div>';
    const box = G.$("evChoices");
    (o.choices || []).forEach(c => {
      const b = document.createElement("button");
      b.className = "ev-choice" + (c.check ? " check" : "");
      b.innerHTML = (c.badge ? '<span class="badge">' + c.badge + "</span>" : "") + "<b>" + c.label + "</b>" + (c.sub ? "<small>" + c.sub + "</small>" : "");
      b.disabled = !!c.disabled;
      b.onclick = c.fn;
      box.appendChild(b);
      c.el = b;
    });
    return ev;
  },

  /* หน้าเลือกเหตุการณ์ 1 ใน 3 */
  renderOffer() {
    const evs = this.offer.map(i => G.EVENTS[i]);
    this.view({
      scene: { left: "player", npcs: evs.map((e, k) => ({ sprite: e.npc, name: e.title, idx: k })), caption: "เลือกเหตุการณ์" },
      title: "เหตุการณ์ระหว่างทาง",
      text: "คุณเจอเรื่องราว 3 อย่างในเวลาเดียวกัน เลือกได้เพียงอย่างเดียว",
      choices: this.offer.map((i, k) => ({ label: (k + 1) + ". " + G.EVENTS[i].title, sub: G.EVENTS[i].hint, fn: () => this.pick(i) }))
    });
    G.$("eventview").querySelectorAll(".efig.npc").forEach(f => f.onclick = () => this.pick(this.offer[+f.dataset.idx]));
  },

  /* ตัวเลือกในเหตุการณ์ที่เลือก */
  pick(idx) {
    const ev = G.EVENTS[idx];
    if (!G.usedEvents.includes(idx)) G.usedEvents.push(idx);
    this.view({
      scene: { left: "player", right: ev.npc, caption: ev.title },
      title: ev.title, text: ev.text,
      choices: ev.choices.map(c => {
        if (c.check) {
          const n = this.coins(c.check.stat);
          return { badge: "เช็ก " + this.statTh(c.check.stat), label: c.label, check: true,
            sub: "ทอย " + n + " เหรียญ · ต้องหัว ≥ " + c.check.need + " · โอกาสสำเร็จ " + Math.round(this.chance(n, c.check.need) * 100) + "%",
            fn: () => this.resolveCheck(c, ev) };
        }
        return { label: c.label, sub: this.fxText(c.fx) + (c.need && c.need.ahn > G.S.ahn ? " (Ahn ไม่พอ)" : ""),
          disabled: c.need && c.need.ahn > G.S.ahn, fn: () => this.finish(c.text, c.fx, ev, c.label) };
      })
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
  resolveCheck(c, ev) {
    const n = this.coins(c.check.stat), p = G.P.headChance();
    const flips = []; let heads = 0;
    for (let i = 0; i < n; i++) { const h = Math.random() < p; flips.push(h); if (h) heads++; }
    const ok = heads >= c.check.need;
    const r = ok ? c.win : c.lose;
    const eff = this.apply(ok ? r.fx : null);
    for (let i = 0; i < n; i++) G.Sfx.play("coin", i * 300);
    G.Sfx.play(ok ? "pass" : "fail", n * 300 + 600);
    const pips = flips.map((h, i) => '<span class="cpip ' + (h ? "h" : "t") + '" style="animation-delay:' + (i * 0.3) + 's">' + (h ? "●" : "○") + "</span>").join("");
    const t = n * 0.3 + 0.3;
    const html =
      '<div class="sc"><div class="sc-head">การตรวจสอบ ' + this.statTh(c.check.stat) + " · " + c.label + "</div>" +
      '<div class="cpips">' + pips + "</div>" +
      '<div class="sc-row"><div class="sc-box">เกณฑ์<b>≥ ' + c.check.need + '</b></div><div class="sc-arrow">›</div>' +
      '<div class="sc-box late" style="animation-delay:' + t + 's">ผลลัพธ์<b class="' + (ok ? "l-good" : "l-bad") + '">' + heads + "</b></div></div>" +
      '<div class="sc-res late ' + (ok ? "pass" : "fail") + '" style="animation-delay:' + (t + 0.3) + 's">' + (ok ? "ผ่านการตรวจสอบ" : "ล้มเหลว") + "</div></div>" +
      '<div class="ev-text late" style="animation-delay:' + (t + 0.6) + 's">' + r.text + (eff ? "<div class='gain'>" + eff + "</div>" : "") + "</div>";
    this.result(ev, c.label, html, r.text + (eff ? " (" + eff + ")" : ""), ok ? "good" : "info", (t + 0.9) * 1000);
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
  finish(text, fx, ev, label) {
    const eff = this.apply(fx);
    this.result(ev, label, '<div class="ev-text">' + text + (eff ? "<div class='gain'>" + eff + "</div>" : "") + "</div>", text + (eff ? " (" + eff + ")" : ""), "info", 0);
  },

  /* หน้าผลลัพธ์ (ฝั่งขวา) แล้วกดไปพักผ่อน */
  result(ev, label, html, logText, cls, delay) {
    const S = G.S;
    G.log(logText, cls);
    if (S.hp <= 0) return G.Flow.gameOver();
    S.phase = "rest"; S.restLeft = G.CONFIG.RESTS_PER_WAVE;
    G.Save.save();
    const v = this.view({ scene: { left: "player", right: ev.npc, caption: ev.title }, title: label, text: "", choices: [{ label: "ไปต่อ → พักผ่อน", fn: () => G.Rest.start() }] });
    const side = v.querySelector(".ev-side"), txt = side.querySelector(".ev-text");
    txt.outerHTML = html;
    const btn = side.querySelector(".ev-choice");
    if (delay) { btn.disabled = true; setTimeout(() => { btn.disabled = false; }, delay); }
  }
};
