"use strict";
/* จุดเริ่มเกม */
(function () {
  G.$("btnReset").onclick = () => { if (confirm("เริ่มเกมใหม่ทั้งหมด?")) G.Flow.reset(); };
  G.$("btnBag").onclick = () => G.Inventory.open();
  G.$("btnLog").onclick = () => { G.$("logbox").classList.toggle("on"); };
  G.$("btnMenu").onclick = () => { G.$("menu").hidden = !G.$("menu").hidden; };

  // ตัวเลือกเปิด/ปิดอนิเมชันการต่อสู้ (จำค่าไว้)
  try { G.Settings.anim = localStorage.getItem("citydays_anim") !== "0"; } catch (e) {}
  G.$("optAnim").checked = G.Settings.anim;
  G.$("optAnim").onchange = e => {
    G.Settings.anim = e.target.checked;
    try { localStorage.setItem("citydays_anim", e.target.checked ? "1" : "0"); } catch (err) {}
  };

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
