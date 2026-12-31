"use strict";
/* ระบบต่อสู้แบบ Clash
   แต่ละรอบ:
   1) ศัตรูทุกตัวเลือกท่าล่วงหน้า (โชว์ให้เห็น) แล้วผู้เล่นเลือกท่า
   2) ถ้าผู้เล่นโจมตีศัตรูตัวเดียว → เกิด Clash กับท่าของตัวนั้น
      ทั้งสองฝ่ายทอยเหรียญ พลัง = power + (จำนวนหัว × cp) ฝ่ายที่พลังสูงกว่าชนะรอบนั้น ฝ่ายแพ้เสียเหรียญ 1 อัน
      ทำซ้ำจนฝ่ายใดฝ่ายหนึ่งไม่มีเหรียญ ผู้ชนะใช้เหรียญที่เหลือทอยโจมตีใส่ฝ่ายแพ้
   3) ศัตรูตัวอื่นโจมตีผู้เล่นโดยไม่มีใครสู้ (ถ้าไม่ได้ตั้งรับ)
   การคำนวณทำทีเดียวให้เสร็จ แล้วส่งรายการเหตุการณ์ (events) ให้ G.Anim เล่นอนิเมชัน */
G.Battle = {
  /* ---------- เริ่มการต่อสู้ ---------- */
  start() {
    const S = G.S, wave = S.wave;
    S.phase = "battle";
    const enemies = this.buildEnemies(wave);

    G.B = {
      round: 0, enemies, cd: {}, guard: 1, over: false, busy: false, panicked: false, plan: null, pSpeed: 0,
      target: enemies[0].uid, view: "main", bg: (G.S.wave === G.CONFIG.MAX_WAVE || G.S.wave === 5) ? "bg-battle2" : G.pick(["bg-battle1", "bg-battle2"]), loot: { ahn: 0, xp: 0, items: {} }
    };
    S.energy = Math.min(G.CONFIG.START_ENERGY, G.P.maxEnergy());
    G.log("— เวฟ " + wave + ": เจอ " + enemies.map(e => e.name).join(", ") + " —", "gold");
    G.log(enemies[enemies.length - 1].base.flavor, "info");
    G.UI.clearMain(); G.UI.top();
    G.UI.setScene({ bg: G.B.bg, left: "player", caption: "เผชิญหน้า" });
    G.Dialogue.play(G.Talk.battle(enemies, wave, "before"), () => this.newRound());
  },

  /* สุ่มทีมศัตรูของเวฟ */
  buildEnemies(wave) {
    const plan = G.WAVE_PLAN[wave - 1];
    const enemies = [];
    const used = [];      // หน้าตาที่ใช้ไปแล้ว จะได้ไม่ซ้ำกันในทีมเดียว
    const make = (base, boss) => {
      if (base.variants) {
        let pool = base.variants.filter(v => !used.includes(v.sprite));
        const v = G.pick(pool.length ? pool : base.variants);
        used.push(v.sprite);
        base = Object.assign({}, base, v);
      }
      const hp = Math.round(base.hp * (boss ? 1 : 1 + G.WAVE_SCALE.hp * (wave - 1)));
      return {
        uid: "e" + enemies.length, base, name: base.name, sprite: base.sprite, boss: !!boss,
        hp, maxHp: hp, init: base.init, res: base.res, alive: true,
        scale: (boss ? G.BOSS_POWER : 1 + G.WAVE_SCALE.atk * (wave - 1)) * G.ENEMY_POWER_MULT,
        skill: null, speed: 0
      };
    };
    G.pick(plan.squads).forEach(id => enemies.push(make(G.ENEMIES.find(e => e.id === id), false)));
    if (plan.boss) enemies.push(make(G.BOSSES[plan.boss], true));
    // ตั้งชื่อ A/B/C ถ้าชื่อซ้ำ
    const seen = {};
    enemies.forEach(e => {
      const same = enemies.filter(x => x.base.name === e.base.name);
      if (same.length > 1) { seen[e.base.name] = (seen[e.base.name] || 0) + 1; e.name = e.base.name + " " + "ABCD"[seen[e.base.name] - 1]; }
    });
    return enemies;
  },

  alive() { return G.B.enemies.filter(e => e.alive); },
  enemy(uid) { return G.B.enemies.find(e => e.uid === uid); },

  /* ---------- เริ่มรอบใหม่: ศัตรูเลือกท่า ---------- */
  pickSkill(e) {
    const list = e.base.skills;
    let total = 0;
    list.forEach(s => { total += s.w || 1; });
    let r = Math.random() * total;
    for (const s of list) { r -= s.w || 1; if (r <= 0) return s; }
    return list[0];
  },

  newRound() {
    const B = G.B, S = G.S;
    B.round++;
    B.busy = false; B.guard = 1; B.view = "main"; B.plan = null;
    G.P.energy(1);
    for (const k in B.cd) if (B.cd[k] > 0) B.cd[k]--;
    this.alive().forEach(e => {
      e.skill = this.pickSkill(e);
      e.guardMult = e.skill.kind === "guard" ? e.skill.guard : 1;
      e.speed = e.init + G.rnd(0, 3) + Math.random() * 0.01;
    });
    B.pSpeed = G.P.initiative() + Math.random() * 0.01;
    const t = this.enemy(B.target);
    if (!t || !t.alive) B.target = this.alive()[0].uid;
    G.log("— รอบที่ " + B.round + " —", "gold");

    if (S.sp <= -45 && !B.panicked) {      // ตื่นตระหนก: เสียเทิร์น
      B.panicked = true; S.sp = -20;
      G.log("คุณตื่นตระหนก! เสียเทิร์นนี้ Sanity ฟื้นเป็น −20", "bad");
      B.plan = { kind: "panic" };
      return this.resolveRound();
    }
    this.render();
  },

  /* ---------- ผู้เล่นเลือกการกระทำ ---------- */
  useSkill(skill) {
    const B = G.B, S = G.S;
    if (!this.canAct() || B.busy || B.over || S.energy < skill.cost || (B.cd[skill.id] || 0) > 0 || S.ahn < (skill.payAhn || 0)) return;
    if (G.Assoc.block(skill)) return;
    S.energy -= skill.cost;
    if (skill.payAhn) S.ahn -= skill.payAhn;
    B.cd[skill.id] = skill.cd > 0 ? skill.cd + 1 : 0;
    skill = G.Assoc.prepare(skill);
    B.plan = { kind: "skill", skill, target: B.target };
    this.resolveRound();
  },

  useItem(id) {
    const B = G.B;
    if (!this.canAct() || B.busy || B.over || !G.P.removeItem(id)) return;
    B.plan = { kind: "item", id };
    this.resolveRound();
  },

  focus() {
    const B = G.B;
    if (!this.canAct() || B.busy || B.over) return;
    B.plan = { kind: "focus" };
    this.resolveRound();
  },

  canAct() { return !(G.Team && G.Team.active) || G.Team.myTurn(); },

  /* ---------- คำนวณทั้งรอบ ---------- */
  resolveRound() {
    const B = G.B, S = G.S, P = G.P;
    B.busy = true;
    const ev = [];
    const L = (text, cls) => ev.push({ t: "log", text, cls });
    const plan = B.plan || { kind: "panic" };
    const hp0 = S.hp;
    const asc = G.Assoc.state();
    G.Assoc.call("turn");

    /* ผลที่เกิดก่อน (ไม่ใช่การโจมตี) */
    let skill = null;
    if (plan.kind === "skill") {
      const k = plan.skill;
      G.Assoc.call("used", null, k, this.enemy(plan.target));
      if (k.kind === "guard") { B.guard = 0.5; P.sanity(6); L("คุณตั้งท่าป้องกัน ดาเมจที่ได้รับลด 50%", "info"); }
      else if (k.kind === "heal") { P.heal(k.heal); P.sanity(k.sp); L("คุณสูดหายใจลึก HP +" + k.heal + ", Sanity +" + k.sp, "good"); }
      else {
        if (k.kind !== "buff") skill = k;
        this.useEffects(k, L);
      }
    } else if (plan.kind === "item") {
      const it = G.ITEMS[plan.id], u = it.use || {};
      if (u.hp) P.heal(u.hp);
      if (u.sp) P.sanity(u.sp);
      if (u.energy) P.energy(u.energy);
      L("คุณใช้ " + it.name + " (" + it.desc + ")", "good");
    } else if (plan.kind === "focus") {
      P.energy(2); P.sanity(3); B.guard = 0.75;
      L("คุณรวมสมาธิ พลังงาน +2, Sanity +3 (ลดดาเมจ 25%)", "info");
    }
    if (S.hp > hp0) ev.push({ t: "heal", amount: Math.round((S.hp - hp0) * 10) / 10, hpAfter: S.hp, maxHp: P.maxHp() });

    /* จัดลำดับการปะทะตามความเร็ว */
    const acts = [];
    const alive = this.alive();
    let clashE = null;
    if (skill) {
      if (skill.target === "all") acts.push({ type: "aoe", speed: B.pSpeed });
      else {
        clashE = this.enemy(plan.target);
        if (!clashE || !clashE.alive) clashE = alive[0];
        acts.push({ type: "clash", e: clashE, speed: Math.max(B.pSpeed, clashE.speed) });
      }
    }
    alive.forEach(e => { if (e !== clashE) acts.push({ type: "enemy", e, speed: e.speed }); });
    acts.sort((a, b) => b.speed - a.speed);

    for (const a of acts) {
      if (S.hp <= 0) break;
      if (a.type === "enemy") { if (a.e.alive) this.enemyAttack(a.e, ev); }
      else if (a.type === "aoe") this.playerAoe(skill, ev);
      else this.clash(skill, a.e, ev);
    }

    if (S.hp > 0) { this.tickDots(ev); this.checkFlee(ev); }
    if (asc.spendCounter) { asc.counter = false; asc.spendCounter = false; }
    asc.n++;

    B.endState = S.hp <= 0 ? "lose" : this.alive().length === 0 ? "win" : null;
    if (G.Team && G.Team.active) G.Team.commit(ev);     // ส่งผลให้เพื่อนในทีมก่อนเล่นอนิเมชัน
    G.Anim.play(ev, () => this.finishRound());
  },

  /* ผลของท่าประจำที่มาที่เกิดทันทีตอนใช้ */
  useEffects(k, L) {
    const S = G.S, P = G.P, u = k.use || {};
    if (u.hp) P.heal(u.hp);
    if (u.sp) P.sanity(u.sp);
    if (u.energy) P.energy(u.energy);
    if (k.recoil) S.hp = Math.max(1, S.hp - k.recoil);
    if (k.guard) G.B.guard = k.guard;
    if (k.kind === "buff") L("คุณใช้ " + k.name + ": " + k.desc, "good");
  },

  /* รางวัลเมื่อท่าโจมตีเข้าเป้า + ฟื้นจากการดูดเลือด */
  onLand(skill, total, ev) {
    const P = G.P, S = G.S, w = skill.win || {};
    if (w.sp) P.sanity(w.sp);
    if (w.energy) P.energy(w.energy);
    if (w.ahn) P.ahn(w.ahn);
    if (skill.drain && total > 0) {
      const hp0 = S.hp; P.heal(Math.round(total * skill.drain));
      if (S.hp > hp0) ev.push({ t: "heal", amount: Math.round((S.hp - hp0) * 10) / 10, hpAfter: S.hp, maxHp: P.maxHp() });
    }
  },

  /* เลือดไหล/ไฟ: เสียเลือดตอนจบรอบ */
  tickDots(ev) {
    this.alive().forEach(e => {
      if (e.pact > 0) e.pact--;
      if (!e.dot) return;
      const d = e.dot.n;
      e.hp = Math.max(0, e.hp - d);
      if (--e.dot.t <= 0) e.dot = null;
      ev.push({ t: "dot", uid: e.uid, dmg: d, hpAfter: e.hp, maxHp: e.maxHp });
      ev.push({ t: "log", text: e.name + " เลือดไหล -" + d, cls: "good" });
      if (e.hp <= 0) { this.kill(e); ev.push({ t: "down", uid: e.uid }); }
    });
  },

  /* ศัตรูที่หนีได้: เริ่มนับเมื่อ HP ต่ำกว่าเกณฑ์ รอดครบจำนวนเทิร์นก็หนี (ไม่ให้ XP, Ahn และของดรอป) */
  checkFlee(ev) {
    this.alive().forEach(e => {
      const f = e.base.flee;
      if (!f) return;
      if (e.fleeIn == null) {
        if (e.hp >= e.maxHp * f.below) return;
        e.fleeIn = f.turns;
        ev.push({ t: "log", text: e.name + " เริ่มถอดใจ ถ้ารอดอีก " + f.turns + " เทิร์นจะหนีไป", cls: "gold" });
      } else if (--e.fleeIn <= 0) {
        e.alive = false; e.fled = true;
        this.setFlag(e.base.id, "fled");
        ev.push({ t: "flee", uid: e.uid });
        ev.push({ t: "log", text: e.name + " หนีไปได้", cls: "gold" });
      }
    });
  },
  /* ธงเนื้อเรื่อง เก็บคู่กับของที่ได้จากการต่อสู้ (โหมดทีมจึงได้ครบทุกคน) */
  setFlag(k, v) { const L = G.B.loot; L.flags = Object.assign({}, L.flags, { [k]: v }); },

  /* พลังต่อเหรียญและโอกาสออกหัวของท่า (รวมเอฟเฟกต์พิเศษ) */
  basePower(skill) {
    return skill.power + G.P.atk() + G.Assoc.power(skill) + (skill.low && G.S.hp < G.P.maxHp() * 0.4 ? skill.low : 0) + (skill.luck ? G.rnd(0, skill.luck) : 0);
  },
  headOdds(skill) { return Math.min(0.95, G.P.headChance() + (skill.head || 0) + G.Assoc.head()); },

  finishRound() {
    if (G.Team && G.Team.active) return G.Team.afterAnim();
    const B = G.B;
    B.busy = false;
    if (B.endState === "lose") return this.end(false);
    if (B.endState === "win") return this.end(true);
    this.newRound();
  },

  /* ---------- Clash ---------- */
  clash(skill, e, ev) {
    const S = G.S, P = G.P, sk = e.skill;
    if (sk.kind === "guard") {      // ศัตรูตั้งรับ ไม่มีท่าโจมตี → ตีตรงๆ ไม่เกิด Clash แต่ดาเมจลดลง
      ev.push({ t: "actor", id: "p" });
      ev.push({ t: "guard", uid: e.uid });
      let total = 0;
      for (let i = 0; i < skill.coins && e.alive; i++) total += this.playerHit(skill, e, ev).dmg;
      this.onLand(skill, total, ev);
      ev.push({ t: "log", text: e.name + " ตั้งรับ (" + sk.name + ") ดาเมจลด " + Math.round((1 - e.guardMult) * 100) + "% → ใส่ " + total + " ดาเมจ", cls: "info" });
      ev.push({ t: "reset" });
      return;
    }
    let pc = skill.coins, ec = sk.coins, ties = 0, rounds = 0;
    ev.push({ t: "actor", id: "p" });
    ev.push({ t: "clash_begin", uid: e.uid, pName: skill.name, eName: sk.name, pCoins: pc, eCoins: ec, pType: skill.type, eType: sk.type });
    while (pc > 0 && ec > 0 && rounds++ < 30) {
      let pH = 0, eH = 0;
      for (let i = 0; i < pc; i++) if (Math.random() < this.headOdds(skill)) pH++;
      for (let i = 0; i < ec; i++) if (Math.random() < 0.5) eH++;
      const pP = this.basePower(skill) + pH * skill.cp;
      const eP = (sk.power + eH * sk.cp) * e.scale;
      G.Assoc.call("clash", null, pP, pH);
      let w = Math.abs(pP - eP) < 0.05 ? "tie" : pP > eP ? "p" : "e";
      const round = { t: "clash_round", pPower: Math.round(pP * 10) / 10, ePower: Math.round(eP * 10) / 10, pHeads: pH, eHeads: eH, pCoins: pc, eCoins: ec, winner: w };
      if (w === "p") ec--;
      else if (w === "e") pc--;
      else if (++ties >= 3) { pc--; ec--; ties = 0; round.bothBreak = true; }
      round.pLeft = pc; round.eLeft = ec;
      ev.push(round);
    }
    const winner = pc > 0 && ec <= 0 ? "p" : ec > 0 && pc <= 0 ? "e" : "none";
    ev.push({ t: "clash_end", winner, pLeft: pc, eLeft: ec });

    if (winner === "p") {
      P.sanity(3);
      let total = 0, killed = false;
      for (let i = 0; i < pc && !killed; i++) { const r = this.playerHit(skill, e, ev); total += r.dmg; killed = r.kill; }
      this.onLand(skill, total, ev);
      ev.push({ t: "log", text: "Clash: " + skill.name + " ชนะ " + e.name + " (" + sk.name + ") → ใส่ " + total + " ดาเมจ", cls: "good" });
    } else if (winner === "e") {
      P.sanity(-2);
      let total = 0;
      for (let i = 0; i < ec && S.hp > 0 && e.alive; i++) total += this.enemyHit(e, sk, ev);
      ev.push({ t: "log", text: "Clash: " + skill.name + " แพ้ " + e.name + " (" + sk.name + ") → โดนใส่ " + total + " HP", cls: "bad" });
    } else {
      ev.push({ t: "log", text: "Clash: " + skill.name + " กับ " + sk.name + " ชนกันจนทั้งคู่เสียเหรียญหมด", cls: "info" });
    }
    ev.push({ t: "reset" });
  },

  /* ---------- การโจมตีเดี่ยว ---------- */
  playerAoe(skill, ev) {
    ev.push({ t: "actor", id: "p" });
    let total = 0;
    this.alive().forEach(e => {
      for (let i = 0; i < skill.coins && e.alive; i++) total += this.playerHit(skill, e, ev).dmg;
    });
    this.onLand(skill, total, ev);
    ev.push({ t: "log", text: "คุณใช้ " + skill.name + " ใส่ศัตรูทุกตัวรวม " + total + " ดาเมจ", cls: "good" });
    ev.push({ t: "reset" });
  },

  playerHit(skill, e, ev) {
    const P = G.P;
    const head = Math.random() < this.headOdds(skill);
    const mult = e.res[skill.type];
    const crit = Math.random() * 100 < P.critChance() + (skill.crit || 0);
    const gm = skill.pen ? 1 : e.guardMult || 1;
    const bonus = (skill.opener && e.hp >= e.maxHp ? skill.opener : 1) * (skill.finish && e.hp <= e.maxHp / 2 ? skill.finish : 1);
    const d = Math.max(1, Math.round((this.basePower(skill) + (head ? skill.cp : 0)) * mult * gm * bonus * G.Assoc.mult(skill, e) * (crit ? P.critDmg() / 100 : 1)));
    if (skill.dot) e.dot = { n: skill.dot.n, t: skill.dot.t };
    if (skill.weak && !e.weakened) { e.weakened = true; e.scale *= skill.weak; }
    e.hp = Math.max(0, e.hp - d);
    P.sanity(head ? 1 : -1);
    const kill = e.hp <= 0;
    ev.push({ t: "hit", from: "p", to: e.uid, dmg: d, head, crit, mult, guarded: gm < 1, type: skill.type, hpAfter: e.hp, maxHp: e.maxHp });
    if (kill) { this.kill(e); ev.push({ t: "down", uid: e.uid }); }
    return { dmg: d, kill };
  },

  enemyAttack(e, ev) {
    const S = G.S, sk = e.skill;
    if (sk.kind === "guard") {      // ตั้งรับอย่างเดียว ไม่โจมตี
      ev.push({ t: "guard", uid: e.uid });
      ev.push({ t: "log", text: e.name + " ตั้งรับ (" + sk.name + ") ดาเมจที่ได้รับลด " + Math.round((1 - e.guardMult) * 100) + "%", cls: "info" });
      return;
    }
    ev.push({ t: "actor", id: e.uid });
    let total = 0, dodged = 0;
    for (let i = 0; i < sk.coins && S.hp > 0 && e.alive; i++) {
      const d = this.enemyHit(e, sk, ev);
      if (d === 0) dodged++;
      total += d;
    }
    ev.push({ t: "log", text: e.name + " ใช้ " + sk.name + " ใส่คุณ " + total + " HP" + (dodged ? " (หลบได้ " + dodged + " ครั้ง)" : "") + (G.B.guard < 1 ? " (ลดดาเมจ)" : ""), cls: total ? "bad" : "good" });
    ev.push({ t: "reset" });
  },

  enemyHit(e, sk, ev) {
    const P = G.P, B = G.B, S = G.S;
    const head = Math.random() < 0.5;
    const dodged = Math.random() * 100 < P.dodge();
    let d = 0;
    if (dodged) P.sanity(1);
    else {
      d = Math.max(1, Math.round((sk.power + (head ? sk.cp : 0)) * e.scale * B.guard * G.Assoc.taken() * (1 - P.armorPct() / 100)));
      P.dmg(d); P.sanity(-1);
    }
    ev.push({ t: "hit", from: e.uid, to: "p", dmg: d, head, dodged, type: sk.type, hpAfter: S.hp, maxHp: P.maxHp() });
    if (e.pact > 0 && d > 0 && e.alive) {           // Oufi: ผิดสัญญา
      e.hp = Math.max(0, e.hp - 4);
      ev.push({ t: "dot", uid: e.uid, dmg: 4, label: "ผิดสัญญา", hpAfter: e.hp, maxHp: e.maxHp });
      if (e.hp <= 0) { this.kill(e); ev.push({ t: "down", uid: e.uid }); }
    }
    return d;
  },

  kill(e) {
    const B = G.B, w = G.S.wave;
    e.alive = false;
    if (e.base.flee) this.setFlag(e.base.id, "killed");
    B.loot.xp += e.base.xp + (e.boss ? 0 : w);
    B.loot.ahn += G.rnd(8, 14) + w * 2 + (e.boss ? 60 : 0) + G.Assoc.winAhn();
    (e.base.drops || []).forEach(d => {
      if (Math.random() < d.chance) {
        const n = G.rnd(d.n[0], d.n[1]);
        B.loot.items[d.id] = (B.loot.items[d.id] || 0) + n;
      }
    });
  },

  /* ---------- ประมาณดาเมจ/เหรียญของท่าศัตรู (ใช้แสดงผล) ---------- */
  dmgRange(e, sk) {
    const k = e.scale * (1 - G.P.armorPct() / 100);
    return [Math.max(1, Math.round(sk.power * k)), Math.max(1, Math.round((sk.power + sk.cp) * k))];
  },
  isDanger(e, sk) {
    if (sk.kind === "guard") return false;
    const r = this.dmgRange(e, sk);
    return sk.coins * (r[0] + r[1]) / 2 >= 10;
  },

  /* ---------- จบการต่อสู้ ---------- */
  end(win) {
    const B = G.B, S = G.S;
    B.over = true;
    if (!win) return G.Flow.gameOver();
    const L = B.loot;
    G.P.ahn(L.ahn);
    S.flags = Object.assign({}, S.flags, L.flags);
    for (const id in L.items) G.P.addItem(id, L.items[id]);
    G.P.sanity(6);
    const lv = G.P.gainXp(L.xp);
    G.log("ชนะ! Ahn +" + L.ahn + ", XP +" + L.xp, "good");
    lv.forEach(m => G.log(m, "gold"));
    G.Sfx.play("victory"); if (lv.length) G.Sfx.play("levelup", 900);
    S.phase = "event"; S.pre = false;
    G.Save.save();

    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", dim: true, bg: G.B.bg, caption: "ชัยชนะ" });
    const loot = Object.keys(L.items).map(id => G.ITEMS[id].name + " ×" + L.items[id]).join(", ") || "ไม่มี";
    m.appendChild(G.el("<h2>ชัยชนะ</h2>" + (L.flags && L.flags.finn === "fled" ? "<p class='l-good'>Finn หนีไปได้</p>" : "") + "<p>Ahn +" + L.ahn + ", XP +" + L.xp + "</p><p>ของที่ได้: " + loot + "</p>" +
      lv.map(x => "<p class='l-gold'>" + x + "</p>").join("")));
    G.UI.addBtn(G.UI.btns(m), "ไปต่อที่เหตุการณ์", "", () => G.Event.start());
    G.Dialogue.play(G.Talk.battle(B.enemies, S.wave, "after"));
  },

  /* ---------- วาดหน้าจอต่อสู้ (ช่วงเลือกท่า) ---------- */
  render() {
    const B = G.B, S = G.S, P = G.P;
    const m = G.UI.clearMain();
    G.UI.top();

    G.UI.setScene({
      bg: B.bg, left: "player", pbar: { hp: S.hp, max: P.maxHp() }, order: this.turnOrder().indexOf("p") + 1,
      caption: (G.Team && G.Team.active ? "ตาที่ " : "รอบ ") + B.round,
      enemies: B.enemies.filter(e => !e.fled).map(e => ({
        uid: e.uid, order: e.alive ? this.turnOrder().indexOf(e.uid) + 1 : 0, sprite: e.sprite, name: e.name, hp: e.hp, max: e.maxHp, boss: e.boss,
        selected: e.uid === B.target && e.alive, dead: !e.alive,
        skill: e.alive && e.skill ? { name: e.skill.name, type: e.skill.type, coins: e.skill.coins, guard: e.skill.kind === "guard", danger: this.isDanger(e, e.skill) } : null
      }))
    });
    // คลิกที่ศัตรูในฉากเพื่อเลือกเป้าหมาย
    G.$("scene").querySelectorAll(".efig").forEach(f => {
      f.onclick = () => { const e = this.enemy(f.dataset.uid); if (e && e.alive && !B.busy) { B.target = e.uid; this.render(); } };
    });

    const ib = G.$("infobox"); ib.hidden = false; ib.innerHTML = this.targetInfo();

    if (this.canAct()) this.mainView(m);
    if (G.Team && G.Team.active) G.OnlineUI.teamStrip(m);
    const pop = G.$("popup");
    if (B.view === "items") { pop.hidden = false; this.itemsView(pop); }
  },

  mainView(box) {
    const B = G.B, S = G.S, P = G.P;
    const cons = Object.keys(S.inv).filter(id => G.ITEMS[id].type === "consumable");
    const row = document.createElement("div"); row.className = "battlerow"; box.appendChild(row);
    this.assocBar(box, row);
    const cards = document.createElement("div"); cards.className = "skillrow"; row.appendChild(cards);
    G.playerSkills(S).forEach(k => {
      const cd = B.cd[k.id] || 0, noEn = S.energy < k.cost, noAhn = S.ahn < (k.payAhn || 0);
      const b = document.createElement("button");
      b.className = "skill card" + (k.type ? " ty-" + k.type : " ty-none") + (k.sig ? " sig" : "");
      const wait = G.Assoc.block(k);
      b.disabled = cd > 0 || noEn || noAhn || !!wait;
      b.title = k.desc;
      let coins = "";
      for (let i = 0; i < (k.coins || 0); i++) coins += "<i class='cn'></i>";
      b.innerHTML = '<span class="cost">' + k.cost + "</span><b>" + k.name + "</b>" +
        (k.type ? '<span class="t-' + k.type + '">' + G.TYPE_TH[k.type] + " " + (k.power + P.atk() + G.Assoc.power(k)) + "</span><span class='coins'>" + coins + "</span>" : k.kind === "buff" ? "" : "<span class='kind'>" + (k.kind === "guard" ? G.icon("guard") + "ป้องกัน" : G.icon("heart") + "ฟื้นฟู") + "</span>") +
        (k.sig && k.tags.length ? "<span class='sigfx'>" + k.tags.join("<br>") + "</span>" : "") +
        (k.cd ? "<small>CD " + k.cd + "</small>" : "") +
        (cd > 0 ? '<em>CD ' + cd + "</em>" : noEn ? "<em>พลังไม่พอ</em>" : noAhn ? "<em>Ahn ไม่พอ</em>" : wait ? "<em>" + wait + "</em>" : "");
      b.onclick = () => this.useSkill(k);
      cards.appendChild(b);
    });
    const side = document.createElement("div"); side.className = "sidebtns"; row.appendChild(side);
    G.UI.addBtn(side, G.icon("bag") + "ไอเทม", cons.length ? "×" + cons.length : "ไม่มี", () => { B.view = B.view === "items" ? "main" : "items"; this.render(); }, !cons.length).classList.toggle("on", B.view === "items");
    G.UI.addBtn(side, G.icon("mind") + "สมาธิ", "+2 พลัง", () => this.focus());
  },

  /* แถบความสามารถ Association: ปุ่มสลับโหมด (ไม่เสียเทิร์น) หรือข้อความสถานะ */
  assocBar(box, row) {
    const d = G.Assoc.def();
    const dir = G.Assoc.dirKey();
    if (!d && !dir) return;
    const st = G.Assoc.state(), bar = document.createElement("div");
    bar.className = "ascbar";
    const tag = G.el("<b>Section " + G.Assoc.section() + (dir ? " " + G.DIRS[dir].name : "") + "</b>");
    if (dir) tag.title = G.Assoc.perkOf(G.Assoc.id(), dir);
    bar.appendChild(tag);
    ((d && d.chips) || []).forEach(c => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = c.label; b.title = c.note;
      b.disabled = G.S.level < c.unlock; b.setAttribute("aria-pressed", st.pick === c.id);
      b.onclick = () => { st.pick = c.id; this.render(); };
      bar.appendChild(b);
    });
    const cur = d && d.chips && d.chips.find(c => c.id === st.pick);
    bar.appendChild(G.el("<span>" + (cur ? cur.note : d && d.info ? d.info(st) : "") + "</span>"));
    box.insertBefore(bar, row);
  },

  itemsView(box) {
    const grid = document.createElement("div"); grid.className = "itemlist"; box.appendChild(grid);
    Object.keys(G.S.inv).filter(id => G.ITEMS[id].type === "consumable").forEach(id => {
      const b = document.createElement("button"); b.className = "skill";
      b.innerHTML = "<b>" + G.ITEMS[id].name + " ×" + G.S.inv[id] + "</b><small>" + G.ITEMS[id].desc + "</small>";
      b.onclick = () => this.useItem(id);
      grid.appendChild(b);
    });
  },

  /* ลำดับออกท่าตามความเร็ว (โชว์เป็นเลขบนตัวละคร) */
  turnOrder() {
    return [{ id: "p", speed: G.B.pSpeed }].concat(this.alive().map(e => ({ id: e.uid, speed: e.speed })))
      .sort((a, b) => b.speed - a.speed).map(r => r.id);
  },

  /* บรรทัดสรุปเป้าหมาย: ชื่อ, HP, จุดอ่อน, ดาเมจของท่าที่เตรียมไว้ (ตัวเลขละเอียดอยู่ใน tooltip) */
  targetInfo() {
    const e = this.enemy(G.B.target);
    if (!e) return "";
    const sk = e.skill, head = "<b>" + e.name + "</b><span>HP " + e.hp + "/" + e.maxHp + "</span>" + (e.fleeIn ? '<span class="intent">หนีใน ' + e.fleeIn + " เทิร์น</span>" : "");
    if (sk.kind === "guard") return head + '<span class="intent">' + G.icon("guard") + "ตั้งรับ ลดดาเมจ " + Math.round((1 - sk.guard) * 100) + "%</span>";
    const r = this.dmgRange(e, sk);
    const weak = Object.keys(e.res).filter(k => e.res[k] > 1).map(k => G.TYPE_TH[k]).join(" ");
    const tip = sk.name + " (" + G.TYPE_TH[sk.type] + ") พลัง " + Math.round(sk.power * e.scale * 10) / 10 + " +" + Math.round(sk.cp * e.scale * 10) / 10 + " ต่อหัว";
    return head + (weak ? "<span>อ่อนต่อ" + weak + "</span>" : "") +
      '<span class="intent" title="' + tip + '">ดาเมจ ' + r[0] + "–" + r[1] + " ×" + sk.coins + "</span>";
  }
};
