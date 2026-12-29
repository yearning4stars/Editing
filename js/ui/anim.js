"use strict";
/* เล่นอนิเมชันการต่อสู้จากรายการเหตุการณ์ (events) ที่ battle.js คำนวณเสร็จแล้ว
   ผลลัพธ์จริง (HP ฯลฯ) ถูกคำนวณไว้หมดแล้ว ส่วนนี้แค่ "แสดง" ให้เห็นทีละขั้น
   ถ้าปิดอนิเมชัน (G.Settings.anim = false) จะแค่เขียน log แล้วไปต่อทันที */
G.Anim = {
  skip: false,
  sleep(ms) { return new Promise(r => setTimeout(r, this.skip ? 0 : ms)); },

  play(events, done) {
    const stage = typeof document !== "undefined" ? document.querySelector("#scene .stage") : null;
    if (!G.Settings.anim || !stage) {
      events.forEach(e => { if (e.t === "log") G.log(e.text, e.cls); });
      return done();
    }
    this.run(stage, events).catch(err => console.error(err)).then(() => done());
  },

  async run(stage, events) {
    this.skip = false;
    const main = G.$("dock");
    main.classList.add("busy");
    const skipBtn = document.createElement("button");
    skipBtn.className = "skipbtn small"; skipBtn.innerHTML = G.icon("skip") + "ข้าม";
    skipBtn.onclick = () => { this.skip = true; };
    G.$("game").appendChild(skipBtn);
    const ctx = { stage, root: G.$("game"), ov: null };
    try {
      for (const e of events) await this.step(ctx, e);
    } finally {
      main.classList.remove("busy");
      skipBtn.remove();
      if (ctx.ov) ctx.ov.remove();
    }
  },

  /* ---------- ตัวช่วยหา element ---------- */
  fig(ctx, id) { return id === "p" ? ctx.stage.querySelector(".fig.left") : ctx.stage.querySelector('.efig[data-uid="' + id + '"]'); },

  /* เลื่อนตัวละครไปยืนที่ x (พิกัดหน้าจอ) + offset — เรียกตอนตัวละครยังอยู่ตำแหน่งเดิมเท่านั้น */
  moveTo(ctx, id, x, offset) {
    const f = this.fig(ctx, id); if (!f || f.dataset.moved) return;
    G.UI.setPose(f, "moving");
    const r = f.getBoundingClientRect();
    f.style.transition = "translate .3s ease-out";
    f.style.translate = Math.round(x + offset - (r.left + r.width / 2)) + "px 0";
    f.dataset.moved = "1";
  },
  stageCenterX(ctx) { const r = ctx.stage.getBoundingClientRect(); return r.left + r.width / 2; },
  resetAll(ctx) {
    ctx.stage.querySelectorAll(".efig").forEach(f => { if (!f.classList.contains("dead")) G.UI.setPose(f, f.dataset.guard ? "guard" : "idle"); });
    ctx.stage.querySelectorAll(".fig,.efig").forEach(f => { f.style.transition = "translate .25s"; f.style.translate = "0 0"; delete f.dataset.moved; });
  },

  /* ตัวเลขลอย */
  float(ctx, id, text, cls) {
    const f = this.fig(ctx, id); if (!f) return;
    const sr = ctx.stage.getBoundingClientRect(), r = f.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = "floatnum " + (cls || "");
    d.textContent = text;
    d.style.left = (r.left + r.width / 2 - sr.left) + "px";
    d.style.top = (r.top - sr.top + r.height * 0.2) + "px";
    ctx.root.appendChild(d);
    setTimeout(() => d.remove(), 1100);
  },

  /* ศัตรูที่ตั้ง volt: true ใน enemies.js */
  hasVolt(f) {
    const img = f && f.querySelector("img.pose"); if (!img) return false;
    return G.ENEMIES.some(e => e.volt && (e.variants || [e]).some(v => v.sprite === img.dataset.sprite));
  },
  volt(ctx, id) {
    const f = this.fig(ctx, id); if (!f) return;
    const sr = ctx.stage.getBoundingClientRect(), r = f.getBoundingClientRect();
    const d = document.createElement("div");
    d.className = "volt";
    // สุ่มเส้นหยักสามเส้นแตกออกจากกลางตัว
    const rnd = n => (Math.random() - 0.5) * n;
    let path = "";
    for (let k = 0; k < 3; k++) {
      const ang = Math.random() * 6.28; let x = 55 + rnd(14), y = 55 + rnd(14);
      path += "M" + x.toFixed(0) + " " + y.toFixed(0);
      for (let i = 1; i <= 4; i++) { x += Math.cos(ang) * 11 + rnd(14); y += Math.sin(ang) * 11 + rnd(14); path += "L" + x.toFixed(0) + " " + y.toFixed(0); }
    }
    d.innerHTML = '<svg viewBox="0 0 110 110" width="110" height="110"><path d="' + path + '"/></svg>';
    d.style.left = (r.left + r.width / 2 - sr.left) + "px";
    d.style.top = (r.top - sr.top + r.height * 0.55) + "px";
    ctx.root.appendChild(d);
    setTimeout(() => d.remove(), 450);
  },

  setBar(ctx, id, hp, max) {
    const pct = Math.round(Math.max(0, hp) / max * 100) + "%";
    const f = this.fig(ctx, id);
    const i = f && f.querySelector(".bar i");
    if (i) i.style.width = pct;
    document.querySelectorAll('.oitem[data-id="' + id + '"] .bar i').forEach(x => { x.style.width = pct; });
  },

  /* ---------- แต่ละเหตุการณ์ ---------- */
  async step(ctx, e) {
    switch (e.t) {
      case "log":
        G.log(e.text, e.cls);
        break;

      case "actor":
        document.querySelectorAll(".oitem").forEach(x => x.classList.toggle("cur", x.dataset.id === e.id));
        break;

      case "heal":
        G.Sfx.play("heal");
        G.Fx.heal(ctx, "p");
        this.setBar(ctx, "p", e.hpAfter, e.maxHp);
        this.float(ctx, "p", "+" + e.amount, "heal");
        await this.sleep(500);
        break;

      case "clash_begin": {
        ctx.clashUid = e.uid;
        G.Sfx.play("clash");
        const cx = this.stageCenterX(ctx);
        this.moveTo(ctx, "p", cx, -46);
        this.moveTo(ctx, e.uid, cx, 46);
        const ov = document.createElement("div");
        ov.className = "clashbox";
        const pips = n => new Array(n + 1).join('<span class="pip">●</span>');
        ov.innerHTML =
          '<div class="cside l"><div class="cname t-' + e.pType + '">' + e.pName + '</div><div class="pips" id="pPips">' + pips(e.pCoins) + '</div><div class="cpow" id="pPow">—</div><div class="cheads" id="pHd"></div></div>' +
          '<div class="cvs" id="cVs">ปะทะ</div>' +
          '<div class="cside r"><div class="cname t-' + e.eType + '">' + e.eName + '</div><div class="pips" id="ePips">' + pips(e.eCoins) + '</div><div class="cpow" id="ePow">—</div><div class="cheads" id="eHd"></div></div>';
        ctx.root.appendChild(ov);
        ctx.ov = ov;
        await this.sleep(650);
        break;
      }

      case "clash_round": {
        const ov = ctx.ov; if (!ov) break;
        const q = s => ov.querySelector(s);
        // ทอยเหรียญ: โชว์เลขกลิ้งสั้นๆ แล้วเฉลย
        const roll = (el, hd, n) => { el.textContent = "?"; hd.textContent = new Array(n + 1).join("◌"); };
        roll(q("#pPow"), q("#pHd"), e.pCoins); roll(q("#ePow"), q("#eHd"), e.eCoins);
        q("#cVs").textContent = "ปะทะ";
        for (let i = 0; i < Math.max(e.pCoins, e.eCoins); i++) G.Sfx.play("coin", i * 70);
        await this.sleep(350);
        q("#pPow").textContent = e.pPower; q("#ePow").textContent = e.ePower;
        q("#pHd").textContent = this.heads(e.pHeads, e.pCoins); q("#eHd").textContent = this.heads(e.eHeads, e.eCoins);
        const sides = ov.querySelectorAll(".cside");
        if (e.winner === "tie") {
          q("#cVs").textContent = e.bothBreak ? "เสมอ! พังทั้งคู่" : "เสมอ! ทอยใหม่";
          q("#cVs").classList.add("flash");
        } else {
          const win = e.winner === "p" ? sides[0] : sides[1], lose = e.winner === "p" ? sides[1] : sides[0];
          win.classList.add("win"); lose.classList.add("lose");
          q("#cVs").textContent = e.winner === "p" ? "◀ ชนะ" : "ชนะ ▶";
          G.Sfx.play(e.winner === "p" ? "clash_win" : "clash_lose");
          q("#cVs").classList.add("flash");
          const pips = lose.querySelectorAll(".pip:not(.broken)");
          if (pips.length) pips[pips.length - 1].classList.add("broken");
          this.shake(ctx, e.winner === "p" ? ctx.clashUid : "p", 4);
        }
        G.Sfx.play("spark"); G.Fx.clash(ctx, "p", ctx.clashUid);
        if (e.bothBreak) ov.querySelectorAll(".pips").forEach(p => { const x = p.querySelectorAll(".pip:not(.broken)"); if (x.length) x[x.length - 1].classList.add("broken"); });
        await this.sleep(850);
        sides.forEach(s => s.classList.remove("win", "lose"));
        q("#cVs").classList.remove("flash");
        break;
      }

      case "clash_end": {
        const ov = ctx.ov;
        if (ov) {
          const vs = ov.querySelector("#cVs");
          vs.textContent = e.winner === "p" ? "ชนะ Clash!" : e.winner === "e" ? "แพ้ Clash" : "เสมอ";
          vs.classList.add("final", e.winner === "p" ? "good" : e.winner === "e" ? "bad" : "");
          await this.sleep(750);
          ov.remove(); ctx.ov = null;
        }
        break;
      }

      case "hit": {
        const attacker = this.fig(ctx, e.from), target = this.fig(ctx, e.to);
        // ถ้ายังไม่ได้เข้าประชิด (ไม่ใช่ผลจาก Clash) ให้โลดเข้าไปก่อน
        if (attacker && target && !attacker.dataset.moved) {
          const tr = target.getBoundingClientRect();
          const ar = attacker.getBoundingClientRect();
          const dir = tr.left > ar.left ? -1 : 1;
          this.moveTo(ctx, e.from, tr.left + tr.width / 2, 70 * dir);
          await this.sleep(280);
        }
        if (e.from !== "p") G.UI.setPose(attacker, e.type);
        const kind = e.from === "p" ? G.weaponKind(G.S) : null, type = e.type || "slash";
        this.strike(attacker, e.to === "p" ? -1 : 1);
        G.Sfx.play("swing_" + (kind || type));
        G.Fx.swing(ctx, e.from, e.to, kind, type);
        if (this.hasVolt(attacker)) { G.Sfx.play("zap"); this.volt(ctx, e.from); if (!e.dodged) this.volt(ctx, e.to); }
        await this.sleep(110);
        if (e.dodged) {
          G.Sfx.play("dodge");
          this.float(ctx, "p", "หลบ!", "dodge");
          this.dodge(target);
        } else {
          G.Sfx.play("hit_" + (e.type || "slash"));
          if (kind) G.Sfx.play("w_" + kind);
          if (e.to === "p") G.Sfx.play("hurt_p", 60);
          G.Fx.hit(ctx, e.to, kind, type, e.from);
          if (e.guarded) { G.Sfx.play("block"); G.Fx.block(ctx, e.to); }
          if (e.crit) { G.Sfx.play("crit", 80); G.Fx.crit(ctx, e.to); }
          this.hurt(target);
          if (e.to !== "p" && target) { G.UI.setPose(target, e.hpAfter > 0 ? "hurt" : "death"); }
          const txt = "-" + e.dmg + (e.guarded ? " (กัน)" : "") + (e.crit ? " CRIT!" : "") + (e.mult > 1 ? " จุดอ่อน" : e.mult < 1 ? " ต้านทาน" : "");
          this.float(ctx, e.to, txt, e.to === "p" ? "dmg-p" : (e.crit ? "dmg crit" : "dmg"));
          this.setBar(ctx, e.to, e.hpAfter, e.maxHp);
        }
        await this.sleep(330);
        if (e.to !== "p" && target && e.hpAfter > 0) G.UI.setPose(target, target.dataset.guard || target.dataset.moved ? (target.dataset.guard ? "guard" : "moving") : "idle");
        break;
      }

      case "flee": {
        const f = this.fig(ctx, e.uid);
        this.float(ctx, e.uid, "หนีไปแล้ว", "dmg");
        if (f) {
          G.UI.setPose(f, "moving");
          if (f.animate) f.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(240px)", opacity: 0 }], { duration: 700, easing: "ease-in", fill: "forwards" });
          else f.style.visibility = "hidden";
        }
        await this.sleep(750);
        break;
      }

      case "dot": {
        const f = this.fig(ctx, e.uid);
        this.hurt(f);
        G.Sfx.play("bleed"); G.Fx.drip(ctx, e.uid);
        this.float(ctx, e.uid, "-" + e.dmg + " " + (e.label || "เลือดไหล"), "dmg");
        this.setBar(ctx, e.uid, e.hpAfter, e.maxHp);
        await this.sleep(420);
        break;
      }

      case "guard": {
        const f = this.fig(ctx, e.uid);
        if (f) { f.dataset.guard = "1"; G.UI.setPose(f, "guard"); }
        G.Sfx.play("guard");
        await this.sleep(450);
        break;
      }

      case "down": {
        G.Sfx.play("down");
        G.Fx.down(ctx, e.uid);
        const f = this.fig(ctx, e.uid);
        if (f) { f.classList.add("dead"); G.UI.setPose(f, "death"); }
        document.querySelectorAll('.oitem[data-id="' + e.uid + '"]').forEach(x => x.classList.add("dead"));
        await this.sleep(450);
        break;
      }

      case "reset":
        this.resetAll(ctx);
        await this.sleep(300);
        break;
    }
  },

  heads(h, n) { let s = ""; for (let i = 0; i < n; i++) s += i < h ? "●" : "○"; return s + " (หัว " + h + ")"; },

  /* ---------- ท่าทาง ---------- */
  strike(f, dir) { if (f && f.animate) f.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + (dir * 24) + "px) scale(1.04)" }, { transform: "translateX(0)" }], { duration: 240, easing: "ease-out" }); },
  hurt(f) { if (f && f.animate) f.animate([{ transform: "translateX(0)", filter: "brightness(2.2)" }, { transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)", filter: "none" }], { duration: 320 }); },
  dodge(f) { if (f && f.animate) f.animate([{ transform: "translateX(0)", opacity: 1 }, { transform: "translateX(-26px)", opacity: .5 }, { transform: "translateX(0)", opacity: 1 }], { duration: 380 }); },
  shake(ctx, id, px) { const f = this.fig(ctx, id); if (f && f.animate) f.animate([{ transform: "translateX(0)" }, { transform: "translateX(-" + px + "px)" }, { transform: "translateX(" + px + "px)" }, { transform: "translateX(0)" }], { duration: 220 }); }
};
