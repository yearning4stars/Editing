(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const state = { edits: [], dim: "all", value: null, q: "", sort: "new" };
  const DIM_LABEL = { character: "Character", song: "Song", series: "Series" };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const thumbOf = (e) => e.thumbnail || (e.youtube ? `https://i.ytimg.com/vi/${encodeURIComponent(e.youtube)}/hqdefault.jpg` : "");

  async function init() {
    try {
      const res = await fetch("edits.json", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      applySite(data.site || {});
      state.edits = (data.edits || []).map((e, i) => ({ ...e, _i: i }));
    } catch (err) {
      $("grid").innerHTML = "";
      $("empty").hidden = false;
      $("empty").textContent = "โหลด edits.json ไม่ได้ — ถ้าเปิดไฟล์ในเครื่อง ให้รันเซิร์ฟเวอร์ก่อน (python -m http.server)";
      return;
    }
    bind();
    render();
  }

  function applySite(site) {
    const root = document.documentElement.style;
    if (site.accent) root.setProperty("--accent", site.accent);
    if (site.accent2) root.setProperty("--accent2", site.accent2);
    const title = site.title || "My Edits";
    document.title = title;
    $("brand").textContent = title;
    $("heroTitle").textContent = title;
    $("heroTagline").textContent = site.tagline || "";
    $("footer").textContent = site.footer || "";
    const links = site.links || {};
    $("social").innerHTML = Object.entries(links)
      .filter(([, url]) => url)
      .map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`)
      .join("");
  }

  function bind() {
    $("search").addEventListener("input", (ev) => { state.q = ev.target.value.trim().toLowerCase(); render(); });
    $("sort").addEventListener("change", (ev) => { state.sort = ev.target.value; render(); });

    $("tabs").addEventListener("click", (ev) => {
      const btn = ev.target.closest(".tab");
      if (!btn) return;
      state.dim = btn.dataset.dim;
      state.value = null;
      render();
    });

    $("chips").addEventListener("click", (ev) => {
      const btn = ev.target.closest(".chip");
      if (!btn) return;
      const v = btn.dataset.value;
      state.value = state.value === v ? null : v;
      render();
    });

    $("grid").addEventListener("click", (ev) => {
      const card = ev.target.closest(".card");
      if (card) openModal(state.edits.find((e) => e._i === Number(card.dataset.i)));
    });

    $("close").addEventListener("click", closeModal);
    $("modal").addEventListener("click", (ev) => { if (ev.target === $("modal")) closeModal(); });
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeModal(); });
  }

  function filtered() {
    let list = state.edits.filter((e) => {
      if (state.dim !== "all" && state.value && e[state.dim] !== state.value) return false;
      if (state.q) {
        const hay = [e.title, e.character, e.song, e.series, e.description, ...(e.tags || [])].join(" ").toLowerCase();
        if (!hay.includes(state.q)) return false;
      }
      return true;
    });
    const byDate = (a, b) => String(a.date || "").localeCompare(String(b.date || ""));
    if (state.sort === "new") list.sort((a, b) => byDate(b, a));
    else if (state.sort === "old") list.sort(byDate);
    else list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    return list;
  }

  function render() {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.dim === state.dim));

    // chips for the chosen dimension
    const chips = $("chips");
    if (state.dim === "all") {
      chips.innerHTML = "";
    } else {
      const counts = {};
      state.edits.forEach((e) => { if (e[state.dim]) counts[e[state.dim]] = (counts[e[state.dim]] || 0) + 1; });
      chips.innerHTML = Object.entries(counts)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([v, n]) => `<button class="chip${state.value === v ? " active" : ""}" data-value="${esc(v)}">${esc(v)}<small>${n}</small></button>`)
        .join("");
    }

    const list = filtered();
    $("count").textContent = `${list.length} ผลงาน`;
    $("empty").hidden = list.length > 0;
    $("empty").textContent = "ไม่พบผลงานที่ตรงกับเงื่อนไข";

    $("grid").innerHTML = list.map((e) => {
      const th = thumbOf(e);
      return `
      <button class="card" data-i="${e._i}">
        <div class="thumb">
          ${th ? `<img loading="lazy" src="${esc(th)}" alt="${esc(e.title)}" onerror="this.remove()">` : ""}
          <div class="play"><span>&#9654;</span></div>
        </div>
        <div class="card-body">
          <div class="card-title">${esc(e.title)}</div>
          <div class="meta">
            ${e.character ? `<span class="pill c">${esc(e.character)}</span>` : ""}
            ${e.song ? `<span class="pill s">&#9835; ${esc(e.song)}</span>` : ""}
            ${e.series ? `<span class="pill r">${esc(e.series)}</span>` : ""}
          </div>
          <div class="tags">${(e.tags || []).map((t) => "#" + esc(t)).join(" ")}</div>
        </div>
      </button>`;
    }).join("");
  }

  function openModal(e) {
    if (!e) return;
    const player = $("player");
    if (e.youtube) {
      player.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(e.youtube)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(e.title)}"></iframe>`;
    } else {
      const th = thumbOf(e);
      player.innerHTML = th ? `<img src="${esc(th)}" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.remove()">` : "";
    }
    $("modalInfo").innerHTML = `
      <h2>${esc(e.title)}</h2>
      <div class="meta">
        ${e.character ? `<span class="pill c">${esc(e.character)}</span>` : ""}
        ${e.song ? `<span class="pill s">&#9835; ${esc(e.song)}</span>` : ""}
        ${e.series ? `<span class="pill r">${esc(e.series)}</span>` : ""}
        ${e.date ? `<span class="pill">${esc(e.date)}</span>` : ""}
      </div>
      ${e.description ? `<p>${esc(e.description)}</p>` : ""}
      ${e.url ? `<a class="btn" href="${esc(e.url)}" target="_blank" rel="noopener">เปิดลิงก์ผลงาน</a>` : ""}`;
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("modal").hidden = true;
    $("player").innerHTML = "";
    document.body.style.overflow = "";
  }

  init();
})();
