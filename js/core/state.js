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
