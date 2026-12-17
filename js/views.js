export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatThaiDate(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function isOverdue(dueIso) {
  if (!dueIso) return false;
  return new Date(dueIso).getTime() < Date.now();
}

export function renderStatusBadge(status) {
  if (status === 'available') {
    return `<span class="status-badge available"><span class="dot"></span>ว่าง • สามารถยืมได้</span>`;
  }
  if (status === 'borrowed') {
    return `<span class="status-badge borrowed"><span class="dot"></span>ถูกยืมแล้ว</span>`;
  }
  return `<span class="status-badge returned"><span class="dot"></span>คืนแล้ว</span>`;
}

export function renderBookCard(book, { actionHtml = '' } = {}) {
  const shortCat = escapeHtml((book.category || 'หนังสือ').slice(0, 8));
  return `
    <article class="book-card">
      <div class="book-cover" style="background: ${escapeHtml(book.cover_color || '#2563eb')}">
        <span>📖</span>
        <small>${shortCat}</small>
      </div>
      <div class="book-body">
        <div class="book-title">${escapeHtml(book.title)}</div>
        <div class="book-meta">ผู้แต่ง: ${escapeHtml(book.author)} • หมวด: ${escapeHtml(book.category)}</div>
        <div class="book-isbn">ISBN: ${escapeHtml(book.isbn)}</div>
        <div class="book-footer">
          ${renderStatusBadge(book.status)}
          ${actionHtml}
        </div>
      </div>
    </article>
  `;
}

// 2.2.3 Home Screen
export function renderHomeView(state) {
  const { overview, user } = state;
  const stats = overview?.stats || { totalBooks: 0, availableBooks: 0, borrowedBooks: 0, totalMembers: 0 };
  const recentBooks = overview?.recentBooks || [];

  let heroAction = `
    <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
      <button class="btn btn-sm" style="background:#fff; color:#1d4ed8;" data-nav="auth" data-auth-tab="login">เข้าสู่ระบบสมาชิก</button>
      <button class="btn btn-sm" style="background:rgba(255,255,255,0.2); color:#fff;" data-nav="auth" data-auth-tab="register">สมัครสมาชิก</button>
    </div>
  `;

  if (user?.role === 'member') {
    heroAction = `
      <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
        <button class="btn btn-sm" style="background:#fff; color:#1d4ed8;" data-nav="books">เลือกยืมหนังสือ</button>
        <button class="btn btn-sm" style="background:rgba(255,255,255,0.2); color:#fff;" data-nav="return">คืนหนังสือ</button>
      </div>
    `;
  } else if (user?.role === 'admin') {
    heroAction = `
      <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
        <button class="btn btn-sm" style="background:#fff; color:#6d28d9;" data-nav="admin">เข้าสู่ระบบผู้ดูแล</button>
      </div>
    `;
  }

  const greeting = user
    ? `สวัสดีคุณ ${escapeHtml(user.full_name)}`
    : 'ระบบยืม-คืนหนังสือบนอุปกรณ์เคลื่อนที่';

  return `
    <section class="hero-card ${user?.role === 'admin' ? 'admin-hero' : ''}">
      <span class="hero-badge">${user?.role === 'admin' ? 'โหมดผู้ดูแลระบบ' : 'Mobile Library Web App'}</span>
      <h1 class="hero-title">${greeting}</h1>
      <p class="hero-desc">ค้นหาหนังสือ ตรวจสอบสถานะว่าง/ถูกยืม ยืม-คืนออนไลน์ และดูประวัติผ่านสมาร์ตโฟนได้ทันที</p>
      ${heroAction}
    </section>

    <section class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">หนังสือทั้งหมด</div>
        <div class="stat-value primary">${stats.totalBooks}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">ว่าง (สามารถยืมได้)</div>
        <div class="stat-value success">${stats.availableBooks}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">ถูกยืมอยู่</div>
        <div class="stat-value warning">${stats.borrowedBooks}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">สมาชิกในระบบ</div>
        <div class="stat-value purple">${stats.totalMembers}</div>
      </div>
    </section>

    <div class="section-header">
      <h2 class="section-title">เมนูใช้งานด่วน</h2>
    </div>
    <section class="quick-grid">
      <button class="quick-card" data-nav="books">
        <span class="quick-icon blue">📚</span>
        <div>
          <span class="quick-label">รายการหนังสือ</span>
          <span class="quick-sub">ค้นหา & ดูสถานะว่าง/ถูกยืม</span>
        </div>
      </button>
      <button class="quick-card" data-nav="borrow">
        <span class="quick-icon green">📥</span>
        <div>
          <span class="quick-label">ยืมหนังสือ</span>
          <span class="quick-sub">เลือกเล่มและกำหนดวันคืน</span>
        </div>
      </button>
      <button class="quick-card" data-nav="return">
        <span class="quick-icon amber">📤</span>
        <div>
          <span class="quick-label">คืนหนังสือ</span>
          <span class="quick-sub">แจ้งคืนหนังสือที่กำลังยืม</span>
        </div>
      </button>
      <button class="quick-card" data-nav="history">
        <span class="quick-icon purple">🕒</span>
        <div>
          <span class="quick-label">ประวัติยืม-คืน</span>
          <span class="quick-sub">ตรวจสอบรายการย้อนหลัง</span>
        </div>
      </button>
      <button class="quick-card" data-nav="auth" data-auth-tab="admin">
        <span class="quick-icon purple">🛡️</span>
        <div>
          <span class="quick-label">ผู้ดูแลระบบ</span>
          <span class="quick-sub">สมาชิก / เพิ่มหนังสือ / รายการยืม</span>
        </div>
      </button>
      <button class="quick-card" data-nav="dbinfo">
        <span class="quick-icon blue">🗄️</span>
        <div>
          <span class="quick-label">ER-Diagram & DB</span>
          <span class="quick-sub">โครงสร้าง 4 ตาราง (PK/FK)</span>
        </div>
      </button>
    </section>

    <div class="section-header">
      <h2 class="section-title">หนังสือแนะนำล่าสุด</h2>
      <button class="link-btn" data-nav="books">ดูทั้งหมด →</button>
    </div>
    ${recentBooks
      .map((book) => {
        const actionBtn =
          book.status === 'available'
            ? `<button class="btn btn-primary btn-sm" data-action="go-borrow" data-book-id="${book.book_id}">ยืมเล่มนี้</button>`
            : `<button class="btn btn-outline btn-sm" disabled>ไม่ว่าง</button>`;
        return renderBookCard(book, { actionHtml: actionBtn });
      })
      .join('')}
  `;
}

// 2.2.6 & 2.2.7 Book Catalog Screen
export function renderBooksView(state) {
  const { books, categories, bookFilters, user } = state;

  return `
    <div class="section-header" style="margin-top:0;">
      <h2 class="section-title">รายการหนังสือทั้งหมด (${books.length})</h2>
    </div>

    <div class="search-box">
      <span>🔍</span>
      <input
        id="bookSearchInput"
        type="search"
        placeholder="ค้นหาชื่อหนังสือ, ผู้แต่ง, ISBN..."
        value="${escapeHtml(bookFilters.q)}"
      />
    </div>

    <div class="chip-row">
      <button class="chip ${bookFilters.status === 'all' ? 'active' : ''}" data-book-status="all">สถานะ: ทั้งหมด</button>
      <button class="chip ${bookFilters.status === 'available' ? 'active' : ''}" data-book-status="available">ว่าง (ยืมได้)</button>
      <button class="chip ${bookFilters.status === 'borrowed' ? 'active' : ''}" data-book-status="borrowed">ถูกยืมแล้ว</button>
    </div>

    <div class="chip-row">
      <button class="chip ${bookFilters.category === 'all' ? 'active' : ''}" data-book-category="all">ทุกหมวดหมู่</button>
      ${categories
        .map(
          (cat) => `
          <button class="chip ${bookFilters.category === cat ? 'active' : ''}" data-book-category="${escapeHtml(cat)}">
            ${escapeHtml(cat)}
          </button>
        `
        )
        .join('')}
    </div>

    ${
      books.length === 0
        ? `
        <div class="empty-state">
          <div class="empty-icon">📚</div>
          <p>ไม่พบหนังสือที่ตรงกับเงื่อนไขการค้นหา</p>
          <button class="btn btn-outline btn-sm" id="resetBookFiltersBtn">ล้างตัวกรอง</button>
        </div>
      `
        : books
            .map((book) => {
              let actionBtn = '';
              if (user?.role === 'admin') {
                actionBtn = `<span style="font-size:11px; color:var(--text-light);">เพิ่มโดย: ${escapeHtml(book.added_by_name)}</span>`;
              } else if (book.status === 'available') {
                actionBtn = `<button class="btn btn-primary btn-sm" data-action="go-borrow" data-book-id="${book.book_id}">ยืมหนังสือ</button>`;
              } else {
                actionBtn = `<button class="btn btn-outline btn-sm" disabled>ถูกยืมแล้ว</button>`;
              }
              return renderBookCard(book, { actionHtml: actionBtn });
            })
            .join('')
    }
  `;
}

// 2.2.8 Borrow Book Screen
export function renderBorrowView(state) {
  const { user, allAvailableBooks, selectedBorrowBookId } = state;

  if (!user || user.role !== 'member') {
    return `
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">📥 หน้าจอยืมหนังสือ</h2>
        <p style="font-size:13px; color:var(--text-sub); margin-top:0;">
          กรุณาเข้าสู่ระบบในฐานะสมาชิกก่อนทำการยืมหนังสือ (ผู้ดูแลระบบใช้สำหรับจัดการข้อมูลเท่านั้น)
        </p>
        <div style="display:flex; gap:8px; margin-top:12px;">
          <button class="btn btn-primary btn-block" data-nav="auth" data-auth-tab="login">เข้าสู่ระบบสมาชิก</button>
          <button class="btn btn-outline btn-block" data-nav="auth" data-auth-tab="register">สมัครสมาชิก</button>
        </div>
      </div>
    `;
  }

  if (allAvailableBooks.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>ขณะนี้ไม่มีหนังสือว่างให้ยืมในระบบ</p>
        <button class="btn btn-primary btn-sm" data-nav="books">ดูรายการหนังสือทั้งหมด</button>
      </div>
    `;
  }

  const chosenBook =
    allAvailableBooks.find((b) => b.book_id === Number(selectedBorrowBookId)) || allAvailableBooks[0];

  const todayStr = formatThaiDate(new Date().toISOString());
  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + 7);

  return `
    <div class="section-header" style="margin-top:0;">
      <h2 class="section-title">📥 หน้าจอยืมหนังสือ</h2>
    </div>

    <div class="card">
      <div class="form-group">
        <label class="form-label" for="borrowBookSelect">เลือกหนังสือที่ต้องการยืม (เฉพาะเล่มที่ว่าง)</label>
        <select class="form-control" id="borrowBookSelect">
          ${allAvailableBooks
            .map(
              (b) => `
              <option value="${b.book_id}" ${b.book_id === chosenBook.book_id ? 'selected' : ''}>
                ${escapeHtml(b.title)} (${escapeHtml(b.isbn)})
              </option>
            `
            )
            .join('')}
        </select>
      </div>

      ${renderBookCard(chosenBook)}

      <form id="borrowForm">
        <input type="hidden" name="book_id" value="${chosenBook.book_id}" />

        <div class="form-group">
          <label class="form-label">ผู้ยืม</label>
          <input class="form-control" type="text" value="${escapeHtml(user.member_code)} • ${escapeHtml(user.full_name)}" readonly />
        </div>

        <div class="form-group">
          <label class="form-label" for="borrowDaysSelect">ระยะเวลาในการยืม</label>
          <select class="form-control" id="borrowDaysSelect" name="days">
            <option value="3">3 วัน</option>
            <option value="7" selected>7 วัน (มาตรฐาน)</option>
            <option value="14">14 วัน</option>
          </select>
        </div>

        <div class="card" style="background:var(--primary-soft); border-color:#bfdbfe; padding:10px 12px; font-size:12px;">
          <div><strong>วันที่ยืม:</strong> ${todayStr}</div>
          <div style="margin-top:4px;"><strong>กำหนดส่งคืน:</strong> <span id="borrowDuePreview">${formatThaiDate(defaultDue.toISOString())}</span></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="borrowNoteInput">หมายเหตุ (ถ้ามี)</label>
          <textarea class="form-control" id="borrowNoteInput" name="note" placeholder="เช่น ยืมประกอบการเรียนหรือทำรายงาน"></textarea>
        </div>

        <button type="submit" class="btn btn-success btn-block">ยืนยันการยืมหนังสือ</button>
      </form>
    </div>
  `;
}

// 2.2.9 Return Book Screen
export function renderReturnView(state) {
  const { user, myBorrows } = state;

  if (!user || user.role !== 'member') {
    return `
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">📤 หน้าจอคืนหนังสือ</h2>
        <p style="font-size:13px; color:var(--text-sub); margin-top:0;">
          กรุณาเข้าสู่ระบบสมาชิกเพื่อดูรายการหนังสือที่คุณกำลังยืมและกดคืนหนังสือ
        </p>
        <button class="btn btn-primary btn-block" data-nav="auth" data-auth-tab="login">เข้าสู่ระบบสมาชิก</button>
      </div>
    `;
  }

  return `
    <div class="section-header" style="margin-top:0;">
      <h2 class="section-title">📤 คืนหนังสือที่กำลังยืม (${myBorrows.length})</h2>
    </div>

    ${
      myBorrows.length === 0
        ? `
        <div class="empty-state">
          <div class="empty-icon">✅</div>
          <p>คุณไม่มีหนังสือที่ค้างส่งคืนในขณะนี้</p>
          <button class="btn btn-primary btn-sm" data-nav="books">เลือกยืมหนังสือ</button>
        </div>
      `
        : myBorrows
            .map((rec) => {
              const overdue = isOverdue(rec.due_date);
              return `
              <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div>
                    <div class="book-title">${escapeHtml(rec.title)}</div>
                    <div class="book-meta">ผู้แต่ง: ${escapeHtml(rec.author)} • ISBN: ${escapeHtml(rec.isbn)}</div>
                  </div>
                  ${
                    overdue
                      ? `<span class="status-badge overdue">เกินกำหนด</span>`
                      : `<span class="status-badge borrowed">กำลังยืม</span>`
                  }
                </div>
                <div style="margin:10px 0; font-size:12px; color:var(--text-sub); display:grid; gap:4px;">
                  <div>วันที่ยืม: <strong>${formatThaiDate(rec.borrow_date)}</strong></div>
                  <div>กำหนดคืน: <strong>${formatThaiDate(rec.due_date)}</strong></div>
                  ${rec.note ? `<div>หมายเหตุ: ${escapeHtml(rec.note)}</div>` : ''}
                </div>
                <button class="btn btn-primary btn-block" data-action="confirm-return" data-record-id="${rec.record_id}" data-book-title="${escapeHtml(rec.title)}">
                  คืนหนังสือเล่มนี้
                </button>
              </div>
            `;
            })
            .join('')
    }
  `;
}

// 2.2.10 Borrow/Return History Screen
export function renderHistoryView(state) {
  const { user, history, historyFilter } = state;

  if (!user || user.role !== 'member') {
    return `
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">🕒 ประวัติการยืม-คืนหนังสือ</h2>
        <p style="font-size:13px; color:var(--text-sub); margin-top:0;">
          กรุณาเข้าสู่ระบบสมาชิกเพื่อตรวจสอบประวัติการยืมและคืนหนังสือของคุณ
        </p>
        <button class="btn btn-primary btn-block" data-nav="auth" data-auth-tab="login">เข้าสู่ระบบสมาชิก</button>
      </div>
    `;
  }

  const filtered = history.filter((item) => {
    if (historyFilter === 'all') return true;
    return item.status === historyFilter;
  });

  return `
    <div class="section-header" style="margin-top:0;">
      <h2 class="section-title">🕒 ประวัติการยืม-คืน (${filtered.length})</h2>
    </div>

    <div class="segmented">
      <button class="seg-btn ${historyFilter === 'all' ? 'active' : ''}" data-history-filter="all">ทั้งหมด</button>
      <button class="seg-btn ${historyFilter === 'borrowed' ? 'active' : ''}" data-history-filter="borrowed">กำลังยืม</button>
      <button class="seg-btn ${historyFilter === 'returned' ? 'active' : ''}" data-history-filter="returned">คืนแล้ว</button>
    </div>

    ${
      filtered.length === 0
        ? `
        <div class="empty-state">
          <div class="empty-icon">📄</div>
          <p>ยังไม่มีประวัติการยืม-คืนในหมวดนี้</p>
        </div>
      `
        : filtered
            .map(
              (rec) => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <div>
                <div class="book-title">${escapeHtml(rec.title)}</div>
                <div class="book-isbn">รหัสรายการ #${rec.record_id} • ISBN: ${escapeHtml(rec.isbn)}</div>
              </div>
              ${renderStatusBadge(rec.status)}
            </div>
            <div style="margin-top:10px; font-size:12px; color:var(--text-sub); display:grid; gap:4px;">
              <div>วันที่ยืม: <strong>${formatThaiDate(rec.borrow_date)}</strong></div>
              <div>กำหนดคืน: <strong>${formatThaiDate(rec.due_date)}</strong></div>
              <div>วันที่คืนจริง: <strong>${rec.return_date ? formatThaiDate(rec.return_date) : 'ยังไม่คืน'}</strong></div>
              ${rec.note ? `<div>หมายเหตุ: ${escapeHtml(rec.note)}</div>` : ''}
            </div>
          </div>
        `
            )
            .join('')
    }
  `;
}

// 2.2.4, 2.2.5, 2.2.11 Auth Screen (Member Login, Member Register, Admin Login)
export function renderAuthView(state) {
  const { authTab, user } = state;

  if (user) {
    return `
      <div class="card">
        <span class="hero-badge" style="background:var(--primary-soft); color:var(--primary-dark);">
          ${user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'สมาชิกห้องสมุด'}
        </span>
        <h2 class="section-title" style="margin:6px 0 4px;">${escapeHtml(user.full_name)}</h2>
        <p style="font-size:13px; color:var(--text-sub); margin:0 0 12px;">
          ${user.role === 'admin' ? `ชื่อผู้ใช้: ${escapeHtml(user.username)} (${escapeHtml(user.role_title)})` : `รหัสสมาชิก: ${escapeHtml(user.member_code)} • ${escapeHtml(user.email)}`}
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${
            user.role === 'admin'
              ? `<button class="btn btn-purple btn-block" data-nav="admin">ไปหน้าผู้ดูแลระบบ</button>`
              : `<button class="btn btn-primary btn-block" data-nav="books">ดูรายการหนังสือ</button>`
          }
          <button class="btn btn-danger btn-block" id="logoutBtn">ออกจากระบบ</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="segmented">
      <button class="seg-btn ${authTab === 'login' ? 'active' : ''}" data-auth-tab="login">เข้าสู่ระบบสมาชิก</button>
      <button class="seg-btn ${authTab === 'register' ? 'active' : ''}" data-auth-tab="register">สมัครสมาชิก</button>
      <button class="seg-btn ${authTab === 'admin' ? 'active' : ''}" data-auth-tab="admin">ผู้ดูแลระบบ</button>
    </div>

    ${
      authTab === 'login'
        ? `
        <div class="card">
          <h2 class="section-title" style="margin-bottom:12px;">👤 เข้าสู่ระบบสมาชิก</h2>
          <form id="memberLoginForm">
            <div class="form-group">
              <label class="form-label" for="loginEmail">อีเมล</label>
              <input class="form-control" id="loginEmail" name="email" type="email" placeholder="somchai@example.com" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="loginPassword">รหัสผ่าน</label>
              <input class="form-control" id="loginPassword" name="password" type="password" placeholder="กรอกรหัสผ่าน" required />
            </div>
            <button type="submit" class="btn btn-primary btn-block">เข้าสู่ระบบ</button>
          </form>

          <div class="demo-box">
            <strong>บัญชีสมาชิกตัวอย่างสำหรับทดสอบ:</strong>
            <div class="demo-actions">
              <button type="button" class="btn btn-outline btn-sm" data-demo-member="somchai@example.com">สมชาย (MEM-001)</button>
              <button type="button" class="btn btn-outline btn-sm" data-demo-member="suda@example.com">สุดา (MEM-002)</button>
            </div>
          </div>
        </div>
      `
        : ''
    }

    ${
      authTab === 'register'
        ? `
        <div class="card">
          <h2 class="section-title" style="margin-bottom:12px;">📝 สมัครสมาชิกใหม่</h2>
          <form id="memberRegisterForm">
            <div class="form-group">
              <label class="form-label" for="regFullName">ชื่อ - นามสกุล</label>
              <input class="form-control" id="regFullName" name="full_name" type="text" placeholder="เช่น นางสาวมานี มีสุข" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="regEmail">อีเมล</label>
              <input class="form-control" id="regEmail" name="email" type="email" placeholder="name@example.com" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="regPhone">เบอร์โทรศัพท์</label>
              <input class="form-control" id="regPhone" name="phone" type="tel" placeholder="08x-xxx-xxxx" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="regPassword">รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</label>
              <input class="form-control" id="regPassword" name="password" type="password" minlength="6" placeholder="กำหนดรหัสผ่าน" required />
            </div>
            <button type="submit" class="btn btn-success btn-block">ยืนยันการสมัครสมาชิก</button>
          </form>
        </div>
      `
        : ''
    }

    ${
      authTab === 'admin'
        ? `
        <div class="card">
          <h2 class="section-title" style="margin-bottom:12px;">🛡️ เข้าสู่ระบบผู้ดูแลระบบ</h2>
          <form id="adminLoginForm">
            <div class="form-group">
              <label class="form-label" for="adminUsername">ชื่อผู้ใช้ (Username)</label>
              <input class="form-control" id="adminUsername" name="username" type="text" placeholder="admin" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="adminPassword">รหัสผ่าน</label>
              <input class="form-control" id="adminPassword" name="password" type="password" placeholder="กรอกรหัสผ่านผู้ดูแลระบบ" required />
            </div>
            <button type="submit" class="btn btn-purple btn-block">เข้าสู่ระบบผู้ดูแลระบบ</button>
          </form>

          <div class="demo-box">
            <strong>บัญชีผู้ดูแลระบบตัวอย่าง:</strong>
            <div>Username: <code>admin</code> • Password: <code>admin1234</code></div>
            <div class="demo-actions">
              <button type="button" class="btn btn-outline btn-sm" id="fillDemoAdminBtn">กรอกข้อมูลผู้ดูแลตัวอย่าง</button>
            </div>
          </div>
        </div>
      `
        : ''
    }
  `;
}

// 2.2.12 - 2.2.14 Admin Portal
export function renderAdminView(state) {
  const { user, adminTab, adminMembers, adminMemberQuery, adminBorrowedBooks, selectedCoverColor } = state;

  if (!user || user.role !== 'admin') {
    return `
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">🛡️ ระบบผู้ดูแลระบบ</h2>
        <p style="font-size:13px; color:var(--text-sub); margin-top:0;">
          ส่วนนี้สำหรับผู้ดูแลระบบในการดูข้อมูลสมาชิก เพิ่มรายการหนังสือ และตรวจสอบหนังสือที่ถูกยืม
        </p>
        <button class="btn btn-purple btn-block" data-nav="auth" data-auth-tab="admin">ไปหน้าเข้าสู่ระบบผู้ดูแลระบบ</button>
      </div>
    `;
  }

  const swatches = ['#2563eb', '#0d9488', '#d97706', '#7c3aed', '#e11d48', '#059669'];

  return `
    <div class="hero-card admin-hero" style="padding:14px 16px;">
      <span class="hero-badge">${escapeHtml(user.role_title)}</span>
      <h2 class="hero-title" style="font-size:17px; margin-bottom:2px;">${escapeHtml(user.full_name)}</h2>
      <p class="hero-desc">จัดการข้อมูลสมาชิก เพิ่มรายการหนังสือ และติดตามหนังสือที่ถูกยืม</p>
    </div>

    <div class="segmented">
      <button class="seg-btn ${adminTab === 'members' ? 'active' : ''}" data-admin-tab="members">ข้อมูลสมาชิก</button>
      <button class="seg-btn ${adminTab === 'add-book' ? 'active' : ''}" data-admin-tab="add-book">เพิ่มหนังสือ</button>
      <button class="seg-btn ${adminTab === 'borrowed' ? 'active' : ''}" data-admin-tab="borrowed">หนังสือถูกยืม</button>
    </div>

    ${
      adminTab === 'members'
        ? `
        <div class="search-box">
          <span>🔍</span>
          <input id="adminMemberSearch" type="search" placeholder="ค้นหาชื่อ, รหัสสมาชิก, อีเมล, เบอร์โทร..." value="${escapeHtml(adminMemberQuery)}" />
        </div>
        <div class="section-header" style="margin-top:4px;">
          <h3 class="section-title">รายชื่อสมาชิกทั้งหมด (${adminMembers.length})</h3>
        </div>
        ${adminMembers
          .map(
            (m) => `
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <strong>${escapeHtml(m.full_name)}</strong>
              <span class="status-badge returned">${escapeHtml(m.member_code)}</span>
            </div>
            <div style="font-size:12px; color:var(--text-sub); margin-top:6px; display:grid; gap:3px;">
              <div>อีเมล: ${escapeHtml(m.email)}</div>
              <div>เบอร์โทร: ${escapeHtml(m.phone)}</div>
              <div>วันที่สมัคร: ${formatThaiDate(m.created_at)}</div>
              <div>กำลังยืมอยู่: <strong>${m.active_borrows}</strong> เล่ม • ประวัติยืมทั้งหมด: <strong>${m.total_borrows}</strong> ครั้ง</div>
            </div>
          </div>
        `
          )
          .join('')}
      `
        : ''
    }

    ${
      adminTab === 'add-book'
        ? `
        <div class="card">
          <h3 class="section-title" style="margin-bottom:12px;">➕ เพิ่มรายการหนังสือใหม่</h3>
          <form id="adminAddBookForm">
            <div class="form-group">
              <label class="form-label" for="bookIsbn">รหัส ISBN</label>
              <input class="form-control" id="bookIsbn" name="isbn" type="text" placeholder="เช่น 978-616-001-007" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="bookTitle">ชื่อหนังสือ</label>
              <input class="form-control" id="bookTitle" name="title" type="text" placeholder="ระบุชื่อหนังสือ" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="bookAuthor">ชื่อผู้แต่ง</label>
              <input class="form-control" id="bookAuthor" name="author" type="text" placeholder="ระบุชื่อผู้แต่ง" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="bookCategory">หมวดหมู่</label>
              <input class="form-control" id="bookCategory" name="category" type="text" placeholder="เช่น เทคโนโลยี, ฐานข้อมูล, โปรแกรมมิ่ง" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="bookDesc">รายละเอียดสังเขป</label>
              <textarea class="form-control" id="bookDesc" name="description" placeholder="คำอธิบายเนื้อหาของหนังสือ"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">สีปกหนังสือ</label>
              <div class="swatch-row">
                ${swatches
                  .map(
                    (color) => `
                  <button
                    type="button"
                    class="swatch ${selectedCoverColor === color ? 'selected' : ''}"
                    style="background:${color};"
                    data-cover-color="${color}"
                    aria-label="เลือกสี ${color}"
                  ></button>
                `
                  )
                  .join('')}
              </div>
            </div>
            <button type="submit" class="btn btn-purple btn-block">บันทึกรายการหนังสือ</button>
          </form>
        </div>
      `
        : ''
    }

    ${
      adminTab === 'borrowed'
        ? `
        <div class="section-header" style="margin-top:4px;">
          <h3 class="section-title">รายการหนังสือที่ถูกยืมอยู่ (${adminBorrowedBooks.length})</h3>
        </div>
        ${
          adminBorrowedBooks.length === 0
            ? `
            <div class="empty-state">
              <div class="empty-icon">📚</div>
              <p>ไม่มีหนังสือที่ถูกยืมอยู่ในขณะนี้</p>
            </div>
          `
            : adminBorrowedBooks
                .map((rec) => {
                  const overdue = isOverdue(rec.due_date);
                  return `
                  <div class="card">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                      <div>
                        <div class="book-title">${escapeHtml(rec.title)}</div>
                        <div class="book-isbn">ISBN: ${escapeHtml(rec.isbn)} • ${escapeHtml(rec.category)}</div>
                      </div>
                      ${
                        overdue
                          ? `<span class="status-badge overdue">เกินกำหนด</span>`
                          : `<span class="status-badge borrowed">ถูกยืมอยู่</span>`
                      }
                    </div>
                    <div style="margin:10px 0; font-size:12px; color:var(--text-sub); display:grid; gap:3px;">
                      <div>ผู้ยืม: <strong>${escapeHtml(rec.member_name)}</strong> (${escapeHtml(rec.member_code)})</div>
                      <div>ติดต่อ: ${escapeHtml(rec.member_phone)} • ${escapeHtml(rec.member_email)}</div>
                      <div>วันที่ยืม: ${formatThaiDate(rec.borrow_date)} • กำหนดคืน: <strong>${formatThaiDate(rec.due_date)}</strong></div>
                    </div>
                    <button class="btn btn-outline btn-sm btn-block" data-action="confirm-return" data-record-id="${rec.record_id}" data-book-title="${escapeHtml(rec.title)}">
                      รับคืนหนังสือ (ผู้ดูแลระบบ)
                    </button>
                  </div>
                `;
                })
                .join('')
        }
      `
        : ''
    }
  `;
}

// 2.1.2 - 2.1.4 Database & ER-Diagram Inspector Screen
export function renderDbInfoView(state) {
  const counts = state.dbInfo?.counts || { admins: 3, members: 4, books: 6, borrow_records: 4 };
  const engineLabel = state.dbInfo?.engine || 'SQLite (database/library.db)';

  return `
    <div class="section-header" style="margin-top:0;">
      <h2 class="section-title">🗄️ โครงสร้างฐานข้อมูล & ER-Diagram</h2>
    </div>

    <div class="card" style="font-size:12px; color:var(--text-sub);">
      <div><strong>Database Engine:</strong> ${escapeHtml(engineLabel)}</div>
      <div style="margin-top:4px;"><strong>ความสัมพันธ์:</strong> 4 ตารางข้อมูล เชื่อมต่อด้วย Primary Key (PK) และ Foreign Key (FK)</div>
    </div>

    <div class="er-table">
      <div class="er-table-head"><span>1. admins (ผู้ดูแลระบบ)</span><span>${counts.admins} แถว</span></div>
      <div class="er-col"><span><span class="key-tag key-pk">PK</span>admin_id</span><span>INTEGER</span></div>
      <div class="er-col"><span>username (UNIQUE), full_name, email</span><span>TEXT</span></div>
      <div class="er-col"><span>password_hash, role_title, created_at</span><span>TEXT</span></div>
    </div>

    <div class="er-table">
      <div class="er-table-head"><span>2. members (สมาชิก)</span><span>${counts.members} แถว</span></div>
      <div class="er-col"><span><span class="key-tag key-pk">PK</span>member_id</span><span>INTEGER</span></div>
      <div class="er-col"><span>member_code (UNIQUE), full_name</span><span>TEXT</span></div>
      <div class="er-col"><span>email (UNIQUE), phone, password_hash</span><span>TEXT</span></div>
    </div>

    <div class="er-table">
      <div class="er-table-head"><span>3. books (หนังสือ)</span><span>${counts.books} แถว</span></div>
      <div class="er-col"><span><span class="key-tag key-pk">PK</span>book_id</span><span>INTEGER</span></div>
      <div class="er-col"><span>isbn (UNIQUE), title, author, category, status</span><span>TEXT</span></div>
      <div class="er-col"><span><span class="key-tag key-fk">FK</span>added_by_admin_id → admins(admin_id)</span><span>INTEGER</span></div>
    </div>

    <div class="er-table">
      <div class="er-table-head"><span>4. borrow_records (การยืม-คืน)</span><span>${counts.borrow_records} แถว</span></div>
      <div class="er-col"><span><span class="key-tag key-pk">PK</span>record_id</span><span>INTEGER</span></div>
      <div class="er-col"><span><span class="key-tag key-fk">FK</span>member_id → members(member_id)</span><span>INTEGER</span></div>
      <div class="er-col"><span><span class="key-tag key-fk">FK</span>book_id → books(book_id)</span><span>INTEGER</span></div>
      <div class="er-col"><span>borrow_date, due_date, return_date, status</span><span>TEXT</span></div>
    </div>
  `;
}
