"use strict";
/* สถานะเกม + เซฟ/โหลด */
G.S = null;            // สถานะผู้เล่น/เกม (ถูกเซฟ)
G.B = null;            // สถานะการต่อสู้ปัจจุบัน (ไม่เซฟ)
G.usedEvents = [];

/* ตั้งค่าผู้เล่น (ไม่เกี่ยวกับเซฟเกม) */
G.Settings = { anim: true };

G.newGame = () => ({
  wave: 1, phase: "battle",
  level: 1, xp: 0, points: 0,
  stats: { str: 0, dex: 0, con: 0, int: 0, fth: 0, lck: 0 },
  hp: 50, sp: 0, ahn: 30, energy: 0, restLeft: G.CONFIG.RESTS_PER_WAVE,
  inv: { bandage: 1 },
  equip: { helmet: null, chest: null, legs: null, boots: null, weapon: "simple_sword", charm1: null, charm2: null, charm3: null }
});

G.Save = {
  save() { try { localStorage.setItem(G.CONFIG.SAVE_KEY, JSON.stringify(G.S)); } catch (e) {} },
  load() { try { const r = localStorage.getItem(G.CONFIG.SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
  clear() { try { localStorage.removeItem(G.CONFIG.SAVE_KEY); } catch (e) {} }
};

/* รูปประจำตัวผู้เล่น (เก็บในเครื่องผู้เล่นเท่านั้น ไม่เกี่ยวกับเซฟเกม) — ใช้เป็นหน้าลูกบอล */
G.Avatar = {
  KEY: "citydays_avatar", img: undefined,
  number() { return 1; },                       // ลำดับหมายเลขของผู้เล่นในทีม (ตอนนี้ทีมมีคนเดียว = 1)
  get() {
    if (this.img === undefined) { try { this.img = localStorage.getItem(this.KEY) || null; } catch (e) { this.img = null; } }
    return this.img;
  },
  set(dataUrl) { this.img = dataUrl; try { localStorage.setItem(this.KEY, dataUrl); } catch (e) {} },
  clear() { this.img = null; try { localStorage.removeItem(this.KEY); } catch (e) {} },
  /* ย่อรูปเป็นสี่เหลี่ยมจัตุรัส 192px (ครอปกลางภาพ) แล้วบันทึก */
  fromFile(file, done) {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas"), N = 192; c.width = c.height = N;
        const m = Math.min(im.width, im.height);
        c.getContext("2d").drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, N, N);
        this.set(c.toDataURL("image/jpeg", 0.85)); done(true);
      };
      im.onerror = () => done(false);
      im.src = fr.result;
    };
    fr.onerror = () => done(false);
    fr.readAsDataURL(file);
  }
};

/* เงินสะสมข้ามรอบเล่น (ใช้ซื้อประวัติการทำงาน/อัปเกรดถาวรในหน้า Lobby) — เก็บแยกจากเซฟเกม */
G.Meta = {
  KEY: "citydays_meta", d: null,
  load() {
    if (this.d) return this.d;
    let d = null;
    try { d = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) {}
    if (!d || typeof d.ahn !== "number") d = { ahn: 100, jobs: [], perks: [], runs: 0, best: 0 };   // เงินสมทบแรกเข้า 100
    d.jobs = d.jobs || []; d.perks = d.perks || [];
    return (this.d = d);
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.d)); } catch (e) {} },
  ahn() { return this.load().ahn; },
  hasJob(j) { return !j.cost || this.load().jobs.includes(j.id); },
  hasPerk(id) { return this.load().perks.includes(id); },
  buyJob(j) { const d = this.load(); if (this.hasJob(j) || d.ahn < j.cost) return false; d.ahn -= j.cost; d.jobs.push(j.id); this.save(); return true; },
  buyPerk(p) { const d = this.load(); if (this.hasPerk(p.id) || d.ahn < p.cost) return false; d.ahn -= p.cost; d.perks.push(p.id); this.save(); return true; },
  /* จ่ายเงินตอบแทนเมื่อจบรอบเล่น คืนค่ารายการที่ได้ */
  payout(S, won) {
    const d = this.load();
    const parts = [["ผ่านมาถึงเวฟ " + S.wave, S.wave * 8]];
    if (S.wave >= 5) parts.push(["ผ่านบอสเวฟ 5", 25]);
    if (won) parts.push(["รอดครบ 10 เวฟ", 120]);
    if (S.ahn >= 4) parts.push(["เก็บเงินที่เหลือ 25%", Math.floor(S.ahn / 4)]);
    const total = parts.reduce((a, p) => a + p[1], 0);
    d.ahn += total; d.runs++; d.best = Math.max(d.best || 0, S.wave); this.save();
    return { parts, total };
  }
};
