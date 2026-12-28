"use strict";
/* ตัวช่วยวาดหน้าจอ: แถบสถานะด้านบน ฉาก (stage) ปุ่ม แถบ HP */
G.UI = {
  /* ---------- ภาพ ---------- */
  /* ใช้ PNG ที่ assets/<folder>/<id>.png ถ้ามี ไม่งั้นใช้ SVG สำรองจาก js/art/sprites.js */
  /* ผู้เล่น = ลูกบอลกลม มีรูปที่ผู้เล่นใส่ หรือเลขลำดับในทีม (ถ้าไม่ใส่รูป) */
  ball(cls) {
    const img = G.Team && G.Team.active && G.Team.viewUid !== G.Team.me() ? null : G.Avatar.get();   // รูปของเพื่อนร่วมทีมไม่ถูกส่งต่อ ใช้หมายเลขแทน
    return '<div class="ball' + (cls ? " " + cls : "") + (img ? "" : " num") + '">' +
      (img ? '<img src="' + img + '" alt="">' : "<b>" + G.Avatar.number() + "</b>") + "</div>";
  },
  art(id, folder) {
    if (id === "player" && folder === "chars") return this.ball();
    if (folder === "chars" && G.POSES && G.POSES[id]) return this.poseArt(id, "idle");
    const key = folder === "shops" ? "shop_" + id : id;
    return '<img src="assets/' + folder + "/" + id + '.png" alt="" onerror="G.UI.fallback(this,\'' + key + '\')">';
  },
  /* ภาพศัตรูที่มีหลายท่าทาง: assets/chars/<id>_<pose>.png · rel = ความสูงเทียบท่า idle (G.POSES ใน js/data/enemies.js) */
  poseArt(id, pose) {
    const P = G.POSES[id], rel = P[pose] || P.idle;
    const box = G.POSE_BOX && G.POSE_BOX[id];
    const img = '<img class="pose" data-sprite="' + id + '" data-pose="' + pose + '" style="--rel:' + rel + '" src="assets/chars/' + id + "_" + pose + '.png" alt="" onerror="G.UI.fallback(this,\'' + id + '\')">';
    return box ? '<span class="posebox" style="aspect-ratio:' + box + '">' + img + "</span>" : img;
  },
  setPose(fig, pose) {
    const img = fig && fig.querySelector("img.pose"); if (!img) return;
    const id = img.dataset.sprite, P = G.POSES[id]; if (!P || !P[pose] || img.dataset.pose === pose) return;   // ไม่มีภาพท่านี้ = คงท่าเดิม
    img.dataset.pose = pose; img.style.setProperty("--rel", P[pose]);
    img.src = "assets/chars/" + id + "_" + pose + ".png";
  },
  fallback(img, key) { img.outerHTML = G.SPRITES[key] || ""; },

  /* ---------- ฉาก ----------
     o.left     : id ตัวละครฝั่งซ้าย (ผู้เล่น)
     o.right    : id NPC ฝั่งขวา (เหตุการณ์)
     o.enemies  : [{ uid, sprite, name, hp, max, boss, skill:{name,type,coins,danger}, selected, dead }] (ต่อสู้)
     o.pbar     : { hp, max } แถบ HP เหนือหัวผู้เล่น (ต่อสู้)
     o.shop     : id ฉากร้าน, o.dim : ทำฉากให้มืดลง, o.caption : ข้อความมุมซ้ายล่าง */
  stage(o) {
    // เหตุการณ์ที่มีภาพประกอบ: ใช้ภาพแทนฉาก+ตัวละครทั้งหมด
    if (o.img) return '<div class="stage art"><img src="' + o.img + '" alt="" style="object-position:' + (o.pos || "center") + '"></div>';
    // o.photo : { img, pos } ภาพพื้นหลังเต็มจอ โดยยังวางตัวละครทับได้
    let h = '<div class="stage ' + (o.photo ? "photo" : o.bg || "bg-alley") + (o.dim ? " dim" : "") + '"' +
      (o.photo ? ' style="background-image:url(' + o.photo.img + ');background-position:' + (o.photo.pos || "center") + '"' : "") + ">";
    if (o.shop) h += '<div class="shopbox">' + this.art(o.shop, "shops") + "</div>";
    if (o.left) h += '<div class="fig left">' + (o.pbar ? '<div class="bar hp pbar"><i style="width:' + Math.round(G.clamp(o.pbar.hp / o.pbar.max, 0, 1) * 100) + '%"></i></div>' : "") + (o.order ? '<span class="ord">ที่ ' + o.order + "</span>" : "") + this.art(o.left, "chars") + "</div>";
    if (o.right) h += '<div class="fig right">' + this.art(o.right, "chars") + "</div>";
    if (o.npcs) {
      h += '<div class="enemies n' + Math.min(o.npcs.length, 4) + ' npcs">';
      o.npcs.forEach(n => { h += '<div class="efig npc" data-idx="' + n.idx + '"><div class="elabel">' + n.name + "</div>" + this.art(n.sprite, "chars") + "</div>"; });
      h += "</div>";
    }
    if (o.enemies) {
      const n = o.enemies.length;
      h += '<div class="enemies n' + Math.min(n, 4) + '">';
      o.enemies.forEach(e => {
        const pct = Math.round(Math.max(0, e.hp) / e.max * 100);
        h += '<div class="efig' + (e.boss ? " boss" : "") + (e.selected ? " sel" : "") + (e.dead ? " dead" : "") + '" data-uid="' + e.uid + '">' +
          '<div class="elabel">' + e.name + "</div>" + (e.order ? '<span class="ord">ที่ ' + e.order + "</span>" : "") +
          (e.skill ? (e.skill.guard ? '<div class="eskill t-guard">' + G.icon("guard") + e.skill.name + "</div>" : '<div class="eskill t-' + e.skill.type + '">' + (e.skill.danger ? G.icon("warn") : "") + e.skill.name + " ×" + e.skill.coins + "</div>") : "") +
          '<div class="bar ehp"><i style="width:' + pct + '%"></i></div>' +
          (G.POSES && G.POSES[e.sprite] ? this.poseArt(e.sprite, e.dead ? "death" : e.skill && e.skill.guard ? "guard" : "idle") : this.art(e.sprite, "chars")) + "</div>";
      });
      h += "</div>";
    }
    if (o.caption) h += '<div class="caption">' + o.caption + "</div>";
    return h + "</div>";
  },

  bar(cls, cur, max, label) {
    const pct = Math.round(G.clamp(cur / max, 0, 1) * 100);
    return '<div class="bar ' + cls + '"><i style="width:' + pct + '%"></i><span>' + (label || (Math.max(0, Math.round(cur * 10) / 10) + " / " + max)) + "</span></div>";
  },

  /* วาดฉากเต็มจอ (#scene) และใส่ชื่อสถานที่ที่มุมขวาบน */
  setScene(o) {
    G.$("scene").innerHTML = this.stage(o);
    G.$("place").textContent = o.caption || "";
    return G.$("scene");
  },

  /* ---------- HUD: เวฟมุมขวาบน + แผงสถานะล่างกลาง ---------- */
  top() {
    const S = G.S, P = G.P;
    G.$("waveText").textContent = "เวฟ " + S.wave + " / " + G.CONFIG.MAX_WAVE;
    const at = S.phase === "prep" || (S.phase === "event" && S.pre) ? "pre" : S.phase;
    ["pre", "battle", "event", "rest"].forEach(p => G.$("ph-" + p).classList.toggle("on", at === p));
    G.$("btnBag").disabled = S.phase === "battle" || S.phase === "end";
    G.$("btnBag").innerHTML = G.icon("bag") + "<span>กระเป๋า</span>" + (S.points > 0 ? '<i class="badge">' + S.points + "</i>" : "");
    G.$("btnBag").title = "กระเป๋า";
    const inBattle = S.phase === "battle" && G.B && !G.B.over;
    const sp = S.sp, spPct = Math.abs(sp) / 45 * 50;
    const hpPct = Math.max(0, Math.min(100, S.hp / P.maxHp() * 100));
    let pips = "";
    if (inBattle) {
      for (let i = 0; i < P.maxEnergy(); i++) pips += '<i class="pip' + (i < S.energy ? " on" : "") + '"></i>';
    }
    G.$("statusbar").innerHTML =
      '<div class="hudrow">' +
        '<div class="sec portrait">' + this.ball("hex") +
          '<div class="who"><b>' + (S.name || "ตัวเรา").replace(/</g, "&lt;") + '</b><small>LV ' + S.level + ", XP " + S.xp + "/" + P.xpNeed(S.level) + "</small>" +
          (P.armor() ? '<small>เกราะ ' + P.armor() + " (-" + P.armorPct() + "%)</small>" : "") + "</div></div>" +
        '<div class="sec gauges">' +
          '<div class="gauge hp"><em>' + G.icon("heart") + 'HP</em><div class="track"><i style="width:' + hpPct + '%"></i></div><b>' + Math.round(S.hp * 10) / 10 + "<small>/" + P.maxHp() + "</small></b></div>" +
          '<div class="gauge sp"><em>' + G.icon("mind") + 'Sanity</em><div class="track"><u></u><i class="' + (sp < 0 ? "neg" : "pos") + '" style="' + (sp < 0 ? "right:50%" : "left:50%") + ";width:" + spPct + '%"></i></div><b>' + (sp > 0 ? "+" : "") + sp + "<small> หัว " + Math.round(P.headChance() * 100) + "%</small></b></div>" +
          (inBattle ? '<div class="gauge en"><em>' + G.icon("bolt") + 'พลังงาน</em><div class="pips">' + pips + "</div><b>" + S.energy + "<small>/" + P.maxEnergy() + "</small></b></div>" : "") +
        "</div>" +
        '<div class="sec wallet"><span class="coin"></span><div><small>Ahn</small><b>' + S.ahn + "</b></div></div>" +
      "</div>";
  },

  /* ---------- ส่วนควบคุมล่างกลาง ---------- */
  clearMain() {
    const ts = G.$("teamstrip"); if (ts) ts.remove();
    G.$("game").classList.remove("evmode"); G.$("eventview").hidden = true;
    G.$("popup").hidden = true; G.$("popup").innerHTML = "";
    G.$("infobox").hidden = true; G.$("order").hidden = true;
    G.$("main").innerHTML = "";
    return G.$("main");
  },
  btns(parent) { const d = document.createElement("div"); d.className = "btns"; parent.appendChild(d); return d; },
  addBtn(parent, label, sub, fn, disabled) {
    const b = document.createElement("button");
    b.innerHTML = label + (sub ? "<small>" + sub + "</small>" : "");
    b.disabled = !!disabled;
    b.onclick = fn;
    parent.appendChild(b);
    return b;
  }
};
