# เอกสารออกแบบระบบการยืมคืนหนังสือบนอุปกรณ์เคลื่อนที่
(Mobile Book Borrowing & Returning Web Application)

---

## 2.1 การสร้างฐานข้อมูลสำหรับอุปกรณ์เคลื่อนที่

### 2.1.1 การศึกษาความต้องการของระบบ (System Requirements)
ระบบแบ่งผู้ใช้งานออกเป็น 2 กลุ่มหลัก:
1. **ผู้ใช้งานระบบ / สมาชิก (Member)**
   - สมัครสมาชิกใหม่และเข้าสู่ระบบ
   - ดูรายการหนังสือทั้งหมด ค้นหา และตรวจสอบสถานะหนังสือ (`ว่าง • สามารถยืมได้` / `ถูกยืมแล้ว`)
   - ยืมหนังสือที่สถานะว่าง พร้อมกำหนดระยะเวลาในการยืม
   - คืนหนังสือที่ตนเองกำลังยืมอยู่
   - ดูประวัติการยืมและคืนหนังสือของตนเอง
2. **ผู้ดูแลระบบ (Admin / Librarian)**
   - เข้าสู่ระบบในส่วนผู้ดูแลระบบ
   - ดูและค้นหาข้อมูลสมาชิกทั้งหมดในระบบ
   - เพิ่มรายการหนังสือใหม่เข้าสู่ฐานข้อมูล
   - ตรวจสอบรายการหนังสือที่กำลังถูกยืมอยู่และข้อมูลผู้ยืม

---

### 2.1.2 การออกแบบ ER-Diagram พร้อม Primary Key (PK) และ Foreign Key (FK)

```mermaid
erDiagram
    ADMINS ||--o{ BOOKS : "adds (added_by_admin_id)"
    MEMBERS ||--o{ BORROW_RECORDS : "borrows (member_id)"
    BOOKS ||--o{ BORROW_RECORDS : "referenced_in (book_id)"

    ADMINS {
        INTEGER admin_id PK
        TEXT username
        TEXT full_name
        TEXT email
        TEXT password_hash
        TEXT role_title
        TEXT created_at
    }

    MEMBERS {
        INTEGER member_id PK
        TEXT member_code
        TEXT full_name
        TEXT email
        TEXT phone
        TEXT password_hash
        TEXT created_at
    }

    BOOKS {
        INTEGER book_id PK
        TEXT isbn
        TEXT title
        TEXT author
        TEXT category
        TEXT description
        TEXT cover_color
        TEXT status
        INTEGER added_by_admin_id FK
        TEXT created_at
    }

    BORROW_RECORDS {
        INTEGER record_id PK
        INTEGER member_id FK
        INTEGER book_id FK
        TEXT borrow_date
        TEXT due_date
        TEXT return_date
        TEXT status
        TEXT note
    }
```

#### สรุป Key ของแต่ละตาราง
1. **`admins`**: `admin_id` (**PK**)
2. **`members`**: `member_id` (**PK**)
3. **`books`**: `book_id` (**PK**), `added_by_admin_id` (**FK** → `admins.admin_id`)
4. **`borrow_records`**: `record_id` (**PK**), `member_id` (**FK** → `members.member_id`), `book_id` (**FK** → `books.book_id`)

---

### 2.1.3 & 2.1.4 ตารางฐานข้อมูลและข้อมูลตัวอย่าง (>= 3 รายการต่อตาราง)
ฐานข้อมูล SQLite อยู่ที่ `database/library.db` สร้างจาก `src/db/schema.sql` โดยมีข้อมูลตัวอย่างเริ่มต้น:
- **`admins`**: 3 รายการ (`admin` / `admin1234`, `staff01`, `staff02`)
- **`members`**: 4 รายการ (`MEM-001` ถึง `MEM-004`, รหัสผ่านทดสอบ `123456`)
- **`books`**: 6 รายการ (มีทั้งสถานะ `available` และ `borrowed`)
- **`borrow_records`**: 4 รายการ (มีทั้งรายการที่กำลังยืมและรายการที่คืนแล้ว)

---

## 2.2 การพัฒนาเว็บแอปพลิเคชันสำหรับอุปกรณ์เคลื่อนที่
- **Backend**: Node.js + Built-in HTTP Server + `node:sqlite` (`database/library.db`)
- **Frontend**: Mobile-First Responsive Web App (HTML5, CSS3, ES6 Modules)

### วิธีรันใช้งาน
```bash
npm start
```
เปิดเบราว์เซอร์ที่ `http://localhost:3000` (รองรับทั้งหน้าจอมือถือและเดสก์ท็อป)
