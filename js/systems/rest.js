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
    if (S.restLeft <= 0) return;
    S.restLeft = 0;
    G.Sfx.play(a.id === "gym" ? "levelup" : "heal");
    this.shop = a.shop; this.did = a;
    a.run();
    G.Save.save();
    this.render();
  },

  render() {
    const S = G.S;
    G.UI.top();
    const m = G.UI.clearMain();
    G.UI.setScene({ photo: G.REST_BG[this.shop], left: "player", caption: this.shop === "gym" ? "สนามฝึก" : "โรงแรม" });
    const done = S.restLeft <= 0;
    m.appendChild(G.el("<h2>" + G.icon("rest") + "พักผ่อน</h2><p>" + (done ? "คุณเลือก <b>" + (this.did ? this.did.label : "พักผ่อน") + "</b> แล้ว พร้อมไปเวฟถัดไป" : "เลือกทำได้ <b>เพียง 1 อย่าง</b>, ไม่เสีย Ahn") + "</p>"));
    const bt = G.UI.btns(m);
    if (!done) G.REST_ACTIONS.filter(a => !a.only || a.only === G.Assoc.id()).forEach(a => G.UI.addBtn(bt, G.icon(a.id === "gym" ? "train" : a.only ? "book" : "sleep") + a.label, a.sub, () => this.act(a)));
    const nb = G.UI.btns(m);
    G.UI.addBtn(nb, G.icon("bag") + "กระเป๋า", S.points > 0 ? "มีแต้มอัปเกรด " + S.points : "", () => G.Inventory.open());
    G.UI.addBtn(nb, S.wave >= G.CONFIG.MAX_WAVE ? "จบวันสุดท้าย" : "จบการพัก ไปเวฟถัดไป", "", () => G.Flow.nextWave(), !done);
  },

  /* เปิดร้าน/คราฟจากเหตุการณ์: onClose = ทำต่อเมื่อปิดหน้าต่าง */
  onClose: null,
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
  craftSel: null,
  renderCraft() {
    const S = G.S, P = G.P, C = G.Cards;
    G.UI.top();
    const f = C.frame({ title: G.icon("craft") + "คราฟ", sub: "ทำของจากวัตถุดิบ", onClose: () => this.closeShop(), tabs: [{ label: "สูตรทั้งหมด", sub: G.RECIPES.length + " สูตร", on: true, fn: () => {} }] });
    const showInfo = (r) => {
      const it = G.ITEMS[r.id];
      const need = Object.keys(r.need).map(id => '<div class="' + (P.count(id) >= r.need[id] ? "l-good" : "l-bad") + '">' + C.icon(id) + " " + G.ITEMS[id].name + " " + P.count(id) + "/" + r.need[id] + "</div>").join("");
      f.info.innerHTML = "<b>" + it.name + (r.n > 1 ? " ×" + r.n : "") + "</b><div>" + it.desc + "</div>" + (it.type === "equip" ? P.reqHtml(r.id) : "") + need + (r.fee ? "<div>ค่าแรง " + P.fee(r) + " Ahn</div>" : "");
    };
    G.RECIPES.forEach(r => {
      const ok = P.canCraft(r);
      const c = C.card({ id: r.id, count: r.n, price: P.fee(r), priceLabel: r.fee ? P.fee(r) : "ฟรี", dim: !ok, on: this.craftSel === r.id, sub: ok ? "กดเพื่อคราฟ" : "วัตถุดิบไม่พอ",
        fn: () => { if (this.craftSel === r.id && ok) { P.craft(r); G.Save.save(); this.renderCraft(); } else { this.craftSel = r.id; this.renderCraft(); } } });
      f.grid.appendChild(c);
    });
    const r = G.RECIPES.find(x => x.id === this.craftSel);
    if (r) showInfo(r);
  },
  closeShop() {
    G.$("overlay").hidden = true;
    const f = this.onClose; this.onClose = null;
    if (f) f(); else this.render();
  },

  shopTab: "buy", shopSel: null,
  renderShop() {
    const S = G.S, C = G.Cards, P = G.P;
    G.UI.top();
    const buy = this.shopTab === "buy";
    const sellIds = Object.keys(S.inv).filter(id => G.ITEMS[id].type !== "consumable");
    const f = C.frame({ title: G.icon("shop") + "ร้านค้า", sub: buy ? "สินค้า" : "ขายของ", onClose: () => this.closeShop(),
      tabs: [
        { label: "ซื้อ", sub: "สินค้า " + G.SHOP_STOCK.length + " ชนิด", on: buy, fn: () => { this.shopTab = "buy"; this.shopSel = null; this.renderShop(); } },
        { label: "ขาย", sub: "ของในกระเป๋า " + sellIds.length, on: !buy, fn: () => { this.shopTab = "sell"; this.shopSel = null; this.renderShop(); } }
      ] });
    const ids = buy ? G.SHOP_STOCK : sellIds;
    if (!ids.length) f.grid.appendChild(G.el("<p class='dim'>ไม่มีของให้ขาย</p>"));
    ids.forEach(id => {
      const it = G.ITEMS[id], price = buy ? it.price : P.sellPrice(id);
      f.grid.appendChild(C.card({ id, count: buy ? 0 : S.inv[id], price, disabled: buy && S.ahn < price, on: this.shopSel === id, sub: buy ? P.reqText(id) : "ขาย",
        fn: () => {
          if (this.shopSel === id) { if (buy) P.buy(id); else P.sell(id); G.Save.save(); }
          else this.shopSel = id;
          this.renderShop();
        } }));
    });
    if (this.shopSel && G.ITEMS[this.shopSel]) f.info.innerHTML = "<b>" + G.ITEMS[this.shopSel].name + "</b><div>" + G.ITEMS[this.shopSel].desc + "</div>" + (G.ITEMS[this.shopSel].type === "equip" ? P.reqHtml(this.shopSel) : "") + "<div class='gold'>แตะซ้ำเพื่อ" + (buy ? "ซื้อ" : "ขาย") + "</div>";
  }
};
