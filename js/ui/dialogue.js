"use strict";
/* ฉากสนทนาด้วย Talking Sprite (บทพูดอยู่ใน js/data/dialogues.js)
   G.Dialogue.play(scene, done)
     scene = { lines, cast: { p:{name,title,art}, n:{...}, e2:{...} }, bg, place }
     lines = ["p:ข้อความ", "n:ข้อความ", "-:คำบรรยาย", { choice: [{ say, then: [...] }] }]
   แตะจอ / Space / Enter = ไปต่อ · AUTO = เล่นเอง · SKIP = ข้ามทั้งฉาก */
G.Dialogue = {
  root: null, queue: [], scene: null, done: null, timer: 0, wait: 0, full: "", shown: 0, choosing: false, auto: false,

  get open() { return !!this.root; },

  play(scene, done) {
    this.close();
    if (!G.Settings.talk || !scene || !scene.lines.length) { if (done) done(); return; }
    this.scene = scene; this.queue = scene.lines.slice(); this.done = done || null;
    const root = this.root = document.createElement("div");
    root.id = "talk";
    root.innerHTML =
      '<div class="tk-bg"></div><div class="tk-place"></div><div class="tk-cast"></div>' +
      '<div class="tk-choices" hidden></div>' +
      '<div class="tk-box"><div class="tk-name"><small></small><b></b></div><p class="tk-text" aria-live="polite"></p><i class="tk-next"></i></div>' +
      '<button type="button" class="tk-btn tk-auto" aria-pressed="false">AUTO</button><button type="button" class="tk-btn tk-skip">SKIP ≫</button>';
    root.querySelector(".tk-bg").style.backgroundImage = 'url("' + (scene.bg || "assets/bg/alley.png") + '")';
    root.querySelector(".tk-place").textContent = scene.place ? "สถานที่: " + scene.place : "";
    this.buildCast();
    root.onclick = e => { if (!e.target.closest("button")) this.advance(); };
    root.querySelector(".tk-skip").onclick = () => this.finish();
    const ab = root.querySelector(".tk-auto");
    ab.setAttribute("aria-pressed", this.auto);
    ab.onclick = () => { this.auto = !this.auto; ab.setAttribute("aria-pressed", this.auto); if (this.auto && !this.typing()) this.advance(); };
    G.$("game").appendChild(root);
    this.onKey = e => {
      if (e.key === "Escape") { e.preventDefault(); return this.finish(); }
      if ((e.key === " " || e.key === "Enter") && !e.target.closest("button")) { e.preventDefault(); this.advance(); }
    };
    document.addEventListener("keydown", this.onKey);
    this.advance();
  },

  /* ตัวละครบนฉาก: ผู้เล่นอยู่ซ้าย คู่สนทนาอยู่ขวา คนที่สองอยู่กลางค่อนขวา */
  buildCast() {
    const box = this.root.querySelector(".tk-cast");
    Object.keys(this.scene.cast).forEach(k => {
      const c = this.scene.cast[k], fig = document.createElement("div");
      fig.className = "tk-fig tk-" + k + (c.art.cls ? " " + c.art.cls : "");
      const img = document.createElement("img");
      img.alt = c.name; img.src = c.art.src;
      if (c.art.fallback) img.onerror = () => { img.onerror = null; fig.classList.add(c.art.fallback.cls); img.src = c.art.fallback.src; };
      fig.appendChild(img); box.appendChild(fig);
    });
  },

  typing() { return this.shown < this.full.length; },

  advance() {
    if (!this.root || this.choosing) return;
    clearTimeout(this.wait);
    if (this.typing()) { this.shown = this.full.length; return this.paint(); }
    const line = this.queue.shift();
    if (line === undefined) return this.finish();
    if (line.choice) return this.choose(line.choice);
    const at = line.indexOf(":"), who = line.slice(0, at), c = this.scene.cast[who];
    this.say(who, c, line.slice(at + 1));
  },

  say(who, c, text) {
    const r = this.root, name = r.querySelector(".tk-name");
    name.hidden = !c;
    if (c) { name.querySelector("small").textContent = c.title || ""; name.querySelector("b").textContent = c.name; }
    r.querySelector(".tk-box").classList.toggle("narr", !c);
    r.querySelectorAll(".tk-fig").forEach(f => f.classList.toggle("on", f.classList.contains("tk-" + who)));
    G.log((c ? c.name + ": " : "") + text);
    this.full = text; this.shown = 0;
    clearInterval(this.timer);
    this.timer = setInterval(() => { this.shown = Math.min(this.full.length, this.shown + 2); this.paint(); }, 28);
    this.paint();
  },

  paint() {
    if (!this.root) return;
    this.root.querySelector(".tk-text").textContent = this.full.slice(0, this.shown);
    const end = !this.typing();
    this.root.querySelector(".tk-next").classList.toggle("on", end);
    if (end) {
      clearInterval(this.timer);
      clearTimeout(this.wait);
      if (this.auto) this.wait = setTimeout(() => this.advance(), 1100 + this.full.length * 35);
    }
  },

  choose(list) {
    this.choosing = true;
    const box = this.root.querySelector(".tk-choices");
    box.hidden = false; box.innerHTML = "";
    list.forEach(o => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = o.say;
      b.onclick = e => {
        e.stopPropagation();
        box.hidden = true; this.choosing = false;
        this.queue = [o.act ? "-:คุณ" + o.say : "p:" + o.say].concat(o.then || [], this.queue);
        this.advance();
      };
      box.appendChild(b);
    });
  },

  finish() {
    const done = this.done;
    this.close();
    if (done) done();
  },

  /* ปิดทิ้งโดยไม่เรียก done (เช่น กลับลอบบี้) */
  close() {
    clearInterval(this.timer); clearTimeout(this.wait);
    if (this.onKey) document.removeEventListener("keydown", this.onKey);
    if (this.root) this.root.remove();
    this.root = this.onKey = this.done = this.scene = null;
    this.queue = []; this.full = ""; this.shown = 0; this.choosing = false;
  }
};
