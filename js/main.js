"use strict";
/* จุดเริ่มเกม */
(function () {
  G.$("btnReset").onclick = () => { if (confirm("เริ่มเกมใหม่ทั้งหมด?")) G.Flow.reset(); };
  G.$("btnBag").onclick = () => G.Inventory.open();

  const saved = G.Save.load();
  if (saved && saved.stats && saved.inv) {
    G.S = saved;
    G.P.clampHp();
    G.log("โหลดเกมที่บันทึกไว้ (เวฟ " + G.S.wave + ")", "info");
    if (G.S.phase === "event") G.Event.start();
    else if (G.S.phase === "rest") G.Rest.start();
    else G.Battle.start();
  } else {
    G.Flow.reset();
  }
})();
