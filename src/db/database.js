import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from '../utils/security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '../..');
const DB_DIR = path.join(PROJECT_ROOT, 'database');
export const DB_PATH = path.join(DB_DIR, 'library.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

let dbInstance = null;

export function getDb() {
  if (!dbInstance) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    dbInstance = new DatabaseSync(DB_PATH);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    initializeDatabase(dbInstance, { reset: false });
  }
  return dbInstance;
}

export function initializeDatabase(db, { reset = false } = {}) {
  db.exec('PRAGMA foreign_keys = ON;');
  if (reset) {
    db.exec(`
      DROP TABLE IF EXISTS borrow_records;
      DROP TABLE IF EXISTS books;
      DROP TABLE IF EXISTS members;
      DROP TABLE IF EXISTS admins;
    `);
  }

  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schemaSql);

  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count;
  if (adminCount === 0) {
    seedSampleData(db);
  }
}

function seedSampleData(db) {
  const now = new Date();
  const isoDay = (offsetDays) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString();
  };

  db.exec('BEGIN;');
  try {
    // 1. Sample Admins (>= 3 records)
    const insertAdmin = db.prepare(`
      INSERT INTO admins (username, full_name, email, password_hash, role_title, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertAdmin.run('admin', 'นายกิตติพงศ์ วัฒนากุล', 'admin@library.ac.th', hashPassword('admin1234'), 'หัวหน้าบรรณารักษ์', isoDay(-60));
    insertAdmin.run('staff01', 'นางสาวพิมพ์ชนก ศรีสุข', 'pimchanok@library.ac.th', hashPassword('staff1234'), 'บรรณารักษ์', isoDay(-45));
    insertAdmin.run('staff02', 'นายธนกฤต วงศ์สวัสดิ์', 'thanakrit@library.ac.th', hashPassword('staff1234'), 'เจ้าหน้าที่บริการสารสนเทศ', isoDay(-30));

    // 2. Sample Members (>= 3 records)
    const insertMember = db.prepare(`
      INSERT INTO members (member_code, full_name, email, phone, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertMember.run('MEM-001', 'นายสมชาย ใจดี', 'somchai@example.com', '081-234-5678', hashPassword('123456'), isoDay(-25));
    insertMember.run('MEM-002', 'นางสาวสุดา รักเรียน', 'suda@example.com', '089-876-5432', hashPassword('123456'), isoDay(-20));
    insertMember.run('MEM-003', 'นายอนุชา พัฒนกิจ', 'anucha@example.com', '086-555-1212', hashPassword('123456'), isoDay(-15));
    insertMember.run('MEM-004', 'นางสาวกัญญา มานะ', 'kanya@example.com', '092-333-4455', hashPassword('123456'), isoDay(-10));

    // 3. Sample Books (>= 3 records, both available & borrowed)
    const insertBook = db.prepare(`
      INSERT INTO books (isbn, title, author, category, description, cover_color, status, added_by_admin_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertBook.run(
      '978-616-001-001',
      'การพัฒนาโมบายแอปพลิเคชันสมัยใหม่',
      'ดร.วิทยา เทคโนโลยี',
      'เทคโนโลยี',
      'คู่มือออกแบบและพัฒนาแอปพลิเคชันบนอุปกรณ์เคลื่อนที่ตั้งแต่พื้นฐานจนถึงการใช้งานจริง',
      '#2563eb',
      'available',
      1,
      isoDay(-20)
    );
    insertBook.run(
      '978-616-001-002',
      'การออกแบบฐานข้อมูลเชิงสัมพันธ์และ SQL',
      'ผศ.ดร.สมหญิง ข้อมูลดี',
      'ฐานข้อมูล',
      'เรียนรู้การสร้าง ER-Diagram การกำหนด PK/FK การ Normalize และคำสั่ง SQL อย่างเป็นระบบ',
      '#0d9488',
      'borrowed',
      1,
      isoDay(-18)
    );
    insertBook.run(
      '978-616-001-003',
      'การเขียนโปรแกรม JavaScript และเว็บแอป',
      'อ.ภาณุพงศ์ โค้ดสวย',
      'โปรแกรมมิ่ง',
      'ปูพื้นฐาน JavaScript ES6+ การสร้าง REST API และการเชื่อมต่อฐานข้อมูล',
      '#d97706',
      'available',
      2,
      isoDay(-16)
    );
    insertBook.run(
      '978-616-001-004',
      'ปัญญาประดิษฐ์และการเรียนรู้ของเครื่อง',
      'รศ.ดร.อรุณ ปัญญา',
      'AI & Data',
      'เจาะลึกหลักการ Machine Learning และการประยุกต์ใช้ AI ในงานธุรกิจและองค์กร',
      '#7c3aed',
      'borrowed',
      2,
      isoDay(-14)
    );
    insertBook.run(
      '978-616-001-005',
      'การออกแบบ UX/UI สำหรับสมาร์ตโฟน',
      'ณัฐวุฒิ ศิลป์ดิจิทัล',
      'การออกแบบ',
      'หลักการออกแบบส่วนติดต่อผู้ใช้บนหน้าจอมือถือให้ใช้งานง่าย สวยงาม และเข้าถึงได้ทุกกลุ่ม',
      '#e11d48',
      'available',
      3,
      isoDay(-12)
    );
    insertBook.run(
      '978-616-001-006',
      'ความปลอดภัยของระบบเครือข่ายและเว็บ',
      'นพดล รักษาสิทธิ์',
      'ความปลอดภัย',
      'แนวทางป้องกันช่องโหว่ การเข้ารหัสข้อมูล และการจัดการสิทธิ์ผู้ใช้งานอย่างปลอดภัย',
      '#059669',
      'available',
      3,
      isoDay(-8)
    );

    // 4. Sample Borrow Records (>= 3 records)
    const insertBorrow = db.prepare(`
      INSERT INTO borrow_records (member_id, book_id, borrow_date, due_date, return_date, status, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Active borrow #1 (Book 2 -> MEM-001)
    insertBorrow.run(1, 2, isoDay(-3), isoDay(4), null, 'borrowed', 'ยืมเพื่อประกอบการทำโครงงานฐานข้อมูล');
    // Active borrow #2 (Book 4 -> MEM-002)
    insertBorrow.run(2, 4, isoDay(-2), isoDay(5), null, 'borrowed', 'ยืมอ่านเตรียมสอบกลางภาค');
    // Returned history #1 (Book 1 -> MEM-001)
    insertBorrow.run(1, 1, isoDay(-14), isoDay(-7), isoDay(-8), 'returned', 'คืนหนังสือเรียบร้อยก่อนกำหนด');
    // Returned history #2 (Book 5 -> MEM-003)
    insertBorrow.run(3, 5, isoDay(-10), isoDay(-3), isoDay(-4), 'returned', 'สภาพหนังสือสมบูรณ์');

    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}
