"use strict";
/* CITY DAYS — fan game (turn-based, 10 waves). Each wave = Battle -> Event -> Rest. */

const MAX_WAVE = 10;
const SAVE_KEY = "citydays_save_v1";

const SKILLS = [
  { id: "slash",  name: "ฟัน",  type: "slash",  base: 4, coins: 2, cp: 3, desc: "2 เหรียญ" },
  { id: "pierce", name: "แทง",  type: "pierce", base: 3, coins: 3, cp: 2, desc: "3 เหรียญ" },
  { id: "blunt",  name: "ทุบ",  type: "blunt",  base: 6, coins: 1, cp: 7, desc: "1 เหรียญหนัก" }
];
const TYPE_TH = { slash: "ฟัน", pierce: "แทง", blunt: "ทุบ" };

/* ---------- Enemies (generic City threats) ---------- */
const ENEMIES = [
  { name: "นักเลงตรอกหลัง", tier: 1, hp: 30, atk: 5, res: { slash: 1, pierce: 1, blunt: 1.25 }, flavor: "ขวางทางด้วยท่อนเหล็ก" },
  { name: "หมาล่าของซินดิเคต", tier: 1, hp: 26, atk: 6, res: { slash: 1.25, pierce: 1, blunt: 0.75 }, flavor: "ขนไหม้เกรียมและตาแดงก่ำ" },
  { name: "ฟิกเซอร์ฟรีแลนซ์", tier: 2, hp: 42, atk: 7, res: { slash: 0.75, pierce: 1.25, blunt: 1 }, flavor: "รับงานเก็บหัวเพื่อค่าเช่า" },
  { name: "สัตว์ประหลาดดิสทอร์ชัน", tier: 2, hp: 50, atk: 8, res: { slash: 1.25, pierce: 0.75, blunt: 1 }, flavor: "ร่างบิดเบี้ยวจากแสงที่ผิดเพี้ยน" },
  { name: "หน่วยเก็บหนี้ (กลุ่มเถื่อน)", tier: 3, hp: 60, atk: 10, res: { slash: 1, pierce: 1, blunt: 1.5 }, flavor: "ใส่เกราะหนา เดินเป็นแถว" },
  { name: "ร่างลอกเลียนโลหะ", tier: 3, hp: 66, atk: 11, res: { slash: 0.5, pierce: 1.5, blunt: 1.25 }, flavor: "เสียงเหล็กขูดดังไปทั้งซอย" }
];
const BOSSES = {
  5:  { name: "เจ้าของซอย 'หัวตะปู'", hp: 110, atk: 12, res: { slash: 1, pierce: 1.25, blunt: 0.75 }, flavor: "ผู้ปกครองย่านเล็กๆ ที่ไม่ยอมใครง่ายๆ", boss: true },
  10: { name: "เงาอาฆาตแห่งเมือง", hp: 190, atk: 16, res: { slash: 1.25, pierce: 1, blunt: 1 }, flavor: "สิ่งที่เมืองสร้างขึ้นจากความอาฆาตของคนนับพัน", boss: true }
};

