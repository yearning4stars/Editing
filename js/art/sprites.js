"use strict";
/* ภาพประกอบเริ่มต้น (SVG ออริจินัล) — ถ้ามีไฟล์ PNG ใน assets/chars/<id>.png หรือ assets/shops/<id>.png
   เกมจะใช้ไฟล์นั้นแทนโดยอัตโนมัติ */

const _sv = (inner, vb) => '<svg class="sp" viewBox="' + (vb || "0 0 120 200") + '" xmlns="http://www.w3.org/2000/svg">' + inner + "</svg>";
const _sh = '<ellipse cx="60" cy="195" rx="32" ry="5" fill="#000" opacity=".5"/>';

G.SPRITES = {
  /* ---- ฝั่งเรา ---- */
  player: _sv(_sh +
    '<rect x="45" y="140" width="12" height="52" fill="#1b1b22"/><rect x="63" y="140" width="12" height="52" fill="#1b1b22"/>' +
    '<path d="M38 70 L82 70 L92 152 L28 152 Z" fill="#2a2a35"/><path d="M60 70 L60 152" stroke="#14141a" stroke-width="2"/>' +
    '<rect x="42" y="62" width="36" height="10" fill="#c0392b"/><path d="M46 70 L40 104 L52 98 Z" fill="#c0392b"/>' +
    '<circle cx="60" cy="48" r="14" fill="#d8c3a5"/><path d="M45 46 Q60 24 76 46 L72 40 Q60 32 48 40 Z" fill="#111"/>' +
    '<circle cx="55" cy="49" r="2" fill="#d9b25f"/><circle cx="66" cy="49" r="2" fill="#d9b25f"/>' +
    '<line x1="92" y1="112" x2="114" y2="36" stroke="#cfd6dd" stroke-width="3"/><rect x="86" y="108" width="14" height="4" fill="#d9b25f" transform="rotate(-18 93 110)"/>'),

  /* ---- ศัตรู ---- */
  thug: _sv(_sh +
    '<rect x="42" y="144" width="14" height="48" fill="#2c2623"/><rect x="64" y="144" width="14" height="48" fill="#2c2623"/>' +
    '<rect x="30" y="72" width="60" height="78" rx="8" fill="#4a3b36"/><rect x="18" y="80" width="14" height="50" rx="5" fill="#4a3b36"/><rect x="88" y="80" width="14" height="50" rx="5" fill="#4a3b36"/>' +
    '<circle cx="60" cy="54" r="16" fill="#b79a82"/><path d="M42 52 Q60 28 80 52 Z" fill="#222"/><circle cx="54" cy="56" r="2" fill="#c0392b"/><circle cx="66" cy="56" r="2" fill="#c0392b"/>' +
    '<rect x="100" y="40" width="6" height="100" fill="#7a7f85" transform="rotate(12 103 90)"/>'),

  strays: _sv(_sh +
    '<rect x="44" y="144" width="12" height="48" fill="#2c2420"/><rect x="64" y="144" width="12" height="48" fill="#2c2420"/>' +
    '<path d="M34 72 L86 72 L96 150 L24 150 Z" fill="#5a4636"/><path d="M26 150 L34 168 L44 150 M50 150 L58 170 L68 150 M76 150 L86 166 L94 150" fill="#5a4636"/>' +
    '<circle cx="60" cy="50" r="13" fill="#caa98c"/><path d="M46 44 Q60 28 74 44 Z" fill="#1a1a1a"/><rect x="46" y="38" width="28" height="8" fill="#8a2a2a"/>' +
    '<circle cx="55" cy="52" r="2" fill="#111"/><circle cx="65" cy="52" r="2" fill="#111"/><path d="M54 60 L66 60" stroke="#3a2a1a" stroke-width="2"/>' +
    '<rect x="96" y="40" width="7" height="96" fill="#7a5a3a" transform="rotate(14 100 88)"/>'),

  freelancer: _sv(_sh +
    '<rect x="46" y="136" width="11" height="56" fill="#222a33"/><rect x="63" y="136" width="11" height="56" fill="#222a33"/>' +
    '<path d="M42 68 L78 68 L84 142 L36 142 Z" fill="#3a4654"/><rect x="42" y="66" width="36" height="8" fill="#d9b25f"/>' +
    '<circle cx="60" cy="48" r="13" fill="#caa98c"/><path d="M40 42 L80 42 L72 30 Q60 20 48 30 Z" fill="#1a1a1a"/><rect x="36" y="40" width="48" height="4" fill="#1a1a1a"/>' +
    '<line x1="94" y1="20" x2="94" y2="190" stroke="#9aa3ab" stroke-width="3"/><path d="M94 8 L88 28 L100 28 Z" fill="#cfd6dd"/>'),

  distortion: _sv(
    '<ellipse cx="60" cy="195" rx="40" ry="5" fill="#000" opacity=".5"/>' +
    '<path d="M16 190 Q8 120 34 84 Q44 40 62 38 Q86 40 92 82 Q116 118 104 190 Z" fill="#3a2452"/>' +
    '<path d="M24 190 Q20 130 40 96" stroke="#7b4fc9" stroke-width="3" fill="none" opacity=".6"/>' +
    '<circle cx="48" cy="86" r="7" fill="#e8f5a0"/><circle cx="48" cy="86" r="3" fill="#111"/><circle cx="74" cy="76" r="9" fill="#e8f5a0"/><circle cx="74" cy="76" r="4" fill="#111"/>' +
    '<circle cx="60" cy="116" r="5" fill="#e8f5a0"/><circle cx="60" cy="116" r="2" fill="#111"/><circle cx="82" cy="136" r="6" fill="#e8f5a0"/><circle cx="82" cy="136" r="3" fill="#111"/>' +
    '<path d="M100 120 Q122 100 116 78" stroke="#3a2452" stroke-width="8" fill="none"/>'),

  collector: _sv(_sh +
    '<rect x="40" y="140" width="16" height="52" fill="#3b3b3b"/><rect x="64" y="140" width="16" height="52" fill="#3b3b3b"/>' +
    '<rect x="26" y="66" width="68" height="80" rx="6" fill="#5a5a5e"/><rect x="26" y="90" width="68" height="6" fill="#3b3b3b"/>' +
    '<rect x="12" y="72" width="18" height="52" fill="#4a4a4e"/><rect x="90" y="72" width="18" height="52" fill="#4a4a4e"/>' +
    '<path d="M42 56 Q60 20 78 56 L78 62 L42 62 Z" fill="#6a6a70"/><rect x="48" y="50" width="24" height="4" fill="#e0442f"/>' +
    '<rect x="100" y="60" width="10" height="70" fill="#8a7a50"/><rect x="94" y="52" width="22" height="12" fill="#8a7a50"/>'),

  mimic: _sv(_sh +
    '<path d="M46 140 L40 192 L54 192 L58 140 Z M62 140 L66 192 L80 192 L74 140 Z" fill="#7d838a"/>' +
    '<path d="M34 70 L86 70 L96 146 L24 146 Z" fill="#8f969e"/><path d="M34 70 L20 110 L36 100 Z M86 70 L100 110 L84 100 Z" fill="#aab2ba"/>' +
    '<path d="M46 58 L60 20 L74 58 Z" fill="#a6aeb6"/><rect x="52" y="44" width="16" height="3" fill="#e0442f"/>' +
    '<path d="M14 88 L2 36 L24 80 Z M106 88 L118 36 L96 80 Z" fill="#cfd6dd"/>'),

  boss5: _sv(
    '<ellipse cx="70" cy="195" rx="50" ry="6" fill="#000" opacity=".5"/>' +
    '<rect x="42" y="148" width="22" height="44" fill="#2a1f1c"/><rect x="76" y="148" width="22" height="44" fill="#2a1f1c"/>' +
    '<rect x="26" y="72" width="88" height="84" rx="10" fill="#4a2e28"/><rect x="8" y="80" width="22" height="62" rx="8" fill="#4a2e28"/><rect x="110" y="80" width="22" height="62" rx="8" fill="#4a2e28"/>' +
    '<circle cx="70" cy="52" r="20" fill="#b79a82"/>' +
    '<path d="M54 36 L50 8 L60 32 Z M66 32 L70 2 L74 32 Z M80 34 L90 8 L86 38 Z" fill="#9aa3ab"/>' +
    '<circle cx="62" cy="54" r="3" fill="#e0442f"/><circle cx="78" cy="54" r="3" fill="#e0442f"/>' +
    '<rect x="128" y="50" width="8" height="110" fill="#7a7f85"/><path d="M122 50 L142 50 L132 34 Z" fill="#9aa3ab"/>', "0 0 140 200"),

  boss10: _sv(
    '<ellipse cx="70" cy="195" rx="50" ry="6" fill="#000" opacity=".6"/>' +
    '<path d="M20 192 Q10 110 40 70 Q46 24 70 20 Q96 26 100 70 Q132 110 120 192 Z" fill="#0a0a0f"/>' +
    '<path d="M20 120 Q0 100 6 70 M120 120 Q140 100 134 70 M30 150 Q-4 150 -8 120 M110 150 Q144 150 148 120" stroke="#0a0a0f" stroke-width="7" fill="none"/>' +
    '<ellipse cx="56" cy="62" rx="7" ry="4" fill="#f4f0e0"/><ellipse cx="84" cy="62" rx="7" ry="4" fill="#f4f0e0"/>' +
    '<path d="M44 98 Q70 118 96 98" stroke="#f4f0e0" stroke-width="2" fill="none" opacity=".6"/>' +
    '<circle cx="70" cy="140" r="10" fill="none" stroke="#c0392b" stroke-width="2" opacity=".8"/>', "0 0 140 200"),

  /* ---- NPC เหตุการณ์ ---- */
  vendor: _sv(_sh +
    '<path d="M36 72 L84 72 L96 176 L24 176 Z" fill="#33403a"/><path d="M42 64 Q60 22 78 64 Z" fill="#26302b"/>' +
    '<circle cx="60" cy="60" r="12" fill="#e8e0d0"/><circle cx="55" cy="58" r="2" fill="#111"/><circle cx="66" cy="58" r="2" fill="#111"/>' +
    '<rect x="84" y="120" width="26" height="30" rx="4" fill="#6b5a3a"/>'),
  child: _sv(_sh +
    '<rect x="50" y="150" width="8" height="42" fill="#3a3a44"/><rect x="62" y="150" width="8" height="42" fill="#3a3a44"/>' +
    '<path d="M44 108 L76 108 L80 154 L40 154 Z" fill="#6a5a8a"/><circle cx="60" cy="92" r="14" fill="#e0c9aa"/><path d="M46 88 Q60 70 74 88 Z" fill="#3a2a1a"/>' +
    '<path d="M55 98 Q60 102 65 98" stroke="#3a2a1a" stroke-width="2" fill="none"/><path d="M52 94 L52 104" stroke="#8ab4d8" stroke-width="2"/>'),
  signboard: _sv(
    '<rect x="14" y="30" width="92" height="120" fill="#3b3a36"/><rect x="26" y="44" width="68" height="90" fill="#d8cdb0"/>' +
    '<rect x="34" y="56" width="52" height="4" fill="#6b5a3a"/><rect x="34" y="68" width="40" height="4" fill="#6b5a3a"/><rect x="34" y="80" width="46" height="4" fill="#6b5a3a"/><rect x="34" y="100" width="30" height="14" fill="#c0392b" opacity=".8"/>'),
  shopkeeper: _sv(_sh +
    '<rect x="46" y="150" width="11" height="42" fill="#2a2a30"/><rect x="63" y="150" width="11" height="42" fill="#2a2a30"/>' +
    '<rect x="36" y="74" width="48" height="80" rx="6" fill="#5a4a3a"/><rect x="42" y="100" width="36" height="50" fill="#d8cdb0"/>' +
    '<circle cx="60" cy="56" r="15" fill="#caa98c"/><rect x="42" y="38" width="36" height="8" fill="#e8e0d0"/><path d="M54 62 Q60 68 66 62" stroke="#3a2a1a" stroke-width="2" fill="none"/>'),
  light: _sv(
    '<circle cx="60" cy="90" r="46" fill="#d9b25f" opacity=".15"/><circle cx="60" cy="90" r="28" fill="#f2d98a" opacity=".5"/><circle cx="60" cy="90" r="12" fill="#fff6d0"/>' +
    '<path d="M60 20 L60 52 M60 128 L60 160 M10 90 L42 90 M78 90 L110 90" stroke="#f2d98a" stroke-width="2" opacity=".6"/>'),
  gang: _sv(_sh.replace("cx=\"60\"", "cx=\"60\"") +
    '<rect x="14" y="80" width="26" height="110" rx="6" fill="#3b2f3d"/><circle cx="27" cy="68" r="11" fill="#caa98c"/>' +
    '<rect x="47" y="70" width="28" height="120" rx="6" fill="#2f3b3d"/><circle cx="61" cy="56" r="12" fill="#caa98c"/>' +
    '<rect x="82" y="84" width="26" height="106" rx="6" fill="#3d3a2f"/><circle cx="95" cy="72" r="11" fill="#caa98c"/>'),
  books: _sv(
    '<rect x="16" y="150" width="88" height="16" fill="#5a3a2a"/><rect x="22" y="132" width="76" height="16" fill="#2f4a5a"/><rect x="28" y="114" width="64" height="16" fill="#5a2a2a"/>' +
    '<rect x="34" y="96" width="52" height="16" fill="#4a5a2f"/><path d="M60 96 L60 70 L84 80 Z" fill="#d8cdb0"/>'),


  rats: _sv(_sh +
    '<rect x="46" y="146" width="11" height="46" fill="#26262c"/><rect x="63" y="146" width="11" height="46" fill="#26262c"/>' +
    '<path d="M40 74 L80 74 L90 152 L30 152 Z" fill="#55555e"/><path d="M34 152 L40 166 L48 152 M56 152 L62 168 L70 152 M76 152 L82 164 L88 152" fill="#55555e"/>' +
    '<path d="M42 66 Q60 20 78 66 Z" fill="#44444c"/><circle cx="60" cy="58" r="11" fill="#caa98c"/><rect x="48" y="60" width="24" height="9" fill="#2a2a30"/>' +
    '<circle cx="55" cy="56" r="2" fill="#e0442f"/><circle cx="65" cy="56" r="2" fill="#e0442f"/>' +
    '<rect x="52" y="96" width="16" height="10" fill="#7a7a84"/>' +
    '<line x1="90" y1="122" x2="110" y2="88" stroke="#cfd6dd" stroke-width="3"/><rect x="86" y="120" width="10" height="5" fill="#6b5a3a"/>'),
  golem: _sv(_sh +
    '<rect x="28" y="96" width="64" height="92" rx="8" fill="#6d7075"/><rect x="14" y="110" width="18" height="52" rx="6" fill="#5d6065"/><rect x="88" y="110" width="18" height="52" rx="6" fill="#5d6065"/>' +
    '<path d="M36 110 L52 104 L60 122 L44 130 Z M64 140 L84 134 L88 154 L68 160 Z" fill="#85888e"/><rect x="42" y="124" width="10" height="8" fill="#111"/><rect x="68" y="124" width="10" height="8" fill="#111"/>' +
    '<path d="M44 150 L76 150" stroke="#3d3f44" stroke-width="3"/>'),
  scrap: _sv(
    '<path d="M10 190 L30 120 L60 150 L80 100 L110 190 Z" fill="#4a4a4e"/><rect x="20" y="150" width="30" height="8" fill="#7a5a3a" transform="rotate(-18 35 154)"/>' +
    '<circle cx="84" cy="150" r="10" fill="#6a6a70"/><circle cx="84" cy="150" r="4" fill="#222"/>'),

  /* ---- ฉากร้าน (viewBox กว้าง) ---- */
  shop_home: _shop("ห้องเช่า", "#2a2530", "#d9b25f"),
  shop_diner: _shop("DINER", "#3a2a22", "#4fd1a1"),
  shop_tea: _shop("ร้านชา", "#22303a", "#e8c86a"),
  shop_gym: _shop("ฝึกซ้อม", "#2a2a2a", "#e0442f"),
  shop_armor: _shop("เกราะ", "#2f2a22", "#7aa8e0")
};

