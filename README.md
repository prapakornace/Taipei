# ไทเป 5–9 ธ.ค. 2026

แผนเที่ยวรายวัน + กระเป๋าเงิน (เงินสด / EasyCard) แบบหน้าเว็บไฟล์เดียว ไม่ต้อง build

## เปิดใช้

- ดับเบิลคลิก `index.html` ได้เลย หรือ
- รันเซิร์ฟเวอร์ local: `npx serve .` / `python -m http.server`

## โครงสร้าง

```
index.html        markup (hero + skyline SVG, day nav, main, tips, footer)
css/
  base.css        theme tokens (light/dark), reset, utility
  layout.css      hero, แถบเลือกวัน (sticky), grid หลัก, tips, footer, ปุ่มลอย
  itinerary.css   หัววัน, การ์ดงบรายวัน, timeline
  wallet.css      กระเป๋าเงิน ฟอร์ม ตั้งค่า
js/
  data.js         ข้อมูลทริป (PAY, DAYS, TRIP, TIPS) — แก้แพลนที่ไฟล์นี้
  app.js          state, render, ไอคอน, บันทึกรายจ่าย (localStorage)
```

ไอคอนและลิงก์แผนที่ของแต่ละรายการเดาจากชื่อรายการ (`kind()` ใน `app.js`)
เช่น มีคำว่า MRT/บัส → การเดินทาง, อาหาร → ร้านอาหาร
ถ้าวันนี้อยู่ในช่วงทริป หน้าเว็บจะเปิดวันนั้นให้เองและไฮไลต์รายการ NOW

`data.js` ต้องโหลดก่อน `app.js` ใช้ `<script>` ธรรมดา (ไม่ใช่ module) เพื่อให้เปิดจาก `file://` ได้

## แก้แพลน

แต่ละรายการใน `items` คือ `[เวลา, ที่ไหน, หมายเหตุ, วิธีจ่าย, ราคาประมาณ TWD]`
วิธีจ่าย: `cash` `ez` `card` `free` `mix` หรือ `null`

ข้อมูลกระเป๋าเงินเก็บใน `localStorage` key `tw-trip-wallet-v1` ถ้าเปลี่ยนโครงสร้าง state ให้เปลี่ยนเลขเวอร์ชัน
