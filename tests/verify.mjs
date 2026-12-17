import assert from 'node:assert/strict';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:3456';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function run() {
  // 1. HTML Home Page loads
  const htmlRes = await fetch(BASE);
  assert.equal(htmlRes.status, 200);
  const html = await htmlRes.text();
  assert.ok(html.includes('ระบบยืม-คืนหนังสือบนอุปกรณ์เคลื่อนที่'));

  // 2. DB info check (>= 3 rows per table)
  const dbInfo = await api('/api/db-info');
  assert.equal(dbInfo.status, 200);
  assert.ok(dbInfo.data.counts.admins >= 3);
  assert.ok(dbInfo.data.counts.members >= 3);
  assert.ok(dbInfo.data.counts.books >= 3);
  assert.ok(dbInfo.data.counts.borrow_records >= 3);

  // 3. Overview & Books list
  const overview = await api('/api/overview');
  assert.equal(overview.status, 200);
  assert.ok(overview.data.stats.totalBooks >= 6);

  const books = await api('/api/books');
  assert.equal(books.status, 200);
  assert.ok(books.data.books.some((b) => b.status === 'available'));
  assert.ok(books.data.books.some((b) => b.status === 'borrowed'));

  // 4. Register new member (2.2.4)
  const uniqueEmail = `test_${Date.now()}@example.com`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'นายทดสอบ ระบบยืมคืน',
      email: uniqueEmail,
      phone: '080-111-2222',
      password: 'password123'
    })
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  const memberToken = reg.data.token;

  // 5. Login member (2.2.5)
  const login = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: uniqueEmail, password: 'password123' })
  });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.email, uniqueEmail);

  // 6. Admin login (2.2.11)
  const adminLogin = await api('/api/auth/admin-login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin', password: 'admin1234' })
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  // 7. Admin views members (2.2.12)
  const adminMembers = await api('/api/admin/members', { token: adminToken });
  assert.equal(adminMembers.status, 200);
  assert.ok(adminMembers.data.members.some((m) => m.email === uniqueEmail));

  // 8. Admin adds new book (2.2.13)
  const newIsbn = `978-999-${Date.now()}`;
  const addBook = await api('/api/admin/books', {
    method: 'POST',
    token: adminToken,
    body: JSON.stringify({
      isbn: newIsbn,
      title: 'หนังสือทดสอบระบบอัตโนมัติ',
      author: 'ทีมพัฒนา',
      category: 'เทคโนโลยี',
      description: 'ทดสอบการเพิ่มหนังสือจากผู้ดูแลระบบ',
      cover_color: '#2563eb'
    })
  });
  assert.equal(addBook.status, 201);
  const newBookId = addBook.data.book.book_id;

  // 9. Member borrows the newly added book (2.2.8)
  const borrow = await api('/api/borrow', {
    method: 'POST',
    token: memberToken,
    body: JSON.stringify({ book_id: newBookId, days: 7, note: 'ทดสอบยืม' })
  });
  assert.equal(borrow.status, 201);
  const recordId = borrow.data.record.record_id;

  // 10. Admin sees borrowed book in borrowed list (2.2.14)
  const borrowedList = await api('/api/admin/borrowed-books', { token: adminToken });
  assert.equal(borrowedList.status, 200);
  assert.ok(borrowedList.data.records.some((r) => r.record_id === recordId));

  // 11. Member sees book in my-borrows & returns it (2.2.9)
  const myBorrows = await api('/api/my-borrows', { token: memberToken });
  assert.equal(myBorrows.status, 200);
  assert.ok(myBorrows.data.records.some((r) => r.record_id === recordId));

  const ret = await api('/api/return', {
    method: 'POST',
    token: memberToken,
    body: JSON.stringify({ record_id: recordId })
  });
  assert.equal(ret.status, 200);

  // 12. Member sees returned record in history (2.2.10)
  const history = await api('/api/history', { token: memberToken });
  assert.equal(history.status, 200);
  const histItem = history.data.records.find((r) => r.record_id === recordId);
  assert.ok(histItem);
  assert.equal(histItem.status, 'returned');

  console.log('ALL E2E CHECKS PASSED:', {
    tables: dbInfo.data.counts,
    testedFlows: [
      'Home & Books Status',
      'Member Register & Login',
      'Admin Login & View Members',
      'Admin Add Book',
      'Member Borrow Book',
      'Admin View Borrowed Books',
      'Member Return Book',
      'Member History'
    ]
  });
}

run().catch((err) => {
  console.error('VERIFICATION FAILED:', err);
  process.exit(1);
});
