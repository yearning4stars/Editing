"use strict";
/* หน้าจอ กระเป๋า / อุปกรณ์ / ค่าสถานะ (เปิดได้นอกการต่อสู้) */
G.Inventory = {
  inspect: null,   // id ไอเทมที่กำลังดูรายละเอียด


  open() {
    if (G.S.phase === "battle" || G.S.phase === "end") return;
    G.$("overlay").hidden = false;
    this.render();
  },
  close() {
    G.$("overlay").hidden = true;
    G.UI.top();
    // วาดหน้าปัจจุบันใหม่ให้ตัวเลขตรงกับสถานะล่าสุด
    if (G.S.phase === "rest") G.Rest.render();
    const hp = G.S.phase === "prep" && document.querySelector("#eventview .ev-top .r b");
    if (hp) hp.textContent = Math.round(G.S.hp) + "/" + G.P.maxHp();
  },

  tab: "items",

  render() {
    const S = G.S, P = G.P, C = G.Cards;
    const tab = (k, label, sub) => ({ label, sub, on: this.tab === k, fn: () => { this.tab = k; this.render(); } });
    const f = C.frame({ title: G.icon("bag") + "กระเป๋า", sub: { items: "ไอเทม", equip: "อุปกรณ์", stats: "สถานะตัวละคร" }[this.tab], onClose: () => this.close(),
      tabs: [tab("items", "ไอเทม", Object.keys(S.inv).length + " ชนิด"), tab("equip", "อุปกรณ์", "ช่องสวมใส่"), tab("stats", "สถานะ", S.points > 0 ? "แต้ม " + S.points : "ค่าต่างๆ")] });

    if (this.tab === "items") {
      const ids = Object.keys(S.inv);
      if (!ids.length) f.grid.appendChild(G.el("<p class='dim'>กระเป๋าว่าง</p>"));
      ids.forEach(id => {
        const it = G.ITEMS[id];
        const locked = it.type === "equip" && P.unmet(id).length > 0;
        const act = locked ? P.reqText(id) : it.type === "equip" ? "แตะซ้ำ = สวมใส่" : it.type === "consumable" ? "แตะซ้ำ = ใช้" : "วัสดุ";
        f.grid.appendChild(C.card({ id, count: S.inv[id], on: this.inspect === id, sub: act, dim: locked, fn: () => {
          if (this.inspect === id) {
            if (it.type === "equip") { if (P.equip(id)) this.inspect = null; }
            else if (it.type === "consumable") { this.useOutside(id); return; }
          } else this.inspect = id;
          this.render();
        } }));
      });
      const id = this.inspect;
      if (id && G.ITEMS[id]) {
        const types = { material: "วัสดุ", consumable: "ของใช้", equip: "อุปกรณ์" }, it = G.ITEMS[id];
        f.info.innerHTML = "<b>" + it.name + "</b> <small>(" + types[it.type] + ")</small><div>" + it.desc + "</div>" + (it.type === "equip" ? P.reqHtml(id) : "") + (it.price ? "<small>ราคาขาย " + P.sellPrice(id) + " Ahn</small>" : "");
      }
    } else if (this.tab === "equip") {
      G.SLOTS.forEach(sl => {
        const id = S.equip[sl.k];
        const c = document.createElement("button");
        c.className = "icard" + (id ? "" : " dimc"); c.disabled = !id;
        c.innerHTML = '<div class="iart">' + (id ? C.icon(id) : "·") + "<i class='bdg'>" + sl.th + "</i></div><div class='iname'>" + (id ? G.ITEMS[id].name : "ว่าง") + "</div>" + (id ? "<small>แตะเพื่อถอด</small>" : "");
        c.onclick = () => { P.unequip(sl.k); this.render(); };
        f.grid.appendChild(c);
      });
    } else {
      f.grid.style.display = "block";
      const r = P.initRange();
      const hpPct = Math.max(0, Math.min(100, S.hp / P.maxHp() * 100));
      let h = "<div class='statgrid'>" +
        "<div class='scard'><em>" + G.icon("heart") + "HP</em><b class='hpn'>" + Math.round(S.hp * 10) / 10 + " / " + P.maxHp() + "</b><div class='track hpt'><i style='width:" + hpPct + "%'></i></div></div>" +
        "<div class='scard'><em>" + G.icon("mind") + "Sanity</em><b class='spn'>" + (S.sp > 0 ? "+" : "") + S.sp + "</b><small>เหรียญหัว " + Math.round(P.headChance() * 100) + "%</small></div>" +
        "<div class='scard'><em>LV " + S.level + "</em><b>" + S.xp + " / " + P.xpNeed(S.level) + "</b><small>XP</small></div>" +
        "<div class='scard'><em>" + G.icon("bolt") + "พลังงานสูงสุด</em><b>" + P.maxEnergy() + "</b></div></div>" +
        "<div class='gold' style='margin:10px 0 4px'>แต้มอัปเกรด: <b>" + S.points + "</b>" + (S.points > 0 ? ", กด + ที่ค่าสถานะ" : "") + "</div><div class='statlist'></div>" +
        "<div class='statgrid sub'>" +
        "<div class='scard'><em>ความเร็ว</em><b>" + r[0] + "–" + r[1] + "</b></div>" +
        "<div class='scard'><em>ดาเมจเพิ่ม</em><b>+" + P.atk() + "</b></div>" +
        "<div class='scard'><em>เกราะ</em><b>" + P.armor() + "</b><small>ลด " + P.armorPct() + "%</small></div>" +
        "<div class='scard'><em>คริ</em><b>" + P.critChance().toFixed(1) + "%</b><small>ดาเมจ " + P.critDmg() + "%</small></div>" +
        "<div class='scard'><em>หลบ</em><b>" + P.dodge() + "%</b></div></div>";
      f.grid.innerHTML = h;
      const list = f.grid.querySelector(".statlist");
      const w = G.weaponOf(S);
      if (w) list.appendChild(G.el("<p class='wp-hint'>ถือ" + w.name + " ควรอัพ <b>" + G.weaponBuild(w) + "</b> · " + G.statTh(w.scale) + " ทุก 2 แต้ม ดาเมจ +1</p>"));
      G.STATS.forEach(x => {
        const row = document.createElement("div"); row.className = "strow";
        const bonus = P.mod(x.k);
        const rec = w && [w.main, w.scale, w.sub].includes(x.k);
        if (rec) row.classList.add("rec");
        row.innerHTML = "<span><b>" + x.th + ": " + P.stat(x.k) + "</b>" + (rec ? " <em>แนะนำ</em>" : "") + (bonus ? " <small>(+" + bonus + " อุปกรณ์)</small>" : "") + "<small>" + x.desc + "</small></span>";
        if (S.points > 0) {
          const b = document.createElement("button");
          b.className = "small"; b.textContent = "+";
          b.onclick = () => { P.invest(x.k); this.render(); };
          row.appendChild(b);
        }
        list.appendChild(row);
      });
    }
  },

  /* ใช้ของใช้นอกการต่อสู้ (พลังงานไม่มีผลนอกสู้) */
  useOutside(id) {
    const it = G.ITEMS[id], u = it.use || {};
    if (!G.P.removeItem(id)) return;
    if (u.hp) G.P.heal(u.hp);
    if (u.sp) G.P.sanity(u.sp);
    G.log("คุณใช้ " + it.name + " (" + it.desc + ")", "good");
    this.render();
  }
};
