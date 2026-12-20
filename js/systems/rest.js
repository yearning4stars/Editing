"use strict";
/* ช่วงพักผ่อน (phase 3) + ร้านค้า (ซื้อ/ขาย ไม่เสียแอ็กชัน) */
G.Rest = {
  shop: "home",     // ฉากร้านที่โชว์อยู่
  view: "main",     // main / shop

  start() {
    G.S.phase = "rest";
    this.shop = "home"; this.view = "main";
    this.render();
  },

  act(a) {
    const S = G.S;
    if (S.restLeft <= 0 || S.ahn < a.cost) return;
    S.restLeft--;
    G.P.ahn(-a.cost);
    this.shop = a.shop;
    a.run();
    G.Save.save();
    this.render();
  },

  render() {
    if (this.view === "shop") return this.renderShop();
    const S = G.S;
    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ shop: this.shop, left: "player", dim: true, caption: "ช่วงพักผ่อน" })));
    m.appendChild(G.el("<h2>☕ พักผ่อน</h2><p>เลือกทำได้อีก <b>" + S.restLeft + "</b> อย่างก่อนเริ่มเวฟถัดไป · ซื้อของและเปิดกระเป๋าไม่เสียแอ็กชัน</p>"));
    const bt = G.UI.btns(m);
    G.REST_ACTIONS.forEach(a => G.UI.addBtn(bt, a.label, a.sub, () => this.act(a), S.restLeft <= 0 || S.ahn < a.cost));
    const nb = G.UI.btns(m);
    G.UI.addBtn(nb, "🛒 ไปร้านค้า", "ซื้อ/ขายของ", () => { this.view = "shop"; this.shop = G.SHOP_SCENE; this.render(); });
    G.UI.addBtn(nb, "🎒 กระเป๋า", S.points > 0 ? "มีแต้มอัปเกรด " + S.points : "", () => G.Inventory.open());
    G.UI.addBtn(nb, S.wave >= G.CONFIG.MAX_WAVE ? "จบวันสุดท้าย →" : "จบการพัก → เวฟถัดไป", "", () => G.Flow.nextWave());
  },

  renderShop() {
    const S = G.S;
    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ shop: G.SHOP_SCENE, left: "player", dim: true, caption: "ร้านค้า · Ahn " + S.ahn })));
    m.appendChild(G.el("<h2>🛒 ร้านค้า</h2>"));

    const cols = document.createElement("div"); cols.className = "shopcols"; m.appendChild(cols);

    const buy = document.createElement("div"); buy.className = "plist"; cols.appendChild(buy);
    buy.appendChild(G.el("<h3>ซื้อ</h3>"));
    G.SHOP_STOCK.forEach(id => {
      const it = G.ITEMS[id];
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + "</b><small>" + it.desc + "</small></span>";
      const b = document.createElement("button");
      b.textContent = it.price + " Ahn"; b.disabled = S.ahn < it.price;
      b.onclick = () => { G.P.buy(id); G.Save.save(); this.render(); };
      row.appendChild(b); buy.appendChild(row);
    });

    const sell = document.createElement("div"); sell.className = "plist"; cols.appendChild(sell);
    sell.appendChild(G.el("<h3>ขาย</h3>"));
    const ids = Object.keys(S.inv).filter(id => G.ITEMS[id].type !== "consumable");
    if (!ids.length) sell.appendChild(G.el("<p class='dim'>ไม่มีของให้ขาย</p>"));
    ids.forEach(id => {
      const it = G.ITEMS[id];
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + " ×" + S.inv[id] + "</b><small>" + it.desc + "</small></span>";
      const b = document.createElement("button");
      b.textContent = "ขาย +" + G.P.sellPrice(id);
      b.onclick = () => { G.P.sell(id); G.Save.save(); this.render(); };
      row.appendChild(b); sell.appendChild(row);
    });

    G.UI.addBtn(G.UI.btns(m), "← กลับ", "", () => { this.view = "main"; this.shop = "home"; this.render(); });
  }
};
