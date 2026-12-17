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
  renderDbInfoView,
  renderBookView
} from './views.js';

const state = {
  view: 'home',
  user: null,
  overview: null,
  books: [],
  allBooks: [],
  detailBookId: null,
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
  selectedCoverColor: '#1f4e79',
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
  const label = state.user.role === 'admin' ? 'ผู้ดูแล' : escapeHtml(state.user.member_code);
  headerRight.innerHTML = `
    <button class="user-pill signed-in" data-nav="auth">${label}</button>
  `;
}

const ICONS = {
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
  books: '<path d="M5 4h4v16H5zM11 4h4v16h-4zM17 5l3-.6 2 15-3 .6z"/>',
  borrow: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
  return: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>',
  history: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  admin: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
  dbinfo: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 4 14 4 14 0V6M5 12c0 4 14 4 14 0"/>',
  auth: '<circle cx="12" cy="8" r="4"/><path d="M4 20c2-7 14-7 16 0"/>'
};

function renderBottomNav() {
  const items =
    state.user?.role === 'admin'
      ? [
          { id: 'home', label: 'หน้าแรก' },
          { id: 'books', label: 'หนังสือ' },
          { id: 'admin', label: 'จัดการระบบ' },
          { id: 'dbinfo', label: 'ฐานข้อมูล' },
          { id: 'auth', label: 'บัญชี' }
        ]
      : [
          { id: 'home', label: 'หน้าแรก' },
          { id: 'books', label: 'หนังสือ' },
          { id: 'borrow', label: 'ยืม' },
          { id: 'return', label: 'คืน' },
          { id: 'history', label: 'ประวัติ' }
        ];
  const current = state.view === 'book' ? 'books' : state.view;

  bottomNav.innerHTML = items
    .map(
      (item) => `
      <button class="nav-item ${current === item.id ? 'active' : ''}" data-nav="${item.id}" ${current === item.id ? 'aria-current="page"' : ''}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[item.id]}</svg>
        <span>${item.label}</span>
      </button>
    `
    )
    .join('');
}

async function loadViewData(view) {
  if (view === 'home') {
    const [overview, res] = await Promise.all([api.getOverview(), api.getBooks()]);
    state.overview = overview;
    state.allBooks = res.books;
  } else if (view === 'book') {
    const res = await api.getBooks();
    state.allBooks = res.books;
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
    case 'book':
      html = renderBookView(state);
      break;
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
  if (options.detailId) state.detailBookId = options.detailId;
  if (!options.fromHistory) {
    const entry = { view, detailId: state.detailBookId };
    if (history.state?.view !== view || history.state?.detailId !== entry.detailId) {
      history[history.state ? 'pushState' : 'replaceState'](entry, '');
    }
  }

  renderHeader();
  renderBottomNav();
  appMain.innerHTML = `<div class="loading-box">กำลังโหลดข้อมูล...</div>`;

  try {
    await loadViewData(view);
    renderCurrentView();
    if (!options.keepScroll) window.scrollTo(0, 0);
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

window.addEventListener('popstate', (e) => {
  closeModal();
  navigate(e.state?.view || 'home', { detailId: e.state?.detailId, fromHistory: true });
});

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

  const openBookBtn = e.target.closest('[data-action="open-book"]');
  if (openBookBtn) {
    await navigate('book', { detailId: Number(openBookBtn.dataset.bookId) });
    return;
  }

  if (e.target.closest('[data-action="open-search"]')) {
    await navigate('books');
    document.getElementById('bookSearchInput')?.focus();
    return;
  }

  const browseBtn = e.target.closest('[data-browse]');
  if (browseBtn) {
    const [key, value] = browseBtn.dataset.browse.split(':');
    state.bookFilters = { q: '', category: 'all', status: 'all', [key]: value };
    await navigate('books');
    return;
  }

  const bookStatusBtn = e.target.closest('[data-book-status]');
  if (bookStatusBtn) {
    state.bookFilters.status = bookStatusBtn.dataset.bookStatus;
    await navigate('books', { keepScroll: true });
    return;
  }

  const bookCatBtn = e.target.closest('[data-book-category]');
  if (bookCatBtn) {
    state.bookFilters.category = bookCatBtn.dataset.bookCategory;
    await navigate('books', { keepScroll: true });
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
        <button class="btn btn-primary btn-block" id="executeReturnBtn" data-record-id="${recordId}">ยืนยันคืนหนังสือ</button>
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
