"use strict";
/* ตัวช่วยพื้นฐาน — ทุกไฟล์ใช้ namespace เดียวคือ G (window.G) */
window.G = window.G || {};

G.$ = id => document.getElementById(id);
G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
G.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
G.pick = arr => arr[G.rnd(0, arr.length - 1)];
G.el = html => { const d = document.createElement("div"); d.innerHTML = html; return d; };

/* เขียนบรรทัดลงกล่อง log (cls: good / bad / info / gold) */
G.log = (text, cls) => {
  const p = document.createElement("p");
  p.textContent = text;
  if (cls) p.className = "l-" + cls;
  G.$("log").appendChild(p);
  G.$("logbox").scrollTop = G.$("logbox").scrollHeight;
};
G.esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
