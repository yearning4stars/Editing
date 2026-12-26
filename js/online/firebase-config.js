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
const firebaseConfig = {
  apiKey: "AIzaSyCz1k3HQC9KtwKDVYw_HpRaLDUDwcbXLxg",
  authDomain: "editing-cdeef.firebaseapp.com",
  projectId: "editing-cdeef",
  storageBucket: "editing-cdeef.firebasestorage.app",
  messagingSenderId: "667371580406",
  appId: "1:667371580406:web:e83b96cc7e713fc2c375d7",
  measurementId: "G-BMGDJ2XC9M"
};