/* ---------- Events ---------- */
const EVENTS = [
  {
    title: "พ่อค้าเร่ริมถนน",
    text: "ชายใส่หน้ากากเสนอ 'ยาชูกำลังสูตรลับ' ราคาไม่แพง กลิ่นมันแปลกๆ",
    choices: [
      { label: "ซื้อ (−25 Ahn)", run: s => {
          if (s.ahn < 25) return ["เงินไม่พอ เขาโบกมือไล่", "bad"];
          s.ahn -= 25;
          if (Math.random() < 0.6) { heal(s, 25); return ["ยาออกฤทธิ์ดี! HP +25", "good"]; }
          dmg(s, 8); return ["ท้องไส้ปั่นป่วน HP −8", "bad"];
      } },
      { label: "เดินผ่าน", run: s => ["คุณเดินจากไปเงียบๆ", "info"] }
    ]
  },
  {
    title: "เด็กหลงทางในซอย",
    text: "เด็กคนหนึ่งร้องไห้อยู่ข้างถังขยะ ในเมืองนี้ความใจดีมักมีราคา",
    choices: [
      { label: "พาไปส่ง", run: s => {
          if (Math.random() < 0.7) { s.ahn += 30; sanity(s, 8); return ["ผู้ปกครองขอบคุณและให้เงิน Ahn +30, Sanity +8", "good"]; }
          dmg(s, 10); return ["มันเป็นกับดักของแก๊งข้างทาง HP −10", "bad"];
      } },
      { label: "ไม่ยุ่ง", run: s => { sanity(s, -5); return ["คุณเลือกไม่ยุ่ง ใจแอบหนักอึ้ง Sanity −5", "bad"]; } }
    ]
  },
  {
    title: "ป้ายประกาศรับงาน",
    text: "ป้ายติดผนังเขียนว่า 'ต้องการคนคุ้มกันสินค้า จ่ายสด'",
    choices: [
      { label: "รับงาน", run: s => {
          if (Math.random() < 0.65) { s.ahn += 55; return ["งานเรียบร้อย Ahn +55", "good"]; }
          dmg(s, 12); s.ahn += 20; return ["ถูกซุ่มโจมตีระหว่างทาง HP −12 แต่ได้ค่าจ้างบางส่วน Ahn +20", "bad"];
      } },
      { label: "ข้าม", run: s => ["งานไม่ใช่ทางของคุณวันนี้", "info"] }
    ]
  },
  {
    title: "ร้านขายอาวุธมือสอง",
    text: "เจ้าของร้านขาเป๋ ยื่นมีดสนิมกับถุงมือหนังให้ดู",
    choices: [
      { label: "ซื้อมีด (−40 Ahn, พลังโจมตี +1)", run: s => {
          if (s.ahn < 40) return ["เงินไม่พอ", "bad"];
          s.ahn -= 40; s.atk += 1; return ["พลังโจมตี +1", "good"];
      } },
      { label: "ซื้อถุงมือ (−40 Ahn, เกราะ +1)", run: s => {
          if (s.ahn < 40) return ["เงินไม่พอ", "bad"];
          s.ahn -= 40; s.def += 1; return ["เกราะ +1", "good"];
      } },
      { label: "ไม่ซื้อ", run: s => ["คุณแค่ดูเฉยๆ", "info"] }
    ]
  },
  {
    title: "แสงประหลาดบนท้องฟ้า",
    text: "แสงสีแปลกพาดผ่านระหว่างตึก มีคนเดินเข้าไปหามันเหมือนต้องมนต์",
    choices: [
      { label: "มองตรงๆ", run: s => {
          if (Math.random() < 0.5) { sanity(s, 15); return ["กลับรู้สึกสงบอย่างบอกไม่ถูก Sanity +15", "good"]; }
          sanity(s, -18); return ["หัวคุณแทบแตก Sanity −18", "bad"];
      } },
      { label: "หลับตาเดินหนี", run: s => ["ปลอดภัยดี", "info"] }
    ]
  },
  {
    title: "ร้านบะหมี่ข้างทาง",
    text: "ลุงเจ้าของร้านถามว่าหิวไหม กลิ่นน้ำซุปหอมมาก",
    choices: [
      { label: "สั่งชาม (−15 Ahn)", run: s => {
          if (s.ahn < 15) return ["เงินไม่พอ ลุงให้น้ำซุปแทน Sanity +3", "info"];
          s.ahn -= 15; heal(s, 15); sanity(s, 10); return ["อิ่มท้อง HP +15, Sanity +10", "good"];
      } },
      { label: "ปฏิเสธ", run: s => ["ท้องร้องแต่ไปต่อ", "info"] }
    ]
  },
  {
    title: "ถูกไถเงิน",
    text: "เด็กวัยรุ่นสามคนเข้ามาล้อม 'ฝากเงินหน่อยสิ'",
    choices: [
      { label: "จ่ายให้ (−30 Ahn)", run: s => {
          const p = Math.min(30, s.ahn); s.ahn -= p; return ["จ่ายไป " + p + " Ahn ได้ทางผ่าน", "bad"];
      } },
      { label: "ขู่กลับ", run: s => {
          if (Math.random() < 0.5) { s.ahn += 15; sanity(s, 6); return ["พวกมันกลัวหนีไป เก็บเงินที่ทำหล่นได้ Ahn +15, Sanity +6", "good"]; }
          dmg(s, 9); return ["โดนรุมก่อนหนีได้ HP −9", "bad"];
      } }
    ]
  },
  {
    title: "ห้องสมุดร้าง",
    text: "หนังสือเก่าครึ่งหนึ่งไหม้ไปแล้ว มีเล่มหนึ่งเขียนวิธีฝึกร่างกายไว้",
    choices: [
      { label: "อ่านและฝึกตาม", run: s => {
          if (Math.random() < 0.55) { s.maxHp += 8; heal(s, 8); return ["ร่างกายแข็งแรงขึ้น HP สูงสุด +8", "good"]; }
          sanity(s, -10); return ["ตัวอักษรเลื้อยไปมาจนมึนหัว Sanity −10", "bad"];
      } },
      { label: "เก็บไว้ขาย (+20 Ahn)", run: s => { s.ahn += 20; return ["ขายต่อได้ Ahn +20", "good"]; } }
    ]
  }
];

