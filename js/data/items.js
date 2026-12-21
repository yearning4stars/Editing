"use strict";
/* ไอเทมทั้งหมด
   type: material (วัสดุ ขายได้) / consumable (ใช้ได้) / equip (สวมใส่ได้ ต้องมี slot)
   mods: ค่าที่เพิ่มเมื่อสวมใส่ — atk def hp str dex con int fth lck
   price: ราคาซื้อ (ขายคืนได้ครึ่งหนึ่ง) */
G.ITEMS = {
  /* วัสดุ */
  gang_token: { name: "เหรียญประจำแก๊ง",  type: "material", price: 6,  desc: "เหรียญที่สมาชิกแก๊งพกไว้ ร้านรับซื้อให้ราคาพอได้" },
  torn_cloak: { name: "ผ้าคลุมขาด",       type: "material", price: 8,  desc: "ผ้าคลุมเก่าๆ ที่หลุดจากตัวนักเลง" },
  rock:     { name: "เศษหิน",           type: "material", price: 6,  desc: "หินแตกจากก้อนหินเดินได้" },
  scrap:    { name: "เศษโลหะ",          type: "material", price: 10, desc: "เศษเหล็กที่ยังขายต่อได้" },
  chipped_knife: { name: "มีดพกบิ่น",     type: "material", price: 12, desc: "ยังพอขายต่อเป็นเศษเหล็กได้" },
  shard:    { name: "เศษแก้วบิดเบี้ยว",   type: "material", price: 16, desc: "ส่องดูนานๆ แล้วเวียนหัว" },

  /* ของใช้ */
  bandage:  { name: "ผ้าพันแผล",         type: "consumable", price: 18, use: { hp: 20 },     desc: "ฟื้น HP 20" },
  tonic:    { name: "ยาคลายเครียด",      type: "consumable", price: 18, use: { sp: 20 },     desc: "Sanity +20" },
  stim:     { name: "ยากระตุ้น",         type: "consumable", price: 26, use: { energy: 3 },  desc: "พลังงาน +3" },

  /* อาวุธ */
  simple_sword: { name: "ดาบธรรมดา",     type: "equip", slot: "weapon", price: 0,  mods: { atk: 1 }, desc: "ดาเมจ +1" },
  rusty_knife:  { name: "มีดสนิม",       type: "equip", slot: "weapon", price: 40, mods: { atk: 2 }, desc: "ดาเมจ +2" },
  iron_pipe:    { name: "ท่อเหล็ก",       type: "equip", slot: "weapon", price: 75, mods: { atk: 3, str: 1 }, desc: "ดาเมจ +3 · STR +1" },

  /* เกราะ */
  leather_cap:   { name: "หมวกหนัง",      type: "equip", slot: "helmet", price: 30, mods: { def: 1 }, desc: "เกราะ +1" },
  leather_vest:  { name: "เสื้อกั๊กหนัง",   type: "equip", slot: "chest",  price: 45, mods: { def: 1, hp: 6 }, desc: "เกราะ +1 · HP +6" },
  work_pants:    { name: "กางเกงช่าง",     type: "equip", slot: "legs",   price: 35, mods: { def: 1 }, desc: "เกราะ +1" },
  sneakers:      { name: "รองเท้าผ้าใบ",   type: "equip", slot: "boots",  price: 30, mods: { dex: 1 }, desc: "DEX +1" },

  /* ของที่คราฟเอง (สูตรที่ js/data/recipes.js) */
  sharp_knife:  { name: "มีดลับคม",       type: "equip", slot: "weapon", price: 50, mods: { atk: 3, dex: 1 }, desc: "ดาเมจ +3 · DEX +1 (คราฟ)" },
  spiked_bat:   { name: "ไม้หนามเหล็ก",    type: "equip", slot: "weapon", price: 90, mods: { atk: 4, str: 1 }, desc: "ดาเมจ +4 · STR +1 (คราฟ)" },
  scrap_helm:   { name: "หมวกเศษเหล็ก",   type: "equip", slot: "helmet", price: 40, mods: { def: 2 }, desc: "เกราะ +2 (คราฟ)" },
  patch_coat:   { name: "เสื้อคลุมปะชุน",   type: "equip", slot: "chest",  price: 60, mods: { def: 2, hp: 8 }, desc: "เกราะ +2 · HP +8 (คราฟ)" },
  plated_pants: { name: "กางเกงเสริมแผ่นเหล็ก", type: "equip", slot: "legs", price: 44, mods: { def: 2 }, desc: "เกราะ +2 (คราฟ)" },
  steel_boots:  { name: "รองเท้าบูทเสริมเหล็ก", type: "equip", slot: "boots", price: 40, mods: { def: 1, dex: 1 }, desc: "เกราะ +1 · DEX +1 (คราฟ)" },
  shard_charm:  { name: "เครื่องรางเศษแก้ว", type: "equip", slot: "charm", price: 60, mods: { fth: 2, lck: 1 }, desc: "FTH +2 · LCK +1 (คราฟ)" },
  stone_ring:   { name: "แหวนเศษหิน",     type: "equip", slot: "charm", price: 40, mods: { con: 2 }, desc: "CON +2 (คราฟ)" },

  /* เครื่องราง */
  lucky_coin:   { name: "เหรียญนำโชค",    type: "equip", slot: "charm", price: 50, mods: { lck: 2 }, desc: "LCK +2" },
  calm_charm:   { name: "เครื่องรางสงบใจ", type: "equip", slot: "charm", price: 50, mods: { fth: 2 }, desc: "FTH +2" },
  iron_ring:    { name: "แหวนเหล็ก",      type: "equip", slot: "charm", price: 55, mods: { str: 1, con: 1 }, desc: "STR +1 · CON +1" }
};

/* สินค้าในร้านค้า (ลำดับที่แสดง) */
G.SHOP_STOCK = ["bandage", "tonic", "stim", "rusty_knife", "iron_pipe", "leather_cap", "leather_vest", "work_pants", "sneakers", "lucky_coin", "calm_charm", "iron_ring"];
