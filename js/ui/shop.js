"use strict";
/* ร้านสำนักงาน: แบบฟอร์มเบิกของบนกระดาษแผ่นเดียว ของไม่พอแผ่นก็พลิกหน้าถัดไป
   (เหตุผลไม่ขายแล้ว ปลดล็อกจากการทำเงื่อนไขในเกมเท่านั้น) */
G.Lobby.page = 0;

/* แบ่งรายการลงคอลัมน์ตามความสูงจอ แล้วรวมคอลัมน์เป็นแผ่น */
G.Lobby.shopPages = function (cols, rows) {
  const groups = [];
  G.originEntries().filter(e => e.cost).forEach(e => {
    const title = G.ORIGINS.find(x => x.id === e.cat).name;
    let g = groups[groups.length - 1];
    if (!g || g.key !== e.cat) groups.push(g = { key: e.cat, title: e.cat === "nest" || e.cat === "fixer" ? "ที่มาเดี่ยว" : title, items: [] });
    const sk = G.ORIGIN_SKILLS[e.id];
    g.items.push({ kind: "job", id: e.id, name: e.cat === "nest" || e.cat === "fixer" ? e.name : e.name.split(", ").pop(), desc: e.perk + (sk ? " · สกิล " + sk.name : ""), cost: e.cost, owned: G.Meta.hasJob(e) });
  });
  // รวมที่มาเดี่ยวเป็นกลุ่มเดียว
  const solo = groups.filter(g => g.key === "nest" || g.key === "fixer");
  const merged = solo.length ? [{ title: "ที่มาเดี่ยว", items: [].concat(...solo.map(g => g.items)) }] : [];
  const all = merged.concat(groups.filter(g => !solo.includes(g)), [{ title: "อัปเกรดถาวร",
    items: G.PERKS.map(p => ({ kind: "perk", id: p.id, name: p.name, desc: p.desc, cost: p.cost, owned: G.Meta.hasPerk(p.id) })) }]);

  const columns = [[]];
  let col = columns[0];
  const next = () => columns.push(col = []);
  all.forEach(g => {
    if (col.length && col.length + 2 > rows) next();           // หัวข้อต้องมีอย่างน้อย 1 รายการตามหลัง
    col.push({ head: g.title });
    g.items.forEach(it => {
      if (col.length >= rows) { next(); col.push({ head: g.title + " (ต่อ)" }); }
      col.push(it);
    });
  });
  const pages = [];
  for (let i = 0; i < columns.length; i += cols) pages.push(columns.slice(i, i + cols));
  return pages;
};

G.Lobby.renderShop = function (turn) {
  const lb = G.$("lobby");
  const cols = window.innerWidth >= 760 ? 2 : 1;
  const rows = G.clamp(Math.floor((window.innerHeight - 196) / 52), 5, 13);
  const pages = this.shopPages(cols, rows);
  this.page = G.clamp(this.page, 0, pages.length - 1);
  const ahn = G.Meta.ahn();
  const row = it => it.head ? '<h3 class="ledger-head">' + it.head + "</h3>" :
    '<div class="ledger-row' + (it.owned ? " owned" : "") + '"><div class="tx"><b>' + it.name + "</b><small title='" + it.desc + "'>" + it.desc + "</small></div>" +
    (it.owned ? '<span class="got">ได้แล้ว</span>' : '<button data-buy="' + it.kind + ":" + it.id + '"' + (ahn < it.cost ? " disabled" : "") + ">" + it.cost + "</button>") + "</div>";

  lb.innerHTML = '<div class="lb-bg"></div><div class="ledger-stage"><div class="ledger' + (turn ? " turn-" + turn : "") + (pages.length - this.page > 1 ? " more" : "") + '">' +
    '<header><h1>ใบเบิกของสำนักงาน</h1><div class="purse">คงเหลือ <b>' + ahn + "</b> Ahn</div></header>" +
    '<div class="ledger-cols" style="--cols:' + cols + ";--rows:" + rows + '">' + pages[this.page].map(c => "<div>" + c.map(row).join("") + "</div>").join("") + "</div>" +
    '<footer><button id="lbBack">ย้อนกลับ</button><nav><button id="pgPrev"' + (this.page ? "" : " disabled") + ' aria-label="แผ่นก่อนหน้า">‹</button>' +
    "<span>แผ่น " + (this.page + 1) + " / " + pages.length + "</span>" +
    '<button id="pgNext"' + (this.page < pages.length - 1 ? "" : " disabled") + ' aria-label="แผ่นถัดไป">›</button></nav></footer></div></div>';

  lb.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
    const i = b.dataset.buy.indexOf(":"), kind = b.dataset.buy.slice(0, i), id = b.dataset.buy.slice(i + 1);
    const ok = kind === "job" ? G.Meta.buyJob(G.unlockEntry(id)) : G.Meta.buyPerk(G.PERKS.find(x => x.id === id));
    if (ok) G.Sfx.play("buy");
    this.renderShop();
  });
  G.$("pgPrev").onclick = () => { this.page--; this.renderShop("prev"); };
  G.$("pgNext").onclick = () => { this.page++; this.renderShop("next"); };
  G.$("lbBack").onclick = () => { this.sel.shop = false; this.page = 0; this.render(); };
};

window.addEventListener("resize", () => { if (G.Lobby.sel.shop && !G.$("lobby").hidden) G.Lobby.renderShop(); });
