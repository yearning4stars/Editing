"use strict";
/* หน้าเลือกที่มา/เหตุผล: เปิด "ความทรงจำ" เป็นภาพถ่ายเก่า แตะแล้วสีกลับมา
   kind: "origin" (ที่มา) · "sub" (สังกัดย่อย) · "reason" (เหตุผล) */
G.Memory = {
  /* ภาพประจำความทรงจำ [ไฟล์, จุดครอป] ใช้ภาพประกอบที่มีอยู่แล้ว */
  ART: {
    backstreets: ["bg/alley.png", "50% 60%"], fixer: ["rest/training.webp", "50% 50%"], nest: ["rest/after.webp", "40% 50%"],
    wing: ["events/light.webp", "72% 40%"], syndicate: ["events/mugged.webp", "50% 40%"], association: ["events/briefing.webp", "50% 45%"],
    money: ["events/vendor.webp", "70% 55%"], protect: ["rest/before.webp", "72% 50%"], nochoice: ["bg/alley.png", "30% 50%"],
    curious: ["events/light.webp", "30% 30%"], revenge: ["events/mugged.webp", "65% 40%"], debt: ["events/mugged.webp", "20% 50%"],
    missing: ["bg/battle2.webp", "30% 50%"], dream: ["rest/after.webp", "80% 30%"], fame: ["events/briefing.webp", "80% 40%"],
    faith: ["events/light.webp", "72% 60%"], bored: ["events/noodle.webp", "18% 40%"], lost: ["bg/battle1.webp", "60% 50%"],
    debtor: ["events/noodle.webp", "60% 40%"], escape: ["bg/battle2.webp", "75% 50%"], family: ["events/clinic.webp", "50% 50%"],
    thrill: ["events/gambler.webp", "50% 60%"]
  },
  el: null, kind: null, focus: null, parent: null,   // parent = ที่มาที่กำลังนึกถึงสังกัดย่อย

  open(kind, parent) {
    this.close();
    const sel = G.Lobby.sel;
    this.parent = parent || sel.origin;
    this.kind = kind;
    this.focus = kind === "reason" ? sel.reason : kind === "sub" ? (this.parent === sel.origin && sel.sub) || null : sel.origin;
    const d = this.el = document.createElement("div");
    d.className = "mem"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    const lb = G.$("lobby");
    lb.appendChild(d);
    // หน้าใบสมัครอาจถูกเลื่อนค้างไว้ (หรือเลื่อนตามโฟกัส) ตรึงไว้ที่มุมบนซ้ายขณะเปิดความทรงจำ
    this.onScroll = () => { lb.scrollTop = 0; lb.scrollLeft = 0; };
    lb.addEventListener("scroll", this.onScroll);
    this.onScroll();
    this.onKey = e => { if (e.key === "Escape") this.close(); };
    document.addEventListener("keydown", this.onKey);
    this.build();
  },
  close() {
    if (this.raf) cancelAnimationFrame(this.raf);
    clearTimeout(this.spinT);
    this.raf = 0; this.spinning = false;
    if (this.onSize) window.removeEventListener("resize", this.onSize);
    if (this.onScroll) G.$("lobby").removeEventListener("scroll", this.onScroll);
    if (this.el) this.el.remove();
    this.el = null;
    if (this.onKey) document.removeEventListener("keydown", this.onKey);
  },

  /* รายการความทรงจำของหน้านี้ */
  entries() {
    const sel = G.Lobby.sel;
    if (this.kind === "reason") return G.REASONS.map(r => ({
      id: r.id, name: r.name, note: r.note, perk: r.perk, art: this.ART[r.id], owned: G.reasonOwned(r.id), how: G.REASON_HOW[r.id] }));
    if (this.kind === "sub") {
      const od = G.ORIGINS.find(x => x.id === this.parent), art = this.ART[od.id];
      return G.ORIGIN_SUBS[od.sub].map((x, i) => {
        const key = G.originKey(od.id, x.id);
        return { id: x.id, name: x.name, note: x.note, perk: x.perk, art: [art[0], (i * 31) % 100 + "% " + (30 + (i * 17) % 40) + "%"],
          owned: G.originOwned(od.id, x.id), how: "ซื้อที่ร้านสำนักงาน " + G.ORIGIN_COST[key] + " Ahn", skill: G.ORIGIN_SKILLS[key], shop: true };
      });
    }
    return G.ORIGINS.map(o => {
      const subs = o.sub ? G.ORIGIN_SUBS[o.sub] : null;
      const owned = subs ? subs.some(s => G.originOwned(o.id, s.id)) : G.originOwned(o.id);
      return { id: o.id, name: o.name, note: o.note, art: this.ART[o.id], owned, parent: !!subs,
        perk: subs ? "มี " + subs.length + " สังกัดให้นึกถึง" : o.perk, skill: subs ? null : G.ORIGIN_SKILLS[o.id],
        how: "ซื้อที่ร้านสำนักงาน " + (subs ? "เริ่มที่ " + Math.min(...subs.map(s => G.ORIGIN_COST[G.originKey(o.id, s.id)])) : G.ORIGIN_COST[o.id]) + " Ahn", shop: true };
    });
  },

  build() {
    const list = this.entries();
    const got = list.filter(e => e.owned).length;
    const title = this.kind === "reason" ? "ทำไมถึงมาสมัครงานนี้" : this.kind === "sub" ? "เคยอยู่กับใคร" : "คุณมาจากไหน";
    this.el.innerHTML =
      '<div class="mem-head"><div><h2>' + title + "</h2><p>นึกออก " + got + " จาก " + list.length + "</p></div>" +
      '<button class="mem-rand"' + (got ? "" : " disabled") + ">สุ่ม</button>" +
      (this.kind === "sub" ? '<button class="mem-back">ย้อนกลับ</button>' : "") + '<button class="mem-x">ปิด</button></div>' +
      '<div class="mem-field"><div class="mem-frame"><span>ลากภาพมาวางตรงนี้</span></div>' + list.map((e, i) =>
        '<button class="shard' + (e.owned ? "" : " faded") + '" data-id="' + e.id + '" style="--i:' + i + '">' +
        '<span class="shot" style="background-image:url(assets/' + e.art[0] + ");background-position:" + e.art[1] + '"></span>' +
        "<b>" + (e.owned ? "" : G.icon("lock")) + e.name + "</b></button>").join("") + "</div>" +
      '<div class="mem-story" aria-live="polite"></div>';
    this.el.querySelector(".mem-x").onclick = () => this.close();
    const back = this.el.querySelector(".mem-back");
    if (back) back.onclick = () => this.open("origin");
    this.el.querySelector(".mem-rand").onclick = () => this.random();
    this.placed = null;          // ภาพที่อยู่ในกรอบกลางจอ
    this.items = [...this.el.querySelectorAll(".shard")].map(el => ({ el, id: el.dataset.id, x: 0, y: 0, ph: Math.random() * 6.28, sp: 0.35 + Math.random() * 0.35, tilt: 0 }));
    this.items.forEach(it => this.bind(it));
    this.story();                // ใส่เนื้อเรื่องก่อน เพื่อให้รู้ความสูงของพื้นที่ลอย
    this.scatter();
    const cur = this.items.find(it => it.id === this.focus);
    if (cur && list.find(e => e.id === cur.id).owned) this.place(cur.id, true);
    this.onSize = () => { this.scatter(); if (this.placed) this.place(this.placed.id, true); };
    window.addEventListener("resize", this.onSize);
    this.float();
  },

  /* ---------- กระจาย / ลอย ---------- */
  scatter() {
    const f = this.el.querySelector(".mem-field"), W = f.clientWidth, H = f.clientHeight, n = this.items.length;
    const w = G.clamp(Math.round(Math.sqrt(W * H / (n * 2.3))), 84, 158);
    this.el.style.setProperty("--w", w + "px");
    const h = w * 0.93, fr = this.el.querySelector(".mem-frame");
    this.size = { W, H, w, h };
    // แบ่งพื้นที่เป็นช่องแล้วสุ่มเยื้อง เลี่ยงกรอบกลางจอเท่าที่ที่ว่างพอ
    const cols = Math.max(2, Math.round(Math.sqrt(n * 1.6 * W / H))), rows = Math.ceil(n * 1.6 / cols);
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * W / cols, y = (r + 0.5) * H / rows;
      const inFrame = Math.abs(x - W / 2) < (fr.offsetWidth + w) / 2 && Math.abs(y - H / 2) < (fr.offsetHeight + h) / 2;
      cells.push({ x, y, k: (inFrame ? 1 : 0) + Math.random() });
    }
    cells.sort((a, b) => a.k - b.k);
    this.items.forEach((it, i) => {
      const c = cells[i % cells.length];
      it.x = G.clamp(c.x + (Math.random() - 0.5) * w * 0.5, w / 2 + 4, W - w / 2 - 4);
      it.y = G.clamp(c.y + (Math.random() - 0.5) * h * 0.4, h / 2 + 4, H - h / 2 - 4);
      it.tilt = (Math.random() - 0.5) * 18;
      this.draw(it, 0);
    });
  },
  draw(it, t) {
    let { x, y, tilt } = it, k = 1;
    if (it === this.placed && !it.drag) { x = this.size.W / 2; y = this.size.H / 2; tilt = 0; k = Math.min(1.3, this.size.H / this.size.h); }
    else if (!it.drag && !it.hold && !this.calm) {
      const a = t / 1000 * it.sp + it.ph;
      x += Math.sin(a) * 14; y += Math.cos(a * 0.8) * 11; tilt += Math.sin(a * 0.6) * 4;
    }
    it.el.style.transform = "translate3d(" + (x - this.size.w / 2).toFixed(1) + "px," + (y - this.size.h / 2).toFixed(1) + "px,0) rotate(" + tilt.toFixed(1) + "deg) scale(" + k + ")";
  },
  float() {
    this.calm = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = t => {
      if (!this.el || !this.el.isConnected) return (this.raf = 0);
      this.items.forEach(it => { if (!it.el.classList.contains("fly")) this.draw(it, t); });
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  },
  /* เคลื่อนไปตำแหน่งใหม่แบบนุ่มๆ */
  fly(it) {
    it.el.classList.add("fly");
    this.draw(it, performance.now());
    clearTimeout(it.flyT);
    it.flyT = setTimeout(() => it.el.classList.remove("fly"), 460);
  },

  /* ---------- ลาก / แตะ ---------- */
  bind(it) {
    const el = it.el;
    let start = null, moved = false;
    el.onpointerenter = () => { it.hold = true; };
    el.onpointerleave = () => { it.hold = false; };
    el.onpointerdown = e => {
      if (e.button || this.spinning) return;
      const f = this.el.querySelector(".mem-field").getBoundingClientRect(), r = el.getBoundingClientRect();
      start = { px: e.clientX, py: e.clientY, x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
      moved = false;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = e => {
      if (!start) return;
      const dx = e.clientX - start.px, dy = e.clientY - start.py;
      if (!moved && Math.hypot(dx, dy) < 6) return;
      if (!moved) {
        moved = true; it.drag = true;
        el.classList.remove("fly"); el.classList.add("drag");
        if (this.placed === it) this.placed = null;
      }
      it.x = G.clamp(start.x + dx, 0, this.size.W); it.y = G.clamp(start.y + dy, 0, this.size.H); it.tilt = G.clamp(dx / 20, -8, 8);
      this.el.querySelector(".mem-frame").classList.toggle("over", this.overFrame(it));
      this.draw(it, 0);
    };
    el.onpointerup = el.onpointercancel = e => {
      if (!start) return;
      start = null;
      if (!moved) return;
      it.drag = false; el.classList.remove("drag");
      this.el.querySelector(".mem-frame").classList.remove("over");
      if (e.type === "pointerup" && this.overFrame(it)) this.place(it.id);
      else this.items.forEach(o => this.draw(o, performance.now()));
    };
    el.onclick = () => { if (!moved && !this.spinning) this.place(it.id); moved = false; };
  },
  overFrame(it) {
    const fr = this.el.querySelector(".mem-frame");
    return Math.abs(it.x - this.size.W / 2) < fr.offsetWidth / 2 && Math.abs(it.y - this.size.H / 2) < fr.offsetHeight / 2;
  },

  /* วางภาพลงกรอบ (ภาพเดิมลอยกลับที่ของมัน) · ภาพที่ยังล็อกจะอยู่ในกรอบแบบเลือนราง พร้อมวิธีปลด */
  place(id, quiet) {
    const it = this.items.find(x => x.id === id), prev = this.placed;
    // ถ้าปล่อยไว้กลางกรอบ ให้ย้ายที่ประจำออกไปด้านข้าง
    if (prev && prev !== it && this.overFrame(prev)) prev.x = prev.x < this.size.W / 2 ? this.size.w : this.size.W - this.size.w;
    if (this.overFrame(it)) it.x = Math.random() < 0.5 ? this.size.w : this.size.W - this.size.w;
    this.placed = it; this.focus = id;
    if (prev && prev !== it) this.fly(prev);
    this.fly(it);
    this.el.querySelector(".mem-frame").classList.add("full");
    if (!quiet) G.Sfx.play("click");
    this.story();
  },

  /* ---------- สุ่ม: เขย่าภาพให้กระจายใหม่ แล้วไล่แสงผ่านก่อนหยุดที่หนึ่งในความทรงจำที่นึกออก ---------- */
  random() {
    if (this.spinning) return;
    const owned = this.entries().filter(e => e.owned);
    if (!owned.length) return;
    let pool = owned.filter(e => !this.placed || e.id !== this.placed.id);
    if (!pool.length) pool = owned;
    const pick = pool[Math.floor(Math.random() * pool.length)].id;
    this.spinning = true;
    this.placed = null;
    this.el.querySelector(".mem-frame").classList.remove("full");
    this.scatter();
    this.items.forEach(it => this.fly(it));
    let n = this.calm ? 0 : 10;
    const tick = () => {
      this.items.forEach(it => it.el.classList.remove("spin"));
      if (n-- <= 0) { this.spinning = false; return this.place(pick); }
      this.items[Math.floor(Math.random() * this.items.length)].el.classList.add("spin");
      G.Sfx.play("coin");
      this.spinT = setTimeout(tick, 90 + (10 - n) * 10);
    };
    this.spinT = setTimeout(tick, 250);
  },

  story() {
    const e = this.entries().find(x => x.id === this.focus) || this.entries()[0];
    this.focus = e.id;
    this.el.querySelectorAll(".shard").forEach(b => { const on = !!this.placed && b.dataset.id === e.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    const box = this.el.querySelector(".mem-story");
    const sk = e.skill ? "<span>สกิล " + e.skill.name + "</span>" : "";
    const canOpen = e.owned || e.parent;
    box.innerHTML =
      '<div class="mem-text"><h3>' + e.name + "</h3><p>" + (e.owned || e.shop ? e.note : "ภาพยังเลือนราง นึกไม่ออก") + "</p>" +
      '<div class="mem-facts"><span>' + e.perk + "</span>" + sk + (e.owned ? "" : '<span class="how">' + e.how + "</span>") + "</div></div>" +
      (canOpen ? '<button class="mem-go">' + (e.parent ? "นึกต่อ" : "นี่คือฉัน") + "</button>" : e.shop ? '<button class="mem-go alt">ไปที่ร้าน</button>' : "");
    const go = box.querySelector(".mem-go");
    if (go) go.onclick = () => this.choose(e);
  },

  choose(e) {
    const L = G.Lobby, sel = L.sel;
    L.keepName();
    if (e.parent) return this.open("sub", e.id);
    if (!e.owned) { this.close(); sel.shop = true; return L.render(); }
    if (this.kind === "reason") sel.reason = e.id;
    else if (this.kind === "sub") { sel.origin = this.parent; sel.sub = e.id; }
    else { sel.origin = e.id; sel.sub = null; }
    this.close(); L.render();
  }
};
