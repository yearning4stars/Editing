"use strict";
/* หน้า Lobby: ใบสมัครงาน (กระดาษ 3 มิติที่เอียงตามเมาส์) + ร้านสำนักงาน (ใช้ Ahn สะสม) */
G.Lobby = {
  sel: { origin: "backstreets", sub: null, reason: "nochoice", name: "", weapon: "sword", dir: "west", shop: false, view: "hub", from: "hub" },
  cam: { x: 0, y: 0, tx: 0, ty: 0, last: 0, raf: 0 },

  open() {
    const lb = G.$("lobby");
    lb.hidden = false;
    G.$("menu").hidden = true;
    G.$("overlay").hidden = true;
    this.sel.view = "hub"; this.sel.shop = false; this.page = 0;
    if (!this.sel.name) this.sel.name = "ผู้สมัครหมายเลข " + G.rnd(100, 999);
    this.render();
    this.startCam();
  },
  close() { G.$("lobby").hidden = true; this.stopCam(); },

  /* ---------- กล้องตามเมาส์ (Camera Follow) + แกว่งเบาๆ ตอนไม่ขยับเมาส์ ---------- */
  startCam() {
    const lb = G.$("lobby"), c = this.cam;
    if (c.raf || typeof requestAnimationFrame === "undefined") return;
    const calm = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!this.bound) {
      this.bound = true;
      lb.addEventListener("pointermove", e => {
        const r = lb.getBoundingClientRect();
        c.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        c.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        c.last = performance.now();
      });
    }
    const loop = t => {
      c.raf = requestAnimationFrame(loop);
      if (calm) return;
      if (t - c.last > 2500) { c.tx = 0; c.ty = 0; }   // ไม่ขยับเมาส์ = กลับมาตั้งตรง
      c.x += (c.tx - c.x) * 0.07; c.y += (c.ty - c.y) * 0.07;
      const sc = lb.querySelector(".lb-scene");
      if (sc) sc.style.transform = "rotateY(" + (c.x * 3).toFixed(2) + "deg) rotateX(" + (-c.y * 2).toFixed(2) + "deg)";
      lb.style.setProperty("--cx", c.x.toFixed(3)); lb.style.setProperty("--cy", c.y.toFixed(3));
      lb.style.setProperty("--gx", (50 + c.x * 45).toFixed(1) + "%"); lb.style.setProperty("--gy", (30 + c.y * 40).toFixed(1) + "%");
    };
    c.raf = requestAnimationFrame(loop);
  },
  stopCam() { if (this.cam.raf) cancelAnimationFrame(this.cam.raf); this.cam.raf = 0; },

  preview(reason, origin) {
    const st = {};
    [reason.stats, origin.stats].forEach(o => Object.keys(o).forEach(k => st[k] = (st[k] || 0) + o[k]));
    return st;
  },

  tab(en, th) { return '<div class="lb-lab"><span>' + (th || en) + "</span></div>"; },

  logo() {
    return '<svg class="lb-logo" viewBox="0 0 64 64"><path d="M32 3 61 32 32 61 3 32Z" fill="#fff" stroke="#000" stroke-width="4"/><path d="M32 12 52 32 32 52 12 32Z" fill="none" stroke="#000" stroke-width="3"/><path d="M32 22 42 32 32 42 22 32Z" fill="#000"/></svg>';
  },

  /* โครงกระดาษ 3 มิติ: กระดาษซ้อนด้านหลัง 2 แผ่น + แผ่นจริง + แสงสะท้อนตามเมาส์ */
  frame(inner) {
    return '<div class="lb-bg"></div><div class="lb-stage"><div class="lb-scene"><div class="lb-sheet s1"></div>' +
      '<div class="lb-paper">' + inner + '</div></div></div>';
  },

  /* ---------- เมนูหลัก (Hub): รายการเมนูซ้าย + สมุดบัญชีพนักงานบนกระดาษขวา ---------- */
  renderHub() {
    const lb = G.$("lobby"), sel = this.sel, M = G.Meta.load();
    const saved = G.Save.load();
    const hasSave = saved && saved.stats && saved.inv;
    const btn = (id, icon, t, sub, cls) => '<button id="' + id + '" class="hub-btn ' + (cls || "") + '">' + G.icon(icon) + "<b>" + t + "</b><small>" + sub + "</small></button>";
    const row = (k, v) => "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>";
    const jobs = G.originEntries();
    lb.innerHTML = '<div class="lb-bg"></div><div class="hub">' +
      '<div class="hub-main"><div class="hub-title"><h1>CITY DAYS</h1><p>ชีวิตของคนธรรมดาในเมือง ให้รอดครบ 10 เวฟ</p></div>' +
      '<div class="hub-menu">' +
        (hasSave ? btn("hbCont", "play", "ทำงานต่อ", "เวฟ " + saved.wave + " เลเวล " + (saved.level || 1), "primary") : "") +
        btn("hbStart", "file", "เริ่มเกมใหม่", "กรอกใบสมัครงาน", hasSave ? "" : "primary") +
        btn("hbShop", "shop", "ร้านสำนักงาน", "ซื้อที่มาและอัปเกรดถาวร") +
        btn("hbSkills", "book", "ท่าต่างๆ", "รายการสกิลทั้งหมด") +
        btn("hbTeam", "team", "เล่นเป็นทีม", "สูงสุด 4 คน ผลัดกันออกท่า") +
        btn("hbAccount", "user", "บัญชี", G.Cloud.label()) + "</div>" +
      '<p class="hub-legal">เกมแฟนเมดไม่เป็นทางการ ไม่เกี่ยวข้องกับ Project Moon</p></div>' +
      '<div class="hub-slip"><h2>บัญชีผู้สมัคร</h2><dl>' +
        row("Ahn สะสม", M.ahn) + row("เล่นไปแล้ว", (M.runs || 0) + " รอบ") + row("ไปไกลสุด", "เวฟ " + (M.best || 0)) +
        row("ที่มาที่ปลดล็อก", jobs.filter(e => G.Meta.hasJob(e)).length + " / " + jobs.length) +
        row("เหตุผลที่ปลดล็อก", G.REASONS.filter(r => G.reasonOwned(r.id)).length + " / " + G.REASONS.length) + row("อัปเกรดถาวร", M.perks.length + " / " + G.PERKS.length) +
      "</dl></div></div>";
    G.$("hbStart").onclick = () => { sel.view = "form"; this.render(); };
    if (hasSave) G.$("hbCont").onclick = () => this.continueGame(saved);
    G.$("hbShop").onclick = () => { sel.shop = true; this.render(); };
    G.$("hbSkills").onclick = () => { sel.view = "skills"; this.render(); };
    G.$("hbTeam").onclick = () => { sel.view = "team"; this.render(); };
    G.$("hbAccount").onclick = () => { sel.view = "account"; this.render(); };
    if (G.Cloud.connecting) lb.querySelectorAll(".hub-btn").forEach(b => b.disabled = true);   // รอรู้ก่อนว่าเป็นบัญชีไหน
  },

  /* ---------- สมุดท่า ---------- */
  renderSkills() {
    const lb = G.$("lobby");
    const sigs = G.originEntries().concat([{ id: "backstreets", name: "Backstreets", cost: 0 }]).filter((e, i, a) => a.findIndex(x => x.id === e.id) === i)
      .sort((a, b) => (b.id === "backstreets") - (a.id === "backstreets"));
    const byWeapon = Object.keys(G.WEAPONS).reduce((a, k) => a.concat(G.WEAPONS[k].skills.map(s => Object.assign({ weapon: G.WEAPONS[k].name }, s))), []);
    const all = byWeapon.concat(G.SKILLS.filter(k => k.id === "guard" || k.id === "mend"), sigs.filter(e => G.ORIGIN_SKILLS[e.id]).map(e => Object.assign({ from: e.name, got: G.Meta.hasJob(e) }, G.ORIGIN_SKILLS[e.id])),
      Object.keys(G.ASSOC).reduce((list, id) => list.concat(G.ASSOC[id].skills.slice(1).map(k => Object.assign({ from: (sigs.find(e => e.id === "association:" + id) || {}).name || id, got: G.Meta.hasJob(G.unlockEntry("association:" + id)) }, k))), []));
    const rows = all.map(k => {
      let coins = ""; for (let i = 0; i < (k.coins || 0); i++) coins += "<i class='cn'></i>";
      return '<div class="sk-card' + (k.type ? " ty-" + k.type : " ty-none") + '"><div class="sk-cost">' + k.cost + "</div><div class='sk-body'><b>" + k.name + "</b>" +
        (k.type ? '<div><span class="t-' + k.type + '">' + G.TYPE_TH[k.type] + "</span>, พลัง " + k.power + " (+" + k.cp + "/หัว) <span class='coins'>" + coins + "</span></div>" : "") +
        "<small>" + k.desc + "</small></div><div class='sk-meta'>" + (k.sig ? "<span>" + (k.got ? "" : G.icon("lock")) + k.from + "</span>" : "<span>" + (k.weapon ? k.weapon + ", " : "") + "LV " + k.unlock + "</span>") + "<span>คูลดาวน์ " + k.cd + "</span>" + (k.target === "all" ? "<span>ทุกตัว</span>" : "") + "</div></div>";
    }).join("");
    lb.innerHTML = '<div class="lb-bg"></div><div class="hub codex"><div class="hub-title"><h1>ท่าต่างๆ</h1><p>ตัวเลขมุมซ้ายบนคือพลังงานที่ใช้ เหรียญทอยหัวเพิ่มพลังตามโอกาสของ Sanity</p></div>' +
      '<div class="sk-list">' + rows + '</div><div class="hub-foot"><button id="lbBack">' + G.icon("back") + 'เมนูหลัก</button></div></div>';
    G.$("lbBack").onclick = () => { this.sel.view = "hub"; this.render(); };
  },

  /* ---------- ใบสมัคร ---------- */
  render() {
    if (this.sel.shop) return this.renderShop();
    if (this.sel.view === "hub") return this.renderHub();
    if (this.sel.view === "skills") return this.renderSkills();
    if (this.sel.view === "account") return G.OnlineUI.renderAccount();
    if (this.sel.view === "team") return G.OnlineUI.renderTeam();
    const lb = G.$("lobby"), sel = this.sel;
    if (!G.originOwned(sel.origin, sel.sub)) { sel.origin = "backstreets"; sel.sub = null; }
    if (!G.reasonOwned(sel.reason)) sel.reason = "nochoice";
    const reason = G.REASONS.find(r => r.id === sel.reason);
    const saved = G.Save.load();
    const hasSave = saved && saved.stats && saved.inv;
    const origin = G.originEffect(sel.origin, sel.sub);
    const st = this.preview(reason, origin);
    const oDef = G.ORIGINS.find(x => x.id === sel.origin), subs = oDef.sub ? G.ORIGIN_SUBS[oDef.sub] : null;
    const statTxt = G.STATS.map(s => '<span class="' + (st[s.k] ? "up" : "") + '">' + s.th + " +" + (st[s.k] || 0) + "</span>").join("");
    const perks = G.Meta.load().perks.length;

    lb.innerHTML = this.frame(
      '<div class="lb-head">' + this.logo() + "<div><h1>ใบสมัครงาน</h1><small>สำนักงานจัดหางานเขตซอยหลัง</small></div>" +
        '<div class="lb-money" title="Ahn สะสมสำหรับซื้อที่ร้านสำนักงาน">Ahn <b>' + G.Meta.ahn() + "</b></div></div>" +
      '<div class="lb-top"><div class="lb-fields">' +
        this.tab("NAME", "ชื่อผู้สมัคร") + '<input id="lbName" class="lb-field" type="text" maxlength="24" value="' + sel.name.replace(/"/g, "&quot;") + '">' +
        this.tab("AFFILIATION", "สังกัดเดิม") + '<div class="lb-field ro">' + origin.org + "</div>" + "</div>" +
        '<div class="lb-photo">' + this.tab("รูปติดบัตร", "") + '<label class="lb-frame" title="กดเพื่อใส่รูป">' + G.UI.ball("lb") + '<input id="lbFile" type="file" accept="image/*" hidden></label>' +
        "<small>" + (G.Avatar.get() ? '<a id="lbPhClear">ลบรูป</a>' : "กดกรอบเพื่อใส่รูป, ไม่ใส่ = หมายเลข " + G.Avatar.number()) + "</small></div></div>" +
      '<div class="lb-origin">' + this.tab("ORIGIN", "ที่มา") + '<div class="lb-orow"><div class="lb-ocol">' +
        '<button class="lb-select" data-open="origin"><span>' + oDef.name + "</span><em>เปิดความทรงจำ</em></button></div>" +
        (subs ? '<div class="lb-ocol"><button class="lb-select" data-open="sub"><span>' + (subs.find(x => x.id === origin.sub) || {}).name + "</span><em>เปิดความทรงจำ</em></button></div>" : "") + "</div>" +
        '<div class="lb-note"><b>' + origin.name + "</b><br>" + origin.note + '<div class="perk">โบนัส: ' + origin.perk + "</div>" +
        this.originMoves(sel.origin, origin.sub) + "</div>" + (sel.origin === "association" ? this.dirPick(origin.sub) : "") + "</div>" +
      '<div class="lb-cols">' + this.weaponPick(sel.weapon) +
        '<div class="lb-col">' + this.tab("REASON", "เหตุผลที่สมัครงานนี้") +
          '<button class="lb-select" data-open="reason"><span>' + reason.name + "</span><em>เปิดความทรงจำ</em></button>" +
          '<div class="lb-note"><b>' + reason.name + "</b><br>" + reason.note + '<div class="perk">โบนัส: ' + reason.perk + "</div></div>" +
          '<div class="lb-sum">' + statTxt + "</div></div>" + "</div>" +
      '<div class="lb-foot">' + (perks ? '<div class="lb-submit-note">อัปเกรดถาวร ' + perks + ' อย่างทำงานอยู่</div>' : "") + '<div class="lb-actions">' +
        (hasSave ? '<button id="lbContinue">' + G.icon("play") + 'ทำงานต่อ (เวฟ ' + saved.wave + ")</button>" : "") +
        '<button id="lbMenu">' + G.icon("back") + 'เมนูหลัก</button>' +
        '<button id="lbShop">' + G.icon("shop") + 'ร้านสำนักงาน</button>' +
        '<button id="lbSubmit" class="primary">ยื่นใบสมัคร</button></div></div>');

    lb.querySelectorAll("[data-open]").forEach(b => b.onclick = () => { this.keepName(); G.Memory.open(b.dataset.open); });
    this.bindWeapon();
    lb.onclick = null;
    lb.querySelectorAll("[data-dir]").forEach(b => b.onclick = () => { this.keepName(); sel.dir = b.dataset.dir; this.render(); });

    G.$("lbShop").onclick = () => { this.keepName(); sel.shop = true; this.render(); };
    G.$("lbMenu").onclick = () => { this.keepName(); sel.view = "hub"; this.render(); };
    G.$("lbFile").onchange = e => { const f = e.target.files[0]; if (!f) return; this.keepName(); G.Avatar.fromFile(f, ok => { if (!ok) alert("เปิดไฟล์รูปนี้ไม่ได้"); this.render(); }); };
    const clr = G.$("lbPhClear"); if (clr) clr.onclick = e => { e.preventDefault(); this.keepName(); G.Avatar.clear(); this.render(); };
    G.$("lbSubmit").onclick = () => this.submit();
    if (hasSave) G.$("lbContinue").onclick = () => this.continueGame(saved);
  },

  /* บรรทัดท่าประจำที่มา (Association มีกลไกและท่าหลายท่า) */
  originMoves(id, sub) {
    const a = id === "association" && G.ASSOC[sub];
    if (a) return '<div class="perk">' + a.about + "<br>ท่า: <b>" + a.skills.map(k => k.name).join(", ") + "</b></div>";
    const sk = G.ORIGIN_SKILLS[G.originKey(id, sub)];
    return sk ? '<div class="perk">สกิล: <b>' + sk.name + "</b>" + (sk.type ? " (" + G.TYPE_TH[sk.type] + ")" : "") + ", " + sk.desc + "</div>" : "";
  },

  /* ทิศของ Association */
  dirPick(sub) {
    const cur = this.sel.dir;
    return '<div class="wp-row dirs" role="group" aria-label="ทิศ">' + Object.keys(G.DIRS).map(k => '<button type="button" data-dir="' + k + '" aria-pressed="' + (k === cur) + '">' + G.DIRS[k].name + "</button>").join("") +
      '</div><div class="lb-note"><b>' + G.DIRS[cur].note + "</b>: " + G.Assoc.perkOf(sub, cur) + "<br>เริ่มที่ Section 6 เลื่อนขั้นทุก 3 เลเวล</div>";
  },

  /* เลือกอาวุธเริ่มต้น: บอกสายที่ควรอัพ และชื่อท่าทั้งชุด */
  weaponPick(cur) {
    const w = G.WEAPONS[cur];
    return '<div class="lb-col lb-weapon">' + this.tab("WEAPON", "อาวุธติดตัว") + '<div class="wp-row" role="group" aria-label="อาวุธติดตัว">' +
      Object.keys(G.WEAPONS).map(k => '<button type="button" data-weapon="' + k + '" aria-pressed="' + (k === cur) + '">' + G.WEAPONS[k].name + "</button>").join("") + "</div>" +
      '<div class="lb-note"><b>ควรอัพ ' + G.weaponBuild(w) + "</b> (" + w.note + ")<br>" + w.why +
      '<div class="wp-moves">' + w.skills.map(k => '<span class="t-' + k.type + '" title="' + k.desc + '">' + k.name + (k.unlock > 1 ? " <small>LV " + k.unlock + "</small>" : "") + "</span>").join("") + "</div></div></div>";
  },
  bindWeapon() {
    const lb = G.$("lobby");
    lb.querySelectorAll("[data-weapon]").forEach(b => b.onclick = () => {
      this.sel.weapon = b.dataset.weapon;
      lb.querySelector(".lb-weapon").outerHTML = this.weaponPick(this.sel.weapon);
      this.bindWeapon();
      lb.querySelector('[data-weapon="' + this.sel.weapon + '"]').focus({ preventScroll: true });
    });
  },

  keepName() { const i = G.$("lbName"); if (i) this.sel.name = i.value; },

  submit() {
    this.keepName();
    const name = (this.sel.name || "").trim() || "ผู้สมัครนิรนาม";
    const reason = G.REASONS.find(r => r.id === this.sel.reason);
    const lb = G.$("lobby");
    const stamp = document.createElement("div");
    stamp.className = "lb-stamp"; stamp.textContent = "รับเข้าทำงาน";
    lb.appendChild(stamp); G.Sfx.play("stamp");
    setTimeout(() => { this.close(); G.Flow.begin({ name, reason, weapon: this.sel.weapon, dir: this.sel.dir, origin: G.originEffect(this.sel.origin, this.sel.sub) }); }, 900);
  },

  continueGame(saved) {
    this.close();
    G.S = saved;
    G.P.clampHp();
    G.log("โหลดเกมที่บันทึกไว้ (เวฟ " + G.S.wave + ")", "info");
    if (G.S.phase === "event") G.Event.start();
    else if (G.S.phase === "rest") G.Rest.start();
    else if (G.S.phase === "end") G.Flow.reset();
    else G.Battle.start();
  }
};
