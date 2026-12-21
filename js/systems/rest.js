"use strict";
/* ช่วงพักผ่อน (phase 3) + ร้านค้า (ซื้อ/ขาย ไม่เสียแอ็กชัน) */
G.Rest = {
  shop: "home",     // ฉากร้านที่โชว์อยู่

  start() {
    G.S.phase = "rest";
    this.shop = "home";
    this.render();
  },

  act(a) {
    const S = G.S;
    if (S.restLeft <= 0 || S.ahn < a.cost) return;
    S.restLeft--;
    G.P.ahn(-a.cost); G.Sfx.play(a.id === "gym" ? "levelup" : "heal");
    this.shop = a.shop;
    a.run();
    G.Save.save();
    this.render();
  },

  render() {
    const S = G.S;
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ shop: this.shop, left: "player", dim: true, caption: "ช่วงพักผ่อน" });
    m.appendChild(G.el("<h2>☕ พักผ่อน</h2><p>เลือกทำได้อีก <b>" + S.restLeft + "</b> อย่างก่อนเริ่มเวฟถัดไป · ซื้อของและเปิดกระเป๋าไม่เสียแอ็กชัน</p>"));
    const bt = G.UI.btns(m);
    G.REST_ACTIONS.forEach(a => G.UI.addBtn(bt, a.label, a.sub, () => this.act(a), S.restLeft <= 0 || S.ahn < a.cost));
    const nb = G.UI.btns(m);
    G.UI.addBtn(nb, "🛒 ไปร้านค้า", "ซื้อ/ขายของ", () => this.openShop());
    G.UI.addBtn(nb, "🔨 คราฟ", "ทำของจากวัตถุดิบ", () => this.openCraft());
    G.UI.addBtn(nb, "🎒 กระเป๋า", S.points > 0 ? "มีแต้มอัปเกรด " + S.points : "", () => G.Inventory.open());
    G.UI.addBtn(nb, S.wave >= G.CONFIG.MAX_WAVE ? "จบวันสุดท้าย →" : "จบการพัก → เวฟถัดไป", "", () => G.Flow.nextWave());
  },

  /* ร้านค้า: หน้าต่างกลางจอ (overlay) ซื้อ/ขายไม่เสียแอ็กชัน */
  openShop() {
    G.UI.setScene({ shop: G.SHOP_SCENE, left: "player", dim: true, caption: "ร้านค้า" });
    G.$("overlay").hidden = false;
    this.renderShop();
  },
  /* คราฟ: หน้าต่างกลางจอ ไม่เสียแอ็กชัน */
  openCraft() {
    G.UI.setScene({ shop: "home", left: "player", dim: true, caption: "คราฟของ" });
    G.$("overlay").hidden = false;
    this.renderCraft();
  },
  renderCraft() {
    const S = G.S, P = G.P;
    G.UI.top();
    const ov = G.$("overlay"); ov.innerHTML = "";
    const wrap = document.createElement("div"); wrap.className = "inv-wrap shopwrap"; ov.appendChild(wrap);
    const head = document.createElement("div"); head.className = "shophead";
    head.innerHTML = "<h2>🔨 คราฟของ</h2><span class='gold'>Ahn: <b>" + S.ahn + "</b></span>";
    G.UI.addBtn(head, "✕ ปิด", "", () => this.closeShop());
    wrap.appendChild(head);

    const c1 = document.createElement("section"); c1.className = "inv-col"; wrap.appendChild(c1);
    c1.appendChild(G.el("<h3>สูตร</h3>"));
    const rl = document.createElement("div"); rl.className = "inv-list"; c1.appendChild(rl);
    G.RECIPES.forEach(r => {
      const it = G.ITEMS[r.id];
      const need = Object.keys(r.need).map(id => {
        const ok = P.count(id) >= r.need[id];
        return '<span class="' + (ok ? "l-good" : "l-bad") + '">' + G.ITEMS[id].name + " " + P.count(id) + "/" + r.need[id] + "</span>";
      }).join(" · ");
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + (r.n > 1 ? " ×" + r.n : "") + "</b><small>" + it.desc + "</small><small>" + need + (r.fee ? " · ค่าแรง " + r.fee + " Ahn" : "") + "</small></span>";
      const b = document.createElement("button");
      b.textContent = "คราฟ"; b.disabled = !P.canCraft(r);
      b.onclick = () => { P.craft(r); G.Save.save(); this.renderCraft(); };
      row.appendChild(b); rl.appendChild(row);
    });

    const c2 = document.createElement("section"); c2.className = "inv-col"; wrap.appendChild(c2);
    c2.appendChild(G.el("<h3>วัตถุดิบที่มี</h3>"));
    const ml = document.createElement("div"); ml.className = "inv-list"; c2.appendChild(ml);
    const mats = Object.keys(S.inv).filter(id => G.ITEMS[id].type === "material");
    if (!mats.length) ml.appendChild(G.el("<p class='dim'>ยังไม่มีวัตถุดิบ — ได้จากการเอาชนะศัตรู</p>"));
    mats.forEach(id => {
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + G.ITEMS[id].name + " ×" + S.inv[id] + "</b><small>" + G.ITEMS[id].desc + "</small></span>";
      ml.appendChild(row);
    });
  },
  closeShop() {
    G.$("overlay").hidden = true;
    this.render();
  },

  renderShop() {
    const S = G.S;
    G.UI.top();
    const ov = G.$("overlay"); ov.innerHTML = "";
    const wrap = document.createElement("div"); wrap.className = "inv-wrap shopwrap"; ov.appendChild(wrap);
    const head = document.createElement("div"); head.className = "shophead";
    head.innerHTML = "<h2>🛒 ร้านค้า</h2><span class='gold'>Ahn: <b>" + S.ahn + "</b></span>";
    G.UI.addBtn(head, "✕ ปิด", "", () => this.closeShop());
    wrap.appendChild(head);

    const buy = document.createElement("section"); buy.className = "inv-col"; wrap.appendChild(buy);
    buy.appendChild(G.el("<h3>ซื้อ</h3>"));
    const bl = document.createElement("div"); bl.className = "inv-list"; buy.appendChild(bl);
    G.SHOP_STOCK.forEach(id => {
      const it = G.ITEMS[id];
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + "</b><small>" + it.desc + "</small></span>";
      const b = document.createElement("button");
      b.textContent = it.price + " Ahn"; b.disabled = S.ahn < it.price;
      b.onclick = () => { G.P.buy(id); G.Save.save(); this.renderShop(); };
      row.appendChild(b); bl.appendChild(row);
    });

    const sell = document.createElement("section"); sell.className = "inv-col"; wrap.appendChild(sell);
    sell.appendChild(G.el("<h3>ขาย</h3>"));
    const sl = document.createElement("div"); sl.className = "inv-list"; sell.appendChild(sl);
    const ids = Object.keys(S.inv).filter(id => G.ITEMS[id].type !== "consumable");
    if (!ids.length) sl.appendChild(G.el("<p class='dim'>ไม่มีของให้ขาย</p>"));
    ids.forEach(id => {
      const it = G.ITEMS[id];
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + " ×" + S.inv[id] + "</b><small>" + it.desc + "</small></span>";
      const b = document.createElement("button");
      b.textContent = "ขาย +" + G.P.sellPrice(id);
      b.onclick = () => { G.P.sell(id); G.Save.save(); this.renderShop(); };
      row.appendChild(b); sl.appendChild(row);
    });
  }
};
