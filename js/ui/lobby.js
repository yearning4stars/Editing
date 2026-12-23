"use strict";
/* หน้า Lobby: ใบสมัครงาน (กระดาษ 3 มิติที่เอียงตามเมาส์) + ร้านสำนักงาน (ใช้ Ahn สะสม) */
G.Lobby = {
  sel: { origin: "backstreets", sub: null, job: "citizen", reason: "money", name: "", shop: false, open: null, view: "hub", from: "hub" },
  cam: { x: 0, y: 0, tx: 0, ty: 0, last: 0, raf: 0 },

  open() {
    const lb = G.$("lobby");
    lb.hidden = false;
    G.$("menu").hidden = true;
    G.$("overlay").hidden = true;
    this.sel.view = "hub"; this.sel.shop = false; this.sel.open = null;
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
      if (t - c.last > 2500) { c.tx = Math.sin(t / 1700) * 0.45; c.ty = Math.cos(t / 2300) * 0.3; }   // ไม่ขยับเมาส์ = แกว่งเอง
      c.x += (c.tx - c.x) * 0.07; c.y += (c.ty - c.y) * 0.07;
      const sc = lb.querySelector(".lb-scene");
      if (sc) sc.style.transform = "rotateY(" + (c.x * 9).toFixed(2) + "deg) rotateX(" + (-c.y * 7).toFixed(2) + "deg)";
      lb.style.setProperty("--cx", c.x.toFixed(3)); lb.style.setProperty("--cy", c.y.toFixed(3));
      lb.style.setProperty("--gx", (50 + c.x * 45).toFixed(1) + "%"); lb.style.setProperty("--gy", (30 + c.y * 40).toFixed(1) + "%");
    };
    c.raf = requestAnimationFrame(loop);
  },
  stopCam() { if (this.cam.raf) cancelAnimationFrame(this.cam.raf); this.cam.raf = 0; },

  preview(job, reason, origin) {
    const st = {};
    [job.stats, reason.stats, origin.stats].forEach(o => Object.keys(o).forEach(k => st[k] = (st[k] || 0) + o[k]));
    return st;
  },

  tab(en, th) { return '<div class="lb-lab"><span>' + en + (th ? ' <small>' + th + "</small>" : "") + "</span></div>"; },

  logo() {
    return '<svg class="lb-logo" viewBox="0 0 64 64"><path d="M32 3 61 32 32 61 3 32Z" fill="#fff" stroke="#000" stroke-width="4"/><path d="M32 12 52 32 32 52 12 32Z" fill="none" stroke="#000" stroke-width="3"/><path d="M32 22 42 32 32 42 22 32Z" fill="#000"/></svg>';
  },

  /* โครงกระดาษ 3 มิติ: กระดาษซ้อนด้านหลัง 2 แผ่น + แผ่นจริง + แสงสะท้อนตามเมาส์ */
  frame(inner) {
    return '<div class="lb-bg"></div><div class="lb-stage"><div class="lb-scene"><div class="lb-sheet s2"></div><div class="lb-sheet s1"></div>' +
      '<div class="lb-paper">' + inner + '<div class="lb-gloss"></div></div></div></div>';
  },

  /* ---------- ร้านสำนักงาน ---------- */
  renderShop() {
    const lb = G.$("lobby");
    const jobs = G.JOBS.filter(j => j.cost);
    const card = (icon, name, desc, cost, owned, id, kind) =>
      '<div class="lb-item' + (owned ? " owned" : "") + '"><span class="ic">' + icon + "</span><span class='tx'><b>" + name + "</b><small>" + desc + "</small></span>" +
      (owned ? "<em>เป็นเจ้าของแล้ว</em>" : '<button data-buy="' + kind + ":" + id + '"' + (G.Meta.ahn() < cost ? " disabled" : "") + ">" + cost + " Ahn</button>") + "</div>";
    lb.innerHTML = this.frame(
      '<div class="lb-head">' + this.logo() + '<div><h1>FRONT DESK SHOP</h1><small>ร้านสำนักงาน · ใช้ Ahn สะสมจากการเล่นแต่ละรอบ</small></div><div class="lb-money">💰 <b>' + G.Meta.ahn() + "</b></div></div>" +
      '<div class="lb-cols"><div class="lb-col">' + this.tab("EXPERIENCE", "ปลดล็อกประวัติการทำงาน") +
        jobs.map(j => card(j.icon, j.name, j.perk, j.cost, G.Meta.hasJob(j), j.id, "job")).join("") + "</div>" +
      '<div class="lb-col">' + this.tab("PERMANENT PERKS", "อัปเกรดถาวร") +
        G.PERKS.map(pk => card(pk.icon, pk.name, pk.desc, pk.cost, G.Meta.hasPerk(pk.id), pk.id, "perk")).join("") + "</div></div>" +
      '<div class="lb-foot"><div class="lb-submit-note">คืนค่าตอบแทนได้ทุกครั้งที่จบรอบ</div><div class="lb-actions"><button id="lbBack">◀ ย้อนกลับ</button></div></div>');
    lb.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
      const [kind, id] = b.dataset.buy.split(":");
      const ok = kind === "job" ? G.Meta.buyJob(G.JOBS.find(j => j.id === id)) : G.Meta.buyPerk(G.PERKS.find(x => x.id === id));
      if (ok) G.Sfx.play("buy"); this.renderShop();
    });
    G.$("lbBack").onclick = () => { this.sel.shop = false; this.render(); };
  },

  /* ---------- เมนูหลัก (Hub) ---------- */
  renderHub() {
    const lb = G.$("lobby"), sel = this.sel, M = G.Meta.load();
    const saved = G.Save.load();
    const hasSave = saved && saved.stats && saved.inv;
    const btn = (id, icon, t, sub, cls) => '<button id="' + id + '" class="hub-btn ' + (cls || "") + '"><span class="hi">' + icon + "</span><span><b>" + t + "</b><small>" + sub + "</small></span></button>";
    lb.innerHTML = '<div class="lb-bg"></div><div class="hub">' +
      '<div class="hub-title"><small>UNOFFICIAL FAN GAME</small><h1>CITY DAYS</h1><p>ชีวิตของคนธรรมดาในเมือง · 10 เวฟ</p></div>' +
      '<div class="hub-menu">' +
        btn("hbStart", "▶", "เริ่มเกมใหม่", "กรอกใบสมัครงาน", "primary") +
        (hasSave ? btn("hbCont", "⏵", "ทำงานต่อ", "เวฟ " + saved.wave + " · เลเวล " + (saved.level || 1)) : "") +
        btn("hbShop", "🛒", "ร้านสำนักงาน", "ซื้อประวัติ/อัปเกรดถาวร") +
        btn("hbSkills", "📖", "ท่าต่างๆ", "รายการสกิลทั้งหมด") + "</div>" +
      '<div class="hub-side"><div class="hub-wallet"><span class="mcoin"></span><div><small>AHN สะสม</small><b>' + M.ahn + '</b></div></div>' +
        '<div class="hub-stats"><div><small>เล่นไปแล้ว</small><b>' + (M.runs || 0) + ' รอบ</b></div><div><small>ไปไกลสุด</small><b>เวฟ ' + (M.best || 0) + '</b></div>' +
        "<div><small>ประวัติที่ปลดล็อก</small><b>" + (M.jobs.length + 1) + "/" + G.JOBS.length + "</b></div><div><small>อัปเกรดถาวร</small><b>" + M.perks.length + "/" + G.PERKS.length + "</b></div></div></div></div>";
    G.$("hbStart").onclick = () => { sel.view = "form"; this.render(); };
    if (hasSave) G.$("hbCont").onclick = () => this.continueGame(saved);
    G.$("hbShop").onclick = () => { sel.shop = true; this.render(); };
    G.$("hbSkills").onclick = () => { sel.view = "skills"; this.render(); };
  },

  /* ---------- สมุดท่า ---------- */
  renderSkills() {
    const lb = G.$("lobby");
    const rows = G.SKILLS.map(k => {
      let coins = ""; for (let i = 0; i < (k.coins || 0); i++) coins += "<i class='cn'></i>";
      return '<div class="sk-card' + (k.type ? " ty-" + k.type : " ty-none") + '"><div class="sk-cost">' + k.cost + "</div><div class='sk-body'><b>" + k.name + "</b>" +
        (k.type ? '<div><span class="t-' + k.type + '">' + G.TYPE_TH[k.type] + "</span> · พลัง " + k.power + " (+" + k.cp + "/หัว) <span class='coins'>" + coins + "</span></div>" : "") +
        "<small>" + k.desc + "</small></div><div class='sk-meta'><span>ปลดล็อก LV " + k.unlock + "</span><span>คูลดาวน์ " + k.cd + "</span>" + (k.target === "all" ? "<span>ทุกตัว</span>" : "") + "</div></div>";
    }).join("");
    lb.innerHTML = '<div class="lb-bg"></div><div class="hub codex"><div class="hub-title"><h1>📖 ท่าต่างๆ</h1><p>ตัวเลขมุมซ้ายบน = พลังงานที่ใช้ · เหรียญทอยหัวเพิ่มพลังตามโอกาสของ Sanity</p></div>' +
      '<div class="sk-list">' + rows + '</div><div class="hub-foot"><button id="lbBack">◀ เมนูหลัก</button></div></div>';
    G.$("lbBack").onclick = () => { this.sel.view = "hub"; this.render(); };
  },

  /* ---------- ใบสมัคร ---------- */
  render() {
    if (this.sel.shop) { this.sel.open = null; return this.renderShop(); }
    if (this.sel.view === "hub") return this.renderHub();
    if (this.sel.view === "skills") return this.renderSkills();
    const lb = G.$("lobby"), sel = this.sel;
    if (!G.Meta.hasJob(G.JOBS.find(j => j.id === sel.job))) sel.job = "citizen";
    const job = G.JOBS.find(j => j.id === sel.job), reason = G.REASONS.find(r => r.id === sel.reason);
    const saved = G.Save.load();
    const hasSave = saved && saved.stats && saved.inv;
    const origin = G.originEffect(sel.origin, sel.sub);
    const st = this.preview(job, reason, origin);
    const oDef = G.ORIGINS.find(x => x.id === sel.origin), subs = oDef.sub ? G.ORIGIN_SUBS[oDef.sub] : null;
    const statTxt = G.STATS.map(s => '<span class="' + (st[s.k] ? "up" : "") + '">' + s.th + " +" + (st[s.k] || 0) + "</span>").join("");
    const perks = G.Meta.load().perks.length;

    lb.innerHTML = this.frame(
      '<div class="lb-head">' + this.logo() + "<div><h1>JOB APPLICATION</h1><small>ใบสมัครงาน · สำนักงานจัดหางานเขตซอยหลัง</small></div>" +
        '<div class="lb-money" title="Ahn สะสมสำหรับซื้อที่ร้านสำนักงาน">💰 <b>' + G.Meta.ahn() + "</b></div></div>" +
      '<div class="lb-top"><div class="lb-fields">' +
        this.tab("NAME", "ชื่อผู้สมัคร") + '<input id="lbName" class="lb-field" type="text" maxlength="24" value="' + sel.name.replace(/"/g, "&quot;") + '">' +
        this.tab("FORMER OFFICE", "อดีตสังกัด") + '<div class="lb-field ro">' + job.org + "</div>" + "</div>" +
        '<div class="lb-photo">' + this.tab("PHOTO I.D", "") + '<label class="lb-frame" title="กดเพื่อใส่รูป">' + G.UI.ball("lb") + '<input id="lbFile" type="file" accept="image/*" hidden></label>' +
        "<small>" + (G.Avatar.get() ? '<a id="lbPhClear">ลบรูป</a>' : "กดกรอบเพื่อใส่รูป · ไม่ใส่ = หมายเลข " + G.Avatar.number()) + "</small></div></div>" +
      '<div class="lb-origin">' + this.tab("ORIGIN", "ที่มา") + '<div class="lb-orow"><div class="lb-ocol">' +
        '<button class="lb-select' + (sel.open === "origin" ? " open" : "") + '" data-open="origin"><span>' + oDef.icon + " " + oDef.name + "</span><i>▾</i></button>" +
        (sel.open === "origin" ? '<div class="lb-menu down">' + G.ORIGINS.map(x => '<button class="lb-row' + (x.id === sel.origin ? " on" : "") + '" data-origin="' + x.id + '"><span>' + x.icon + " <b>" + x.name + "</b></span><small>" + (x.sub ? "เลือกต่อ ▸" : x.perk) + "</small></button>").join("") + "</div>" : "") + "</div>" +
        (subs ? '<div class="lb-ocol"><button class="lb-select' + (sel.open === "sub" ? " open" : "") + '" data-open="sub"><span>' + origin.icon + " " + (G.ORIGIN_SUBS[oDef.sub].find(x => x.id === origin.sub) || {}).name + "</span><i>▾</i></button>" +
        (sel.open === "sub" ? '<div class="lb-menu down">' + subs.map(x => '<button class="lb-row' + (x.id === origin.sub ? " on" : "") + '" data-sub="' + x.id + '"><span>' + x.icon + " <b>" + x.name + "</b></span><small>" + x.perk + "</small></button>").join("") + "</div>" : "") + "</div>" : "") + "</div>" +
        '<div class="lb-note"><b>' + origin.name + "</b><br>" + origin.note + '<div class="perk">โบนัส: ' + origin.perk + "</div></div></div>" +
      '<div class="lb-cols">' +
        '<div class="lb-col">' + this.tab("REASON", "เหตุผลที่สมัครงานนี้") + '<div class="lb-hint">กดเพื่อเลือก</div>' +
          '<button class="lb-select' + (sel.open === "reason" ? " open" : "") + '" data-open="reason"><span>' + reason.name + "</span><i>▾</i></button>" +
          (sel.open === "reason" ? '<div class="lb-menu">' + G.REASONS.map(r => '<button class="lb-row' + (r.id === sel.reason ? " on" : "") + '" data-reason="' + r.id + '"><b>' + r.name + "</b><small>" + r.perk + "</small></button>").join("") + "</div>" : "") +
          '<div class="lb-note"><b>' + reason.name + "</b><br>" + reason.note + '<div class="perk">โบนัส: ' + reason.perk + "</div></div>" +
          '<div class="lb-sum">' + statTxt + "</div></div>" +
        '<div class="lb-col">' + this.tab("BACKGROUND", "ประวัติการทำงาน") + '<div class="lb-hint">กดเพื่อเลือก</div>' +
          '<button class="lb-select' + (sel.open === "job" ? " open" : "") + '" data-open="job"><span>' + job.icon + " " + job.name + "</span><i>▾</i></button>" +
          (sel.open === "job" ? '<div class="lb-menu">' + G.JOBS.map(j => {
            const own = G.Meta.hasJob(j);
            return '<button class="lb-row job' + (j.id === sel.job ? " on" : "") + (own ? "" : " locked") + '" data-job="' + j.id + '"' + (own ? "" : " data-locked=1") + "><span>" + (own ? j.icon : "🔒") + " <b>" + j.name + "</b></span><small>" + (own ? j.org : j.cost + " Ahn") + "</small></button>"; }).join("") + "</div>" : "") +
          '<div class="lb-note"><b>' + job.title + "</b><br>" + job.note + '<div class="perk">โบนัส: ' + job.perk + "</div></div></div></div>" +
      '<div class="lb-foot"><div class="lb-submit-note">SUBMIT TO FRONT DESK WHEN FINISHED' + (perks ? " · อัปเกรดถาวร " + perks + " อย่างทำงานอยู่" : "") + '</div><div class="lb-actions">' +
        (hasSave ? '<button id="lbContinue">▶ ทำงานต่อ (เวฟ ' + saved.wave + ")</button>" : "") +
        '<button id="lbMenu">◀ เมนูหลัก</button>' +
        '<button id="lbShop">🛒 ร้านสำนักงาน</button>' +
        '<button id="lbSubmit" class="primary">📝 ยื่นใบสมัคร</button></div></div>');

    lb.querySelectorAll("[data-open]").forEach(b => b.onclick = e => { e.stopPropagation(); this.keepName(); sel.open = sel.open === b.dataset.open ? null : b.dataset.open; this.render(); });
    lb.querySelectorAll("[data-job]").forEach(b => b.onclick = () => { this.keepName(); sel.open = null; if (b.dataset.locked) { sel.shop = true; return this.render(); } sel.job = b.dataset.job; this.render(); });
    lb.querySelectorAll("[data-origin]").forEach(b => b.onclick = () => { this.keepName(); sel.origin = b.dataset.origin; sel.sub = null; sel.open = null; this.render(); });
    lb.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => { this.keepName(); sel.sub = b.dataset.sub; sel.open = null; this.render(); });
    lb.querySelectorAll("[data-reason]").forEach(b => b.onclick = () => { this.keepName(); sel.reason = b.dataset.reason; sel.open = null; this.render(); });
    lb.onclick = e => { if (sel.open && !e.target.closest(".lb-menu, .lb-select")) { this.keepName(); sel.open = null; this.render(); } };
    G.$("lbShop").onclick = () => { this.keepName(); sel.shop = true; this.render(); };
    G.$("lbMenu").onclick = () => { this.keepName(); sel.view = "hub"; this.render(); };
    G.$("lbFile").onchange = e => { const f = e.target.files[0]; if (!f) return; this.keepName(); G.Avatar.fromFile(f, ok => { if (!ok) alert("เปิดไฟล์รูปนี้ไม่ได้"); this.render(); }); };
    const clr = G.$("lbPhClear"); if (clr) clr.onclick = e => { e.preventDefault(); this.keepName(); G.Avatar.clear(); this.render(); };
    G.$("lbSubmit").onclick = () => this.submit();
    if (hasSave) G.$("lbContinue").onclick = () => this.continueGame(saved);
  },

  keepName() { const i = G.$("lbName"); if (i) this.sel.name = i.value; },

  submit() {
    this.keepName();
    const name = (this.sel.name || "").trim() || "ผู้สมัครนิรนาม";
    const job = G.JOBS.find(j => j.id === this.sel.job), reason = G.REASONS.find(r => r.id === this.sel.reason);
    const lb = G.$("lobby");
    const stamp = document.createElement("div");
    stamp.className = "lb-stamp"; stamp.textContent = "รับเข้าทำงาน";
    lb.appendChild(stamp); G.Sfx.play("stamp");
    setTimeout(() => { this.close(); G.Flow.begin({ name, job, reason, origin: G.originEffect(this.sel.origin, this.sel.sub) }); }, 900);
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
