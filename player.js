(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), audio = $("audio");
  const lyricsEl = $("lyrics"), wrap = $("lyricsWrap");
  const seekEl = $("seek"), volEl = $("vol");
  const layers = [$("bgA"), $("bgB")];
  const canvas = $("viz"), g = canvas.getContext("2d");

  const state = { songs: [], index: 0, song: null, lyrics: [], images: [], li: -2, ii: -2, on: 0, kb: 0, seeking: false };
  let actx = null, analyser = null, bins = null, raf = 0, idleTimer = 0;
  let c1 = "#8b5cf6", c2 = "#ec4899";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (s) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + String(r).padStart(2, "0");
  };
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

  // last index whose .t <= t  (-1 if none)
  function findLast(arr, t) {
    let lo = 0, hi = arr.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid].t <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }

  function showMsg(html) { const m = $("msg"); m.innerHTML = html; m.hidden = false; }

  /* ---------------- init ---------------- */
  async function init() {
    let data;
    try {
      const res = await fetch("songs.json", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
    } catch (e) {
      showMsg("โหลด <b>songs.json</b> ไม่ได้<br>ถ้าเปิดไฟล์ในเครื่อง ให้รันเซิร์ฟเวอร์ก่อน:<br><code>python -m http.server 8000</code>");
      return;
    }
    state.songs = Array.isArray(data) ? data : (data.songs || []);
    if (!state.songs.length) { showMsg("ยังไม่มีเพลงใน <b>songs.json</b>"); return; }

    const savedMode = lsGet("songedit.mode");
    if (savedMode === "list" || savedMode === "focus") stage.dataset.mode = savedMode;
    const savedVol = lsGet("songedit.vol");
    if (savedVol !== null) volEl.value = savedVol;
    audio.volume = volEl.value / 100;
    setFill(volEl, volEl.value / 100);

    buildPlaylist();
    bind();
    const id = decodeURIComponent(location.hash.slice(1));
    const start = state.songs.findIndex((s) => String(s.id) === id);
    load(start >= 0 ? start : 0, false);
  }

  function buildPlaylist() {
    $("playlist").innerHTML = state.songs.map((s, i) => `
      <button class="song-item" data-i="${i}">
        ${s.cover ? `<img src="${esc(s.cover)}" alt="" onerror="this.outerHTML='<span class=&quot;ph&quot;></span>'">` : `<span class="ph"></span>`}
        <span><b>${esc(s.title)}</b><small>${esc(s.artist || "")}</small></span>
      </button>`).join("");
  }

  function markPlaylist() {
    document.querySelectorAll(".song-item").forEach((el) => el.classList.toggle("current", Number(el.dataset.i) === state.index));
  }

  /* ---------------- load a song ---------------- */
  function load(i, autoplay) {
    const s = state.songs[i];
    if (!s) return;
    state.index = i; state.song = s;

    document.title = s.title + (s.artist ? " – " + s.artist : "");
    $("title").textContent = s.title || "";
    $("artist").textContent = s.artist || "";
    const cover = $("cover");
    if (s.cover) { cover.src = s.cover; cover.hidden = false; } else { cover.hidden = true; }

    c1 = s.accent || "#8b5cf6"; c2 = s.accent2 || "#ec4899";
    document.documentElement.style.setProperty("--accent", c1);
    document.documentElement.style.setProperty("--accent2", c2);
    stage.dataset.align = s.align === "left" ? "left" : "center";

    const off = Number(s.offset) || 0;
    state.lyrics = (s.lyrics || [])
      .filter((l) => l && typeof l.t === "number")
      .map((l) => ({ t: l.t + off, text: l.text || "" }))
      .sort((a, b) => a.t - b.t);
    state.images = (s.images || [])
      .filter((im) => im && im.src)
      .map((im) => ({ t: Number(im.t) || 0, src: im.src }))
      .sort((a, b) => a.t - b.t);
    if (!state.images.length && s.cover) state.images = [{ t: 0, src: s.cover }];
    state.images.forEach((im) => { const p = new Image(); p.src = im.src; }); // preload

    renderLyrics();
    state.li = -2; state.ii = -2;
    layers.forEach((l) => { l.classList.remove("on", "kb0", "kb1", "kb2", "kb3"); l.style.backgroundImage = ""; });

    audio.src = s.audio || "";
    audio.load();
    seekEl.value = 0; setFill(seekEl, 0);
    $("cur").textContent = "0:00"; $("dur").textContent = "0:00";
    markPlaylist();
    try { history.replaceState(null, "", "#" + encodeURIComponent(s.id ?? i)); } catch { /* ignore */ }
    update(0);
    if (autoplay) play();
  }

  function renderLyrics() {
    if (!state.lyrics.length) {
      lyricsEl.innerHTML = `<div class="no-lyrics">ยังไม่มีเนื้อเพลง</div>`;
      lyricsEl.style.transform = "";
      return;
    }
    lyricsEl.innerHTML = state.lyrics.map((l, i) => `<div class="line" data-i="${i}" data-d="3">${esc(l.text) || "&#9834;"}</div>`).join("");
    reposition();
  }

  /* ---------------- per-frame updates ---------------- */
  function update(t) {
    const li = findLast(state.lyrics, t);
    if (li !== state.li) { state.li = li; markLyrics(); }

    if (state.images.length) {
      const ii = Math.max(findLast(state.images, t), 0);
      if (ii !== state.ii) { state.ii = ii; showImage(ii); }
    }

    $("cur").textContent = fmt(t);
    if (!state.seeking && audio.duration) {
      const p = t / audio.duration;
      seekEl.value = Math.round(p * 1000);
      setFill(seekEl, p);
    }
  }

  function markLyrics() {
    const kids = lyricsEl.children;
    if (!state.lyrics.length) return;
    for (let i = 0; i < kids.length; i++) {
      const el = kids[i];
      el.dataset.d = Math.min(Math.abs(i - state.li), 3);
      el.classList.toggle("active", i === state.li);
    }
    reposition();
  }

  function reposition() {
    const c = lyricsEl.children[Math.max(state.li, 0)];
    if (!c || !c.classList.contains("line")) { lyricsEl.style.transform = ""; return; }
    const y = c.offsetTop + c.offsetHeight / 2;
    lyricsEl.style.transform = `translateY(${wrap.clientHeight / 2 - y}px)`;
  }

  function showImage(idx) {
    const im = state.images[idx];
    if (!im) return;
    const incoming = layers[state.on ^ 1], outgoing = layers[state.on];
    incoming.style.backgroundImage = `url("${im.src.replace(/"/g, "%22")}")`;
    incoming.classList.remove("kb0", "kb1", "kb2", "kb3");
    void incoming.offsetWidth; // restart the Ken Burns animation
    incoming.classList.add("kb" + (state.kb++ % 4));
    incoming.classList.add("on");
    outgoing.classList.remove("on");
    state.on ^= 1;
  }

  function setFill(el, p) { el.style.setProperty("--p", (Math.max(0, Math.min(1, p)) * 100) + "%"); }

  /* ---------------- visualizer ---------------- */
  function drawViz() {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const W = canvas.width, H = canvas.height;
    g.clearRect(0, 0, W, H);
    if (!analyser) return;
    analyser.getByteFrequencyData(bins);
    const n = Math.max(24, Math.min(64, Math.floor(w / 18)));
    const gap = 4 * dpr, bw = (W - gap * (n - 1)) / n;
    const grad = g.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, c2); grad.addColorStop(1, c1);
    g.fillStyle = grad;
    for (let i = 0; i < n; i++) {
      const v = bins[Math.floor((i / n) * bins.length * 0.45)] / 255;
      const bh = Math.max(3 * dpr, v * v * H * 0.98);
      const x = i * (bw + gap), y = H - bh;
      g.beginPath();
      if (g.roundRect) g.roundRect(x, y, bw, bh, Math.min(bw / 2, 6 * dpr)); else g.rect(x, y, bw, bh);
      g.fill();
    }
  }

  function tick() {
    update(audio.currentTime);
    drawViz();
    raf = requestAnimationFrame(tick);
  }

  /* ---------------- playback ---------------- */
  function ensureAudioCtx() {
    if (actx) { if (actx.state === "suspended") actx.resume(); return; }
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaElementSource(audio);
      analyser = actx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      src.connect(analyser);
      analyser.connect(actx.destination);
      bins = new Uint8Array(analyser.frequencyBinCount);
    } catch (e) { actx = null; analyser = null; }
  }

  function play() { ensureAudioCtx(); audio.play().catch(() => {}); }
  function toggle() { audio.paused ? play() : audio.pause(); }

  function next(step) {
    const n = state.songs.length;
    load((state.index + step + n) % n, true);
  }

  function wake() {
    stage.classList.remove("idle");
    clearTimeout(idleTimer);
    if (!audio.paused) idleTimer = setTimeout(() => stage.classList.add("idle"), 3500);
  }

  /* ---------------- events ---------------- */
  function bind() {
    $("btnPlay").addEventListener("click", toggle);
    $("btnMode").addEventListener("click", toggleMode);
    $("btnList").addEventListener("click", () => $("drawer").classList.toggle("open"));
    $("btnFs").addEventListener("click", toggleFs);

    $("playlist").addEventListener("click", (e) => {
      const b = e.target.closest(".song-item");
      if (b) { load(Number(b.dataset.i), true); $("drawer").classList.remove("open"); }
    });

    lyricsEl.addEventListener("click", (e) => {
      const l = e.target.closest(".line");
      if (l) { audio.currentTime = state.lyrics[Number(l.dataset.i)].t; update(audio.currentTime); }
    });

    audio.addEventListener("play", () => {
      $("btnPlay").innerHTML = "&#10074;&#10074;";
      $("btnPlay").style.paddingLeft = "0";
      cancelAnimationFrame(raf); tick(); wake();
    });
    audio.addEventListener("pause", () => {
      $("btnPlay").innerHTML = "&#9654;";
      $("btnPlay").style.paddingLeft = "";
      cancelAnimationFrame(raf); wake(); update(audio.currentTime);
      g.clearRect(0, 0, canvas.width, canvas.height);
    });
    audio.addEventListener("ended", () => { if (state.songs.length > 1) next(1); else { audio.currentTime = 0; } });
    audio.addEventListener("loadedmetadata", () => { $("dur").textContent = fmt(audio.duration); });
    audio.addEventListener("seeked", () => update(audio.currentTime));
    audio.addEventListener("error", () => {
      if (audio.getAttribute("src")) showMsg("เล่นไฟล์เสียงไม่ได้<br><small>ตรวจ path ของ <code>audio</code> ใน songs.json ว่าตรงกับชื่อไฟล์</small>"
        + `<br><button class="icon-btn" style="width:auto;padding:0 18px;margin-top:14px" onclick="this.parentNode.hidden=true">ปิด</button>`);
    });

    seekEl.addEventListener("pointerdown", () => { state.seeking = true; });
    seekEl.addEventListener("pointerup", () => { state.seeking = false; });
    seekEl.addEventListener("input", () => {
      if (!audio.duration) return;
      audio.currentTime = (seekEl.value / 1000) * audio.duration;
      setFill(seekEl, seekEl.value / 1000);
      update(audio.currentTime);
    });
    volEl.addEventListener("input", () => {
      audio.volume = volEl.value / 100; setFill(volEl, audio.volume); lsSet("songedit.vol", volEl.value);
    });

    window.addEventListener("resize", reposition);
    ["mousemove", "pointerdown", "keydown", "touchstart"].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
    document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) b.blur(); });

    document.addEventListener("keydown", (e) => {
      if (e.target.closest("input,textarea,select")) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowLeft") audio.currentTime = Math.max(0, audio.currentTime - 5);
      else if (e.key === "ArrowRight") audio.currentTime = Math.min(audio.duration || 1e9, audio.currentTime + 5);
      else if (e.key === "f" || e.key === "F") toggleFs();
      else if (e.key === "l" || e.key === "L") toggleMode();
      else if (e.key === "n" || e.key === "N") next(1);
      else if (e.key === "p" || e.key === "P") next(-1);
    });
  }

  function toggleMode() {
    stage.dataset.mode = stage.dataset.mode === "focus" ? "list" : "focus";
    lsSet("songedit.mode", stage.dataset.mode);
    reposition();
  }

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen();
  }

  init();
})();
