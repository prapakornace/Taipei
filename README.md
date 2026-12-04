# ไทเป 5–9 ธ.ค. 2026

แผนเที่ยวรายวัน + กระเป๋าเงิน (เงินสด / EasyCard) แบบหน้าเว็บไฟล์เดียว ไม่ต้อง build

## เปิดใช้

- ดับเบิลคลิก `index.html` ได้เลย หรือ
- รันเซิร์ฟเวอร์ local: `npx serve .` / `python -m http.server`

## โครงสร้าง

```
index.html        markup อย่างเดียว
css/
  base.css        theme tokens (light/dark), reset, utility
  schedule.css    header แถบเลือกวัน + ตารางรายวัน
  wallet.css      sidebar กระเป๋าเงิน ฟอร์ม ตั้งค่า
js/
  data.js         ข้อมูลทริป (PAY, DAYS) — แก้แพลนที่ไฟล์นี้
  app.js          state, render, บันทึกรายจ่าย (localStorage)
```

`data.js` ต้องโหลดก่อน `app.js` ใช้ `<script>` ธรรมดา (ไม่ใช่ module) เพื่อให้เปิดจาก `file://` ได้

## แก้แพลน

แต่ละรายการใน `items` คือ `[เวลา, ที่ไหน, หมายเหตุ, วิธีจ่าย, ราคาประมาณ TWD]`
วิธีจ่าย: `cash` `ez` `card` `free` `mix` หรือ `null`

ข้อมูลกระเป๋าเงินเก็บใน `localStorage` key `tw-trip-wallet-v1` ถ้าเปลี่ยนโครงสร้าง state ให้เปลี่ยนเลขเวอร์ชัน
