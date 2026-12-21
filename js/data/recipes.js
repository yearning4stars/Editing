"use strict";
/* สูตรคราฟ — แก้/เพิ่มสูตรได้ที่นี่
   id     = ไอเทมที่ได้ (ต้องมีใน G.ITEMS)
   n      = จำนวนที่ได้ต่อครั้ง
   need   = วัตถุดิบ { id_ไอเทม: จำนวน }
   fee    = ค่าแรงเป็น Ahn */
G.RECIPES = [
  /* ของใช้ (คราฟซ้ำได้เรื่อยๆ) */
  { id: "bandage", n: 2, need: { torn_cloak: 2 }, fee: 0 },
  { id: "tonic",   n: 1, need: { gang_token: 3 }, fee: 0 },
  { id: "stim",    n: 1, need: { shard: 1, scrap: 1 }, fee: 5 },

  /* อาวุธ */
  { id: "sharp_knife", n: 1, need: { chipped_knife: 2, scrap: 1 }, fee: 10 },
  { id: "spiked_bat",  n: 1, need: { scrap: 4, rock: 2, chipped_knife: 1 }, fee: 25 },

  /* เกราะ */
  { id: "scrap_helm",   n: 1, need: { scrap: 3, torn_cloak: 1 }, fee: 15 },
  { id: "patch_coat",   n: 1, need: { torn_cloak: 4, gang_token: 2 }, fee: 20 },
  { id: "plated_pants", n: 1, need: { scrap: 3, torn_cloak: 2 }, fee: 15 },
  { id: "steel_boots",  n: 1, need: { scrap: 2, torn_cloak: 2 }, fee: 15 },

  /* เครื่องราง */
  { id: "shard_charm", n: 1, need: { shard: 3 }, fee: 20 },
  { id: "stone_ring",  n: 1, need: { rock: 4, gang_token: 1 }, fee: 10 }
];
