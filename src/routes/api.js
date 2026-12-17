import { getDb } from '../db/database.js';
import { hashPassword, verifyPassword, signSessionToken, verifySessionToken } from '../utils/security.js';
import { sendJson, readJsonBody, HttpError } from '../utils/http.js';

function getAuthUser(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return verifySessionToken(token);
}

function requireRole(req, allowedRoles) {
  const user = getAuthUser(req);
  if (!user) {
    throw new HttpError(401, 'กรุณาเข้าสู่ระบบก่อนทำรายการ');
  }
  if (!allowedRoles.includes(user.role)) {
    throw new HttpError(403, 'ไม่มีสิทธิ์เข้าถึงส่วนนี้');
  }
  return user;
}

function generateNextMemberCode(db) {
  const row = db.prepare('SELECT COALESCE(MAX(member_id), 0) AS max_id FROM members').get();
  const nextNum = Number(row.max_id) + 1;
  return `MEM-${String(nextNum).padStart(3, '0')}`;
}

export async function handleApiRequest(req, res, urlObj) {
  const db = getDb();
  const { pathname, searchParams } = urlObj;
  const method = req.method || 'GET';

  try {
    // 2.2.3 Home overview stats
    if (method === 'GET' && pathname === '/api/overview') {
      const bookStats = db.prepare(`
        SELECT
          COUNT(*) AS totalBooks,
          SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS availableBooks,
          SUM(CASE WHEN status = 'borrowed' THEN 1 ELSE 0 END) AS borrowedBooks
        FROM books
      `).get();
      const memberStats = db.prepare('SELECT COUNT(*) AS totalMembers FROM members').get();
      const recordStats = db.prepare('SELECT COUNT(*) AS totalTransactions FROM borrow_records').get();
      const recentBooks = db.prepare(`
        SELECT book_id, isbn, title, author, category, description, cover_color, status, created_at
        FROM books
        ORDER BY book_id DESC
        LIMIT 4
      `).all();

      return sendJson(res, 200, {
        stats: {
          totalBooks: bookStats.totalBooks || 0,
          availableBooks: bookStats.availableBooks || 0,
          borrowedBooks: bookStats.borrowedBooks || 0,
          totalMembers: memberStats.totalMembers || 0,
          totalTransactions: recordStats.totalTransactions || 0
        },
        recentBooks
      });
    }

    // 2.2.6 & 2.2.7 Books list with search, category, status filters
    if (method === 'GET' && pathname === '/api/books') {
      const q = (searchParams.get('q') || '').trim();
      const category = (searchParams.get('category') || '').trim();
      const status = (searchParams.get('status') || '').trim();

      const where = [];
      const params = [];

      if (q) {
        where.push('(b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ? OR b.category LIKE ?)');
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }
      if (category && category !== 'all') {
        where.push('b.category = ?');
        params.push(category);
      }
      if (status && status !== 'all') {
        where.push('b.status = ?');
        params.push(status);
      }

      const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
      const books = db.prepare(`
        SELECT
          b.book_id,
          (SELECT COUNT(*) FROM borrow_records br WHERE br.book_id = b.book_id) AS borrow_count,
          b.isbn,
          b.title,
          b.author,
          b.category,
          b.description,
          b.cover_color,
          b.status,
          b.created_at,
          a.full_name AS added_by_name
        FROM books b
        JOIN admins a ON b.added_by_admin_id = a.admin_id
        ${whereClause}
        ORDER BY b.book_id DESC
      `).all(...params);

      const categories = db.prepare('SELECT DISTINCT category FROM books ORDER BY category ASC').all().map((r) => r.category);

      return sendJson(res, 200, { books, categories });
    }

    // 2.2.4 Member registration
    if (method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const fullName = String(body.full_name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const password = String(body.password || '');

      if (!fullName || !email || !phone || !password) {
        throw new HttpError(400, 'กรุณากรอกข้อมูลให้ครบทุกช่อง');
      }
      if (!email.includes('@')) {
        throw new HttpError(400, 'รูปแบบอีเมลไม่ถูกต้อง');
      }
      if (password.length < 6) {
        throw new HttpError(400, 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      }

      const existing = db.prepare('SELECT member_id FROM members WHERE email = ?').get(email);
      if (existing) {
        throw new HttpError(409, 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ');
      }

      const memberCode = generateNextMemberCode(db);
      const createdAt = new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO members (member_code, full_name, email, phone, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(memberCode, fullName, email, phone, hashPassword(password), createdAt);

      const memberId = Number(result.lastInsertRowid);
      const user = {
        id: memberId,
        role: 'member',
        member_code: memberCode,
        full_name: fullName,
        email,
        phone
      };
      const token = signSessionToken(user);
      return sendJson(res, 201, { token, user });
    }

    // 2.2.5 Member login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!email || !password) {
        throw new HttpError(400, 'กรุณากรอกอีเมลและรหัสผ่าน');
      }

      const member = db.prepare('SELECT * FROM members WHERE email = ?').get(email);
      if (!member || !verifyPassword(password, member.password_hash)) {
        throw new HttpError(401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      }

      const user = {
        id: member.member_id,
        role: 'member',
        member_code: member.member_code,
        full_name: member.full_name,
        email: member.email,
        phone: member.phone
      };
      const token = signSessionToken(user);
      return sendJson(res, 200, { token, user });
    }

    // 2.2.11 Admin login
    if (method === 'POST' && pathname === '/api/auth/admin-login') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');

      if (!username || !password) {
        throw new HttpError(400, 'กรุณากรอกชื่อผู้ใช้และรหัสผ่านผู้ดูแลระบบ');
      }

      const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
      if (!admin || !verifyPassword(password, admin.password_hash)) {
        throw new HttpError(401, 'ชื่อผู้ใช้หรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง');
      }

      const user = {
        id: admin.admin_id,
        role: 'admin',
        username: admin.username,
        full_name: admin.full_name,
        email: admin.email,
        role_title: admin.role_title
      };
      const token = signSessionToken(user);
      return sendJson(res, 200, { token, user });
    }

    // Current session info
    if (method === 'GET' && pathname === '/api/auth/me') {
      const user = getAuthUser(req);
      if (!user) {
        throw new HttpError(401, 'เซสชันหมดอายุหรือไม่พบการเข้าสู่ระบบ');
      }
      return sendJson(res, 200, { user });
    }

    // 2.2.8 Member borrows a book
    if (method === 'POST' && pathname === '/api/borrow') {
      const user = requireRole(req, ['member']);
      const body = await readJsonBody(req);
      const bookId = Number(body.book_id);
      const days = Math.min(Math.max(Number(body.days) || 7, 1), 30);
      const note = String(body.note || '').trim();

      if (!Number.isInteger(bookId) || bookId <= 0) {
        throw new HttpError(400, 'รหัสหนังสือไม่ถูกต้อง');
      }

      db.exec('BEGIN IMMEDIATE;');
      try {
        const book = db.prepare('SELECT * FROM books WHERE book_id = ?').get(bookId);
        if (!book) {
          throw new HttpError(404, 'ไม่พบหนังสือที่ต้องการยืม');
        }
        if (book.status !== 'available') {
          throw new HttpError(409, 'หนังสือเล่มนี้ถูกยืมไปแล้ว ไม่สามารถยืมซ้ำได้');
        }

        const borrowDate = new Date();
        const dueDate = new Date(borrowDate);
        dueDate.setDate(dueDate.getDate() + days);

        const insertRes = db.prepare(`
          INSERT INTO borrow_records (member_id, book_id, borrow_date, due_date, return_date, status, note)
          VALUES (?, ?, ?, ?, NULL, 'borrowed', ?)
        `).run(user.id, bookId, borrowDate.toISOString(), dueDate.toISOString(), note);

        db.prepare(`UPDATE books SET status = 'borrowed' WHERE book_id = ?`).run(bookId);
        db.exec('COMMIT;');

        const record = db.prepare(`
          SELECT
            br.*,
            b.title,
            b.author,
            b.isbn,
            b.category,
            b.cover_color
          FROM borrow_records br
          JOIN books b ON br.book_id = b.book_id
          WHERE br.record_id = ?
        `).get(Number(insertRes.lastInsertRowid));

        return sendJson(res, 201, {
          message: 'บันทึกการยืมหนังสือสำเร็จ',
          record
        });
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }

    // 2.2.9 Member's currently borrowed books (for returning)
    if (method === 'GET' && pathname === '/api/my-borrows') {
      const user = requireRole(req, ['member']);
      const records = db.prepare(`
        SELECT
          br.record_id,
          br.member_id,
          br.book_id,
          br.borrow_date,
          br.due_date,
          br.return_date,
          br.status,
          br.note,
          b.isbn,
          b.title,
          b.author,
          b.category,
          b.cover_color
        FROM borrow_records br
        JOIN books b ON br.book_id = b.book_id
        WHERE br.member_id = ? AND br.status = 'borrowed'
        ORDER BY br.record_id DESC
      `).all(user.id);

      return sendJson(res, 200, { records });
    }

    // 2.2.9 Return a borrowed book (member or admin)
    if (method === 'POST' && pathname === '/api/return') {
      const user = requireRole(req, ['member', 'admin']);
      const body = await readJsonBody(req);
      const recordId = Number(body.record_id);

      if (!Number.isInteger(recordId) || recordId <= 0) {
        throw new HttpError(400, 'รหัสรายการยืมไม่ถูกต้อง');
      }

      db.exec('BEGIN IMMEDIATE;');
      try {
        const record = db.prepare('SELECT * FROM borrow_records WHERE record_id = ?').get(recordId);
        if (!record) {
          throw new HttpError(404, 'ไม่พบรายการยืมหนังสือนี้');
        }
        if (user.role === 'member' && record.member_id !== user.id) {
          throw new HttpError(403, 'คุณไม่มีสิทธิ์คืนหนังสือของสมาชิกรายอื่น');
        }
        if (record.status === 'returned') {
          throw new HttpError(409, 'หนังสือรายการนี้ถูกคืนเรียบร้อยแล้ว');
        }

        const returnDate = new Date().toISOString();
        db.prepare(`
          UPDATE borrow_records
          SET status = 'returned', return_date = ?
          WHERE record_id = ?
        `).run(returnDate, recordId);

        db.prepare(`UPDATE books SET status = 'available' WHERE book_id = ?`).run(record.book_id);
        db.exec('COMMIT;');

        return sendJson(res, 200, {
          message: 'คืนหนังสือสำเร็จ สถานะหนังสือเปลี่ยนเป็นว่างแล้ว',
          record_id: recordId,
          return_date: returnDate
        });
      } catch (err) {
        db.exec('ROLLBACK;');
        throw err;
      }
    }

    // 2.2.10 Member borrow/return history
    if (method === 'GET' && pathname === '/api/history') {
      const user = requireRole(req, ['member']);
      const records = db.prepare(`
        SELECT
          br.record_id,
          br.book_id,
          br.borrow_date,
          br.due_date,
          br.return_date,
          br.status,
          br.note,
          b.isbn,
          b.title,
          b.author,
          b.category,
          b.cover_color
        FROM borrow_records br
        JOIN books b ON br.book_id = b.book_id
        WHERE br.member_id = ?
        ORDER BY br.record_id DESC
      `).all(user.id);

      return sendJson(res, 200, { records });
    }

    // 2.2.12 Admin: list members
    if (method === 'GET' && pathname === '/api/admin/members') {
      requireRole(req, ['admin']);
      const q = (searchParams.get('q') || '').trim();
      const whereClause = q ? 'WHERE m.full_name LIKE ? OR m.email LIKE ? OR m.member_code LIKE ? OR m.phone LIKE ?' : '';
      const params = q ? [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`] : [];

      const members = db.prepare(`
        SELECT
          m.member_id,
          m.member_code,
          m.full_name,
          m.email,
          m.phone,
          m.created_at,
          COUNT(br.record_id) AS total_borrows,
          SUM(CASE WHEN br.status = 'borrowed' THEN 1 ELSE 0 END) AS active_borrows
        FROM members m
        LEFT JOIN borrow_records br ON m.member_id = br.member_id
        ${whereClause}
        GROUP BY m.member_id
        ORDER BY m.member_id ASC
      `).all(...params);

      return sendJson(res, 200, { members });
    }

    // 2.2.13 Admin: add a book
    if (method === 'POST' && pathname === '/api/admin/books') {
      const admin = requireRole(req, ['admin']);
      const body = await readJsonBody(req);

      const isbn = String(body.isbn || '').trim();
      const title = String(body.title || '').trim();
      const author = String(body.author || '').trim();
      const category = String(body.category || '').trim();
      const description = String(body.description || '').trim();
      const coverColor = String(body.cover_color || '#2563eb').trim();

      if (!isbn || !title || !author || !category) {
        throw new HttpError(400, 'กรุณากรอกรหัส ISBN ชื่อหนังสือ ผู้แต่ง และหมวดหมู่ให้ครบถ้วน');
      }

      const duplicate = db.prepare('SELECT book_id FROM books WHERE isbn = ?').get(isbn);
      if (duplicate) {
        throw new HttpError(409, 'รหัส ISBN นี้มีอยู่ในระบบแล้ว');
      }

      const createdAt = new Date().toISOString();
      const result = db.prepare(`
        INSERT INTO books (isbn, title, author, category, description, cover_color, status, added_by_admin_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'available', ?, ?)
      `).run(isbn, title, author, category, description, coverColor, admin.id, createdAt);

      const book = db.prepare('SELECT * FROM books WHERE book_id = ?').get(Number(result.lastInsertRowid));
      return sendJson(res, 201, {
        message: 'เพิ่มรายการหนังสือลงฐานข้อมูลสำเร็จ',
        book
      });
    }

    // 2.2.14 Admin: list currently borrowed books
    if (method === 'GET' && pathname === '/api/admin/borrowed-books') {
      requireRole(req, ['admin']);
      const records = db.prepare(`
        SELECT
          br.record_id,
          br.borrow_date,
          br.due_date,
          br.status,
          br.note,
          b.book_id,
          b.isbn,
          b.title,
          b.author,
          b.category,
          b.cover_color,
          m.member_id,
          m.member_code,
          m.full_name AS member_name,
          m.phone AS member_phone,
          m.email AS member_email
        FROM borrow_records br
        JOIN books b ON br.book_id = b.book_id
        JOIN members m ON br.member_id = m.member_id
        WHERE br.status = 'borrowed'
        ORDER BY br.due_date ASC
      `).all();

      return sendJson(res, 200, { records });
    }

    // Live DB schema & ER overview endpoint
    if (method === 'GET' && pathname === '/api/db-info') {
      const counts = {
        admins: db.prepare('SELECT COUNT(*) AS count FROM admins').get().count,
        members: db.prepare('SELECT COUNT(*) AS count FROM members').get().count,
        books: db.prepare('SELECT COUNT(*) AS count FROM books').get().count,
        borrow_records: db.prepare('SELECT COUNT(*) AS count FROM borrow_records').get().count
      };
      return sendJson(res, 200, {
        engine: 'SQLite (node:sqlite)',
        foreignKeysEnabled: true,
        counts
      });
    }

    return sendJson(res, 404, { error: 'ไม่พบ API Endpoint ที่ร้องขอ' });
  } catch (err) {
    if (err instanceof HttpError) {
      return sendJson(res, err.statusCode, { error: err.message });
    }
    console.error('API Error:', err);
    return sendJson(res, 500, { error: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์' });
  }
}
