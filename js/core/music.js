"use strict";
/* เพลงประกอบ: แต่งเองและสังเคราะห์ด้วย Web Audio (ไม่ต้องมีไฟล์) · 5 อารมณ์ menu battle boss event rest
   เกมเลือกเพลงให้เองจากหน้าจอที่อยู่ · ใส่ไฟล์เพลงจริงแทนได้ที่ G.MUSIC_FILES (js/data/sfx.js)
   โน้ตเป็นเลข MIDI · หนึ่งห้อง = 16 ช่อง */
G.Music = {
  vol: 0.45, BOOST: 1.8, now: "", bus: null, gain: null, audio: null, step: 0, next: 0,

  /* chords: คอร์ดห้องละหนึ่ง (โน้ตตัวแรกคือเบส)
     bass / drum / arp: รูปแบบใน 1 ห้อง · lead: ทำนองห้องละ 16 ช่อง (0 = เว้น) */
  TRACKS: {
    menu: { bpm: 72, pad: 0.05, padWave: "triangle",
      chords: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
      bass: "x.......x.......", arp: null,
      lead: ["76...........72.", "77.......76.....", "79...........76.", "74..............", "76.......79.....", "81...........77.", "79.......76.....", "74......71......"], leadWave: "sine", leadVol: 0.09 },
    battle: { bpm: 132, pad: 0.022, padWave: "sawtooth",
      chords: [[38, 57, 62, 65], [34, 58, 62, 65], [36, 55, 60, 64], [33, 57, 61, 64]],
      bass: "x.xxx.x.x.xxx.xo", drum: { k: "x.....x.x.......", s: "....x.......x...", h: "x.x.x.x.x.x.x.xx" }, arp: null,
      lead: ["74..77..81...79.", "77......74..70..", "76..79..84...79.", "81......73..76..", "86...84.81..77..", "82......81..77..", "79..76..72..76..", "81..80..81......"], leadWave: "square", leadVol: 0.045 },
    boss: { bpm: 150, pad: 0.03, padWave: "sawtooth",
      chords: [[40, 55, 59, 64], [41, 57, 60, 65], [40, 55, 59, 64], [39, 54, 57, 63]],
      bass: "xxoxxxoxxxoxxoox", drum: { k: "x..x..x.x..x..x.", s: "....x.......x..x", h: "xxxxxxxxxxxxxxxx" }, arp: "0.1.2.1.0.1.2.1.",
      lead: ["76......75..76..", "77..........81..", "83......79..76..", "78......75......", "88......87..88..", "89......84..81..", "83..79..76..71..", "75..78..81..84.."], leadWave: "sawtooth", leadVol: 0.05 },
    event: { bpm: 90, pad: 0.03, padWave: "triangle",
      chords: [[43, 58, 62, 65], [39, 55, 58, 62], [36, 55, 58, 63], [38, 54, 57, 60]],
      bass: "x.....x...x.....", drum: { h: "..x...x...x...x." }, arp: "0..1..2...1.....",
      lead: ["..........74....", "79......77......", "........75..74..", "72......69......", "..........74....", "77......79..82..", "........79..75..", "74.............."], leadWave: "triangle", leadVol: 0.07 },
    rest: { bpm: 66, pad: 0.055, padWave: "sine",
      chords: [[41, 57, 60, 64], [38, 57, 60, 65], [34, 57, 62, 65], [36, 55, 60, 64]],
      bass: "x...............", arp: "0...1...2...1...",
      lead: ["........72......", "69..............", "....74......72..", "76..............", "........77..76..", "72..............", "....70......69..", "67.............."], leadWave: "sine", leadVol: 0.08 }
  },

  init() {
    try { const v = localStorage.getItem("citydays_music"); if (v !== null) this.vol = Math.max(0, Math.min(1, +v)); } catch (e) {}
    setInterval(() => this.tick(), 100);
  },
  setVol(v) {
    this.vol = v;
    try { localStorage.setItem("citydays_music", String(v)); } catch (e) {}
    if (this.gain) this.gain.gain.value = v * this.BOOST;
    if (this.audio) this.audio.volume = v;
  },

  /* หน้าจอปัจจุบันควรเป็นเพลงไหน ("" = เงียบ) */
  mood() {
    const lb = G.$("lobby");
    if (lb && !lb.hidden) return "menu";
    const S = G.S; if (!S) return "menu";
    if (S.phase === "battle") return G.B && G.B.enemies.some(e => e.boss) ? "boss" : "battle";
    if (S.phase === "event" || S.phase === "prep") return "event";
    if (S.phase === "rest") return "rest";
    return G.Team && G.Team.active && G.Team.d && G.Team.d.status === "playing" ? "rest" : "";   // จบเกม: ปล่อยให้เสียงแพ้/ชนะดังชัดๆ
  },

  tick() {
    const c = G.Sfx.ctx;
    const want = this.vol <= 0 || document.hidden ? "" : this.mood();
    if (want !== this.now) this.change(want);
    if (this.audio) { if (this.audio.paused) this.audio.play().catch(() => {}); return; }
    if (!c || c.state !== "running" || !this.now) return;
    const t = this.TRACKS[this.now], len = 60 / t.bpm / 4;
    if (!this.bus) this.open(c, c.destination);
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.3) { this.playStep(c, this.bus, t, this.step, this.next, len); this.step++; this.next += len; }
  },

  /* เปลี่ยนเพลง: เพลงเก่าค่อยๆ เบาลง เพลงใหม่เริ่มต้นห้องแรก */
  change(name) {
    const c = G.Sfx.ctx;
    if (this.bus) {
      const old = this.bus, master = this.gain;
      old.gain.setTargetAtTime(0, c.currentTime, 0.2);
      setTimeout(() => { old.disconnect(); master.disconnect(); }, 1500);
      this.bus = this.gain = null;
    }
    if (this.audio) { this.audio.pause(); this.audio = null; }
    this.now = name; this.step = 0; this.next = 0;
    const url = name && (G.MUSIC_FILES || {})[name];
    if (url && typeof Audio !== "undefined") { this.audio = new Audio(url); this.audio.loop = true; this.audio.volume = this.vol; }
  },

  /* bus = เฟดตอนเปลี่ยนเพลง, gain = ระดับเสียงที่ผู้เล่นตั้ง */
  open(c, dest) {
    this.gain = c.createGain(); this.gain.gain.value = this.vol * this.BOOST; this.gain.connect(dest);
    this.bus = c.createGain(); this.bus.connect(this.gain);
    this.bus.gain.setValueAtTime(0.0001, c.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(1, c.currentTime + 0.8);
  },

  note(c, out, midi, at, dur, wave, vol, attack, cut) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = wave; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + (attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    if (cut) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = cut; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(out); o.start(at); o.stop(at + dur + 0.05);
  },
  hat(c, out, at, dur, type, freq, vol) {
    if (!this.noiseBuf || this.noiseBuf.sampleRate !== c.sampleRate) {
      this.noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(at, Math.random() * 0.5, dur + 0.02);
  },

  playStep(c, out, t, step, at, len) {
    const i = step % 16, bar = Math.floor(step / 16), ch = t.chords[bar % t.chords.length];
    if (i === 0) ch.slice(1).forEach(n => this.note(c, out, n, at, len * 17, t.padWave, t.pad, len * 4, 1600));
    const b = t.bass[i];
    if (b !== ".") this.note(c, out, ch[0] + (b === "o" ? 12 : 0), at, len * (t.drum && t.drum.k ? 1.8 : 7), "triangle", 0.16);
    if (t.arp && t.arp[i] !== ".") this.note(c, out, ch[1 + +t.arp[i]] + 12, at, len * 3, "triangle", 0.035);
    const line = t.lead[bar % t.lead.length], two = line.substr(i, 2);
    if (/^\d\d$/.test(two) && !/\d/.test(line[i - 1] || ".")) this.note(c, out, +two, at, len * 4, t.leadWave, t.leadVol, 0.02, 3200);
    const d = t.drum || {};
    if (d.k && d.k[i] === "x") this.note(c, out, 33, at, 0.14, "sine", 0.3, 0.004);
    if (d.s && d.s[i] === "x") this.hat(c, out, at, 0.13, "bandpass", 1800, 0.16);
    if (d.h && d.h[i] === "x") this.hat(c, out, at, 0.04, "highpass", 7000, 0.05);
  }
};
