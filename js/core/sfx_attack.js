"use strict";
/* เสียงโจมตีสังเคราะห์เพิ่มเติม: เสียงง้าง (swing_*) เสียงกระทบตามอาวุธ (w_*) และเสียงประกอบ
   สุ่มระดับเสียงเล็กน้อยทุกครั้ง ฟังซ้ำแล้วไม่จำเจ · ใส่ไฟล์เสียงจริงแทนได้ที่ js/data/sfx.js ด้วยชื่อเดียวกัน */
(function () {
  const S = G.Sfx;
  const j = f => f * (0.9 + Math.random() * 0.2);
  /* เสียงลมหวด: นอยส์ผ่านฟิลเตอร์ที่กวาดความถี่ ค่อยๆ ดังแล้วหาย */
  S.whoosh = function (from, to, dur, vol, at) {
    const c = this.ctx, t = c.currentTime + (at || 0), n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.6;
    f.frequency.setValueAtTime(j(from), t); f.frequency.exponentialRampToValueAtTime(j(to), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol * this.vol, 0.0002), t + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(t);
  };
  /* เสียงโลหะกังวาน */
  S.ring = function (base, dur, vol, at) { [1, 2.76, 5.4].forEach((m, i) => this.tone(j(base) * m, dur / (i + 1), { type: "triangle", vol: vol / (i + 1), at })); };
  S.thud = function (f, dur, vol, at) { this.tone(j(f), dur, { to: f * 0.35, vol, at }); this.noise(dur * 0.6, { freq: j(f * 5), vol: vol * 0.6, at }); };

  Object.assign(S.synth, {
    swing_sword()  { this.whoosh(700, 3200, 0.16, 0.5); },
    swing_knife()  { this.whoosh(2200, 5200, 0.08, 0.4); this.whoosh(2600, 6000, 0.08, 0.35, 0.06); },
    swing_club()   { this.whoosh(180, 900, 0.22, 0.6); },
    swing_spear()  { this.whoosh(500, 4200, 0.14, 0.5); },
    swing_fist()   { this.whoosh(400, 1500, 0.09, 0.45); },
    swing_shield() { this.whoosh(250, 1200, 0.18, 0.55); },
    swing_slash()  { this.whoosh(600, 2600, 0.15, 0.4); },
    swing_pierce() { this.whoosh(900, 3800, 0.11, 0.4); },
    swing_blunt()  { this.whoosh(200, 800, 0.2, 0.45); },

    w_sword()  { this.ring(1150, 0.28, 0.12); this.noise(0.1, { filter: "highpass", freq: j(4200), vol: 0.3 }); },
    w_knife()  { [0, 0.055, 0.11].forEach(at => this.noise(0.05, { filter: "highpass", freq: j(5000), vol: 0.35, at })); this.ring(2300, 0.1, 0.07, 0.11); },
    w_club()   { this.thud(95, 0.34, 0.65); this.noise(0.12, { filter: "bandpass", freq: j(1400), vol: 0.35, at: 0.03 }); },
    w_spear()  { this.tone(j(1700), 0.09, { type: "sawtooth", to: 300, vol: 0.18 }); this.thud(170, 0.16, 0.35, 0.04); },
    w_fist()   { [0, 0.065, 0.13].forEach((at, i) => this.thud(150 + i * 25, 0.1, 0.45, at)); },
    w_shield() { this.ring(420, 0.4, 0.2); this.thud(110, 0.22, 0.45); },

    crit()   { this.thud(70, 0.45, 0.7); this.ring(1500, 0.45, 0.14, 0.02); this.noise(0.25, { filter: "highpass", freq: 2000, vol: 0.3 }); },
    clash()  { this.ring(820, 0.45, 0.2); this.ring(1230, 0.35, 0.12, 0.03); this.noise(0.2, { filter: "highpass", freq: 3000, vol: 0.35 }); },
    spark()  { this.ring(1900, 0.18, 0.12); this.noise(0.08, { filter: "highpass", freq: j(4500), vol: 0.3 }); },
    guard()  { this.ring(520, 0.22, 0.16); this.noise(0.08, { filter: "bandpass", freq: 900, vol: 0.3 }); },
    block()  { this.ring(640, 0.3, 0.2); this.thud(160, 0.12, 0.3); },
    zap()    { for (let i = 0; i < 4; i++) this.tone(j(1800 - i * 250), 0.045, { type: "sawtooth", to: 300, vol: 0.12, at: i * 0.035 }); this.noise(0.14, { filter: "highpass", freq: 5000, vol: 0.2 }); },
    bleed()  { this.noise(0.12, { freq: j(900), to: 200, vol: 0.3 }); },
    down()   { this.tone(240, 0.5, { type: "sawtooth", to: 50, vol: 0.22 }); this.thud(75, 0.3, 0.55, 0.16); this.noise(0.25, { freq: 350, vol: 0.3, at: 0.16 }); }
  });
})();
