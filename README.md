# ระบบการยืมคืนหนังสือบนอุปกรณ์เคลื่อนที่ (Mobile Library Web App)

เว็บแอปพลิเคชันสำหรับระบบยืม-คืนหนังสือบนอุปกรณ์เคลื่อนที่ (Mobile-First Web App) ครอบคลุมการออกแบบฐานข้อมูลเชิงสัมพันธ์ (ER-Diagram พร้อม PK/FK) และฟังก์ชันครบทั้งฝั่งสมาชิกและผู้ดูแลระบบ

- **Live Demo (GitHub Pages):** https://nwphlrunceriy-eng.github.io/app/
- **เอกสารออกแบบระบบ & ER-Diagram:** [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md)

## โครงสร้างฐานข้อมูล (4 ตาราง)
1. `admins` — ข้อมูลผู้ดูแลระบบ (`admin_id` PK)
2. `members` — ข้อมูลสมาชิก (`member_id` PK)
3. `books` — ข้อมูลหนังสือและสถานะ `available` / `borrowed` (`book_id` PK, `added_by_admin_id` FK → `admins.admin_id`)
4. `borrow_records` — ประวัติการยืม-คืน (`record_id` PK, `member_id` FK → `members.member_id`, `book_id` FK → `books.book_id`)

## การรันแบบ Full-Stack (Node.js + SQLite) บนเครื่อง
```bash
node src/db/init.js
node src/server.js
```
เปิดเบราว์เซอร์ที่ `http://localhost:3000`

> เมื่อเปิดผ่าน GitHub Pages ระบบจะสลับมาใช้ `js/local-db.js` (LocalStorage) อัตโนมัติพร้อมข้อมูลตัวอย่างชุดเดียวกันเพื่อให้ทดลองใช้งานได้ครบทุกหน้าจอ

## บัญชีทดสอบเริ่มต้น
- **สมาชิก:** `somchai@example.com` / รหัสผ่าน `123456`
- **ผู้ดูแลระบบ:** `admin` / รหัสผ่าน `admin1234`
