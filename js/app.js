import { api, getStoredToken, setStoredToken } from './api.js';
import {
  escapeHtml,
  formatThaiDate,
  renderHomeView,
  renderBooksView,
  renderBorrowView,
  renderReturnView,
  renderHistoryView,
  renderAuthView,
  renderAdminView,
  renderDbInfoView
} from './views.js';

const state = {
  view: 'home',
  user: null,
  overview: null,
  books: [],
  categories: [],
  bookFilters: { q: '', category: 'all', status: 'all' },
  allAvailableBooks: [],
  selectedBorrowBookId: null,
  myBorrows: [],
  history: [],
  historyFilter: 'all',
  authTab: 'login',
  adminTab: 'members',
  adminMembers: [],
  adminMemberQuery: '',
  adminBorrowedBooks: [],
  selectedCoverColor: '#2563eb',
  dbInfo: null
};

const appMain = document.getElementById('appMain');
const bottomNav = document.getElementById('bottomNav');
const headerRight = document.getElementById('headerRight');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalSheet = document.getElementById('modalSheet');
const toastContainer = document.getElementById('toastContainer');

let searchTimer = null;

function showToast(message, type = 'default') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3200);
}

function openModal(html) {
  modalSheet.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
  modalSheet.innerHTML = '';
}

function renderHeader() {
  if (!state.user) {
    headerRight.innerHTML = `
      <button class="user-pill" data-nav="auth" data-auth-tab="login">เข้าสู่ระบบ</button>
    `;
    return;
  }
  const roleClass = state.user.role === 'admin' ? 'admin' : 'member';
  const label = state.user.role === 'admin' ? '🛡️ ผู้ดูแล' : `👤 ${escapeHtml(state.user.member_code)}`;
  headerRight.innerHTML = `
    <button class="user-pill ${roleClass}" data-nav="auth">${label}</button>
  `;
}

function renderBottomNav() {
  const items =
    state.user?.role === 'admin'
      ? [
          { id: 'home', icon: '🏠', label: 'หน้าหลัก' },
          { id: 'books', icon: '📚', label: 'หนังสือ' },
          { id: 'admin', icon: '🛡️', label: 'ผู้ดูแลระบบ' },
          { id: 'dbinfo', icon: '🗄️', label: 'ฐานข้อมูล' },
          { id: 'auth', icon: '👤', label: 'บัญชี' }
        ]
      : [
          { id: 'home', icon: '🏠', label: 'หน้าหลัก' },
          { id: 'books', icon: '📚', label: 'หนังสือ' },
          { id: 'borrow', icon: '📥', label: 'ยืมหนังสือ' },
          { id: 'return', icon: '📤', label: 'คืนหนังสือ' },
          { id: 'history', icon: '🕒', label: 'ประวัติ' }
        ];

  bottomNav.innerHTML = items
    .map(
      (item) => `
      <button class="nav-item ${state.view === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span class="nav-icon">${item.icon}</span>
        <span>${item.label}</span>
      </button>
    `
    )
    .join('');
}

async function loadViewData(view) {
  if (view === 'home') {
    state.overview = await api.getOverview();
  } else if (view === 'books') {
    const res = await api.getBooks(state.bookFilters);
    state.books = res.books;
    state.categories = res.categories;
  } else if (view === 'borrow') {
    const res = await api.getBooks({ status: 'available' });
    state.allAvailableBooks = res.books;
  } else if (view === 'return') {
    if (state.user?.role === 'member') {
      const res = await api.getMyBorrows();
      state.myBorrows = res.records;
    }
  } else if (view === 'history') {
    if (state.user?.role === 'member') {
      const res = await api.getHistory();
      state.history = res.records;
    }
  } else if (view === 'admin') {
    if (state.user?.role === 'admin') {
      if (state.adminTab === 'members') {
        const res = await api.getAdminMembers(state.adminMemberQuery);
        state.adminMembers = res.members;
      } else if (state.adminTab === 'borrowed') {
        const res = await api.getAdminBorrowedBooks();
        state.adminBorrowedBooks = res.records;
      }
    }
  } else if (view === 'dbinfo') {
    state.dbInfo = await api.getDbInfo();
  }
}

