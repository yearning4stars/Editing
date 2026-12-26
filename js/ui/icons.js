"use strict";
/* ไอคอนลายเส้นชุดเดียวทั้งเกม (ใช้แทนอีโมจิ) เส้นหนา 2 สีตามตัวหนังสือ (currentColor)
   เพิ่มไอคอน: ใส่ path ใน G.ICONS แล้วเรียก G.icon("ชื่อ") ส่วนปุ่มใน index.html ใช้ data-icon="ชื่อ" */
G.ICONS = {
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2",
  team: "M9 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 6a3 3 0 0 1 0 5M18 14a5 5 0 0 1 3 4v2",
  home: "M3 11 12 4l9 7M6 10v10h12V10",
  bag: "M5 8h14l1 12H4zM9 8V4h6v4",
  log: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4",
  gear: "M4 7h16M4 17h16M9 4v6M15 14v6",
  battle: "M20 3v5L9 19l-4-4L16 4zM4 14l6 6M7 17l-4 4",
  event: "M12 3 21 12l-9 9-9-9zM12 8v5M12 15v2",
  rest: "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 11h4v4h-4M8 3v3M12 3v3",
  sleep: "M19 15A8 8 0 0 1 9 4a8 8 0 1 0 10 11z",
  train: "M7 12h10M7 6v12M17 6v12M4 9v6M20 9v6",
  heart: "M12 20 4 12V6h5l3 3 3-3h5v6z",
  mind: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18",
  bolt: "M14 2 5 13h6l-1 9 9-12h-6z",
  guard: "M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z",
  shop: "M4 10h16v10H4zM3 10l2-6h14l2 6M10 20v-6h4v6",
  craft: "M14 4l6 6-3 3-6-6zM12.5 8.5 4 17l3 3 8.5-8.5",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  book: "M12 6 4 4v15l8 2 8-2V4zM12 6v15",
  play: "M7 4l13 8-13 8z",
  skip: "M4 5l9 7-9 7zM18 5v14",
  back: "M11 5l-7 7 7 7M4 12h16",
  warn: "M12 3 22 20H2zM12 9v5M12 16v2",
  file: "M6 3h9l4 4v14H6zM14 3v5h5M9 14h7M9 17h5",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 16l3-8 3 8M10 13.5h4",
  cup: "M5 8h12l-1 12H6zM17 10h3v4h-3",
  bandage: "M4 15 15 4l5 5L9 20zM10 11h.01M13 14h.01M12 12h.01",
  flask: "M9 3h6M10 3v6l-5 10v2h14v-2L14 9V3M7.5 15h9",
  syringe: "M17 3l4 4M19 5l-3 3M7 11l6 6M16 8 7 17l-3-3 9-9zM5.5 18.5 3 21",
  cloak: "M9 3h6l4 18-7-3-7 3z",
  rock: "M4 17 7 8l6-3 6 5 1 8-9 2z",
  nut: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  knife: "M20 3 9 14l-2-2C10 6 15 3 20 3zM6 13l5 5M8 16l-4 4",
  shard: "M13 2 6 13l5 9 7-12zM13 2l-2 20",
  blade: "M20 3v5L9 19l-4-4L16 4zM4 14l6 6M7 17l-4 4",
  helmet: "M4 17v-4a8 8 0 0 1 16 0v4zM4 17h16v3H4zM12 5v7",
  vest: "M7 3 4 8l2 3v10h12V11l2-3-3-5-2 3h-6zM12 6v15",
  pants: "M7 3h10l2 18h-5l-2-11-2 11H5z",
  boot: "M7 3h7v11l6 3v4H7zM7 17h7",
  ring: "M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 4h6l-3 5z",
  box: "M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"
};
G.icon = name => '<svg class="ic-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (G.ICONS[name] || G.ICONS.box) + '"/></svg>';
if (typeof document !== "undefined" && document.querySelectorAll)
  document.querySelectorAll("[data-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", G.icon(el.dataset.icon)));
