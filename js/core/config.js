"use strict";
/* ค่าคงที่ของเกม — แก้ตัวเลขภาพรวมได้ที่นี่ */
G.CONFIG = {
  MAX_WAVE: 10,
  SAVE_KEY: "citydays_save_v2",
  RESTS_PER_WAVE: 1,      // กิจกรรมตอนพักผ่อนต่อเวฟ (เลือกได้ 1 อย่าง)
  START_ENERGY: 2,        // พลังงานตอนเริ่มต่อสู้
  POINTS_PER_LEVEL: 3,    // แต้มอัปเกรดต่อเลเวล
  MAX_LEVEL: 15
};

/* ค่าสถานะที่อัปเกรดได้ */
G.STATS = [
  { k: "str", th: "STR", desc: "ดาเมจ +1 ต่อแต้ม · ดาเมจคริ +2%" },
  { k: "dex", th: "DEX", desc: "ความเร็ว +1 · โอกาสหลบ +1%" },
  { k: "con", th: "CON", desc: "HP สูงสุด +6" },
  { k: "int", th: "INT", desc: "พลังงานสูงสุด +1 ทุก 3 แต้ม" },
  { k: "fth", th: "FTH", desc: "โอกาสเหรียญออกหัว +1%" },
  { k: "lck", th: "LCK", desc: "โอกาสคริติคอล +1.5%" }
];

/* ช่องอุปกรณ์ (เรียงตามแถวบนหน้าจอ) */
G.SLOTS = [
  { k: "helmet", th: "หมวก" }, { k: "chest", th: "เสื้อ" }, { k: "legs", th: "กางเกง" }, { k: "boots", th: "รองเท้า" },
  { k: "weapon", th: "อาวุธ" }, { k: "charm1", th: "เครื่องราง 1" }, { k: "charm2", th: "เครื่องราง 2" }, { k: "charm3", th: "เครื่องราง 3" }
];

G.TYPE_TH = { slash: "ฟัน", pierce: "แทง", blunt: "ทุบ" };
