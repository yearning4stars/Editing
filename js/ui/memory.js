"use strict";
/* หน้าเลือกที่มา/เหตุผล: เปิด "ความทรงจำ" เป็นภาพถ่ายเก่า แตะแล้วสีกลับมา
   kind: "origin" (ที่มา) · "sub" (สังกัดย่อย) · "reason" (เหตุผล) */
G.Memory = {
  /* ภาพประจำความทรงจำ [ไฟล์, จุดครอป] ใช้ภาพประกอบที่มีอยู่แล้ว */
  ART: {
    backstreets: ["bg/alley.png", "50% 60%"], fixer: ["rest/training.webp", "50% 50%"], nest: ["rest/after.webp", "40% 50%"],
    wing: ["events/light.webp", "72% 40%"], syndicate: ["events/mugged.webp", "50% 40%"], association: ["events/briefing.webp", "50% 45%"],
    money: ["events/vendor.webp", "70% 55%"], protect: ["rest/before.webp", "72% 50%"], nochoice: ["bg/alley.png", "30% 50%"],
    curious: ["events/light.webp", "30% 30%"], revenge: ["events/mugged.webp", "65% 40%"], debt: ["events/mugged.webp", "20% 50%"],
    missing: ["bg/battle2.webp", "30% 50%"], dream: ["rest/after.webp", "80% 30%"], fame: ["events/briefing.webp", "80% 40%"],
    faith: ["events/light.webp", "72% 60%"], bored: ["events/noodle.webp", "18% 40%"], lost: ["bg/battle1.webp", "60% 50%"],
    debtor: ["events/noodle.webp", "60% 40%"], escape: ["bg/battle2.webp", "75% 50%"], family: ["events/clinic.webp", "50% 50%"],
    thrill: ["events/gambler.webp", "50% 60%"]
  },
  el: null, kind: null, focus: null, parent: null,   // parent = ที่มาที่กำลังนึกถึงสังกัดย่อย

  open(kind, parent) {
    this.close();
    const sel = G.Lobby.sel;
    this.parent = parent || sel.origin;
    this.kind = kind;
    this.focus = kind === "reason" ? sel.reason : kind === "sub" ? (this.parent === sel.origin && sel.sub) || null : sel.origin;
    const d = this.el = document.createElement("div");
    d.className = "mem"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    G.$("lobby").appendChild(d);
    this.onKey = e => { if (e.key === "Escape") this.close(); };
    document.addEventListener("keydown", this.onKey);
    this.build();
  },
  close() {
    if (this.el) this.el.remove();
    this.el = null;
    if (this.onKey) document.removeEventListener("keydown", this.onKey);
  },

  /* รายการความทรงจำของหน้านี้ */
  entries() {
    const sel = G.Lobby.sel;
    if (this.kind === "reason") return G.REASONS.map(r => ({
      id: r.id, name: r.name, note: r.note, perk: r.perk, art: this.ART[r.id], owned: G.reasonOwned(r.id), how: G.REASON_HOW[r.id] }));
    if (this.kind === "sub") {
      const od = G.ORIGINS.find(x => x.id === this.parent), art = this.ART[od.id];
      return G.ORIGIN_SUBS[od.sub].map((x, i) => {
        const key = G.originKey(od.id, x.id);
        return { id: x.id, name: x.name, note: x.note, perk: x.perk, art: [art[0], (i * 31) % 100 + "% " + (30 + (i * 17) % 40) + "%"],
          owned: G.originOwned(od.id, x.id), how: "ซื้อที่ร้านสำนักงาน " + G.ORIGIN_COST[key] + " Ahn", skill: G.ORIGIN_SKILLS[key], shop: true };
      });
    }
    return G.ORIGINS.map(o => {
      const subs = o.sub ? G.ORIGIN_SUBS[o.sub] : null;
      const owned = subs ? subs.some(s => G.originOwned(o.id, s.id)) : G.originOwned(o.id);
      return { id: o.id, name: o.name, note: o.note, art: this.ART[o.id], owned, parent: !!subs,
        perk: subs ? "มี " + subs.length + " สังกัดให้นึกถึง" : o.perk, skill: subs ? null : G.ORIGIN_SKILLS[o.id],
        how: "ซื้อที่ร้านสำนักงาน " + (subs ? "เริ่มที่ " + Math.min(...subs.map(s => G.ORIGIN_COST[G.originKey(o.id, s.id)])) : G.ORIGIN_COST[o.id]) + " Ahn", shop: true };
    });
  },

  build() {
    const list = this.entries();
    const got = list.filter(e => e.owned).length;
    const title = this.kind === "reason" ? "ทำไมถึงมาสมัครงานนี้" : this.kind === "sub" ? "เคยอยู่กับใคร" : "คุณมาจากไหน";
    this.el.innerHTML =
      '<div class="mem-head"><div><h2>' + title + "</h2><p>นึกออก " + got + " จาก " + list.length + "</p></div>" +
      (this.kind === "sub" ? '<button class="mem-back">ย้อนกลับ</button>' : "") + '<button class="mem-x">ปิด</button></div>' +
      '<div class="mem-wall">' + list.map((e, i) =>
        '<button class="shard' + (e.owned ? "" : " faded") + '" data-id="' + e.id + '" style="--i:' + i + ";--tilt:" + [-2.2, 1.4, -0.8, 2.4, -1.6, 0.9][i % 6] + 'deg">' +
        '<span class="shot" style="background-image:url(assets/' + e.art[0] + ");background-position:" + e.art[1] + '"></span>' +
        "<b>" + (e.owned ? "" : G.icon("lock")) + e.name + "</b></button>").join("") + "</div>" +
      '<div class="mem-story" aria-live="polite"></div>';
    this.el.querySelector(".mem-x").onclick = () => this.close();
    const back = this.el.querySelector(".mem-back");
    if (back) back.onclick = () => this.open("origin");
    this.el.querySelectorAll(".shard").forEach(b => b.onclick = () => { this.focus = b.dataset.id; G.Sfx.play("click"); this.story(); });
    this.story();
  },

  story() {
    const e = this.entries().find(x => x.id === this.focus) || this.entries()[0];
    this.focus = e.id;
    this.el.querySelectorAll(".shard").forEach(b => { const on = b.dataset.id === e.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    const box = this.el.querySelector(".mem-story");
    const sk = e.skill ? "<span>สกิล " + e.skill.name + "</span>" : "";
    const canOpen = e.owned || e.parent;
    box.innerHTML =
      '<div class="mem-text"><h3>' + e.name + "</h3><p>" + (e.owned || e.shop ? e.note : "ภาพยังเลือนราง นึกไม่ออก") + "</p>" +
      '<div class="mem-facts"><span>' + e.perk + "</span>" + sk + (e.owned ? "" : '<span class="how">' + e.how + "</span>") + "</div></div>" +
      (canOpen ? '<button class="mem-go">' + (e.parent ? "นึกต่อ" : "นี่คือฉัน") + "</button>" : e.shop ? '<button class="mem-go alt">ไปที่ร้าน</button>' : "");
    const go = box.querySelector(".mem-go");
    if (go) go.onclick = () => this.choose(e);
  },

  choose(e) {
    const L = G.Lobby, sel = L.sel;
    L.keepName();
    if (e.parent) return this.open("sub", e.id);
    if (!e.owned) { this.close(); sel.shop = true; return L.render(); }
    if (this.kind === "reason") sel.reason = e.id;
    else if (this.kind === "sub") { sel.origin = this.parent; sel.sub = e.id; }
    else { sel.origin = e.id; sel.sub = null; }
    this.close(); L.render();
  }
};
