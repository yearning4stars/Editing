"use strict";
/* ช่วงเหตุการณ์ (phase 2) */
G.Event = {
  start() {
    const S = G.S;
    S.phase = "event";
    if (G.usedEvents.length >= G.EVENTS.length) G.usedEvents = [];
    let idx;
    do { idx = G.rnd(0, G.EVENTS.length - 1); } while (G.usedEvents.includes(idx));
    G.usedEvents.push(idx);
    const ev = G.EVENTS[idx];

    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ left: "player", right: ev.npc, dim: true, caption: ev.title })));
    m.appendChild(G.el("<h2>❖ " + ev.title + "</h2><p>" + ev.text + "</p>"));
    const bt = G.UI.btns(m);
    ev.choices.forEach(c => G.UI.addBtn(bt, c.label, "", () => this.resolve(c)));
  },

  resolve(c) {
    const S = G.S;
    const [text, cls] = c.run();
    G.log(text, cls);
    G.P.clampHp();
    if (S.hp <= 0) return G.Flow.gameOver();
    S.phase = "rest"; S.restLeft = G.CONFIG.RESTS_PER_WAVE;
    G.Save.save();
    G.UI.top();
    const m = G.UI.clearMain();
    m.appendChild(G.el(G.UI.stage({ left: "player", dim: true, caption: "ผลลัพธ์" })));
    m.appendChild(G.el("<h2>ผลลัพธ์</h2><p>" + text + "</p>"));
    G.UI.addBtn(G.UI.btns(m), "ไปต่อ → พักผ่อน", "", () => G.Rest.start());
  }
};
