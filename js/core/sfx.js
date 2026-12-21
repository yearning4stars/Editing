"use strict";
/* ระบบเสียงเอฟเฟค: สังเคราะห์ด้วย Web Audio (ไม่ต้องมีไฟล์เสียง)
   ถ้ามีไฟล์ใน G.SFX_FILES (js/data/sfx.js) จะเล่นไฟล์นั้นแทน
   ใช้งาน: G.Sfx.play("hit_blunt") */
G.Sfx = {
  vol: 0.7, ctx: null, files: {},

  init() {
    try { const v = localStorage.getItem("citydays_vol"); if (v !== null) this.vol = Math.max(0, Math.min(1, +v)); } catch (e) {}
  },
  setVol(v) { this.vol = v; try { localStorage.setItem("citydays_vol", String(v)); } catch (e) {} },

  /* ต้องเรียกหลังผู้ใช้กดอะไรสักอย่าง (ข้อกำหนดของเบราว์เซอร์) */
  unlock() {
    if (!this.ctx) {
      const AC = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
  },

  play(name, delay) {
    if (delay) return setTimeout(() => this.play(name), delay);
    if (this.vol <= 0) return;
    const url = (G.SFX_FILES || {})[name];
    if (url && typeof Audio !== "undefined") {
      try { const a = this.files[name] || (this.files[name] = new Audio(url)); const c = a.cloneNode(); c.volume = this.vol; c.play().catch(() => {}); return; } catch (e) {}
    }
    this.unlock();
    if (!this.ctx || this.ctx.state !== "running") return;
    const f = this.synth[name]; if (f) { try { f.call(this); } catch (e) {} }
  },

  /* ---------- ตัวช่วยสังเคราะห์เสียง ---------- */
  tone(freq, dur, o) {
    o = o || {};
    const c = this.ctx, t = c.currentTime + (o.at || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = (o.vol == null ? 0.3 : o.vol) * this.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(t); osc.stop(t + dur + 0.05);
  },
  noise(dur, o) {
    o = o || {};
    const c = this.ctx, t = c.currentTime + (o.at || 0);
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = o.filter || "lowpass";
    flt.frequency.setValueAtTime(o.freq || 1200, t);
    if (o.to) flt.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const g = c.createGain(), v = (o.vol == null ? 0.4 : o.vol) * this.vol;
    g.gain.setValueAtTime(Math.max(v, 0.0002), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(c.destination);
    src.start(t);
  },

  synth: {
    click()   { this.tone(520, 0.06, { type: "square", vol: 0.1 }); },
    coin()    { this.tone(1500, 0.07, { type: "triangle", vol: 0.2 }); this.tone(2100, 0.09, { type: "triangle", vol: 0.15, at: 0.05 }); },
    clash()   { this.noise(0.25, { filter: "highpass", freq: 2500, vol: 0.35 }); this.tone(900, 0.3, { type: "sawtooth", to: 300, vol: 0.18 }); this.tone(1350, 0.25, { type: "square", to: 450, vol: 0.1 }); },
    clash_win()  { this.tone(440, 0.12, { type: "square", vol: 0.18 }); this.tone(660, 0.2, { type: "square", vol: 0.18, at: 0.1 }); },
    clash_lose() { this.tone(330, 0.15, { type: "sawtooth", to: 200, vol: 0.2 }); this.tone(200, 0.25, { type: "sawtooth", to: 110, vol: 0.2, at: 0.12 }); },
    hit_slash()  { this.noise(0.18, { filter: "highpass", freq: 3000, to: 800, vol: 0.45 }); this.tone(700, 0.1, { type: "sawtooth", to: 200, vol: 0.12 }); },
    hit_pierce() { this.noise(0.1, { filter: "bandpass", freq: 2200, vol: 0.4 }); this.tone(1100, 0.08, { type: "square", to: 400, vol: 0.15 }); },
    hit_blunt()  { this.tone(130, 0.22, { type: "sine", to: 45, vol: 0.55 }); this.noise(0.15, { freq: 500, vol: 0.4 }); },
    crit()    { this.tone(900, 0.25, { type: "square", to: 1800, vol: 0.15 }); this.noise(0.2, { filter: "highpass", freq: 2000, vol: 0.3 }); },
    dodge()   { this.noise(0.22, { filter: "bandpass", freq: 600, to: 3000, vol: 0.25 }); },
    heal()    { [523, 659, 784].forEach((f, i) => this.tone(f, 0.28, { type: "sine", vol: 0.2, at: i * 0.09 })); },
    down()    { this.tone(260, 0.5, { type: "sawtooth", to: 60, vol: 0.25 }); this.noise(0.3, { freq: 400, vol: 0.25 }); },
    hurt_p()  { this.tone(200, 0.2, { type: "sawtooth", to: 90, vol: 0.28 }); },
    victory() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.3, { type: "triangle", vol: 0.22, at: i * 0.13 })); },
    defeat()  { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.5, { type: "sawtooth", vol: 0.18, at: i * 0.25 })); },
    levelup() { [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, { type: "square", vol: 0.14, at: i * 0.08 })); },
    pass()    { this.tone(660, 0.14, { type: "triangle", vol: 0.25 }); this.tone(990, 0.3, { type: "triangle", vol: 0.25, at: 0.12 }); },
    fail()    { this.tone(300, 0.2, { type: "square", to: 220, vol: 0.18 }); this.tone(200, 0.35, { type: "square", to: 140, vol: 0.18, at: 0.18 }); },
    buy()     { this.tone(1200, 0.08, { type: "triangle", vol: 0.22 }); this.tone(1600, 0.16, { type: "triangle", vol: 0.22, at: 0.07 }); },
    craft()   { for (let i = 0; i < 3; i++) { this.tone(900 + i * 80, 0.07, { type: "square", vol: 0.16, at: i * 0.13 }); this.noise(0.06, { filter: "highpass", freq: 3000, vol: 0.2, at: i * 0.13 }); } },
    stamp()   { this.tone(90, 0.3, { type: "sine", to: 40, vol: 0.6 }); this.noise(0.12, { freq: 800, vol: 0.4 }); }
  }
};
G.Sfx.init();
