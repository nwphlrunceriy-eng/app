const DB_STORAGE_KEY = 'mobile_library_local_db_v1';

function isoDay(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

function createSeedDatabase() {
  return {
    admins: [
      {
        admin_id: 1,
        username: 'admin',
        full_name: 'นายกิตติพงศ์ วัฒนากุล',
        email: 'admin@library.ac.th',
        password: 'admin1234',
        role_title: 'หัวหน้าบรรณารักษ์',
        created_at: isoDay(-60)
      },
      {
        admin_id: 2,
        username: 'staff01',
        full_name: 'นางสาวพิมพ์ชนก ศรีสุข',
        email: 'pimchanok@library.ac.th',
        password: 'staff1234',
        role_title: 'บรรณารักษ์',
        created_at: isoDay(-45)
      },
      {
        admin_id: 3,
        username: 'staff02',
        full_name: 'นายธนกฤต วงศ์สวัสดิ์',
        email: 'thanakrit@library.ac.th',
        password: 'staff1234',
        role_title: 'เจ้าหน้าที่บริการสารสนเทศ',
        created_at: isoDay(-30)
      }
    ],
    members: [
      {
        member_id: 1,
        member_code: 'MEM-001',
        full_name: 'นายสมชาย ใจดี',
        email: 'somchai@example.com',
        phone: '081-234-5678',
        password: '123456',
        created_at: isoDay(-25)
      },
      {
        member_id: 2,
        member_code: 'MEM-002',
        full_name: 'นางสาวสุดา รักเรียน',
        email: 'suda@example.com',
        phone: '089-876-5432',
        password: '123456',
        created_at: isoDay(-20)
      },
      {
        member_id: 3,
        member_code: 'MEM-003',
        full_name: 'นายอนุชา พัฒนกิจ',
        email: 'anucha@example.com',
        phone: '086-555-1212',
        password: '123456',
        created_at: isoDay(-15)
      },
      {
        member_id: 4,
        member_code: 'MEM-004',
        full_name: 'นางสาวกัญญา มานะ',
        email: 'kanya@example.com',
        phone: '092-333-4455',
        password: '123456',
        created_at: isoDay(-10)
      }
    ],
    books: [
      {
        book_id: 1,
        isbn: '978-616-001-001',
        title: 'การพัฒนาโมบายแอปพลิเคชันสมัยใหม่',
        author: 'ดร.วิทยา เทคโนโลยี',
        category: 'เทคโนโลยี',
        description: 'คู่มือออกแบบและพัฒนาแอปพลิเคชันบนอุปกรณ์เคลื่อนที่ตั้งแต่พื้นฐานจนถึงการใช้งานจริง',
        cover_color: '#2563eb',
        status: 'available',
        added_by_admin_id: 1,
        created_at: isoDay(-20)
      },
      {
        book_id: 2,
        isbn: '978-616-001-002',
        title: 'การออกแบบฐานข้อมูลเชิงสัมพันธ์และ SQL',
        author: 'ผศ.ดร.สมหญิง ข้อมูลดี',
        category: 'ฐานข้อมูล',
        description: 'เรียนรู้การสร้าง ER-Diagram การกำหนด PK/FK การ Normalize และคำสั่ง SQL อย่างเป็นระบบ',
        cover_color: '#0d9488',
        status: 'borrowed',
        added_by_admin_id: 1,
        created_at: isoDay(-18)
      },
      {
        book_id: 3,
        isbn: '978-616-001-003',
        title: 'การเขียนโปรแกรม JavaScript และเว็บแอป',
        author: 'อ.ภาณุพงศ์ โค้ดสวย',
        category: 'โปรแกรมมิ่ง',
        description: 'ปูพื้นฐาน JavaScript ES6+ การสร้าง REST API และการเชื่อมต่อฐานข้อมูล',
        cover_color: '#d97706',
        status: 'available',
        added_by_admin_id: 2,
        created_at: isoDay(-16)
      },
      {
        book_id: 4,
        isbn: '978-616-001-004',
        title: 'ปัญญาประดิษฐ์และการเรียนรู้ของเครื่อง',
        author: 'รศ.ดร.อรุณ ปัญญา',
        category: 'AI & Data',
        description: 'เจาะลึกหลักการ Machine Learning และการประยุกต์ใช้ AI ในงานธุรกิจและองค์กร',
        cover_color: '#7c3aed',
        status: 'borrowed',
        added_by_admin_id: 2,
        created_at: isoDay(-14)
      },
      {
        book_id: 5,
        isbn: '978-616-001-005',
        title: 'การออกแบบ UX/UI สำหรับสมาร์ตโฟน',
        author: 'ณัฐวุฒิ ศิลป์ดิจิทัล',
        category: 'การออกแบบ',
        description: 'หลักการออกแบบส่วนติดต่อผู้ใช้บนหน้าจอมือถือให้ใช้งานง่าย สวยงาม และเข้าถึงได้ทุกกลุ่ม',
        cover_color: '#e11d48',
        status: 'available',
        added_by_admin_id: 3,
        created_at: isoDay(-12)
      },
      {
        book_id: 6,
        isbn: '978-616-001-006',
        title: 'ความปลอดภัยของระบบเครือข่ายและเว็บ',
        author: 'นพดล รักษาสิทธิ์',
        category: 'ความปลอดภัย',
        description: 'แนวทางป้องกันช่องโหว่ การเข้ารหัสข้อมูล และการจัดการสิทธิ์ผู้ใช้งานอย่างปลอดภัย',
        cover_color: '#059669',
        status: 'available',
        added_by_admin_id: 3,
        created_at: isoDay(-8)
      }
    ],
    borrow_records: [
      {
        record_id: 1,
        member_id: 1,
        book_id: 2,
        borrow_date: isoDay(-3),
        due_date: isoDay(4),
        return_date: null,
        status: 'borrowed',
        note: 'ยืมเพื่อประกอบการทำโครงงานฐานข้อมูล'
      },
      {
        record_id: 2,
        member_id: 2,
        book_id: 4,
        borrow_date: isoDay(-2),
        due_date: isoDay(5),
        return_date: null,
        status: 'borrowed',
        note: 'ยืมอ่านเตรียมสอบกลางภาค'
      },
      {
        record_id: 3,
        member_id: 1,
        book_id: 1,
        borrow_date: isoDay(-14),
        due_date: isoDay(-7),
        return_date: isoDay(-8),
        status: 'returned',
        note: 'คืนหนังสือเรียบร้อยก่อนกำหนด'
      },
      {
        record_id: 4,
        member_id: 3,
        book_id: 5,
        borrow_date: isoDay(-10),
        due_date: isoDay(-3),
        return_date: isoDay(-4),
        status: 'returned',
        note: 'สภาพหนังสือสมบูรณ์'
      }
    ]
  };
}

function loadDb() {
  const raw = localStorage.getItem(DB_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.admins) && Array.isArray(parsed.members) && Array.isArray(parsed.books)) {
        return parsed;
      }
    } catch {
      // Fallback to fresh seed
    }
  }
  const seed = createSeedDatabase();
  saveDb(seed);
  return seed;
}

