"use strict";
/* หน้าจอบัญชี ห้องทีม และแถบสมาชิกระหว่างเล่น */
G.OnlineUI = {
  msg: "", busy: false, typed: "", pick: { origin: "backstreets", reason: "nochoice", weapon: "sword", dir: "west" },

  page(title, sub, body) {
    const lb = G.$("lobby");
    lb.onclick = null;
    lb.innerHTML = '<div class="lb-bg"></div><div class="online"><div class="on-card"><h1>' + title + "</h1><p class='on-sub'>" + sub + "</p>" + body +
      (this.msg ? '<p class="on-msg" role="alert">' + G.esc(this.msg) + "</p>" : "") +
      '<div class="on-foot"><button id="onBack">' + G.icon("back") + "เมนูหลัก</button></div></div></div>";
    G.$("onBack").onclick = () => { this.msg = ""; G.Lobby.sel.view = "hub"; G.Lobby.render(); };
    return lb;
  },

  /* ปุ่มที่รอผลจากเซิร์ฟเวอร์: กันกดซ้ำ และแสดงข้อผิดพลาด */
  async run(fn) {
    if (this.busy) return;
    this.busy = true; this.msg = "";
    G.$("lobby").querySelectorAll(".online button").forEach(b => b.disabled = true);
    try { this.msg = (await fn()) || ""; }
    catch (e) { console.warn(e); this.msg = "ทำรายการไม่สำเร็จ (" + (e.code || e.message) + ")"; }
    this.busy = false;
    G.Cloud.refresh();
  },

  unavailable(title) {
    if (!G.Cloud.configured()) return this.page(title, "ยังไม่ได้ตั้งค่าออนไลน์", "<p>ใส่ค่า Firebase ใน <code>js/online/firebase-config.js</code> ตามขั้นตอนใน <code>ONLINE.md</code></p>");
    if (G.Cloud.connecting) return this.page(title, "กำลังเชื่อมต่อ", "");
    if (!G.Cloud.auth) return this.page(title, "ออฟไลน์", "<p>" + G.Cloud.error + "</p>");
    return null;
  },

  renderAccount() {
    if (this.unavailable("บัญชี")) return;
    if (G.Cloud.user) {
      this.page("บัญชี", "เข้าสู่ระบบเป็น " + G.esc(G.Cloud.name), "<p>Ahn, อัปเกรด, เซฟ และรูปติดบัตรของบัญชีนี้ถูกเก็บขึ้นคลาวด์</p><p class='on-sub'>" + G.Cloud.status + "</p>" +
        '<div class="on-row"><button id="onOut">ออกจากระบบ</button></div>');
      G.$("onOut").onclick = () => this.run(() => G.Cloud.signOut());
      return;
    }
    this.page("บัญชี", "สมัครแล้วข้อมูลที่เล่นไว้ในเครื่องนี้จะถูกคัดลอกเข้าบัญชีใหม่",
      '<form id="onForm"><label>ชื่อผู้ใช้<input id="onName" autocomplete="username" maxlength="20" autocapitalize="off" placeholder="a-z, 0-9, _" value="' + G.esc(this.typed) + '"></label>' +
      '<label>รหัสผ่าน<input id="onPass" type="password" autocomplete="current-password" placeholder="อย่างน้อย 6 ตัว"></label>' +
      '<div class="on-row"><button type="submit" class="primary">เข้าสู่ระบบ</button><button type="button" id="onUp">สมัครบัญชีใหม่</button></div></form>' +
      "<p class='on-sub'>ลืมรหัสผ่านแล้วกู้คืนเองไม่ได้ เพราะบัญชีไม่ผูกอีเมล</p>");
    const go = up => {
      const name = G.$("onName").value, pass = G.$("onPass").value;
      this.typed = name;
      this.run(() => up ? G.Cloud.signUp(name, pass) : G.Cloud.signIn(name, pass));
    };
    G.$("onForm").onsubmit = e => { e.preventDefault(); go(false); };
    G.$("onUp").onclick = () => go(true);
  },

  renderTeam() {
    if (this.unavailable("เล่นเป็นทีม")) return;
    if (!G.Cloud.user) {
      this.page("เล่นเป็นทีม", "ต้องเข้าสู่ระบบก่อน", '<div class="on-row"><button id="onLogin" class="primary">ไปหน้าบัญชี</button></div>');
      G.$("onLogin").onclick = () => { G.Lobby.sel.view = "account"; G.Lobby.render(); };
      return;
    }
    const T = G.Team, d = T.d;
    if (T.code && d && d.status === "lobby") return this.renderRoom(d);
    if (T.code && !d) return this.page("เล่นเป็นทีม", T.error || "กำลังเข้าห้อง", "");
    const last = T.lastCode();
    this.page("เล่นเป็นทีม", "สูงสุด 4 คน ผลัดกันออกท่า",
      (last ? '<div class="on-row"><button id="onResume" class="primary">กลับเข้าห้อง ' + G.esc(last) + "</button></div>" : "") +
      '<div class="on-row"><button id="onCreate"' + (last ? "" : ' class="primary"') + ">สร้างห้องใหม่</button></div>" +
      '<form id="onJoin"><label>รหัสห้องของเพื่อน<input id="onCode" maxlength="6" autocapitalize="characters" autocomplete="off"></label><div class="on-row"><button type="submit">เข้าห้อง</button></div></form>');
    if (last) G.$("onResume").onclick = () => this.run(() => T.join(last));
    G.$("onCreate").onclick = () => this.run(() => T.create());
    G.$("onJoin").onsubmit = e => { e.preventDefault(); const c = G.$("onCode").value; this.run(() => T.join(c)); };
  },

  renderRoom(d) {
    const T = G.Team, me = T.me(), pick = this.pick;
    const origins = G.originEntries().filter(e => G.Meta.hasJob(e));
    if (!origins.some(e => e.id === pick.origin)) pick.origin = "backstreets";
    if (!G.reasonOwned(pick.reason)) pick.reason = "nochoice";
    const rows = [0, 1, 2, 3].map(i => {
      const u = d.uids[i];
      if (!u) return '<li class="empty"><b>' + (i + 1) + "</b><span>ว่าง</span></li>";
      return "<li><b>" + (i + 1) + "</b><span>" + G.esc(d.names[u]) + (u === d.host ? " (หัวหน้าห้อง)" : "") + "</span><em class='" + (d.ready[u] ? "ok" : "") + "'>" + (d.ready[u] ? "พร้อม" : "ยังไม่พร้อม") + "</em></li>";
    }).join("");
    const opt = (list, cur) => list.map(x => '<option value="' + x.id + '"' + (x.id === cur ? " selected" : "") + ">" + x.name + " (" + x.perk + ")</option>").join("");
    const all = d.uids.every(u => d.ready[u]);
    this.page("ห้อง " + G.esc(T.code), "ส่งรหัสนี้ให้เพื่อนที่จะมาเล่นด้วย", '<ol class="on-team">' + rows + "</ol>" +
      '<label>ที่มาของตัวละคร<select id="onOrigin">' + opt(origins, pick.origin) + "</select></label>" +
      '<label>เหตุผลที่สมัครงาน<select id="onReason">' + opt(G.REASONS.filter(r => G.reasonOwned(r.id)), pick.reason) + "</select></label>" +
      '<label>อาวุธติดตัว<select id="onWeapon">' + Object.keys(G.WEAPONS).map(k => '<option value="' + k + '"' + (k === pick.weapon ? " selected" : "") + ">" + G.WEAPONS[k].name + " (ควรอัพ " + G.weaponBuild(G.WEAPONS[k]) + ")</option>").join("") + "</select></label>" +
      '<label>ทิศ (เฉพาะที่มา Association)<select id="onDir">' + Object.keys(G.DIRS).map(k => '<option value="' + k + '"' + (k === pick.dir ? " selected" : "") + ">" + G.DIRS[k].name + " (" + G.DIRS[k].note + ")</option>").join("") + "</select></label>" +
      '<div class="on-row"><button id="onReady"' + (d.ready[me] ? "" : ' class="primary"') + ">" + (d.ready[me] ? "บันทึกตัวละครใหม่" : "พร้อม") + "</button>" +
      (d.host === me ? '<button id="onStart" class="' + (all ? "primary" : "") + '"' + (all ? "" : " disabled") + ">เริ่มเกม</button>" : "") +
      '<button id="onLeave">ออกจากห้อง</button></div>');
    G.$("onOrigin").onchange = e => pick.origin = e.target.value;
    G.$("onReason").onchange = e => pick.reason = e.target.value;
    G.$("onWeapon").onchange = e => pick.weapon = e.target.value;
    G.$("onDir").onchange = e => pick.dir = e.target.value;
    G.$("onReady").onclick = () => this.run(() => {
      const [o, sub] = pick.origin.split(":");
      return T.setChar({ name: G.Cloud.name, weapon: pick.weapon, dir: pick.dir, reason: G.REASONS.find(r => r.id === pick.reason), origin: G.originEffect(o, sub) });
    });
    if (d.host === me) G.$("onStart").onclick = () => this.run(() => T.startRun());
    G.$("onLeave").onclick = () => this.run(() => T.leave());
  },

  /* รายชื่อทีม + HP ระหว่างเล่น */
  teamStrip(box) {
    const T = G.Team, d = T.d;
    const wrap = document.createElement("div"); wrap.className = "teamwrap";
    if (d.phase === "battle" && !T.myTurn()) wrap.innerHTML = "<p class='turnnote'>รอ <b>" + G.esc(T.nameOf(d.turnUid)) + "</b> ออกท่า</p>";
    const list = d.uids.map((u, i) => {
      const S = u === T.viewUid ? G.S : T.char(d, u);
      const keep = G.S; G.S = S; const max = G.P.maxHp(); G.S = keep;
      const state = d.phase === "town" ? (d.ready[u] ? "พร้อม" : "กำลังเล่น") : S.hp <= 0 ? "ล้ม" : u === d.turnUid ? "ถึงตา" : "";
      return '<div class="mate' + (u === d.turnUid ? " turn" : "") + (S.hp <= 0 ? " downed" : "") + '"><b>' + (i + 1) + ". " + G.esc(d.names[u]) + "</b><small>" + state + "</small>" + G.UI.bar("hp", S.hp, max, " ") + "</div>";
    }).join("");
    const strip = document.createElement("div"); strip.id = "teamstrip"; strip.className = "teamstrip"; strip.innerHTML = list;
    // จอใหญ่: รายชื่ออยู่มุมขวาบน (นอกแผงล่าง) จอเล็ก: อยู่ใต้ปุ่มคำสั่ง
    const wide = window.matchMedia("(min-width:900px) and (min-height:600px)").matches;
    if (wide) { strip.classList.add("side"); G.$("hud").appendChild(strip); } else wrap.appendChild(strip);
    if (T.canSkip()) {
      const b = document.createElement("button"); b.id = "tmSkip"; b.className = "small"; b.textContent = "ข้ามตา " + T.nameOf(d.turnUid);
      b.onclick = () => { b.disabled = true; T.skip(); };
      wrap.appendChild(b);
    }
    box.appendChild(wrap);
  }
};
