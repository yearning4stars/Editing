"use strict";
/* วางค่าจาก Firebase Console → Project settings → Your apps → SDK setup and configuration
   ปล่อยเป็น null = เกมเล่นได้ตามปกติ แต่ไม่มีบัญชีและทีม (วิธีตั้งค่าอยู่ใน ONLINE.md)
   ค่าชุดนี้ฝังในหน้าเว็บได้ ความปลอดภัยของข้อมูลมาจากกฎใน firestore.rules

   ตัวอย่าง:
   G.FIREBASE_CONFIG = {
     apiKey: "...",
     authDomain: "xxxx.firebaseapp.com",
     projectId: "xxxx",
     appId: "..."
   }; */
G.FIREBASE_CONFIG = null;