function saveDb(db) {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
}

function createError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function makeToken(role, id) {
  return `local:${role}:${id}`;
}

function resolveAuthUser(db, token) {
  if (!token || !token.startsWith('local:')) return null;
  const [, role, idStr] = token.split(':');
  const id = Number(idStr);
  if (role === 'member') {
    const m = db.members.find((item) => item.member_id === id);
    if (!m) return null;
    return {
      id: m.member_id,
      role: 'member',
      member_code: m.member_code,
      full_name: m.full_name,
      email: m.email,
      phone: m.phone
    };
  }
  if (role === 'admin') {
    const a = db.admins.find((item) => item.admin_id === id);
    if (!a) return null;
    return {
      id: a.admin_id,
      role: 'admin',
      username: a.username,
      full_name: a.full_name,
      email: a.email,
      role_title: a.role_title
    };
  }
  return null;
}

function requireRole(db, token, roles) {
  const user = resolveAuthUser(db, token);
  if (!user) throw createError(401, 'กรุณาเข้าสู่ระบบก่อนทำรายการ');
  if (!roles.includes(user.role)) throw createError(403, 'ไม่มีสิทธิ์เข้าถึงส่วนนี้');
  return user;
}

function nextId(rows, key) {
  return rows.reduce((max, row) => Math.max(max, Number(row[key]) || 0), 0) + 1;
}