/* ---- ศัตรูด่าน Backstreets (ทำจากภาพเดิมเปลี่ยนสี + ภาพใหม่) ---- */
const _rc = (svg, map) => Object.keys(map).reduce((a, k) => a.split(k).join(map[k]), svg);
G.SPRITES.g9 = _rc(G.SPRITES.freelancer, { "#3a4654": "#5a5a5a", "#d9b25f": "#8a8a8a", "#222a33": "#3a3a3a" });
G.SPRITES.g8 = _rc(G.SPRITES.freelancer, { "#3a4654": "#3a5a46", "#d9b25f": "#b7c26a" });
G.SPRITES.g7 = G.SPRITES.freelancer;
G.SPRITES.g6 = _rc(G.SPRITES.freelancer, { "#3a4654": "#5a3a4a", "#d9b25f": "#e0442f", "#222a33": "#2a1f25" });
G.SPRITES.iron = G.SPRITES.mimic;
G.SPRITES.zwei = _rc(G.SPRITES.collector, { "#5a5a5e": "#3a5a8a", "#6a6a70": "#4a6a9a", "#4a4a4e": "#2f4a70", "#8a7a50": "#aab6c8" });
G.SPRITES.dogs = G.SPRITES.strays.replace(/<rect x="96" y="40"[^>]*\/>/, "");
G.SPRITES.butcher = _sv(_sh +
  '<rect x="44" y="144" width="13" height="48" fill="#2a2420"/><rect x="63" y="144" width="13" height="48" fill="#2a2420"/>' +
  '<rect x="30" y="72" width="60" height="78" rx="8" fill="#6a2a2a"/><path d="M40 80 L80 80 L84 150 L36 150 Z" fill="#e8e4dc"/><path d="M44 110 L52 120 M70 100 L66 116 M56 134 L64 130" stroke="#a02a2a" stroke-width="4"/>' +
  '<rect x="18" y="80" width="14" height="46" rx="5" fill="#6a2a2a"/><rect x="88" y="80" width="14" height="46" rx="5" fill="#6a2a2a"/>' +
  '<circle cx="60" cy="54" r="16" fill="#c4a48a"/><rect x="42" y="34" width="36" height="14" rx="3" fill="#e8e4dc"/><circle cx="54" cy="56" r="2" fill="#111"/><circle cx="66" cy="56" r="2" fill="#111"/>' +
  '<path d="M100 60 L118 62 L116 96 L100 96 Z" fill="#cfd6dd"/><rect x="96" y="94" width="8" height="34" fill="#5a3a22"/>');
