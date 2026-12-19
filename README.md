# My Edits — เทมเพลตเว็บแกลเลอรี่ Edit

เว็บสแตติกสำหรับโชว์ผลงาน Edit แยกตาม **Character / Song / Series**
ไม่ต้องใช้ build tool แก้เนื้อหาที่ไฟล์เดียวคือ `edits.json`

## ฟีเจอร์
- ค้นหา, เรียงลำดับ, กรองตาม Character / Song / Series
- กดการ์ดเพื่อเปิดเล่นวิดีโอ YouTube ในหน้าเว็บ
- ดึงภาพปกจาก YouTube อัตโนมัติ
- ธีมสีเปลี่ยนได้ในไฟล์ JSON, รองรับมือถือ

## วิธีแก้ไขเนื้อหา
เปิด `edits.json`

- `site` — ชื่อเว็บ, คำโปรย, สีธีม (`accent`, `accent2`), ลิงก์โซเชียล, ข้อความท้ายเว็บ
- `edits` — รายการผลงาน คัดลอกบล็อกเดิมแล้วแก้เพื่อเพิ่มผลงานใหม่

```json
{
  "title": "ชื่อผลงาน",
  "character": "ชื่อตัวละคร",
  "song": "ชื่อเพลง",
  "series": "ชื่อซีรีส์",
  "youtube": "รหัสวิดีโอ YouTube (ส่วนหลัง v=)",
  "url": "ลิงก์อื่น เช่น TikTok (ไม่บังคับ)",
  "thumbnail": "ลิงก์รูปปก (ไม่บังคับ)",
  "date": "2026-12-20",
  "tags": ["AMV"],
  "description": "คำอธิบาย"
}
```

## ขึ้นเว็บด้วย GitHub Pages
1. สร้าง repository ใหม่ แล้วอัปโหลดไฟล์ทั้งหมดไว้ที่ root
2. ไปที่ **Settings → Pages**
3. Source: **Deploy from a branch** เลือก branch `main` โฟลเดอร์ `/ (root)` แล้วกด Save
4. รอสักครู่ จะได้ลิงก์ `https://<username>.github.io/<repo>/`

## ทดสอบในเครื่อง
ต้องรันผ่านเซิร์ฟเวอร์ (เปิดไฟล์ตรงๆ จะโหลด JSON ไม่ได้):

```bash
python -m http.server 8000
```

แล้วเปิด http://localhost:8000
