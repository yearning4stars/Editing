"use strict";
/* ลำดับเกมโดยรวม: เริ่มใหม่ / เวฟถัดไป / แพ้ / ชนะ */
G.Flow = {
  /* กลับไปหน้า Lobby (ใบสมัคร) */
  reset() {
    G.Dialogue.close();
    if (G.Team && G.Team.active) G.Team.detach();
    G.UI.setScene({ dim: true });
    G.Lobby.open();
  },

  /* เริ่มเกมใหม่จากใบสมัคร { name, job, reason } */
  begin(app) {
    G.Save.clear();
    G.$("log").innerHTML = "";
    G.usedEvents = [];
    G.S = this.makeChar(app);
    G.log(app.name + " ผ่านการคัดเลือก" + ", เหตุผล: " + app.reason.name, "info");
    G.log("คุณคือคนธรรมดาคนหนึ่งใน The City ช่วงเวลาที่ Limbus Company ก้าวเข้าสู่ Canto 10 โลกรอบตัวไม่สงบ แต่ชีวิตก็ต้องไปต่อ", "info");
    G.Event.before();
  },

  /* สร้างตัวละครจากใบสมัคร (ใช้ทั้งเล่นเดี่ยวและเล่นเป็นทีม) */
  makeChar(app) {
    const before = G.S, S = G.S = G.newGame();
    const r = app.reason;
    const o = app.origin || G.originEffect("backstreets");
    S.name = app.name; S.reason = r.id; S.origin = o.id; S.originSub = o.sub;
    Object.keys(o.stats).forEach(k => S.stats[k] += o.stats[k]);
    S.ahn += o.ahn; S.sp += o.sp;
    Object.keys(o.inv).forEach(id => S.inv[id] = (S.inv[id] || 0) + o.inv[id]);
    Object.keys(o.equip).forEach(slot => S.equip[slot] = o.equip[slot]);
    Object.keys(r.stats).forEach(k => S.stats[k] += r.stats[k]);
    S.ahn += r.ahn || 0;
    S.sp += r.sp || 0;
    G.PERKS.filter(pk => G.Meta.hasPerk(pk.id)).forEach(pk => {      // อัปเกรดถาวรที่ซื้อไว้
      const e = pk.effect;
      S.ahn += e.ahn || 0; S.sp += e.sp || 0; S.points += e.points || 0;
      Object.keys(e.stats || {}).forEach(k => S.stats[k] += e.stats[k]);
      Object.keys(e.inv || {}).forEach(id => S.inv[id] = (S.inv[id] || 0) + e.inv[id]);
      Object.keys(e.equip || {}).forEach(slot => { if (!S.equip[slot]) S.equip[slot] = e.equip[slot]; else G.P.addItem(e.equip[slot]); });
    });
    if (o.id === "association" && G.DIRS[app.dir]) { S.dir = app.dir; S.ahn += G.DIRS[app.dir].ahn || 0; }
    const w = G.WEAPONS[app.weapon];
    if (w) {                                      // อาวุธที่เลือกถือไว้ในมือ อาวุธจากที่มา/อัปเกรดเก็บเข้ากระเป๋า
      const old = S.equip.weapon;
      if (old && old !== "simple_sword" && old !== w.item) G.P.addItem(old);
      S.equip.weapon = w.item;
    }
    // ของที่ได้ติดตัวมาตั้งแต่ต้น สวมได้เสมอแม้ค่าสถานะไม่ถึงเกณฑ์
    const gifts = Object.values(o.equip).concat(G.PERKS.filter(pk => G.Meta.hasPerk(pk.id)).flatMap(pk => Object.values(pk.effect.equip || {})));
    S.fit = gifts.filter(Boolean);
    G.P.clampHp();
    G.S = before;
    return S;
  },

  /* จบการพัก: ขึ้นเวฟใหม่ แล้วเจอเหตุการณ์ก่อนสู้ */
  nextWave() {
    const team = G.Team && G.Team.active;
    if (G.S.wave >= G.CONFIG.MAX_WAVE) return team ? G.Team.ready() : this.victory();
    G.S.wave++;
    G.Event.before();
  },

  /* ข้อความสรุปเงินสะสมที่ได้รับ */
  payText(r) {
    return "<p class='l-gold'>ค่าตอบแทนจากสำนักงาน: " + r.parts.map(x => x[0] + " +" + x[1]).join(", ") + " = <b>+" + r.total + " Ahn</b> (รวมในคลัง " + G.Meta.ahn() + ")</p>" +
      (r.unlocked.length ? "<p class='l-good'>ปลดล็อกใหม่: <b>" + r.unlocked.join(", ") + "</b></p>" : "");
  },

  gameOver() {
    if (G.Team && G.Team.active) return G.Team.down();
    G.Sfx.play("defeat");
    G.Save.clear();
    G.S.phase = "end";
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ dim: true, caption: "ซอยมืด" });
    m.appendChild(G.el("<h2>จุดจบในตรอกมืด</h2><p>คุณล้มลงในเวฟที่ " + G.S.wave + " เมืองนี้ไม่เคยสนใจว่าใครหายไป</p>" + this.payText(G.Meta.payout(G.S, false))));
    G.UI.addBtn(G.UI.btns(m), "เริ่มใหม่", "", () => this.reset());
  },

  victory() {
    G.Sfx.play("victory");
    G.Save.clear();
    G.S.phase = "end";
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ left: "player", caption: "อีกวันหนึ่งใน The City" });
    m.appendChild(G.el("<h2>รอดครบ 10 เวฟ</h2><p>คุณมีชีวิตรอดมาได้อีกวัน บางทีนั่นก็เป็นชัยชนะเพียงพอสำหรับคนธรรมดาของ The City</p>" + this.payText(G.Meta.payout(G.S, true))));
    G.UI.addBtn(G.UI.btns(m), "เล่นอีกครั้ง", "", () => this.reset());
  }
};
