"use strict";
/* ลำดับเกมโดยรวม: เริ่มใหม่ / เวฟถัดไป / แพ้ / ชนะ */
G.Flow = {
  reset() {
    G.Save.clear();
    G.$("log").innerHTML = "";
    G.usedEvents = [];
    G.S = G.newGame();
    G.P.clampHp();
    G.log("คุณคือคนธรรมดาคนหนึ่งใน The City ช่วงเวลาที่ Limbus Company ก้าวเข้าสู่ Canto 10 โลกรอบตัวไม่สงบ แต่ชีวิตก็ต้องไปต่อ", "info");
    G.Battle.start();
  },

  nextWave() {
    if (G.S.wave >= G.CONFIG.MAX_WAVE) return this.victory();
    G.S.wave++;
    G.Save.save();
    G.Battle.start();
  },

  gameOver() {
    G.Save.clear();
    G.S.phase = "end";
    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ dim: true, caption: "ซอยมืด" })));
    m.appendChild(G.el("<h2>จุดจบในตรอกมืด</h2><p>คุณล้มลงในเวฟที่ " + G.S.wave + " เมืองนี้ไม่เคยสนใจว่าใครหายไป</p>"));
    G.UI.addBtn(G.UI.btns(m), "เริ่มใหม่", "", () => this.reset());
  },

  victory() {
    G.Save.clear();
    G.S.phase = "end";
    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ left: "player", caption: "อีกวันหนึ่งใน The City" })));
    m.appendChild(G.el("<h2>รอดครบ 10 เวฟ</h2><p>คุณมีชีวิตรอดมาได้อีกวัน บางทีนั่นก็เป็นชัยชนะเพียงพอสำหรับคนธรรมดาของ The City</p>"));
    G.UI.addBtn(G.UI.btns(m), "เล่นอีกครั้ง", "", () => this.reset());
  }
};
