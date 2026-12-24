"use strict";
/* ส่วนประกอบหน้าร้าน/คราฟ/กระเป๋าแบบ Limbus: แผงเมนูซ้าย + แถบเหรียญบน + กริดการ์ดไอเทม */
G.Cards = {
  icon(id) {
    const m = { bandage: "bandage", tonic: "flask", stim: "syringe", gang_token: "coin", torn_cloak: "cloak", rock: "rock", scrap: "nut", chipped_knife: "knife", shard: "shard" };
    if (m[id]) return G.icon(m[id]);
    const it = G.ITEMS[id] || {};
    const s = { weapon: "blade", helmet: "helmet", chest: "vest", legs: "pants", boots: "boot" };
    if (it.slot) return G.icon(s[it.slot] || "ring");
    return G.icon(it.type === "consumable" ? "flask" : "box");
  },
  coin() { return '<span class="mcoin"></span>'; },

  /* กรอบหน้าจอ: opts {title, ahn, tabs:[{label, sub, on, fn}], onClose, note} → {wrap, grid, info} */
  frame(opts) {
    const ov = G.$("overlay"); ov.innerHTML = "";
    const w = document.createElement("div"); w.className = "lbwrap"; ov.appendChild(w);
    const left = document.createElement("aside"); left.className = "lbleft"; w.appendChild(left);
    left.innerHTML = "<h2>" + opts.title + "</h2>";
    (opts.tabs || []).forEach(t => {
      const b = document.createElement("button");
      b.className = "lbtab" + (t.on ? " on" : "");
      b.innerHTML = "<span>" + t.label + "</span>" + (t.sub ? "<em>" + t.sub + "</em>" : "");
      b.onclick = t.fn; left.appendChild(b);
    });
    const info = document.createElement("div"); info.className = "lbinfo"; info.innerHTML = opts.note || "<span class='dim'>แตะการ์ดเพื่อดูรายละเอียด</span>";
    left.appendChild(info);
    const close = document.createElement("button"); close.className = "lbclose"; close.innerHTML = G.icon("back") + "กลับ"; close.onclick = opts.onClose; left.appendChild(close);

    const right = document.createElement("section"); right.className = "lbright"; w.appendChild(right);
    const top = document.createElement("div"); top.className = "lbtop";
    top.innerHTML = "<span class='lbtitle'>" + (opts.sub || "") + "</span><span class='lbwallet'>" + this.coin() + "<b>" + G.S.ahn + "</b></span>";
    right.appendChild(top);
    const grid = document.createElement("div"); grid.className = "lbgrid"; right.appendChild(grid);
    return { wrap: w, grid, info, right };
  },

  /* การ์ดไอเทม o: {id, count, price, priceLabel, fn, disabled, sub, badge, dim} */
  card(o) {
    const it = G.ITEMS[o.id];
    const b = document.createElement("button");
    b.className = "icard" + (o.dim ? " dimc" : "") + (o.on ? " on" : "");
    b.disabled = !!o.disabled;
    b.innerHTML = '<div class="iart">' + this.icon(o.id) + (o.count > 1 ? "<i class='cnt'>×" + o.count + "</i>" : "") + (o.badge ? "<i class='bdg'>" + o.badge + "</i>" : "") + "</div>" +
      (o.price != null ? '<div class="ptag">' + this.coin() + (o.priceLabel || o.price) + "</div>" : "") +
      "<div class='iname'>" + it.name + "</div>" + (o.sub ? "<small>" + o.sub + "</small>" : "");
    b.onclick = o.fn;
    return b;
  }
};