/* ---------- State ---------- */
let S = null;       // player/game state
let B = null;       // battle state (not saved mid-battle)
let usedEvents = [];

function newGame() {
  return { wave: 1, phase: "battle", hp: 60, maxHp: 60, sp: 0, ahn: 30, atk: 0, def: 0, restLeft: 2, log: [] };
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  try { const r = localStorage.getItem(SAVE_KEY); if (r) return JSON.parse(r); } catch (e) {}
  return null;
}

/* ---------- Helpers ---------- */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function heal(s, n) { s.hp = clamp(s.hp + n, 0, s.maxHp); }
function dmg(s, n) { s.hp = clamp(s.hp - n, 0, s.maxHp); }
function sanity(s, n) { s.sp = clamp(s.sp + n, -45, 45); }
function log(t, cls) {
  const p = document.createElement("p"); p.textContent = t; if (cls) p.className = "l-" + cls;
  $("log").appendChild(p); $("logbox").scrollTop = $("logbox").scrollHeight;
}
function headChance() { return clamp(0.5 + S.sp / 100, 0.05, 0.95); }

/* ---------- Render ---------- */
function renderTop() {
  $("waveText").textContent = "เวฟ " + S.wave + " / " + MAX_WAVE;
  ["battle", "event", "rest"].forEach(p => $("ph-" + p).classList.toggle("on", S.phase === p));
  const hpPct = Math.round(S.hp / S.maxHp * 100);
  $("stats").innerHTML =
    '<div class="stat">HP<b>' + S.hp + " / " + S.maxHp + '</b><div class="bar hp"><i style="width:' + hpPct + '%"></i></div></div>' +
    '<div class="stat">Sanity<b>' + S.sp + '</b><small>โอกาสหัว ' + Math.round(headChance() * 100) + '%</small></div>' +
    '<div class="stat">Ahn<b>' + S.ahn + "</b></div>" +
    '<div class="stat">พลังโจมตี<b>+' + S.atk + "</b></div>" +
    '<div class="stat">เกราะ<b>+' + S.def + "</b></div>";
}
function clearMain() { $("main").innerHTML = ""; }

