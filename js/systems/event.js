"use strict";
/* ช่วงเหตุการณ์ (phase 2): สุ่มมา 3 เหตุการณ์ ให้เลือก 1 → เลือกตัวเลือก (ผลตายตัว หรือเช็กค่าสถานะด้วยการทอยเหรียญ) */
G.Event = {
  offer: [],

  /* เหตุการณ์ก่อนสู้ (S.pre) — หลังชนะการต่อสู้จะเป็นเหตุการณ์หลังสู้ */
  before() {
    G.S.pre = true;
    this.start();
  },

  start() {
    const S = G.S;
    S.phase = "event";
    // สุ่ม 3 เหตุการณ์ที่ยังไม่เจอ (เจอหมดแล้วเริ่มวนใหม่)
    if (S.parcel && S.wave >= S.parcel) {        // พัสดุของ Devyat' ถึงปลายทาง
      delete S.parcel; G.P.ahn(90); G.log("ส่งพัสดุถึงมือแล้ว ได้ค่าส่ง Ahn +90", "gold");
    }
    const mine = G.Assoc.id();
    const now = S.pre ? "pre" : "post";
    const all = G.EVENTS.map((e, i) => i).filter(i => { const e = G.EVENTS[i], o = e.only; return (!e.when || e.when === now) && (!o || (mine && (o === "any" || o === mine))); });
    let pool = all.filter(i => !G.usedEvents.includes(i));
    if (pool.length < 3) { G.usedEvents = []; pool = all.slice(); }
    this.offer = [];
    while (this.offer.length < 3) this.offer.push(pool.splice(G.rnd(0, pool.length - 1), 1)[0]);
    // เวฟคู่การันตีว่ามีร้านค้า/โรงช่างโผล่ 1 ใบให้เลือก
    if (!S.pre && S.wave % 2 === 0 && !this.offer.some(i => G.EVENTS[i].kind)) {
      const ks = G.EVENTS.map((e, i) => e.kind ? i : -1).filter(i => i >= 0);
      this.offer[G.rnd(0, 2)] = ks[G.rnd(0, ks.length - 1)];
    }
    G.Save.save();
    this.renderOffer();
  },

  when() { return G.S.pre ? "เหตุการณ์ก่อนสู้" : "เหตุการณ์หลังสู้"; },

  /* ---------- โครงหน้าเหตุการณ์ (ซ้าย: ภาพ / ขวา: ข้อความ + ตัวเลือก) ---------- */
  view(o) {
    const S = G.S, P = G.P;
    G.UI.top();
    G.UI.clearMain();
    G.$("game").classList.add("evmode");
    const ev = G.$("eventview"); ev.hidden = false;
    ev.innerHTML =
      '<div class="ev-top"><b>เวฟ ' + S.wave + " / " + G.CONFIG.MAX_WAVE + '</b><span>' + G.icon("event") + this.when() + '</span><span class="r">HP <b>' + Math.round(S.hp) + "/" + P.maxHp() +
      "</b></span><span>Ahn <b class='l-gold'>" + S.ahn + "</b></span><span>Sanity <b>" + S.sp + "</b> (หัว " + Math.round(P.headChance() * 100) + "%)</span></div>" +
      '<div class="ev-body"><div class="ev-frame' + (o.scene.img ? " has-art" : "") + '"><div class="ev-scene">' + G.UI.stage(o.scene) + '</div><div class="ev-cap">' + (o.scene.caption || "") + "</div></div>" +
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

  /* หน้าเลือกเหตุการณ์ 1 ใน 3 — การ์ดแนวตั้ง 3 ใบแบบ "Where To Next?" */
  renderOffer() {
    const S = G.S, P = G.P;
    G.UI.top(); G.UI.clearMain();
    G.$("game").classList.add("evmode");
    const ev = G.$("eventview"); ev.hidden = false;
    const cols = ["c1", "c2", "c3"];
    ev.innerHTML =
      '<div class="ev-top"><b>เวฟ ' + S.wave + " / " + G.CONFIG.MAX_WAVE + '</b><span>' + G.icon("event") + this.when() + '</span><span class="r">HP <b>' + Math.round(S.hp) + "/" + P.maxHp() +
      "</b></span><span>Ahn <b class='l-gold'>" + S.ahn + "</b></span><span>Sanity <b>" + S.sp + "</b></span></div>" +
      '<div class="wt"><div class="wt-title">ไปทางไหนต่อ?</div><div class="wt-cards">' +
      this.offer.map((i, k) => {
        const e = G.EVENTS[i];
        const tag = e.kind === "shop" ? G.icon("shop") + "ร้านค้า" : e.kind === "craft" ? G.icon("craft") + "คราฟ" : this.hasSpecial(e) ? "มีทางพิเศษสำหรับคุณ" : G.icon("event") + "เหตุการณ์";
        return '<button class="wt-card ' + cols[k] + '" data-i="' + i + '"><h3>' + e.title + "</h3>" +
          '<div class="wt-pic">' + G.UI.stage({ right: e.npc, img: e.img, pos: e.pos }) + "</div>" +
          '<p class="wt-desc">' + e.hint + '</p><div class="wt-tag' + (this.hasSpecial(e) ? " sp" : "") + '">' + tag + '</div><div class="wt-pick">เลือกทางนี้</div></button>';
      }).join("") + "</div></div>";
    ev.querySelectorAll(".wt-card").forEach(c => c.onclick = () => this.pick(+c.dataset.i));
  },

  /* ตัวเลือกทั้งหมดของเหตุการณ์ = ปกติ + ตัวเลือกพิเศษที่ตรงกับที่มา/เหตุผลของผู้เล่น */
  choicesOf(ev) {
    const sp = (G.EVENT_SPECIALS[ev.title] || []).filter(c => G.matchReq(c.req));
    return ev.choices.concat(sp);
  },
  hasSpecial(ev) { return !!(G.EVENT_SPECIALS[ev.title] || []).some(c => G.matchReq(c.req)); },

  /* ตัวเลือกในเหตุการณ์ที่เลือก */
  pick(idx) {
    const ev = G.EVENTS[idx];
    if (!G.usedEvents.includes(idx)) G.usedEvents.push(idx);
    if (ev.kind) this.pickShop(ev); else this.showChoices(ev);
    G.Dialogue.play(G.Talk.event(ev));
  },

  showChoices(ev) {
    this.view({
      scene: { left: "player", right: ev.npc, caption: ev.title, img: ev.img },
      title: ev.title, text: ev.text,
      choices: this.choicesOf(ev).map(c => {
        const sp = c.req ? G.reqName(G.matchReq(c.req)) : "";
        if (c.check) {
          const n = this.coins(c.check.stat);
          return { badge: sp ? sp + ", เช็ก " + this.statTh(c.check.stat) : "เช็ก " + this.statTh(c.check.stat), label: c.label, check: true,
            sub: "ทอย " + n + " เหรียญ ต้องออกหัวอย่างน้อย " + c.check.need + " (โอกาสสำเร็จ " + Math.round(this.chance(n, c.check.need) * 100) + "%)" + this.unlockHint(c),
            fn: () => this.resolveCheck(c, ev) };
        }
        return { badge: sp || undefined, label: c.label,
          disabled: c.need && c.need.ahn > G.S.ahn, sub: this.fxText(c.fx) + (c.need && c.need.ahn > G.S.ahn ? " (Ahn ไม่พอ)" : "") + this.unlockHint(c), fn: () => this.finish(c.text, c.fx, ev, c.label) };
      })
    });
  },

  /* เหตุการณ์ร้านค้า/โรงช่าง: เปิดหน้าต่างร้านหรือคราฟ ปิดแล้วจบเหตุการณ์ */
  pickShop(ev) {
    const open = () => {
      G.Rest.onClose = () => this.finish(ev.leave, null, ev, ev.title);
      if (ev.kind === "craft") G.Rest.openCraft(); else G.Rest.openShop();
    };
    this.view({
      scene: { left: "player", right: ev.npc, caption: ev.title, img: ev.img }, title: ev.title, text: ev.text,
      choices: [
        { label: ev.shopLabel, sub: ev.kind === "craft" ? "ไม่จำกัดจำนวนครั้ง" : "ซื้อ/ขายได้ไม่จำกัด", fn: open },
        { label: "เดินผ่านไป", fn: () => this.finish("คุณเดินผ่านไปโดยไม่แวะ", null, ev, "เดินผ่านไป") }
      ]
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
      '<div class="sc"><div class="sc-head">การตรวจสอบ ' + this.statTh(c.check.stat) + ": " + c.label + "</div>" +
      '<div class="cpips">' + pips + "</div>" +
      '<div class="sc-row"><div class="sc-box">เกณฑ์<b>≥ ' + c.check.need + '</b></div><div class="sc-arrow">›</div>' +
      '<div class="sc-box late" style="animation-delay:' + t + 's">ผลลัพธ์<b class="' + (ok ? "l-good" : "l-bad") + '">' + heads + "</b></div></div>" +
      '<div class="sc-res late ' + (ok ? "pass" : "fail") + '" style="animation-delay:' + (t + 0.3) + 's">' + (ok ? "ผ่านการตรวจสอบ" : "ล้มเหลว") + "</div></div>" +
      '<div class="ev-text late" style="animation-delay:' + (t + 0.6) + 's">' + r.text + (eff ? "<div class='gain'>" + eff + "</div>" : "") + "</div>";
    this.result(ev, c.label, html, r.text + (eff ? " (" + eff + ")" : ""), ok ? "good" : "info", (t + 0.9) * 1000);
  },

  /* บอกล่วงหน้าว่าตัวเลือกนี้ปลดล็อกอะไร (ถ้ายังไม่มี) */
  unlockHint(c) {
    const fx = c.check ? c.win.fx : c.fx, k = fx && fx.unlock;
    return k && !G.Meta.hasJob(G.unlockEntry(k)) ? (c.check ? "<br>สำเร็จแล้วปลดล็อก" : "<br>ปลดล็อก") + G.unlockLabel(k) : "";
  },

  /* ---------- ผลลัพธ์ ---------- */
  fxText(fx) {
    if (!fx) return "";
    const t = [];
    if (fx.ahn) t.push((fx.ahn > 0 ? "+" : "") + fx.ahn + " Ahn");
    if (fx.hp) t.push((fx.hp > 0 ? "+" : "") + fx.hp + " HP");
    if (fx.sp) t.push((fx.sp > 0 ? "+" : "") + fx.sp + " Sanity");
    if (fx.points) t.push("แต้มอัปเกรด +" + fx.points);
    if (fx.parcel) t.push("อีก " + fx.parcel + " เวฟ ได้ 90 Ahn");
    Object.keys(fx.stats || {}).forEach(k => t.push(this.statTh(k) + " +" + fx.stats[k]));
    Object.keys(fx.items || {}).forEach(id => t.push(G.ITEMS[id].name + " ×" + fx.items[id]));
    return t.join(", ");
  },
  apply(fx) {
    if (!fx) return "";
    if (fx.ahn) G.P.ahn(fx.ahn);
    if (fx.hp) fx.hp > 0 ? G.P.heal(fx.hp) : G.P.dmg(-fx.hp);
    if (fx.sp) G.P.sanity(fx.sp);
    if (fx.points) G.S.points += fx.points;
    if (fx.parcel) G.S.parcel = G.S.wave + fx.parcel;
    Object.keys(fx.stats || {}).forEach(k => G.S.stats[k] += fx.stats[k]);
    Object.keys(fx.items || {}).forEach(id => G.P.addItem(id, fx.items[id]));
    G.P.clampHp();
    const got = fx.unlock && G.Meta.unlock(fx.unlock) ? "ปลดล็อก" + G.unlockLabel(fx.unlock) : "";
    return [this.fxText(fx), got].filter(Boolean).join(", ");
  },
  finish(text, fx, ev, label) {
    const eff = this.apply(fx);
    this.result(ev, label, '<div class="ev-text">' + text + (eff ? "<div class='gain'>" + eff + "</div>" : "") + "</div>", text + (eff ? " (" + eff + ")" : ""), "info", 0);
  },

  /* หน้าผลลัพธ์ (ฝั่งขวา): ก่อนสู้ → เข้าต่อสู้, หลังสู้ → พักผ่อน */
  result(ev, label, html, logText, cls, delay) {
    const S = G.S;
    G.log(logText, cls);
    if (S.hp <= 0) return G.Flow.gameOver();
    let next;
    if (S.pre) {
      S.phase = "prep";          // รอเข้าสู้ ยังเปิดกระเป๋าเปลี่ยนอุปกรณ์ได้
      const team = G.Team && G.Team.active;
      next = [{ label: team ? "พร้อมเข้าสู่การต่อสู้" : "เข้าสู่การต่อสู้", fn: () => team ? G.Team.ready() : G.Battle.start() },
        { label: "เปิดกระเป๋า", fn: () => G.Inventory.open() }];
    } else {
      S.phase = "rest"; S.restLeft = G.CONFIG.RESTS_PER_WAVE;
      next = [{ label: "ไปต่อที่ช่วงพักผ่อน", fn: () => G.Rest.start() }];
    }
    G.Save.save();
    const v = this.view({ scene: { left: "player", right: ev.npc, caption: ev.title, img: ev.img }, title: label, text: "", choices: next });
    const side = v.querySelector(".ev-side"), txt = side.querySelector(".ev-text");
    txt.outerHTML = html;
    const btns = side.querySelectorAll(".ev-choice");
    if (delay) btns.forEach(b => { b.disabled = true; setTimeout(() => { b.disabled = false; }, delay); });
  }
};
