"use strict";
/* ไฟล์เสียงเอฟเฟคที่ใช้แทนเสียงสังเคราะห์ในตัว (ไม่บังคับ)
   วางไฟล์ใน assets/sfx/ แล้วเพิ่มบรรทัดที่นี่ เช่น  hit_blunt: "assets/sfx/hit_blunt.mp3"
   ชื่อเสียงที่ใช้ได้:
   click      กดปุ่ม            coin        เหรียญพลิก          clash       เริ่ม Clash
   clash_win  ชนะ Clash         clash_lose  แพ้ Clash           hit_slash   โดนฟัน
   hit_pierce โดนแทง            hit_blunt   โดนทุบ              crit        คริติคอล
   dodge      หลบ               heal        ฟื้นฟู              down        ศัตรูล้ม
   hurt_p     ผู้เล่นโดนตี       victory     ชนะการต่อสู้        defeat      แพ้
   levelup    เลเวลอัป          pass        เช็กค่าสถานะผ่าน    fail        เช็กไม่ผ่าน
   swing_*    ง้างอาวุธ (sword knife club spear fist shield slash pierce blunt)
   w_*        กระทบตามอาวุธ (sword knife club spear fist shield)
   spark block guard zap bleed
   buy        ซื้อ/ขาย          craft       คราฟ                stamp       ประทับใบสมัคร */
G.SFX_FILES = {
  // hit_blunt: "assets/sfx/hit_blunt.mp3",
};

/* เพลงประกอบจากไฟล์ (ไม่บังคับ) ใช้แทนเพลงสังเคราะห์ · ชื่อ: menu battle boss event rest */
G.MUSIC_FILES = {
  // battle: "assets/music/battle.mp3",
};
