"use strict";
/* เอฟเฟกต์ภาพตอนโจมตี: แยกตามอาวุธของผู้เล่น (ดาบ มีด กระบอง หอก หมัด โล่) และชนิดท่าของศัตรู
   ทุกชิ้นเป็น element ชั่วคราว ลบตัวเองเมื่อเล่นจบ · สไตล์อยู่ที่ css/fx.css */
G.Fx = {
  COLOR: { slash: "#ff8a7a", pierce: "#8fd0ff", blunt: "#ffd37a" },
  calm() { return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches; },
  rnd(n) { return (Math.random() - 0.5) * n; },

  /* จุดกลางลำตัวของตัวละคร (พิกัดเดียวกับตัวเลขดาเมจ) */
  at(ctx, id) {
    const f = G.Anim.fig(ctx, id); if (!f) return null;
    const sr = ctx.stage.getBoundingClientRect(), r = f.getBoundingClientRect();
    return { x: r.left + r.width / 2 - sr.left, y: r.top - sr.top + r.height * 0.55 };
  },

  /* สร้างชิ้นเอฟเฟกต์ที่จุด p แล้วเล่นคีย์เฟรม (translate เริ่มต้น -50% ให้อยู่กลางจุด) */
  add(ctx, cls, p, frames, ms, o) {
    o = o || {};
    const d = document.createElement("div");
    d.className = "vfx " + cls;
    d.style.left = p.x + "px"; d.style.top = p.y + "px";
    if (o.color) d.style.setProperty("--c", o.color);
    if (o.html) d.innerHTML = o.html;
    ctx.root.appendChild(d);
    if (d.animate) d.animate(frames, { duration: ms, delay: o.delay || 0, easing: o.ease || "ease-out", fill: "both" });
    setTimeout(() => d.remove(), ms + (o.delay || 0) + 60);
    return d;
  },
  tf(x, y, rot, sx, sy) { return "translate(-50%,-50%) translate(" + x + "px," + y + "px) rotate(" + (rot || 0) + "deg) scale(" + sx + "," + (sy == null ? sx : sy) + ")"; },

  /* ---------- ชิ้นส่วนพื้นฐาน ---------- */
  sparks(ctx, p, n, color, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      const a = (o.dir == null ? Math.random() * 360 : o.dir + this.rnd(o.spread || 80)), d = (o.dist || 70) * (0.5 + Math.random());
      const x = Math.cos(a * Math.PI / 180) * d, y = Math.sin(a * Math.PI / 180) * d;
      this.add(ctx, o.cls || "v-spark", p, [{ transform: this.tf(0, 0, a, 1), opacity: 1 }, { transform: this.tf(x, y + (o.fall || 0), a, 0.2), opacity: 0 }], 300 + Math.random() * 180, { color, delay: o.delay });
    }
  },
  arc(ctx, p, rot, size, color, delay) {           // รอยฟันโค้ง
    this.add(ctx, "v-arc", p, [{ transform: this.tf(0, 0, rot - 45, size * 0.6), opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: this.tf(0, 0, rot + 35, size * 1.1), opacity: 0 }], 300,
      { color, delay, html: '<svg viewBox="0 0 120 120"><path d="M14 92 C 30 26, 92 8, 112 30 C 80 30, 42 50, 14 92 Z"/></svg>' });
  },
  line(ctx, p, rot, len, thick, color, delay) {    // เส้นฟัน/แทง พุ่งผ่านจุด
    const a = rot * Math.PI / 180, dx = Math.cos(a) * len * 0.35, dy = Math.sin(a) * len * 0.35;
    const d = this.add(ctx, "v-line", p, [{ transform: this.tf(-dx, -dy, rot, 0.1, 1), opacity: 1 }, { transform: this.tf(0, 0, rot, 1, 1), opacity: 1, offset: 0.45 }, { transform: this.tf(dx, dy, rot, 0.8, 0.1), opacity: 0 }], 260, { color, delay });
    d.style.width = len + "px"; d.style.height = thick + "px";
  },
  ring(ctx, p, color, size, delay) {
    this.add(ctx, "v-ring", p, [{ transform: this.tf(0, 0, 0, 0.15), opacity: 1 }, { transform: this.tf(0, 0, 0, size || 1.5), opacity: 0 }], 380, { color, delay });
  },
  burst(ctx, p, color, size, delay) {              // ดาวระเบิดแฉก
    this.add(ctx, "v-burst", p, [{ transform: this.tf(0, 0, this.rnd(60), size * 0.3), opacity: 1 }, { transform: this.tf(0, 0, this.rnd(60), size), opacity: 1, offset: 0.4 }, { transform: this.tf(0, 0, this.rnd(60), size * 1.2), opacity: 0 }], 260, { color, delay });
  },
  shake(ctx, px, ms) {
    if (this.calm() || !ctx.stage.animate) return;
    const f = [{ translate: "0 0" }];
    for (let i = 0; i < 5; i++) f.push({ translate: this.rnd(px * 2) + "px " + this.rnd(px) + "px" });
    f.push({ translate: "0 0" });
    ctx.stage.animate(f, { duration: ms || 220 });
  },

  /* ---------- จังหวะง้าง/พุ่ง ก่อนถึงตัว ---------- */
  swing(ctx, from, to, kind, type) {
    const a = this.at(ctx, from), b = this.at(ctx, to); if (!a || !b) return;
    const dir = b.x > a.x ? 1 : -1, c = this.COLOR[type] || "#fff";
    const mid = { x: a.x + (b.x - a.x) * 0.45, y: a.y };
    for (let i = 0; i < 3; i++) this.line(ctx, { x: mid.x - dir * i * 14, y: mid.y + (i - 1) * 18 + this.rnd(8) }, dir > 0 ? 0 : 180, 70 - i * 10, 2, c, i * 20);
  },

  /* ---------- ตอนโดนเป้า ---------- */
  hit(ctx, to, kind, type, from) {
    const p = this.at(ctx, to); if (!p) return;
    const c = this.COLOR[type] || "#fff", a = from && this.at(ctx, from), dir = a && a.x > p.x ? -1 : 1, side = dir > 0 ? 0 : 180;
    const k = kind || type || "slash";
    if (k === "sword") {
      this.arc(ctx, p, this.rnd(120), 1.25, "#fff"); this.arc(ctx, p, 150 + this.rnd(60), 0.9, c, 60);
      this.sparks(ctx, p, 8, c, { dir: side, spread: 120 });
    } else if (k === "knife") {
      const base = this.rnd(40);
      [-40, 35, -5].forEach((r, i) => this.line(ctx, { x: p.x + this.rnd(30), y: p.y + this.rnd(36) }, base + r, 100, 3, i === 2 ? "#fff" : c, i * 55));
      this.sparks(ctx, p, 6, c, { dist: 45, delay: 80 });
    } else if (k === "club") {
      this.ring(ctx, p, c, 1.8); this.ring(ctx, p, "#fff", 1.1, 70); this.burst(ctx, p, c, 1.1);
      this.sparks(ctx, p, 9, "#c9b28a", { cls: "v-chip", dist: 80, fall: 50 });
      this.shake(ctx, 8, 260);
    } else if (k === "spear") {
      this.line(ctx, p, side, 210, 7, c); this.line(ctx, { x: p.x, y: p.y - 9 }, side, 120, 2, "#fff", 30); this.line(ctx, { x: p.x, y: p.y + 9 }, side, 120, 2, "#fff", 30);
      this.ring(ctx, { x: p.x + dir * 26, y: p.y }, c, 0.9, 80);
      this.sparks(ctx, p, 7, "#fff", { dir: side, spread: 40, dist: 95, delay: 60 });
    } else if (k === "fist") {
      for (let i = 0; i < 3; i++) { const q = { x: p.x + this.rnd(44), y: p.y + this.rnd(56) }; this.burst(ctx, q, c, 0.65, i * 65); this.ring(ctx, q, "#fff", 0.6, i * 65); }
      this.sparks(ctx, p, 6, c, { dir: side, delay: 120 });
      this.shake(ctx, 4);
    } else if (k === "shield") {
      this.add(ctx, "v-hex", p, [{ transform: this.tf(-dir * 30, 0, 0, 0.5), opacity: 1 }, { transform: this.tf(dir * 10, 0, 0, 1.15), opacity: 0 }], 320, { color: "#9fc4ff" });
      this.arc(ctx, p, this.rnd(100), 1, "#fff", 60); this.sparks(ctx, p, 7, "#cfe0ff", { dir: side });
      this.shake(ctx, 5);
    } else if (k === "slash") {
      const r = this.rnd(100);
      this.arc(ctx, p, r, 1.1, c); this.line(ctx, p, r - 35, 130, 4, "#fff", 40); this.sparks(ctx, p, 7, c);
    } else if (k === "pierce") {
      this.line(ctx, p, side + this.rnd(20), 160, 5, c); this.ring(ctx, p, c, 0.9, 50); this.sparks(ctx, p, 7, "#fff", { dir: side, spread: 50, dist: 80 });
    } else {
      this.ring(ctx, p, c, 1.5); this.burst(ctx, p, c, 0.95); this.sparks(ctx, p, 7, c, { cls: "v-chip", fall: 35 });
      this.shake(ctx, 5);
    }
  },

  crit(ctx, to) {
    const p = this.at(ctx, to); if (!p) return;
    this.burst(ctx, p, "#ff9d3d", 1.9); this.ring(ctx, p, "#fff", 2.4, 40); this.sparks(ctx, p, 14, "#ffcf6b", { dist: 120 });
    this.shake(ctx, 12, 320);
    if (!this.calm()) this.add(ctx, "v-flash", { x: 0, y: 0 }, [{ opacity: 0.45 }, { opacity: 0 }], 260);
  },
  block(ctx, to) {
    const p = this.at(ctx, to); if (!p) return;
    this.add(ctx, "v-hex", p, [{ transform: this.tf(0, 0, 0, 0.7), opacity: 1 }, { transform: this.tf(0, 0, 0, 1.25), opacity: 0 }], 420, { color: "#9ad7ff" });
    this.sparks(ctx, p, 6, "#fff");
  },
  clash(ctx, a, b) {                               // ประกายตรงกลางตอนอาวุธกระทบกัน
    const p = this.at(ctx, a), q = this.at(ctx, b); if (!p || !q) return;
    const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    this.burst(ctx, m, "#fff3c4", 0.9); this.line(ctx, m, 45 + this.rnd(30), 110, 4, "#fff"); this.line(ctx, m, 135 + this.rnd(30), 110, 4, "#ffd37a");
    this.sparks(ctx, m, 10, "#ffd37a", { fall: 40 });
  },
  down(ctx, id) {
    const p = this.at(ctx, id); if (!p) return;
    this.ring(ctx, p, "#8a8a8a", 2); this.sparks(ctx, p, 14, "#555", { cls: "v-chip", dist: 90, fall: 60 });
    this.shake(ctx, 6);
  },
  heal(ctx, id) {
    const p = this.at(ctx, id); if (!p) return;
    for (let i = 0; i < 7; i++) {
      const x = this.rnd(70), y = this.rnd(60);
      this.add(ctx, "v-plus", p, [{ transform: this.tf(x, y + 20, 0, 0.6), opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: this.tf(x, y - 45, 0, 1), opacity: 0 }], 620, { delay: i * 45 });
    }
  },
  drip(ctx, id) {
    const p = this.at(ctx, id); if (p) this.sparks(ctx, p, 6, "#e0493a", { cls: "v-drop", dir: 90, spread: 120, dist: 40, fall: 40 });
  }
};