/* ---------- ภาพประกอบ ---------- */
const ENEMY_SPRITE = {
  "นักเลงตรอกหลัง": "thug", "หมาล่าของซินดิเคต": "hound", "ฟิกเซอร์ฟรีแลนซ์": "freelancer",
  "สัตว์ประหลาดดิสทอร์ชัน": "distortion", "หน่วยเก็บหนี้ (กลุ่มเถื่อน)": "collector", "ร่างลอกเลียนโลหะ": "mimic",
  "เจ้าของซอย 'หัวตะปู'": "boss5", "เงาอาฆาตแห่งเมือง": "boss10"
};
const EVENT_NPC = ["vendor", "child", "signboard", "shopkeeper", "light", "shopkeeper", "gang", "books"];
let lastShop = "home";
/* ใช้ PNG ที่ assets/chars/<id>.png หรือ assets/shops/<id>.png ถ้ามี ไม่งั้นใช้ SVG สำรอง */
function art(id, folder) {
  const key = folder === "shops" ? "shop_" + id : id;
  return '<img src="assets/' + folder + "/" + id + '.png" alt="" onerror="this.outerHTML=window.SPRITES[\'' + key + '\']||\'\'">';
}
function stage(o) {
  let h = '<div class="stage bg-alley' + (o.dim ? " dim" : "") + '">';
  if (o.shop) h += '<div class="shopbox">' + art(o.shop, "shops") + "</div>";
  if (o.left) h += '<div class="fig left">' + art(o.left, "chars") + "</div>";
  if (o.right) h += '<div class="fig right' + (o.big ? " big" : "") + '">' + art(o.right, "chars") + "</div>";
  if (o.caption) h += '<div class="caption">' + o.caption + "</div>";
  return h + "</div>";
}
function el(html) { const d = document.createElement("div"); d.innerHTML = html; return d; }
function addBtn(parent, label, sub, fn, disabled) {
  const b = document.createElement("button");
  b.innerHTML = label + (sub ? "<small>" + sub + "</small>" : "");
  b.disabled = !!disabled; b.onclick = fn; parent.appendChild(b); return b;
}

