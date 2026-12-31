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

  // เพลงประกอบ: เริ่มได้หลังผู้เล่นแตะจอครั้งแรก (ข้อกำหนดของเบราว์เซอร์) + ตัวเลื่อนและปุ่มปิดในหน้าลอบบี้
  G.Music.init();
  document.addEventListener("keydown", () => G.Sfx.unlock(), true);
  const toggle = document.createElement("button");
  toggle.id = "musicToggle";
  document.body.appendChild(toggle);
  let last = G.Music.vol || 0.45;
  const sync = () => { G.$("optMusic").value = Math.round(G.Music.vol * 100); toggle.textContent = G.Music.vol > 0 ? "เพลง: เปิด" : "เพลง: ปิด"; };
  G.$("optMusic").oninput = e => { G.Music.setVol(e.target.value / 100); sync(); };
  toggle.onclick = () => { if (G.Music.vol > 0) { last = G.Music.vol; G.Music.setVol(0); } else G.Music.setVol(last); sync(); };
  sync();
  setInterval(() => { toggle.hidden = G.$("lobby").hidden; }, 300);

  // ตัวเลือกเปิด/ปิดอนิเมชันการต่อสู้ (จำค่าไว้)
  try { G.Settings.anim = localStorage.getItem("citydays_anim") !== "0"; } catch (e) {}
  G.$("optAnim").checked = G.Settings.anim;
  G.$("optAnim").onchange = e => {
    G.Settings.anim = e.target.checked;
    try { localStorage.setItem("citydays_anim", e.target.checked ? "1" : "0"); } catch (err) {}
  };

  // เปิด/ปิดฉากบทสนทนา (จำค่าไว้)
  try { G.Settings.talk = localStorage.getItem("citydays_talk") !== "0"; } catch (e) {}
  G.$("optTalk").checked = G.Settings.talk;
  G.$("optTalk").onchange = e => {
    G.Settings.talk = e.target.checked;
    try { localStorage.setItem("citydays_talk", e.target.checked ? "1" : "0"); } catch (err) {}
  };

  // เริ่มที่หน้า Lobby เสมอ (ถ้ามีเซฟจะมีปุ่ม "ทำงานต่อ")
  G.Flow.reset();
  G.Cloud.init();
})();

/* ความสูงแผงล่างจริง → ใช้กำหนดตำแหน่งเท้าตัวละครบนฉากต่อสู้ ไม่ให้ถูกแผงบัง */
if (window.ResizeObserver) new ResizeObserver(() => G.$("game").style.setProperty("--dock", G.$("dock").offsetHeight + "px")).observe(G.$("dock"));