G.SPRITES.axegang = _sv(_sh +
  '<rect x="42" y="144" width="14" height="48" fill="#26262c"/><rect x="64" y="144" width="14" height="48" fill="#26262c"/>' +
  '<rect x="30" y="72" width="60" height="78" rx="8" fill="#3a3a44"/><path d="M30 72 L90 72 L84 90 L36 90 Z" fill="#c0392b"/>' +
  '<rect x="18" y="82" width="14" height="46" rx="5" fill="#3a3a44"/><rect x="88" y="82" width="14" height="46" rx="5" fill="#3a3a44"/>' +
  '<circle cx="60" cy="54" r="16" fill="#b79a82"/><path d="M42 48 L50 34 L58 46 L66 32 L78 48 Z" fill="#c0392b"/><circle cx="54" cy="56" r="2" fill="#111"/><circle cx="66" cy="56" r="2" fill="#111"/>' +
  '<rect x="104" y="20" width="6" height="150" fill="#6b5a3a"/><path d="M104 22 L82 34 L82 70 L104 82 Z M110 22 L132 34 L132 70 L110 82 Z" fill="#cfd6dd"/>');


function _shop(label, wall, glow) {
  return '<svg class="sp shop" viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">' +
    '<rect x="10" y="20" width="280" height="180" fill="' + wall + '"/>' +
    '<rect x="10" y="20" width="280" height="10" fill="#111"/>' +
    '<rect x="70" y="40" width="160" height="34" fill="#0b0b0e" stroke="' + glow + '" stroke-width="2"/>' +
    '<text x="150" y="64" font-size="22" text-anchor="middle" fill="' + glow + '" font-family="sans-serif">' + label + '</text>' +
    '<rect x="30" y="96" width="90" height="70" fill="' + glow + '" opacity=".28"/><rect x="30" y="96" width="90" height="70" fill="none" stroke="#111" stroke-width="4"/>' +
    '<line x1="75" y1="96" x2="75" y2="166" stroke="#111" stroke-width="3"/>' +
    '<rect x="170" y="90" width="64" height="110" fill="#14110f"/><rect x="176" y="96" width="52" height="104" fill="' + glow + '" opacity=".12"/>' +
    '<circle cx="222" cy="150" r="3" fill="' + glow + '"/>' +
    '<rect x="250" y="120" width="26" height="20" fill="#1a1a1e"/><circle cx="263" cy="130" r="7" fill="#0b0b0e"/>' +
    '</svg>';
}

G.SPRITES.head_hooligan = G.SPRITES.thug;
