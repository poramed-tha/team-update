# เว็บเกมปิดงบอลเวง

- เว็บจริง: https://pidngob.goodteam.workers.dev
- Cloudflare Workers Builds ดึงโค้ดจาก branch ที่ตั้งเป็น Production branch แล้วรัน `npx wrangler deploy` ซึ่งเรียก `web/build.py` ตาม `wrangler.jsonc`
- ข้อมูลรับเงินค่าขนมอยู่ในตัวแปรตอน build ของ Cloudflare: `PAY_PP` (เลขพร้อมเพย์ 10, 13 หรือ 15 หลัก) และ `PAY_NAME` (ชื่อบัญชี) ห้ามใส่ลงใน git
- ถ้าไม่มีตัวแปร การ build จะหยุด เว็บเดิมยังอยู่
- ลองในเครื่อง: `python3 web/build.py <โฟลเดอร์ใหม่> <ลิงก์เว็บ>` (อ่าน `closing-chaos/pay.js` ถ้ามี)
