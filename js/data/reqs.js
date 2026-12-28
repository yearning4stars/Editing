"use strict";
/* ค่าสถานะขั้นต่ำที่ต้องมีก่อนสวมอุปกรณ์ (นับเฉพาะค่าของตัวละคร ไม่รวมโบนัสจากอุปกรณ์)
   อาวุธเริ่มต้นไม่มีเงื่อนไข และของที่ได้ติดตัวตอนสร้างตัวละครใส่ได้เสมอ · แก้ตัวเลขได้ที่ไฟล์นี้ */
Object.entries({
  /* อาวุธ */
  rusty_knife: { dex: 2 }, sharp_knife: { dex: 4 },
  iron_pipe: { str: 3 }, spiked_bat: { str: 5 },
  fine_sword: { str: 3, fth: 2 }, iron_spear: { int: 4 },
  iron_knuckle: { str: 3, dex: 2 }, tower_shield: { con: 4, str: 2 },
  /* เกราะ */
  leather_cap: { con: 1 }, scrap_helm: { con: 3 },
  leather_vest: { con: 2 }, patch_coat: { con: 4 },
  plated_pants: { str: 3 }, sneakers: { dex: 1 }, steel_boots: { str: 2, dex: 2 },
  /* เครื่องราง */
  lucky_coin: { lck: 1 }, calm_charm: { fth: 2 }, shard_charm: { fth: 3 },
  iron_ring: { str: 2 }, stone_ring: { con: 2 }
}).forEach(([id, req]) => { G.ITEMS[id].req = req; });
