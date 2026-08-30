// Base URL is empty because the frontend is served by the same Express server.
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function getCurrentUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = '/index.html';
  }
}

// Generic request helper.
// body can be a plain object (sent as JSON) or a FormData instance (for file uploads).
async function apiRequest(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let finalBody;
  if (body !== undefined) {
    if (isForm) {
      finalBody = body; // FormData sets its own Content-Type with boundary
    } else {
      headers['Content-Type'] = 'application/json';
      finalBody = JSON.stringify(body);
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: finalBody,
  });

  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    // no JSON body
  }

  if (!res.ok) {
    const message = data.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimeout);
  window.__toastTimeout = setTimeout(() => toast.classList.remove('show'), 2500);
}

function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs);
    if (value >= 1) return `${value}${name[0]}`;
  }
  return 'now';
}

function escapeHtml(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initials(name = '') {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function avatarHtml(user, sizeClass = '') {
  if (user && user.profileImage) {
    return `<img class="avatar ${sizeClass}" src="${user.profileImage}" alt="${escapeHtml(user.username || '')}" />`;
  }
  const label = initials(user ? user.name || user.username : '?');
  return `<div class="avatar ${sizeClass}">${label}</div>`;
}

function renderNavbar(activePage) {
  const el = document.getElementById('navbar');
  if (!el) return;
  const user = getCurrentUser();

  el.innerHTML = `
    <div class="brand"><a href="/feed.html" style="color: inherit;">🌐 MiniSocial</a></div>
    <nav>
      <a href="/feed.html" class="desktop-only ${activePage === 'feed' ? 'active' : ''}">Feed</a>
      <a href="/search.html" class="desktop-only ${activePage === 'search' ? 'active' : ''}">Search</a>
      <a href="/profile.html?username=${user ? user.username : ''}" class="desktop-only ${activePage === 'profile' ? 'active' : ''}">Profile</a>
      <button id="logoutBtn" class="desktop-only">Logout</button>
    </nav>
  `;

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  renderBottomNav(activePage);
}

function renderBottomNav(activePage) {
  let el = document.getElementById('bottomNav');
  if (!el) {
    el = document.createElement('div');
    el.id = 'bottomNav';
    el.className = 'bottom-nav';
    document.body.appendChild(el);
  }
  const user = getCurrentUser();
  el.innerHTML = `
    <a href="/feed.html" class="${activePage === 'feed' ? 'active' : ''}">🏠<span>Feed</span></a>
    <a href="/search.html" class="${activePage === 'search' ? 'active' : ''}">🔍<span>Search</span></a>
    <a href="/profile.html?username=${user ? user.username : ''}" class="${activePage === 'profile' ? 'active' : ''}">👤<span>Profile</span></a>
    <button id="logoutBtnMobile">🚪<span>Logout</span></button>
  `;
  const btn = document.getElementById('logoutBtnMobile');
  if (btn) btn.addEventListener('click', logout);
}

async function logout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (e) {
    // ignore network errors on logout
  }
  clearToken();
  window.location.href = '/index.html';
}
