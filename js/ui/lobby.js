"use strict";
/* หน้า Lobby: ใบสมัครงาน (ชื่อ + ประวัติ + เหตุผล) แล้วกด "ยื่นใบสมัคร" เพื่อเริ่มเกม */
G.Lobby = {
  sel: { job: "citizen", reason: "money", name: "" },

  open() {
    const lb = G.$("lobby");
    lb.hidden = false;
    G.$("menu").hidden = true;
    G.$("overlay").hidden = true;
    if (!this.sel.name) this.sel.name = "ผู้สมัครหมายเลข " + G.rnd(100, 999);
    this.render();
  },
  close() { G.$("lobby").hidden = true; },

  preview(job, reason) {
    const st = {};
    [job.stats, reason.stats].forEach(o => Object.keys(o).forEach(k => st[k] = (st[k] || 0) + o[k]));
    return st;
  },

  render() {
    const lb = G.$("lobby"), sel = this.sel;
    const job = G.JOBS.find(j => j.id === sel.job), reason = G.REASONS.find(r => r.id === sel.reason);
    const saved = G.Save.load();
    const hasSave = saved && saved.stats && saved.inv;
    const st = this.preview(job, reason);
    const statTxt = G.STATS.map(s => '<span class="' + (st[s.k] ? "up" : "") + '">' + s.th + " +" + (st[s.k] || 0) + "</span>").join("");

    lb.innerHTML =
      '<div class="lb-wrap">' +
        '<header class="lb-title"><h1>CITY DAYS</h1><small>สำนักงานจัดหางานเขตซอยหลัง · แบบฟอร์มรับสมัครคนทำงานรายวัน</small></header>' +
        '<div class="lb-paper">' +
          '<div class="lb-row"><label>ชื่อผู้สมัคร<input id="lbName" type="text" maxlength="24" value="' + sel.name.replace(/"/g, "&quot;") + '"></label>' +
          '<div class="lb-photo"><label class="lb-ph" title="กดเพื่อใส่รูป">' + G.UI.ball("lb") + '<input id="lbFile" type="file" accept="image/*" hidden></label>' +
          '<small>รูปติดใบสมัคร<br>' + (G.Avatar.get() ? '<a id="lbPhClear">ลบรูป</a>' : "กดวงกลมเพื่อใส่รูป<br>(ไม่ใส่ = หมายเลข " + G.Avatar.number() + ")") + '</small></div>' +
          '<div class="lb-pos">ตำแหน่งที่สมัคร<b>ผู้รอดชีวิตรายวัน · 10 วัน</b></div></div>' +
          "<h3>1. ประวัติการทำงานล่าสุด</h3>" +
          '<div class="lb-jobs">' + G.JOBS.map(j =>
            '<button class="lb-job' + (j.id === sel.job ? " on" : "") + '" data-job="' + j.id + '"><span class="ic">' + j.icon + "</span><b>" + j.name + "</b><small>" + j.org + "</small></button>").join("") + "</div>" +
          '<div class="lb-detail"><b>' + job.title + "</b> — " + job.note + '<div class="perk">โบนัสจากประวัติ: ' + job.perk + "</div></div>" +
          "<h3>2. เหตุผลที่สมัครงานนี้</h3>" +
          '<div class="lb-reasons">' + G.REASONS.map(r =>
            '<button class="lb-reason' + (r.id === sel.reason ? " on" : "") + '" data-reason="' + r.id + '"><b>' + r.name + "</b><small>" + r.perk + "</small></button>").join("") + "</div>" +
          '<div class="lb-sum"><span>สรุปค่าเริ่มต้น</span>' + statTxt + "</div>" +
        "</div>" +
        '<div class="lb-actions">' +
          (hasSave ? '<button id="lbContinue">▶ ทำงานต่อ (เวฟ ' + saved.wave + ")</button>" : "") +
          '<button id="lbSubmit" class="primary">📝 ยื่นใบสมัคร</button>' +
        "</div>" +
      "</div>";

    lb.querySelectorAll("[data-job]").forEach(b => b.onclick = () => { this.keepName(); sel.job = b.dataset.job; this.render(); });
    lb.querySelectorAll("[data-reason]").forEach(b => b.onclick = () => { this.keepName(); sel.reason = b.dataset.reason; this.render(); });
    G.$("lbFile").onchange = e => { const f = e.target.files[0]; if (!f) return; this.keepName(); G.Avatar.fromFile(f, ok => { if (!ok) alert("เปิดไฟล์รูปนี้ไม่ได้"); this.render(); }); };
    const clr = G.$("lbPhClear"); if (clr) clr.onclick = () => { this.keepName(); G.Avatar.clear(); this.render(); };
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
    setTimeout(() => { this.close(); G.Flow.begin({ name, job, reason }); }, 900);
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
