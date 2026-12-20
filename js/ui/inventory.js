"use strict";
/* หน้าจอ กระเป๋า / อุปกรณ์ / ค่าสถานะ (เปิดได้นอกการต่อสู้) */
G.Inventory = {
  inspect: null,   // id ไอเทมที่กำลังดูรายละเอียด
  search: "",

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
  },

  render() {
    const S = G.S, P = G.P;
    const ov = G.$("overlay");
    ov.innerHTML = "";
    const wrap = document.createElement("div"); wrap.className = "inv-wrap"; ov.appendChild(wrap);

    /* ---- คอลัมน์ 1: กระเป๋า ---- */
    const c1 = document.createElement("section"); c1.className = "inv-col"; wrap.appendChild(c1);
    c1.appendChild(G.el("<h2>กระเป๋า</h2>"));
    const s = document.createElement("input");
    s.type = "text"; s.placeholder = "ค้นหา..."; s.value = this.search;
    s.oninput = () => { this.search = s.value; this.renderList(list); };
    c1.appendChild(s);
    const list = document.createElement("div"); list.className = "inv-list"; c1.appendChild(list);
    this.renderList(list);
    const ins = document.createElement("div"); ins.className = "inv-inspect"; ins.id = "inspect"; c1.appendChild(ins);
    this.renderInspect();
    c1.appendChild(G.el('<div class="gold">Ahn: <b>' + S.ahn + "</b></div>"));

    /* ---- คอลัมน์ 2: อุปกรณ์ + ค่าสถานะ ---- */
    const c2 = document.createElement("section"); c2.className = "inv-col"; wrap.appendChild(c2);
    c2.appendChild(G.el("<h2>อุปกรณ์</h2>"));
    const slots = document.createElement("div"); slots.className = "slots"; c2.appendChild(slots);
    G.SLOTS.forEach(sl => {
      const id = S.equip[sl.k];
      const b = document.createElement("button");
      b.className = "slot" + (id ? " full" : "");
      b.innerHTML = id ? G.ITEMS[id].name + "<small>" + sl.th + " · กดเพื่อถอด</small>" : sl.th + "<small>ว่าง</small>";
      b.onclick = () => { if (id) { P.unequip(sl.k); this.render(); } };
      b.disabled = !id;
      slots.appendChild(b);
    });

    const st = document.createElement("div"); st.className = "statpanel"; c2.appendChild(st);
    const r = P.initRange();
    let h = "<div>HP: " + Math.round(S.hp * 10) / 10 + "/" + P.maxHp() + "</div>" +
      "<div>พลังงาน: " + P.maxEnergy() + "</div>" +
      "<div>เลเวล: " + S.level + " (" + S.xp + "/" + P.xpNeed(S.level) + ")</div><br>";
    st.innerHTML = h;
    G.STATS.forEach(x => {
      const row = document.createElement("div"); row.className = "strow";
      const bonus = P.mod(x.k);
      row.innerHTML = "<span><b>" + x.th + ": " + P.stat(x.k) + "</b>" + (bonus ? " <small>(+" + bonus + " อุปกรณ์)</small>" : "") + "<small>" + x.desc + "</small></span>";
      if (S.points > 0) {
        const b = document.createElement("button");
        b.className = "small"; b.textContent = "+";
        b.onclick = () => { P.invest(x.k); this.render(); };
        row.appendChild(b);
      }
      st.appendChild(row);
    });
    st.appendChild(G.el("<br><div>ความเร็ว: " + r[0] + " – " + r[1] + "</div>" +
      "<div>ดาเมจเพิ่ม: +" + P.atk() + "</div>" +
      "<div>เกราะ: " + P.armor() + " (ลดดาเมจ " + P.armorPct() + "%)</div>" +
      "<div>โอกาสคริ: " + P.critChance().toFixed(1) + "% · ดาเมจคริ: " + P.critDmg() + "%</div>" +
      "<div>โอกาสหลบ: " + P.dodge() + "%</div>" +
      "<div>โอกาสเหรียญหัว (ที่ Sanity ปัจจุบัน): " + Math.round(P.headChance() * 100) + "%</div>"));

    const foot = document.createElement("div"); foot.className = "btns"; c2.appendChild(foot);
    G.UI.addBtn(foot, "แต้มอัปเกรด (" + S.points + ")", S.points > 0 ? "กด + ที่ค่าสถานะ" : "ได้เมื่อเลเวลอัป/ฝึกซ้อม", () => {}, true);
    G.UI.addBtn(foot, "ปิด", "", () => this.close());
  },

  renderList(list) {
    const S = G.S, q = this.search.trim().toLowerCase();
    list.innerHTML = "";
    const ids = Object.keys(S.inv).filter(id => !q || G.ITEMS[id].name.toLowerCase().includes(q));
    if (!ids.length) list.appendChild(G.el("<p class='dim'>กระเป๋าว่าง</p>"));
    ids.forEach(id => {
      const it = G.ITEMS[id];
      const row = document.createElement("div"); row.className = "prow";
      row.innerHTML = "<span><b>" + it.name + (S.inv[id] > 1 ? " (×" + S.inv[id] + ")" : "") + "</b></span>";
      const act = document.createElement("span"); act.className = "acts";
      const ib = document.createElement("button"); ib.className = "small"; ib.textContent = "ดู";
      ib.onclick = () => { this.inspect = id; this.renderInspect(); };
      act.appendChild(ib);
      if (it.type === "equip") {
        const eb = document.createElement("button"); eb.className = "small"; eb.textContent = "สวมใส่";
        eb.onclick = () => { G.P.equip(id); this.inspect = null; this.render(); };
        act.appendChild(eb);
      } else if (it.type === "consumable") {
        const ub = document.createElement("button"); ub.className = "small"; ub.textContent = "ใช้";
        ub.onclick = () => this.useOutside(id);
        act.appendChild(ub);
      }
      row.appendChild(act); list.appendChild(row);
    });
  },

  renderInspect() {
    const box = G.$("inspect");
    if (!box) return;
    const id = this.inspect;
    if (!id || !G.ITEMS[id]) { box.innerHTML = "<span class='dim'>ยังไม่ได้ดูอะไร...</span>"; return; }
    const it = G.ITEMS[id];
    const types = { material: "วัสดุ", consumable: "ของใช้", equip: "อุปกรณ์" };
    box.innerHTML = "<b>" + it.name + "</b> <small>(" + types[it.type] + ")</small><br>" + it.desc + (it.price ? "<br><small>ราคาขาย " + G.P.sellPrice(id) + " Ahn</small>" : "");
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