/* ---------- Phase 1: Battle ---------- */
function startBattle() {
  S.phase = "battle";
  const boss = BOSSES[S.wave];
  const tier = S.wave <= 3 ? 1 : S.wave <= 7 ? 2 : 3;
  const pool = ENEMIES.filter(e => e.tier <= tier && e.tier >= Math.max(1, tier - 1));
  const base = boss || pool[rnd(0, pool.length - 1)];
  const scale = 1 + 0.12 * (S.wave - 1);
  B = {
    e: base,
    hp: Math.round(base.hp * (boss ? 1 : scale)),
    maxHp: Math.round(base.hp * (boss ? 1 : scale)),
    atk: Math.round(base.atk * (boss ? 1 : 1 + 0.06 * (S.wave - 1))),
    intent: null, panicked: false, over: false
  };
  rollIntent();
  log("— เวฟ " + S.wave + ": พบ " + base.name + " —", "gold");
  log(base.flavor, "info");
  renderBattle();
}
function rollIntent() {
  const heavy = Math.random() < 0.25;
  B.intent = { heavy: heavy, dmg: Math.round(B.atk * (heavy ? 1.6 : 1)) };
}
function renderBattle() {
  renderTop(); clearMain();
  const m = $("main");
  const e = B.e;
  m.appendChild(el(stage({ left: "player", right: ENEMY_SPRITE[e.name], big: !!e.boss, caption: "ซอยหลังเมือง · เวฟ " + S.wave })));
  const wk = Object.keys(e.res).map(k => TYPE_TH[k] + " ×" + e.res[k]).join(" · ");
  m.appendChild(el(
    "<h2>⚔ ต่อสู้" + (e.boss ? " — บอส" : "") + "</h2>" +
    '<div class="enemy"><b>' + e.name + "</b> HP " + B.hp + " / " + B.maxHp +
    '<div class="bar ehp"><i style="width:' + Math.round(B.hp / B.maxHp * 100) + '%"></i></div>' +
    '<div class="weak">ความเสียหายตามประเภท: ' + wk + "</div>" +
    '<div class="intent">เตรียม' + (B.intent.heavy ? "โจมตีหนัก" : "โจมตี") + " ≈ " + Math.max(1, B.intent.dmg - S.def) + " ดาเมจ</div></div>"
  ));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  SKILLS.forEach(k => addBtn(bt, k.name, k.desc + " · " + TYPE_TH[k.type], () => playerAttack(k), B.over));
  addBtn(bt, "ป้องกัน", "ลดดาเมจ 50% · Sanity +6", playerGuard, B.over);
}
function playerAttack(k) {
  if (B.over) return;
  let heads = 0, p = headChance();
  for (let i = 0; i < k.coins; i++) if (Math.random() < p) heads++;
  const mult = B.e.res[k.type];
  const raw = k.base + heads * k.cp + S.atk;
  const d = Math.max(1, Math.round(raw * mult));
  B.hp = Math.max(0, B.hp - d);
  sanity(S, heads * 2 - (k.coins - heads) * 2);
  log("คุณใช้ " + k.name + " โยนเหรียญ " + k.coins + " เหรียญ ได้หัว " + heads + " → " + d + " ดาเมจ" +
    (mult > 1 ? " (จุดอ่อน!)" : mult < 1 ? " (ต้านทาน)" : ""), heads >= k.coins / 2 ? "good" : "info");
  if (B.hp <= 0) return endBattle(true);
  enemyTurn(false);
}
function playerGuard() {
  if (B.over) return;
  sanity(S, 6);
  log("คุณตั้งท่าป้องกัน", "info");
  enemyTurn(true);
}
function enemyTurn(guard) {
  if (S.sp <= -45 && !B.panicked) {
    B.panicked = true; S.sp = -20;
    log("คุณตื่นตระหนก! เสียจังหวะหนึ่งเทิร์น Sanity ฟื้นเป็น −20", "bad");
    applyEnemyHit(false);
    if (S.hp <= 0) return endBattle(false);
    rollIntent();
    return renderBattle();
  }
  applyEnemyHit(guard);
  if (S.hp <= 0) return endBattle(false);
  rollIntent();
  renderBattle();
}
function applyEnemyHit(guard) {
  let d = Math.max(1, B.intent.dmg - S.def);
  if (guard) d = Math.max(1, Math.floor(d / 2));
  dmg(S, d);
  sanity(S, -2);
  log(B.e.name + (B.intent.heavy ? " โจมตีหนัก" : " โจมตี") + " ใส่คุณ " + d + " HP" + (guard ? " (ป้องกันแล้ว)" : ""), "bad");
}
function endBattle(win) {
  B.over = true;
  if (!win) return gameOver();
  const gold = rnd(18, 30) + S.wave * 4 + (B.e.boss ? 60 : 0);
  S.ahn += gold; sanity(S, 6);
  log("ชนะ! ได้ Ahn +" + gold, "good");
  S.phase = "event"; save();
  clearMain(); renderTop();
  const m = $("main");
  m.appendChild(el("<h2>ชัยชนะ</h2><p>" + B.e.name + " ล้มลงแล้ว คุณได้ " + gold + " Ahn</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  addBtn(bt, "ไปต่อ → เหตุการณ์", "", startEvent);
}

/* ---------- Phase 2: Event ---------- */
function startEvent() {
  S.phase = "event";
  if (usedEvents.length >= EVENTS.length) usedEvents = [];
  let idx;
  do { idx = rnd(0, EVENTS.length - 1); } while (usedEvents.includes(idx));
  usedEvents.push(idx);
  const ev = EVENTS[idx];
  renderTop(); clearMain();
  const m = $("main");
  m.appendChild(el(stage({ left: "player", right: EVENT_NPC[idx], dim: true, caption: ev.title })));
  m.appendChild(el("<h2>❖ " + ev.title + "</h2><p>" + ev.text + "</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  ev.choices.forEach(c => addBtn(bt, c.label, "", () => resolveEvent(c)));
}
function resolveEvent(c) {
  const [text, cls] = c.run(S);
  log(text, cls);
  if (S.hp <= 0) return gameOver();
  S.phase = "rest"; S.restLeft = 2; save();
  renderTop(); clearMain();
  const m = $("main");
  m.appendChild(el("<h2>ผลลัพธ์</h2><p>" + text + "</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  addBtn(bt, "ไปต่อ → พักผ่อน", "", startRest);
}

/* ---------- Phase 3: Rest ---------- */
function startRest() {
  S.phase = "rest"; lastShop = "home";
  renderRest();
}
function renderRest() {
  renderTop(); clearMain();
  const m = $("main");
  m.appendChild(el(stage({ shop: lastShop, left: "player", dim: true, caption: "ช่วงพักผ่อน" })));
  m.appendChild(el("<h2>☕ พักผ่อน</h2><p>เลือกทำได้อีก <b>" + S.restLeft + "</b> อย่างก่อนเริ่มเวฟถัดไป</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  const out = S.restLeft <= 0;
  addBtn(bt, "นอนหลับ", "HP +20 · Sanity +15 · ฟรี", () => rest("home", () => { heal(S, 20); sanity(S, 15); log("คุณงีบหลับในห้องเช่า HP +20, Sanity +15", "good"); }), out);
  addBtn(bt, "กินข้าวร้านประจำ", "−20 Ahn · HP +30", () => rest("diner", () => { S.ahn -= 20; heal(S, 30); log("อิ่มอร่อย HP +30", "good"); }), out || S.ahn < 20);
  addBtn(bt, "จิบชาเงียบๆ", "−15 Ahn · Sanity +25", () => rest("tea", () => { S.ahn -= 15; sanity(S, 25); log("ใจสงบลง Sanity +25", "good"); }), out || S.ahn < 15);
  addBtn(bt, "ฝึกซ้อม", "−45 Ahn · พลังโจมตี +1", () => rest("gym", () => { S.ahn -= 45; S.atk += 1; log("ฝีมือดีขึ้น พลังโจมตี +1", "good"); }), out || S.ahn < 45);
  addBtn(bt, "ซื้อเสื้อเกราะ", "−55 Ahn · เกราะ +1", () => rest("armor", () => { S.ahn -= 55; S.def += 1; log("เกราะ +1", "good"); }), out || S.ahn < 55);
  const nb = document.createElement("div"); nb.className = "btns"; m.appendChild(nb);
  addBtn(nb, S.wave >= MAX_WAVE ? "จบวันสุดท้าย →" : "จบการพัก → เวฟถัดไป", "", nextWave);
}
function rest(shop, fn) { lastShop = shop; S.restLeft--; fn(); save(); renderRest(); }
function nextWave() {
  if (S.wave >= MAX_WAVE) return victory();
  S.wave++; save(); startBattle();
}

/* ---------- End states ---------- */
function gameOver() {
  localStorage.removeItem(SAVE_KEY);
  clearMain(); renderTop();
  const m = $("main");
  m.appendChild(el(stage({ dim: true, caption: "ซอยมืด" })));
  m.appendChild(el("<h2>จุดจบในตรอกมืด</h2><p>คุณล้มลงในเวฟที่ " + S.wave + " เมืองนี้ไม่เคยสนใจว่าใครหายไป</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  addBtn(bt, "เริ่มใหม่", "", resetGame);
}
function victory() {
  localStorage.removeItem(SAVE_KEY);
  clearMain(); renderTop();
  const m = $("main");
  m.appendChild(el(stage({ left: "player", caption: "อีกวันหนึ่งใน The City" })));
  m.appendChild(el("<h2>รอดครบ 10 เวฟ</h2><p>คุณมีชีวิตรอดมาได้อีกวัน บางทีนั่นก็เป็นชัยชนะเพียงพอสำหรับคนธรรมดาของ The City</p>"));
  const bt = document.createElement("div"); bt.className = "btns"; m.appendChild(bt);
  addBtn(bt, "เล่นอีกครั้ง", "", resetGame);
}
function resetGame() {
  localStorage.removeItem(SAVE_KEY);
  $("log").innerHTML = "";
  usedEvents = [];
  S = newGame();
  log("คุณคือคนธรรมดาคนหนึ่งใน The City ช่วงเวลาที่ Limbus Company ก้าวเข้าสู่ Canto 10 โลกรอบตัวไม่สงบ แต่ชีวิตก็ต้องไปต่อ", "info");
  startBattle();
}

/* ---------- Boot ---------- */
$("btnReset").onclick = () => { if (confirm("เริ่มเกมใหม่ทั้งหมด?")) resetGame(); };
const saved = load();
if (saved) {
  S = saved;
  log("โหลดเกมที่บันทึกไว้ (เวฟ " + S.wave + ")", "info");
  if (S.phase === "event") startEvent();
  else if (S.phase === "rest") startRest();
  else startBattle();
} else {
  resetGame();
}