export function handleLocalApi(path, { method = 'GET', body = null, token = '' } = {}) {
  const db = loadDb();
  const urlObj = new URL(path, 'http://localhost');
  const { pathname, searchParams } = urlObj;
  const payload = body ? (typeof body === 'string' ? JSON.parse(body) : body) : {};

  if (method === 'GET' && pathname === '/api/overview') {
    const availableBooks = db.books.filter((b) => b.status === 'available').length;
    const borrowedBooks = db.books.filter((b) => b.status === 'borrowed').length;
    const recentBooks = [...db.books].sort((a, b) => b.book_id - a.book_id).slice(0, 4);
    return {
      stats: {
        totalBooks: db.books.length,
        availableBooks,
        borrowedBooks,
        totalMembers: db.members.length,
        totalTransactions: db.borrow_records.length
      },
      recentBooks
    };
  }

  if (method === 'GET' && pathname === '/api/books') {
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const category = (searchParams.get('category') || '').trim();
    const status = (searchParams.get('status') || '').trim();

    const books = db.books
      .filter((b) => {
        if (q) {
          const hay = `${b.title} ${b.author} ${b.isbn} ${b.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (category && category !== 'all' && b.category !== category) return false;
        if (status && status !== 'all' && b.status !== status) return false;
        return true;
      })
      .sort((a, b) => b.book_id - a.book_id)
      .map((b) => {
        const admin = db.admins.find((a) => a.admin_id === b.added_by_admin_id);
        return {
          ...b,
          borrow_count: db.borrow_records.filter((r) => r.book_id === b.book_id).length,
          added_by_name: admin ? admin.full_name : 'ผู้ดูแลระบบ'
        };
      });

    const categories = [...new Set(db.books.map((b) => b.category))].sort((a, b) => a.localeCompare(b, 'th'));
    return { books, categories };
  }

  if (method === 'POST' && pathname === '/api/auth/register') {
    const fullName = String(payload.full_name || '').trim();
    const email = String(payload.email || '').trim().toLowerCase();
    const phone = String(payload.phone || '').trim();
    const password = String(payload.password || '');

    if (!fullName || !email || !phone || !password) {
      throw createError(400, 'กรุณากรอกข้อมูลให้ครบทุกช่อง');
    }
    if (!email.includes('@')) {
      throw createError(400, 'รูปแบบอีเมลไม่ถูกต้อง');
    }
    if (password.length < 6) {
      throw createError(400, 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
    }
    if (db.members.some((m) => m.email === email)) {
      throw createError(409, 'อีเมลนี้ถูกใช้งานแล้ว กรุณาใช้อีเมลอื่นหรือเข้าสู่ระบบ');
    }

    const memberId = nextId(db.members, 'member_id');
    const memberCode = `MEM-${String(memberId).padStart(3, '0')}`;
    const newMember = {
      member_id: memberId,
      member_code: memberCode,
      full_name: fullName,
      email,
      phone,
      password,
      created_at: new Date().toISOString()
    };
    db.members.push(newMember);
    saveDb(db);

    const user = {
      id: memberId,
      role: 'member',
      member_code: memberCode,
      full_name: fullName,
      email,
      phone
    };
    return { token: makeToken('member', memberId), user };
  }

  if (method === 'POST' && pathname === '/api/auth/login') {
    const email = String(payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '');
    if (!email || !password) {
      throw createError(400, 'กรุณากรอกอีเมลและรหัสผ่าน');
    }
    const member = db.members.find((m) => m.email === email && m.password === password);
    if (!member) {
      throw createError(401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }
    const user = {
      id: member.member_id,
      role: 'member',
      member_code: member.member_code,
      full_name: member.full_name,
      email: member.email,
      phone: member.phone
    };
    return { token: makeToken('member', member.member_id), user };
  }

  if (method === 'POST' && pathname === '/api/auth/admin-login') {
    const username = String(payload.username || '').trim();
    const password = String(payload.password || '');
    if (!username || !password) {
      throw createError(400, 'กรุณากรอกชื่อผู้ใช้และรหัสผ่านผู้ดูแลระบบ');
    }
    const admin = db.admins.find((a) => a.username === username && a.password === password);
    if (!admin) {
      throw createError(401, 'ชื่อผู้ใช้หรือรหัสผ่านผู้ดูแลระบบไม่ถูกต้อง');
    }
    const user = {
      id: admin.admin_id,
      role: 'admin',
      username: admin.username,
      full_name: admin.full_name,
      email: admin.email,
      role_title: admin.role_title
    };
    return { token: makeToken('admin', admin.admin_id), user };
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    const user = resolveAuthUser(db, token);
    if (!user) throw createError(401, 'เซสชันหมดอายุหรือไม่พบการเข้าสู่ระบบ');
    return { user };
  }

  if (method === 'POST' && pathname === '/api/borrow') {
    const user = requireRole(db, token, ['member']);
    const bookId = Number(payload.book_id);
    const days = Math.min(Math.max(Number(payload.days) || 7, 1), 30);
    const note = String(payload.note || '').trim();

    const book = db.books.find((b) => b.book_id === bookId);
    if (!book) throw createError(404, 'ไม่พบหนังสือที่ต้องการยืม');
    if (book.status !== 'available') {
      throw createError(409, 'หนังสือเล่มนี้ถูกยืมไปแล้ว ไม่สามารถยืมซ้ำได้');
    }

    const borrowDate = new Date();
    const dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + days);

    const recordId = nextId(db.borrow_records, 'record_id');
    const newRecord = {
      record_id: recordId,
      member_id: user.id,
      book_id: bookId,
      borrow_date: borrowDate.toISOString(),
      due_date: dueDate.toISOString(),
      return_date: null,
      status: 'borrowed',
      note
    };
    db.borrow_records.push(newRecord);
    book.status = 'borrowed';
    saveDb(db);

    return {
      message: 'บันทึกการยืมหนังสือสำเร็จ',
      record: {
        ...newRecord,
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        category: book.category,
        cover_color: book.cover_color
      }
    };
  }

  if (method === 'GET' && pathname === '/api/my-borrows') {
    const user = requireRole(db, token, ['member']);
    const records = db.borrow_records
      .filter((r) => r.member_id === user.id && r.status === 'borrowed')
      .sort((a, b) => b.record_id - a.record_id)
      .map((r) => {
        const book = db.books.find((b) => b.book_id === r.book_id) || {};
        return {
          ...r,
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          category: book.category,
          cover_color: book.cover_color
        };
      });
    return { records };
  }

  if (method === 'POST' && pathname === '/api/return') {
    const user = requireRole(db, token, ['member', 'admin']);
    const recordId = Number(payload.record_id);
    const record = db.borrow_records.find((r) => r.record_id === recordId);
    if (!record) throw createError(404, 'ไม่พบรายการยืมหนังสือนี้');
    if (user.role === 'member' && record.member_id !== user.id) {
      throw createError(403, 'คุณไม่มีสิทธิ์คืนหนังสือของสมาชิกรายอื่น');
    }
    if (record.status === 'returned') {
      throw createError(409, 'หนังสือรายการนี้ถูกคืนเรียบร้อยแล้ว');
    }

    const returnDate = new Date().toISOString();
    record.status = 'returned';
    record.return_date = returnDate;
    const book = db.books.find((b) => b.book_id === record.book_id);
    if (book) book.status = 'available';
    saveDb(db);

    return {
      message: 'คืนหนังสือสำเร็จ สถานะหนังสือเปลี่ยนเป็นว่างแล้ว',
      record_id: recordId,
      return_date: returnDate
    };
  }

  if (method === 'GET' && pathname === '/api/history') {
    const user = requireRole(db, token, ['member']);
    const records = db.borrow_records
      .filter((r) => r.member_id === user.id)
      .sort((a, b) => b.record_id - a.record_id)
      .map((r) => {
        const book = db.books.find((b) => b.book_id === r.book_id) || {};
        return {
          ...r,
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          category: book.category,
          cover_color: book.cover_color
        };
      });
    return { records };
  }

  if (method === 'GET' && pathname === '/api/admin/members') {
    requireRole(db, token, ['admin']);
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const members = db.members
      .filter((m) => {
        if (!q) return true;
        return `${m.full_name} ${m.email} ${m.member_code} ${m.phone}`.toLowerCase().includes(q);
      })
      .map((m) => {
        const recs = db.borrow_records.filter((r) => r.member_id === m.member_id);
        return {
          member_id: m.member_id,
          member_code: m.member_code,
          full_name: m.full_name,
          email: m.email,
          phone: m.phone,
          created_at: m.created_at,
          total_borrows: recs.length,
          active_borrows: recs.filter((r) => r.status === 'borrowed').length
        };
      });
    return { members };
  }

  if (method === 'POST' && pathname === '/api/admin/books') {
    const admin = requireRole(db, token, ['admin']);
    const isbn = String(payload.isbn || '').trim();
    const title = String(payload.title || '').trim();
    const author = String(payload.author || '').trim();
    const category = String(payload.category || '').trim();
    const description = String(payload.description || '').trim();
    const coverColor = String(payload.cover_color || '#2563eb').trim();

    if (!isbn || !title || !author || !category) {
      throw createError(400, 'กรุณากรอกรหัส ISBN ชื่อหนังสือ ผู้แต่ง และหมวดหมู่ให้ครบถ้วน');
    }
    if (db.books.some((b) => b.isbn === isbn)) {
      throw createError(409, 'รหัส ISBN นี้มีอยู่ในระบบแล้ว');
    }

    const newBook = {
      book_id: nextId(db.books, 'book_id'),
      isbn,
      title,
      author,
      category,
      description,
      cover_color: coverColor,
      status: 'available',
      added_by_admin_id: admin.id,
      created_at: new Date().toISOString()
    };
    db.books.push(newBook);
    saveDb(db);

    return {
      message: 'เพิ่มรายการหนังสือลงฐานข้อมูลสำเร็จ',
      book: newBook
    };
  }

  if (method === 'GET' && pathname === '/api/admin/borrowed-books') {
    requireRole(db, token, ['admin']);
    const records = db.borrow_records
      .filter((r) => r.status === 'borrowed')
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .map((r) => {
        const book = db.books.find((b) => b.book_id === r.book_id) || {};
        const member = db.members.find((m) => m.member_id === r.member_id) || {};
        return {
          record_id: r.record_id,
          borrow_date: r.borrow_date,
          due_date: r.due_date,
          status: r.status,
          note: r.note,
          book_id: book.book_id,
          isbn: book.isbn,
          title: book.title,
          author: book.author,
          category: book.category,
          cover_color: book.cover_color,
          member_id: member.member_id,
          member_code: member.member_code,
          member_name: member.full_name,
          member_phone: member.phone,
          member_email: member.email
        };
      });
    return { records };
  }

  if (method === 'GET' && pathname === '/api/db-info') {
    return {
      engine: 'Browser LocalStorage (Static GitHub Pages Mode)',
      foreignKeysEnabled: true,
      counts: {
        admins: db.admins.length,
        members: db.members.length,
        books: db.books.length,
        borrow_records: db.borrow_records.length
      }
    };
  }

  throw createError(404, 'ไม่พบ API Endpoint ที่ร้องขอ');
}
