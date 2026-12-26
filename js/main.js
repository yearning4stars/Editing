"use strict";
/* จุดเริ่มเกม */
(function () {
  G.$("btnReset").onclick = () => { if (confirm("กลับไปหน้าใบสมัคร? (เซฟเดิมยังอยู่จนกว่าจะยื่นใบสมัครใหม่)")) G.Flow.reset(); };
  G.$("btnHome").onclick = () => { if (confirm("กลับไปหน้าลอบบี้? (เซฟล่าสุดยังอยู่ ทำงานต่อได้จากเมนูหลัก)")) G.Flow.reset(); };
  G.$("btnBag").onclick = () => G.Inventory.open();
  G.$("btnLog").onclick = () => { G.$("logbox").classList.toggle("on"); };
  G.$("btnMenu").onclick = () => { G.$("menu").hidden = !G.$("menu").hidden; };

  // เสียงเอฟเฟค: กดปุ่มทุกปุ่ม + ตัวเลื่อนระดับเสียง
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("button"); if (b && !b.disabled) G.Sfx.play("click"); else G.Sfx.unlock(); }, true);
  G.$("optVol").value = Math.round(G.Sfx.vol * 100);
  G.$("optVol").oninput = e => { G.Sfx.setVol(e.target.value / 100); };
  G.$("optVol").onchange = () => G.Sfx.play("coin");

  // ตัวเลือกเปิด/ปิดอนิเมชันการต่อสู้ (จำค่าไว้)
  try { G.Settings.anim = localStorage.getItem("citydays_anim") !== "0"; } catch (e) {}
  G.$("optAnim").checked = G.Settings.anim;
  G.$("optAnim").onchange = e => {
    G.Settings.anim = e.target.checked;
    try { localStorage.setItem("citydays_anim", e.target.checked ? "1" : "0"); } catch (err) {}
  };

  // เริ่มที่หน้า Lobby เสมอ (ถ้ามีเซฟจะมีปุ่ม "ทำงานต่อ")
  G.Flow.reset();
  G.Cloud.init();
})();

/* ความสูงแผงล่างจริง → ใช้กำหนดตำแหน่งเท้าตัวละครบนฉากต่อสู้ ไม่ให้ถูกแผงบัง */
if (window.ResizeObserver) new ResizeObserver(() => G.$("game").style.setProperty("--dock", G.$("dock").offsetHeight + "px")).observe(G.$("dock"));