function renderCurrentView() {
  renderHeader();
  renderBottomNav();

  let html = '';
  switch (state.view) {
    case 'home':
      html = renderHomeView(state);
      break;
    case 'books':
      html = renderBooksView(state);
      break;
    case 'borrow':
      html = renderBorrowView(state);
      break;
    case 'return':
      html = renderReturnView(state);
      break;
    case 'history':
      html = renderHistoryView(state);
      break;
    case 'auth':
      html = renderAuthView(state);
      break;
    case 'admin':
      html = renderAdminView(state);
      break;
    case 'dbinfo':
      html = renderDbInfoView(state);
      break;
    default:
      html = renderHomeView(state);
  }
  appMain.innerHTML = html;
}

async function navigate(view, options = {}) {
  state.view = view;
  if (options.authTab) state.authTab = options.authTab;
  if (options.adminTab) state.adminTab = options.adminTab;
  if (options.bookId) state.selectedBorrowBookId = options.bookId;

  renderHeader();
  renderBottomNav();
  appMain.innerHTML = `<div class="loading-box">กำลังโหลดข้อมูล...</div>`;

  try {
    await loadViewData(view);
    renderCurrentView();
    appMain.scrollTop = 0;
  } catch (err) {
    showToast(err.message, 'error');
    appMain.innerHTML = `<div class="empty-state"><p>${escapeHtml(err.message)}</p></div>`;
  }
}

async function refreshCurrentSearch(inputId, loader) {
  const input = document.getElementById(inputId);
  const caret = input ? input.selectionStart : null;
  try {
    await loader();
    renderCurrentView();
    const restored = document.getElementById(inputId);
    if (restored) {
      restored.focus();
      if (caret !== null) {
        restored.setSelectionRange(caret, caret);
      }
    }
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// Global Click Delegation
document.addEventListener('click', async (e) => {
  const navTarget = e.target.closest('[data-nav]');
  if (navTarget) {
    const view = navTarget.dataset.nav;
    const authTab = navTarget.dataset.authTab;
    const adminTab = navTarget.dataset.adminTab;
    await navigate(view, { authTab, adminTab });
    return;
  }

  const bookStatusBtn = e.target.closest('[data-book-status]');
  if (bookStatusBtn) {
    state.bookFilters.status = bookStatusBtn.dataset.bookStatus;
    await navigate('books');
    return;
  }

  const bookCatBtn = e.target.closest('[data-book-category]');
  if (bookCatBtn) {
    state.bookFilters.category = bookCatBtn.dataset.bookCategory;
    await navigate('books');
    return;
  }

  if (e.target.id === 'resetBookFiltersBtn') {
    state.bookFilters = { q: '', category: 'all', status: 'all' };
    await navigate('books');
    return;
  }

  const goBorrowBtn = e.target.closest('[data-action="go-borrow"]');
  if (goBorrowBtn) {
    const bookId = Number(goBorrowBtn.dataset.bookId);
    if (!state.user || state.user.role !== 'member') {
      showToast('กรุณาเข้าสู่ระบบสมาชิกก่อนยืมหนังสือ', 'error');
      await navigate('auth', { authTab: 'login' });
      return;
    }
    await navigate('borrow', { bookId });
    return;
  }

  const confirmReturnBtn = e.target.closest('[data-action="confirm-return"]');
  if (confirmReturnBtn) {
    const recordId = Number(confirmReturnBtn.dataset.recordId);
    const bookTitle = confirmReturnBtn.dataset.bookTitle || '';
    openModal(`
      <h3 class="section-title" style="margin-bottom:8px;">ยืนยันการคืนหนังสือ</h3>
      <p style="font-size:13px; color:var(--text-sub); margin-top:0;">
        ต้องการบันทึกการคืนหนังสือ <strong>${escapeHtml(bookTitle)}</strong> ใช่หรือไม่?
      </p>
      <div style="display:flex; gap:8px; margin-top:16px;">
        <button class="btn btn-outline btn-block" id="closeModalBtn">ยกเลิก</button>
        <button class="btn btn-success btn-block" id="executeReturnBtn" data-record-id="${recordId}">ยืนยันคืนหนังสือ</button>
      </div>
    `);
    return;
  }

  if (e.target.id === 'closeModalBtn' || e.target === modalBackdrop) {
    closeModal();
    return;
  }

  if (e.target.id === 'executeReturnBtn') {
    const recordId = Number(e.target.dataset.recordId);
    e.target.disabled = true;
    try {
      const res = await api.returnBook(recordId);
      closeModal();
      showToast(res.message, 'success');
      await navigate(state.view);
    } catch (err) {
      showToast(err.message, 'error');
      e.target.disabled = false;
    }
    return;
  }

  const authTabBtn = e.target.closest('[data-auth-tab]');
  if (authTabBtn && state.view === 'auth') {
    state.authTab = authTabBtn.dataset.authTab;
    renderCurrentView();
    return;
  }

  const demoMemberBtn = e.target.closest('[data-demo-member]');
  if (demoMemberBtn) {
    const emailEl = document.getElementById('loginEmail');
    const passEl = document.getElementById('loginPassword');
    if (emailEl && passEl) {
      emailEl.value = demoMemberBtn.dataset.demoMember;
      passEl.value = '123456';
    }
    return;
  }

  if (e.target.id === 'fillDemoAdminBtn') {
    const userEl = document.getElementById('adminUsername');
    const passEl = document.getElementById('adminPassword');
    if (userEl && passEl) {
      userEl.value = 'admin';
      passEl.value = 'admin1234';
    }
    return;
  }

  const histFilterBtn = e.target.closest('[data-history-filter]');
  if (histFilterBtn) {
    state.historyFilter = histFilterBtn.dataset.historyFilter;
    renderCurrentView();
    return;
  }

  const adminTabBtn = e.target.closest('[data-admin-tab]');
  if (adminTabBtn) {
    state.adminTab = adminTabBtn.dataset.adminTab;
    await navigate('admin', { adminTab: state.adminTab });
    return;
  }

  const swatchBtn = e.target.closest('[data-cover-color]');
  if (swatchBtn) {
    state.selectedCoverColor = swatchBtn.dataset.coverColor;
    renderCurrentView();
    return;
  }

  if (e.target.id === 'logoutBtn') {
    setStoredToken('');
    state.user = null;
    state.myBorrows = [];
    state.history = [];
    showToast('ออกจากระบบเรียบร้อยแล้ว');
    await navigate('home');
  }
});

// Input Events (Search & Borrow Form Preview)
document.addEventListener('input', (e) => {
  if (e.target.id === 'bookSearchInput') {
    state.bookFilters.q = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      refreshCurrentSearch('bookSearchInput', async () => {
        const res = await api.getBooks(state.bookFilters);
        state.books = res.books;
        state.categories = res.categories;
      });
    }, 220);
  }

  if (e.target.id === 'adminMemberSearch') {
    state.adminMemberQuery = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      refreshCurrentSearch('adminMemberSearch', async () => {
        const res = await api.getAdminMembers(state.adminMemberQuery);
        state.adminMembers = res.members;
      });
    }, 220);
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'borrowBookSelect') {
    state.selectedBorrowBookId = Number(e.target.value);
    renderCurrentView();
  }

  if (e.target.id === 'borrowDaysSelect') {
    const days = Number(e.target.value) || 7;
    const due = new Date();
    due.setDate(due.getDate() + days);
    const preview = document.getElementById('borrowDuePreview');
    if (preview) {
      preview.textContent = formatThaiDate(due.toISOString());
    }
  }
});

