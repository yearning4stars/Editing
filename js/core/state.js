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
