import { handleLocalApi } from './local-db.js';

const TOKEN_KEY = 'mobile_library_token';

function isStaticHost() {
  return window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  if (isStaticHost()) {
    return handleLocalApi(path, {
      method: options.method || 'GET',
      body: options.body || null,
      token
    });
  }

  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  let res;
  try {
    res = await fetch(path, {
      ...options,
      headers
    });
  } catch {
    return handleLocalApi(path, {
      method: options.method || 'GET',
      body: options.body || null,
      token
    });
  }

  const contentType = res.headers.get('content-type') || '';
  if (res.status === 404 && !contentType.includes('application/json')) {
    return handleLocalApi(path, {
      method: options.method || 'GET',
      body: options.body || null,
      token
    });
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  getOverview: () => request('/api/overview'),
  getBooks: ({ q = '', category = 'all', status = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    if (status) params.set('status', status);
    return request(`/api/books?${params.toString()}`);
  },
  registerMember: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  loginMember: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  loginAdmin: (payload) =>
    request('/api/auth/admin-login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/api/auth/me'),
  borrowBook: (payload) =>
    request('/api/borrow', { method: 'POST', body: JSON.stringify(payload) }),
  getMyBorrows: () => request('/api/my-borrows'),
  returnBook: (recordId) =>
    request('/api/return', { method: 'POST', body: JSON.stringify({ record_id: recordId }) }),
  getHistory: () => request('/api/history'),
  getAdminMembers: (q = '') => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    return request(`/api/admin/members?${params.toString()}`);
  },
  addBook: (payload) =>
    request('/api/admin/books', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminBorrowedBooks: () => request('/api/admin/borrowed-books'),
  getDbInfo: () => request('/api/db-info')
};