// Form Submissions
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (form.id === 'memberLoginForm') {
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await api.loginMember(data);
      setStoredToken(res.token);
      state.user = res.user;
      showToast(`ยินดีต้อนรับ ${res.user.full_name}`, 'success');
      await navigate('home');
    } catch (err) {
      showToast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'memberRegisterForm') {
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await api.registerMember(data);
      setStoredToken(res.token);
      state.user = res.user;
      showToast(`สมัครสมาชิกสำเร็จ (${res.user.member_code})`, 'success');
      await navigate('home');
    } catch (err) {
      showToast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'adminLoginForm') {
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await api.loginAdmin(data);
      setStoredToken(res.token);
      state.user = res.user;
      showToast(`เข้าสู่ระบบผู้ดูแลระบบสำเร็จ`, 'success');
      await navigate('admin', { adminTab: 'members' });
    } catch (err) {
      showToast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'borrowForm') {
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await api.borrowBook({
        book_id: Number(data.book_id),
        days: Number(data.days),
        note: data.note
      });
      showToast(res.message, 'success');
      state.selectedBorrowBookId = null;
      await navigate('return');
    } catch (err) {
      showToast(err.message, 'error');
    }
    return;
  }

  if (form.id === 'adminAddBookForm') {
    const data = Object.fromEntries(new FormData(form));
    try {
      const res = await api.addBook({
        ...data,
        cover_color: state.selectedCoverColor
      });
      showToast(res.message, 'success');
      form.reset();
      await navigate('books');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

// Boot Application
async function initApp() {
  const token = getStoredToken();
  if (token) {
    try {
      const res = await api.getMe();
      state.user = res.user;
    } catch {
      setStoredToken('');
      state.user = null;
    }
  }
  await navigate('home');
}

initApp();
