(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const audio = $("audio");
  const S = { lines: [], slides: [], p: 0, audioPath: "" };

  const r2 = (n) => Math.round(n * 100) / 100;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const base = (p) => String(p).split(/[\\/]/).pop();
  const fmt = (s) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60), r = s - m * 60;
    return m + ":" + (r < 10 ? "0" : "") + r.toFixed(1);
  };
  const fmtLrc = (s) => {
    const m = Math.floor(s / 60), r = s - m * 60;
    return "[" + String(m).padStart(2, "0") + ":" + (r < 10 ? "0" : "") + r.toFixed(2) + "]";
  };

  /* ---------------- lyrics parsing ---------------- */
  function parseLyrics(txt) {
    const out = [];
    txt.split(/\r?\n/).forEach((raw) => {
      const line = raw.trim();
      if (!line || /^\[[a-z]+:[^\]]*\]$/i.test(line)) return; // blank or LRC metadata like [ar:...]
      const tags = [...line.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
      const text = line.replace(/\[\d+:\d+(?:[.:]\d+)?\]/g, "").trim();
      if (tags.length) {
        tags.forEach((m) => out.push({ t: r2(Number(m[1]) * 60 + Number(m[2].replace(":", "."))), text }));
      } else {
        out.push({ t: null, text: line });
      }
    });
    if (out.length && out.every((l) => l.t !== null)) out.sort((a, b) => a.t - b.t);
    return out;
  }

  function firstUnstamped() {
    const i = S.lines.findIndex((l) => l.t === null || l.t === undefined);
    return i < 0 ? S.lines.length : i;
  }

  /* ---------------- lines table ---------------- */
  function renderLines() {
    const box = $("rows");
    if (!S.lines.length) { box.innerHTML = `<div class="empty">ยังไม่มีบรรทัด — วางเนื้อเพลงที่ขั้นตอน 2 แล้วกด "โหลดเข้าตารางจับเวลา"</div>`; return; }
    box.innerHTML = S.lines.map((l, i) => `
      <div class="row${i === S.p ? " next" : ""}" data-i="${i}">
        <span class="n">${i + 1}</span>
        <input class="t" data-k="t" type="number" step="0.01" min="0" value="${l.t ?? ""}" placeholder="—">
        <input class="x" data-k="x" type="text" value="${esc(l.text)}">
        <button data-act="jump" title="เล่นจากบรรทัดนี้">&#9654;</button>
        <button data-act="del" title="ลบ">&times;</button>
      </div>`).join("");
  }

  function scrollToRow(i) {
    const el = $("rows").querySelector(`.row[data-i="${i}"]`);
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  $("rows").addEventListener("input", (e) => {
    const row = e.target.closest(".row");
    if (!row) return;
    const l = S.lines[Number(row.dataset.i)];
    if (e.target.dataset.k === "t") l.t = e.target.value === "" ? null : r2(Number(e.target.value));
    else if (e.target.dataset.k === "x") l.text = e.target.value;
    exportNow();
  });

  $("rows").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const i = Number(btn.closest(".row").dataset.i);
    if (btn.dataset.act === "jump") {
      const t = S.lines[i].t;
      if (t != null) audio.currentTime = Math.max(0, t - 0.5);
      S.p = i; renderLines(); scrollToRow(i);
      audio.play().catch(() => {});
    } else if (btn.dataset.act === "del") {
      S.lines.splice(i, 1);
      S.p = Math.min(S.p, S.lines.length);
      renderLines(); exportNow();
    }
  });

  $("btnParse").addEventListener("click", () => {
    const parsed = parseLyrics($("lyricsText").value);
    if (!parsed.length) return;
    S.lines = parsed;
    S.p = firstUnstamped();
    renderLines(); exportNow(); scrollToRow(S.p);
  });

  $("btnAddLine").addEventListener("click", () => {
    S.lines.push({ t: null, text: "" });
    renderLines(); exportNow();
    const last = $("rows").querySelector(".row:last-child .x");
    if (last) { last.scrollIntoView({ block: "center" }); last.focus(); }
  });

  $("btnClearTimes").addEventListener("click", () => {
    if (!S.lines.length || !confirm("ล้างเวลาของทุกบรรทัด?")) return;
    S.lines.forEach((l) => { l.t = null; });
    S.p = 0; renderLines(); exportNow();
  });

  /* ---------------- stamping ---------------- */
  function stamp() {
    if (S.p >= S.lines.length) return;
    S.lines[S.p].t = r2(audio.currentTime);
    S.p++;
    renderLines(); scrollToRow(S.p); exportNow();
  }

  function undo() {
    if (S.p <= 0) return;
    S.p--;
    const t = S.lines[S.p].t;
    S.lines[S.p].t = null;
    if (t != null) audio.currentTime = Math.max(0, t - 1.5);
    renderLines(); scrollToRow(S.p); exportNow();
  }

  $("btnStamp").addEventListener("click", stamp);

  /* ---------------- transport ---------------- */
  const tSeek = $("tSeek");
  let seeking = false;
  const togglePlay = () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); };
  $("tPlay").addEventListener("click", togglePlay);
  audio.addEventListener("play", () => { $("tPlay").innerHTML = "&#10074;&#10074;"; });
  audio.addEventListener("pause", () => { $("tPlay").innerHTML = "&#9654;"; });
  audio.addEventListener("loadedmetadata", () => { $("tDur").textContent = fmt(audio.duration); });
  tSeek.addEventListener("pointerdown", () => { seeking = true; });
  tSeek.addEventListener("pointerup", () => { seeking = false; });
  tSeek.addEventListener("input", () => { if (audio.duration) audio.currentTime = (tSeek.value / 1000) * audio.duration; });
  $("tRate").addEventListener("change", (e) => { audio.playbackRate = Number(e.target.value); });
  document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) b.blur(); });

  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select")) return;
    if (e.code === "Space") { e.preventDefault(); stamp(); }
    else if (e.key === "Backspace") { e.preventDefault(); undo(); }
    else if (e.key === "Enter") { e.preventDefault(); togglePlay(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 3); }
    else if (e.key === "ArrowRight") { e.preventDefault(); audio.currentTime += 3; }
  });

  /* ---------------- audio file ---------------- */
  $("audioFile").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    audio.src = URL.createObjectURL(f);
    S.audioPath = "songs/" + f.name;
    $("audioName").textContent = "ไฟล์: " + f.name + (/\s/.test(f.name) ? "  (แนะนำให้ตั้งชื่อไฟล์ไม่มีเว้นวรรค)" : "");
    if (!$("fTitle").value) $("fTitle").value = f.name.replace(/\.[^.]+$/, "");
    if (!$("fId").value) $("fId").value = slug(f.name.replace(/\.[^.]+$/, ""));
    exportNow();
  });

  /* ---------------- image slides ---------------- */
  function renderSlides() {
    const box = $("slides");
    if (!S.slides.length) { box.innerHTML = ""; return; }
    box.innerHTML = S.slides.map((s, i) => `
      <div class="slide" data-i="${i}">
        <img src="${esc(s.url)}" alt="">
        <span class="nm" title="${esc(s.src || "images/" + s.name)}">${esc(s.src || "images/" + s.name)}</span>
        <input type="number" step="0.1" min="0" value="${s.t}" title="วินาทีที่รูปนี้ขึ้น">
        <button data-act="now">ใช้เวลาตอนนี้</button>
        <button data-act="del">&times;</button>
      </div>`).join("");
  }

  $("imgFiles").addEventListener("change", (e) => {
    [...e.target.files].forEach((f) => {
      S.slides.push({ t: S.slides.length ? r2(audio.currentTime) : 0, name: f.name, url: URL.createObjectURL(f) });
    });
    e.target.value = "";
    renderSlides(); exportNow();
  });

  $("slides").addEventListener("input", (e) => {
    const row = e.target.closest(".slide");
    if (row && e.target.type === "number") { S.slides[Number(row.dataset.i)].t = r2(Number(e.target.value) || 0); exportNow(); }
  });
  $("slides").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const i = Number(btn.closest(".slide").dataset.i);
    if (btn.dataset.act === "del") S.slides.splice(i, 1);
    else if (btn.dataset.act === "now") S.slides[i].t = r2(audio.currentTime);
    renderSlides(); exportNow();
  });

  /* ---------------- export ---------------- */
  function buildSong() {
    const title = $("fTitle").value.trim();
    const slides = S.slides
      .map((s) => ({ t: s.t, src: s.src || "images/" + s.name }))
      .sort((a, b) => a.t - b.t);
    const lyrics = S.lines
      .filter((l) => l.t != null)
      .map((l) => ({ t: l.t, text: l.text }))
      .sort((a, b) => a.t - b.t);
    return {
      id: $("fId").value.trim() || slug(title) || "my-song",
      title,
      artist: $("fArtist").value.trim(),
      audio: S.audioPath,
      cover: slides.length ? slides[0].src : "",
      accent: $("fAccent").value,
      accent2: $("fAccent2").value,
      align: $("fAlign").value,
      offset: 0,
      images: slides,
      lyrics,
    };
  }

  function exportNow() {
    $("out").value = JSON.stringify(buildSong(), null, 2);
    const pv = $("preview");
    pv.style.setProperty("--accent", $("fAccent").value);
    pv.style.setProperty("--accent2", $("fAccent2").value);
    pv.dataset.align = $("fAlign").value;
  }

  ["fTitle", "fArtist", "fId", "fAccent", "fAccent2", "fAlign"].forEach((id) => {
    $(id).addEventListener("input", exportNow);
    $(id).addEventListener("change", exportNow);
  });

  async function copyText(text, btn) {
    try { await navigator.clipboard.writeText(text); }
    catch { const t = $("out"); t.focus(); t.select(); document.execCommand("copy"); }
    const old = btn.textContent;
    btn.textContent = "คัดลอกแล้ว ✓";
    setTimeout(() => { btn.textContent = old; }, 1400);
  }

  $("btnCopy").addEventListener("click", (e) => copyText($("out").value, e.currentTarget));
  $("btnLrc").addEventListener("click", (e) => {
    const lrc = buildSong().lyrics.map((l) => fmtLrc(l.t) + l.text).join("\n");
    copyText(lrc, e.currentTarget);
  });
  $("btnDownload").addEventListener("click", () => {
    const song = buildSong();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(song, null, 2)], { type: "application/json" }));
    a.download = (song.id || "song") + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });

  /* ---------------- import ---------------- */
  $("importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const song = Array.isArray(data) ? data[0] : (data.songs ? data.songs[0] : data);
      setSong(song);
    } catch { alert("อ่านไฟล์ JSON ไม่ได้"); }
    e.target.value = "";
  });

  function setSong(s) {
    if (!s) return;
    $("fTitle").value = s.title || "";
    $("fArtist").value = s.artist || "";
    $("fId").value = s.id || "";
    $("fAccent").value = s.accent || "#8b5cf6";
    $("fAccent2").value = s.accent2 || "#ec4899";
    $("fAlign").value = s.align === "left" ? "left" : "center";
    S.audioPath = s.audio || "";
    $("audioName").textContent = S.audioPath ? "path: " + S.audioPath + " (เลือกไฟล์เพลงอีกครั้งเพื่อฟังตอนจับเวลา)" : "ยังไม่ได้เลือกไฟล์";
    S.lines = (s.lyrics || []).map((l) => ({ t: l.t, text: l.text || "" }));
    S.slides = (s.images || []).map((im) => ({ t: im.t || 0, name: base(im.src), src: im.src, url: im.src }));
    S.p = firstUnstamped();
    $("lyricsText").value = S.lines.map((l) => l.text).join("\n");
    renderLines(); renderSlides(); exportNow();
  }

  /* ---------------- live preview ---------------- */
  let lastLi = -2, lastImg = null;
  function loop() {
    const t = audio.currentTime;

    $("tCur").textContent = fmt(t);
    if (!seeking && audio.duration) tSeek.value = Math.round((t / audio.duration) * 1000);

    let li = -1;
    for (let i = 0; i < S.lines.length; i++) {
      const lt = S.lines[i].t;
      if (lt != null && lt <= t && (li < 0 || lt >= S.lines[li].t)) li = i;
    }
    if (li !== lastLi) {
      lastLi = li;
      $("pvLine").textContent = li >= 0 ? (S.lines[li].text || "\u266A") : "\u266A";
      document.querySelectorAll("#rows .row").forEach((r, i) => r.classList.toggle("now", i === li));
    }

    let best = null;
    for (const s of S.slides) if (s.t <= t && (!best || s.t >= best.t)) best = s;
    if (!best && S.slides.length) best = S.slides.reduce((a, b) => (b.t < a.t ? b : a));
    const url = best ? best.url : null;
    if (url !== lastImg) {
      lastImg = url;
      $("pvBg").style.backgroundImage = url ? `url("${url}")` : "";
    }
    requestAnimationFrame(loop);
  }

  renderLines();
  renderSlides();
  exportNow();
  loop();
})();
