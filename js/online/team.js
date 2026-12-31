"use strict";
/* เล่นเป็นทีม (สูงสุด 4 คน ผลัดกันออกท่า) — ห้องทีมอยู่ที่ teams/{code}
   - ช่วงต่อสู้: ศัตรูชุดเดียวกัน คนที่ถึงตาเท่านั้นที่เขียนข้อมูลได้ ศัตรูทุกตัวรุมคนที่ออกท่า
   - ช่วงเหตุการณ์/พักผ่อน: ต่างคนต่างเล่นตัวละครตัวเองพร้อมกัน ครบทุกคนจึงไปเวฟถัดไป
   - ตัวละครและสถานะศัตรูเก็บเป็นข้อความ JSON ตัวเกมคำนวณที่เครื่องผู้เล่น (เหมาะกับเล่นกับเพื่อน ไม่กันโกง) */
G.Team = {
  MAX: 4,
  HP_PER_EXTRA: 0.6,     // เลือดศัตรูเพิ่มต่อสมาชิกคนที่ 2-4
  SKIP_MS: 100000,       // รอเกินนี้ เพื่อนกดข้ามตาได้ (กฎฝั่งเซิร์ฟเวอร์ยอมที่ 90 วินาที)
  active: false,         // true = กำลังเล่นรอบทีมอยู่บนจอ
  code: "", d: null, viewUid: "", unsub: null, queueP: Promise.resolve(),
  seen: 0, animating: false, commitP: null, townKey: "", turnKey: "", turnSince: 0, ticker: 0, error: "",

  me() { return G.Cloud.user ? G.Cloud.user.uid : ""; },
  ref(code) { return G.Cloud.db.collection("teams").doc(code || this.code); },
  now() { return firebase.firestore.FieldValue.serverTimestamp(); },
  numberOf(uid) { return this.d ? this.d.uids.indexOf(uid) + 1 || 1 : 1; },
  nameOf(uid) { return (this.d && this.d.names[uid]) || "?"; },
  myTurn() { return !!this.d && this.d.phase === "battle" && this.d.status === "playing" && this.d.turnUid === this.me(); },

  /* ข้อมูลจากห้องทีมมาจากเครื่องคนอื่น: แทนเครื่องหมาย < และ " ในข้อความก่อนนำไปแสดง
     ("before" เป็น JSON ซ้อน จึงปล่อยไว้ให้กรองตอน parse รอบถัดไป) */
  parse(s) { return s ? JSON.parse(s, (k, v) => typeof v === "string" && k !== "before" ? v.replace(/</g, "‹").replace(/"/g, "”") : v) : null; },
  char(d, uid) { return this.parse(d.chars[uid]); },

  lastKey() { return G.Store.key("citydays_team"); },
  lastCode() { try { return localStorage.getItem(this.lastKey()) || ""; } catch (e) { return ""; } },

  /* ---------- สร้าง / เข้า / ออก ---------- */
  async create() {
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from({ length: 6 }, () => abc[G.rnd(0, abc.length - 1)]).join("");
    const me = this.me();
    await this.ref(code).set({ host: me, uids: [me], names: { [me]: G.Cloud.name }, status: "lobby", phase: "", wave: 1,
      turnUid: "", turnAt: this.now(), seq: 1, chars: {}, ready: {}, battle: "", last: "", won: false, runId: "" });
    this.listen(code);
  },

  async join(code) {
    code = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(code)) return "รหัสห้องมี 6 ตัว";
    const me = this.me();
    try {
      const err = await G.Cloud.db.runTransaction(async tx => {
        const snap = await tx.get(this.ref(code));
        if (!snap.exists) return "ไม่พบห้องรหัสนี้";
        const d = snap.data();
        if (d.uids.includes(me)) return "";
        if (d.status !== "lobby") return "ห้องนี้เริ่มเล่นไปแล้ว";
        if (d.uids.length >= this.MAX) return "ห้องเต็มแล้ว (4 คน)";
        tx.update(this.ref(code), { uids: d.uids.concat(me), names: Object.assign({}, d.names, { [me]: G.Cloud.name }), seq: d.seq + 1 });
        return "";
      });
      if (!err) this.listen(code);
      return err;
    } catch (e) { console.warn(e); return "เข้าห้องไม่สำเร็จ (" + (e.code || e.message) + ")"; }
  },

  listen(code) {
    this.stop();
    this.code = code; this.d = null; this.seen = 0; this.townKey = ""; this.turnKey = ""; this.error = "";
    try { localStorage.setItem(this.lastKey(), code); } catch (e) {}
    this.unsub = this.ref().onSnapshot(snap => { if (snap.exists) this.receive(snap.data()); },
      e => { console.warn(e); this.error = "ขาดการเชื่อมต่อกับห้องทีม (" + (e.code || e.message) + ")"; G.Cloud.refresh(); });
    this.ticker = setInterval(() => this.tick(), 3000);
  },
  stop() {
    if (this.unsub) this.unsub();
    clearInterval(this.ticker);
    this.unsub = null;
  },
  /* ออกจากจอเกม แต่ยังเป็นสมาชิกห้อง (กลับเข้ามาได้) */
  detach() {
    this.stop();
    this.active = false; this.animating = false; this.d = null; this.code = ""; this.viewUid = "";
    G.S = null; G.B = null;
  },

  async leave() {
    const me = this.me(), ref = this.ref();
    try {
      await G.Cloud.db.runTransaction(async tx => {
        const d = (await tx.get(ref)).data();
        if (!d || !d.uids.includes(me)) return;
        const uids = d.uids.filter(u => u !== me), names = Object.assign({}, d.names), chars = Object.assign({}, d.chars), ready = Object.assign({}, d.ready);
        delete names[me]; delete chars[me]; delete ready[me];
        const up = { uids, names, chars, ready, seq: d.seq + 1 };
        if (d.host === me && uids.length) up.host = uids[0];
        if (!uids.length) up.status = "over";
        else if (d.turnUid === me) { up.turnUid = this.nextAlive(d.uids, chars, me); up.turnAt = this.now(); }
        tx.update(ref, up);
      });
    } catch (e) { console.warn(e); }
    try { localStorage.removeItem(this.lastKey()); } catch (e) {}
    this.detach();
  },

  /* ---------- ห้องรอ ---------- */
  async setChar(app) {
    const me = this.me(), S = G.Flow.makeChar(app);
    S.name = G.Cloud.name; S.energy = G.CONFIG.START_ENERGY;
    await this.ref().update({ ["chars." + me]: JSON.stringify(S), ["ready." + me]: true });
  },

  async startRun() {
    const me = this.me(), ref = this.ref();
    await G.Cloud.db.runTransaction(async tx => {
      const d = (await tx.get(ref)).data();
      if (d.host !== me || d.status !== "lobby" || !d.uids.every(u => d.chars[u])) return;
      // เวฟ 0 = ต่างคนต่างเจอเหตุการณ์ก่อนสู้ของเวฟ 1 ครบแล้วจึงเริ่มต่อสู้
      const chars = {};
      d.uids.forEach(u => { chars[u] = JSON.stringify(Object.assign(this.parse(d.chars[u]), { phase: "event", pre: true, wave: 1 })); });
      tx.update(ref, { status: "playing", runId: String(Date.now()), won: false, last: "", phase: "town", wave: 0,
        chars, ready: {}, turnUid: "", turnAt: this.now(), seq: d.seq + 1 });
    });
  },

  /* ---------- ข้อมูลการต่อสู้ ---------- */
  battleFor(d, wave, chars) {
    const enemies = G.Battle.buildEnemies(wave);
    const k = 1 + this.HP_PER_EXTRA * (d.uids.length - 1);
    const list = enemies.map(e => {
      e.hp = e.maxHp = Math.round(e.maxHp * k);
      return this.packEnemy(e, wave);
    });
    const battle = { enemies: list, cds: {}, panicked: {}, round: 1, loot: { ahn: 0, xp: 0, items: {} },
      bg: wave === G.CONFIG.MAX_WAVE || wave === 5 ? "bg-battle2" : G.pick(["bg-battle1", "bg-battle2"]) };
    const first = d.uids.find(u => this.parse(chars[u]).hp > 0);
    return { phase: "battle", wave, battle: JSON.stringify(battle), turnUid: first || d.uids[0], turnAt: this.now(), ready: {}, seq: d.seq + 1 };
  },

  /* เลือกท่าและความเร็วของศัตรูสำหรับตาถัดไป */
  packEnemy(e, wave) {
    const skill = G.Battle.pickSkill(e);
    const boss = e.boss ? G.WAVE_PLAN[wave - 1].boss : 0;
    return { uid: e.uid, id: boss ? "" : e.base.id, boss, sprite: e.sprite, name: e.name, hp: e.hp, maxHp: e.maxHp, init: e.init,
      fleeIn: e.fleeIn == null ? null : e.fleeIn, fled: !!e.fled, dot: e.dot || null, ana: e.ana || 0, pact: e.pact || 0, weakened: !!e.weakened, scale: e.scale, alive: e.alive, skill: e.base.skills.indexOf(skill), speed: e.init + G.rnd(0, 3) + Math.random() * 0.01 };
  },
  unpackEnemy(x) {
    let base = x.boss ? G.BOSSES[x.boss] : G.ENEMIES.find(e => e.id === x.id);
    const v = (base.variants || []).find(v => v.sprite === x.sprite);
    if (v) base = Object.assign({}, base, v);
    const skill = base.skills[x.skill] || base.skills[0];
    return { uid: x.uid, base, name: x.name, sprite: base.sprite, boss: !!x.boss, hp: x.hp, maxHp: x.maxHp, init: x.init, res: base.res,
      fleeIn: x.fleeIn, fled: x.fled, dot: x.dot ? Object.assign({}, x.dot) : null, weakened: x.weakened, ana: x.ana || 0, pact: x.pact || 0, alive: x.alive, scale: x.scale, skill, speed: x.speed, guardMult: skill.kind === "guard" ? skill.guard : 1 };
  },

  /* โหลดสถานะห้องลง G.S / G.B โดยมองผ่านตัวละครของ uid */
  load(d, uid, battleJson) {
    const b = this.parse(battleJson || d.battle), S = this.char(d, uid);
    this.viewUid = uid;
    S.wave = d.wave; S.phase = "battle";
    G.S = S;
    const enemies = b.enemies.map(x => this.unpackEnemy(x));
    G.B = { round: b.round, enemies, cd: Object.assign({}, b.cds[uid]), guard: 1, over: false, busy: false, panicked: !!b.panicked[uid], plan: null,
      pSpeed: 0, target: (enemies.find(e => e.alive) || enemies[0]).uid, view: "main", bg: b.bg, loot: b.loot };
    G.B.pSpeed = G.P.initiative();
  },

  /* ---------- รับข้อมูลใหม่จากห้อง (ทำทีละรายการตามลำดับ) ---------- */
  receive(d) {
    this.queueP = this.queueP.then(() => this.apply(d)).catch(e => console.error(e));
  },

  async apply(d) {
    if (!this.unsub || (this.d && d.seq < this.d.seq)) return;
    if (this.animating) { this.pending = d; return; }
    if (!d.uids.includes(this.me())) { this.detach(); return G.Flow.reset(); }
    const prev = this.d;
    this.d = d;

    if (d.status === "lobby") { this.active = false; return G.Cloud.refresh(); }

    if (!this.active) {                    // เข้าสู่จอเกม
      if (G.$("lobby").hidden || G.Lobby.sel.view !== "team") return;   // กำลังทำอย่างอื่นอยู่ ไม่ดึงออกกลางคัน
      this.active = true;
      G.Lobby.close(); G.$("overlay").hidden = true; G.$("log").innerHTML = ""; G.usedEvents = [];
      this.seen = d.seq;
    }

    const last = this.parse(d.last);
    if (last && last.seq > this.seen) {
      this.seen = last.seq;
      if (last.by !== this.me()) await this.replay(d, last);
      else (last.notes || []).forEach(n => G.log(n, "gold"));
      if (!this.active) return;
    }

    if (d.status === "over") return this.showEnd(d);
    if (d.phase === "battle") return this.showBattle(d);
    return this.showTown(d, prev);
  },

  /* เล่นอนิเมชันตาของเพื่อน */
  replay(d, last) {
    if (!d.chars[last.by]) return Promise.resolve();
    this.load(d, last.by, last.before);
    G.S.hp = last.hp0;
    G.$("overlay").hidden = true;
    G.UI.clearMain(); G.UI.top();
    G.B.busy = true;
    this.drawScene();
    return new Promise(done => G.Anim.play(last.ev, () => { (last.notes || []).forEach(n => G.log(n, "gold")); done(); }));
  },
  drawScene() {
    const B = G.B;
    G.UI.setScene({ bg: B.bg, left: "player", pbar: { hp: G.S.hp, max: G.P.maxHp() }, caption: "ตาของ " + this.nameOf(this.viewUid),
      enemies: B.enemies.filter(e => !e.fled).map(e => ({ uid: e.uid, sprite: e.sprite, name: e.name, hp: e.hp, max: e.maxHp, boss: e.boss, dead: !e.alive,
        skill: e.alive ? { name: e.skill.name, type: e.skill.type, coins: e.skill.coins, guard: e.skill.kind === "guard" } : null })) });
  },

  showBattle(d) {
    const uid = d.turnUid, key = d.runId + ":" + d.wave + ":" + d.seq + ":" + uid;
    G.$("overlay").hidden = true;
    if (key === this.turnKey && G.B && !G.B.over && G.S && this.viewUid === uid) return G.Battle.render();
    this.turnKey = key; this.turnSince = Date.now();
    this.load(d, uid);
    const B = G.B, S = G.S;
    if (uid === this.me()) {               // ต้นตาของเรา: พลังงาน +1, คูลดาวน์ลด
      G.P.energy(1);
      for (const k in B.cd) if (B.cd[k] > 0) B.cd[k]--;
      G.log("ตาของคุณ", "gold");
      G.Sfx.play("coin");
      if (S.sp <= -45 && !B.panicked) {
        B.panicked = true; S.sp = -20; B.plan = { kind: "panic" };
        G.log("คุณตื่นตระหนก! เสียเทิร์นนี้ Sanity ฟื้นเป็น −20", "bad");
        return G.Battle.resolveRound();
      }
    }
    G.Battle.render();
    const talk = d.runId + ":" + d.wave;      // บทพูดก่อนสู้: แต่ละเครื่องเล่นครั้งเดียวตอนเริ่มการต่อสู้
    if (talk !== this.talkKey) {
      this.talkKey = talk;
      if (B.round === 1 && B.enemies.every(e => e.alive && e.hp >= e.maxHp)) G.Dialogue.play(G.Talk.battle(B.enemies, d.wave, "before"));
    }
  },

  /* ---------- ส่งผลตาของเรา ---------- */
  commit(ev) {
    const B = G.B, S = G.S, me = this.me(), ref = this.ref(), seq = this.d.seq;
    this.animating = true; this.pending = null;
    const hpEvent = ev.find(e => e.t === "hit" && e.to === "p");
    const hp0 = hpEvent ? Math.min(G.P.maxHp(), hpEvent.hpAfter + hpEvent.dmg) : S.hp;
    const run = G.Cloud.db.runTransaction(async tx => {
      const d = (await tx.get(ref)).data();
      if (d.seq !== seq || d.turnUid !== me) throw new Error("ตานี้ถูกข้ามหรือห้องเปลี่ยนไปแล้ว");
      const chars = Object.assign({}, d.chars), old = this.parse(d.battle), notes = [];
      chars[me] = JSON.stringify(S);
      const battle = { enemies: null, cds: Object.assign({}, old.cds, { [me]: B.cd }), panicked: Object.assign({}, old.panicked, { [me]: B.panicked }),
        round: B.round + 1, loot: B.loot, bg: B.bg };
      const up = { seq: d.seq + 1, turnAt: this.now() };
      if (B.endState === "win") this.reward(d, chars, B.loot, notes, up);
      else {
        const next = this.nextAlive(d.uids, chars, me);
        if (!next) { up.status = "over"; up.won = false; }
        up.turnUid = next || me;
      }
      battle.enemies = B.enemies.map(e => e.alive ? this.packEnemy(e, d.wave) : Object.assign(this.packEnemy(e, d.wave), { hp: 0 }));
      up.battle = JSON.stringify(battle);
      up.chars = chars;
      up.last = JSON.stringify({ seq: up.seq, by: me, hp0, ev, before: d.battle, notes });
      tx.update(ref, up);
      return Object.assign({}, d, up);
    });
    this.commitP = run.then(d => { this.pending = this.pending && this.pending.seq > d.seq ? this.pending : d; })
      .catch(e => { console.warn(e); alert("ส่งผลตานี้ไม่สำเร็จ: " + e.message); this.turnKey = ""; this.pending = this.pending || this.d; });
  },

  async afterAnim() {
    await this.commitP;
    if (!this.unsub) return;
    this.animating = false;
    const d = this.pending; this.pending = null;
    if (d) this.receive(d);
  },

  nextAlive(uids, chars, from) {
    const i = uids.indexOf(from);
    for (let n = 1; n <= uids.length; n++) {
      const u = uids[(i + n) % uids.length];
      if (chars[u] && this.parse(chars[u]).hp > 0) return u;
    }
    return "";
  },

  /* ชนะเวฟ: ทุกคนได้ Ahn, XP และของเท่ากันเต็มจำนวน คนที่ล้มฟื้นด้วย HP 30% */
  reward(d, chars, loot, notes, up) {
    const keep = G.S;
    d.uids.forEach(uid => {
      const S = G.S = uid === this.me() ? keep : this.parse(chars[uid]);
      if (S.hp <= 0) S.hp = Math.ceil(G.P.maxHp() * 0.3);
      G.P.ahn(loot.ahn);
      S.flags = Object.assign({}, S.flags, loot.flags);
      for (const id in loot.items) G.P.addItem(id, loot.items[id]);
      G.P.sanity(6);
      G.P.gainXp(loot.xp).forEach(m => notes.push(d.names[uid] + ": " + m));
      S.phase = "event"; S.pre = false; S.wave = d.wave;
      chars[uid] = JSON.stringify(S);
    });
    G.S = keep;
    const got = Object.keys(loot.items).map(id => G.ITEMS[id].name + " ×" + loot.items[id]).join(", ") || "ไม่มี";
    notes.unshift("ชนะเวฟ " + d.wave + "! ทุกคนได้ Ahn +" + loot.ahn + ", XP +" + loot.xp + ", ของ: " + got);
    up.phase = "town"; up.ready = {}; up.turnUid = "";
  },

  /* ---------- ช่วงเหตุการณ์ / พักผ่อน ---------- */
  showTown(d) {
    const me = this.me(), key = d.runId + ":" + d.wave;
    if (d.uids.every(u => d.ready[u])) { this.advance(); }
    if (d.ready[me]) return this.showWaiting(d);
    if (this.townKey === key) return;          // กำลังเล่นเหตุการณ์ของตัวเองอยู่ ไม่ต้องวาดทับ
    this.townKey = key;
    this.viewUid = me; G.B = null;
    G.S = this.char(d, me);
    if (G.S.phase === "rest") return G.Rest.start();
    if (G.S.phase === "event" && G.S.pre) return G.Event.start();
    G.UI.top();
    if (G.S.phase === "prep") {            // กลับเข้ามาหลังจบเหตุการณ์ก่อนสู้แล้ว
      const p = G.UI.clearMain();
      G.UI.setScene({ left: "player", dim: true, caption: "ก่อนสู้" });
      p.appendChild(G.el("<h2>เวฟ " + G.S.wave + "</h2><p>เตรียมตัวให้พร้อม ครบทุกคนแล้วจึงเริ่มต่อสู้</p>"));
      const bt = G.UI.btns(p);
      G.UI.addBtn(bt, "พร้อมเข้าสู่การต่อสู้", "", () => this.ready());
      G.UI.addBtn(bt, "เปิดกระเป๋า", "", () => G.Inventory.open());
      return;
    }
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", dim: true, caption: "ชัยชนะ" });
    m.appendChild(G.el("<h2>ผ่านเวฟ " + d.wave + "</h2><p>ต่อไปต่างคนต่างเลือกเหตุการณ์หลังสู้ พักผ่อน แล้วเจอเหตุการณ์ก่อนสู้ของเวฟถัดไป ครบทุกคนจึงเริ่มต่อสู้</p>"));
    G.UI.addBtn(G.UI.btns(m), "ไปต่อที่เหตุการณ์", "", () => G.Event.start());
    const won = this.parse(d.battle);
    if (won) G.Dialogue.play(G.Talk.battle(won.enemies.map(x => this.unpackEnemy(x)), d.wave, "after"));
  },

  showWaiting(d) {
    this.viewUid = this.me();
    G.S = this.char(d, this.me()); G.S.wave = d.wave || 1; G.S.phase = "end";      // ล็อกกระเป๋าระหว่างรอ
    G.$("overlay").hidden = true;
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", dim: true, caption: "รอเพื่อนในทีม" });
    m.appendChild(G.el("<h2>" + (G.S.hp > 0 ? "พร้อมแล้ว" : "คุณล้มลง") + "</h2><p>" + (G.S.hp > 0 ? "รอเพื่อนที่ยังเล่นเหตุการณ์หรือพักผ่อนอยู่" : "จะฟื้นเมื่อทีมชนะเวฟถัดไป") + "</p>"));
    G.OnlineUI.teamStrip(m);
  },

  saveMine() {
    const d = this.d, me = this.me();
    if (!d || d.phase !== "town" || d.ready[me] || !G.S) return;
    this.ref().update({ ["chars." + me]: JSON.stringify(G.S) }).catch(e => console.warn(e));
  },

  ready() {
    const me = this.me(), S = G.S;
    S.energy = G.CONFIG.START_ENERGY;
    this.ref().update({ ["chars." + me]: JSON.stringify(S), ["ready." + me]: true })
      .catch(e => { console.warn(e); alert("ส่งข้อมูลไม่สำเร็จ ลองกดอีกครั้ง"); });
  },
  down() { G.S.hp = 0; this.ready(); },

  /* ทุกคนพร้อม: ไปเวฟถัดไป (เครื่องไหนถึงก่อนเป็นคนทำ) */
  advance() {
    const ref = this.ref();
    return G.Cloud.db.runTransaction(async tx => {
      const d = (await tx.get(ref)).data();
      if (d.status !== "playing" || d.phase !== "town" || !d.uids.every(u => d.ready[u])) return;
      const anyAlive = d.uids.some(u => this.parse(d.chars[u]).hp > 0);
      if (!anyAlive || d.wave >= G.CONFIG.MAX_WAVE) tx.update(ref, { status: "over", won: anyAlive, seq: d.seq + 1 });
      else tx.update(ref, this.battleFor(d, d.wave + 1, d.chars));
    }).catch(e => console.warn(e));
  },

  /* ---------- ข้ามตาเพื่อนที่หายไป ---------- */
  canSkip() { return this.active && this.d && this.d.status === "playing" && this.d.phase === "battle" && !this.myTurn() && !this.animating && Date.now() - this.turnSince > this.SKIP_MS; },
  tick() {
    if (this.canSkip() && !G.$("tmSkip") && G.B) G.Battle.render();
  },
  skip() {
    const ref = this.ref(), seq = this.d.seq;
    return G.Cloud.db.runTransaction(async tx => {
      const d = (await tx.get(ref)).data();
      if (d.seq !== seq) return;
      tx.update(ref, { turnUid: this.nextAlive(d.uids, d.chars, d.turnUid) || d.turnUid, turnAt: this.now(), seq: d.seq + 1 });
    }).catch(e => { console.warn(e); alert("ยังข้ามไม่ได้ รออีกสักครู่แล้วลองใหม่"); });
  },

  /* ---------- จบรอบ ---------- */
  showEnd(d) {
    const me = this.me();
    this.viewUid = me;
    const S = this.char(d, me);
    S.wave = d.wave || 1; S.phase = "end"; G.S = S; G.B = null;
    let pay = "";
    const paidKey = G.Store.key("citydays_paid"), run = this.code + ":" + d.runId;
    if (localStorage.getItem(paidKey) !== run) {     // จ่ายค่าตอบแทนครั้งเดียวต่อรอบ
      localStorage.setItem(paidKey, run);
      pay = G.Flow.payText(G.Meta.payout(S, d.won));
      G.Sfx.play(d.won ? "victory" : "defeat");
    }
    try { localStorage.removeItem(this.lastKey()); } catch (e) {}
    this.stop();
    G.$("overlay").hidden = true;
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", dim: true, caption: d.won ? "อีกวันหนึ่งใน The City" : "ซอยมืด" });
    m.appendChild(G.el("<h2>" + (d.won ? "ทีมรอดครบ 10 เวฟ" : "ทีมล้มในเวฟ " + (d.wave || 1)) + "</h2>" + pay));
    G.UI.addBtn(G.UI.btns(m), "กลับหน้าเมนู", "", () => G.Flow.reset());
  }
};
