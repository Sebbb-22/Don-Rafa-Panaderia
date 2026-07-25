const BASE_URL = 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(BASE_URL + path, { ...options, headers });

  if (res.status === 401 || res.status === 403) {
    logout();
    return;
  }

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en el servidor.');
  return data;
}

function requireAuth() {
  if (!getToken()) window.location.href = 'index.html';
}

function requireAdmin() {
  requireAuth();
  const user = getUser();
  if (user && user.role !== 'admin') window.location.href = 'dashboard.html';
}

function renderNav(activePage) {
  const user = getUser();
  const isAdmin = user && user.role === 'admin';

  const links = [
    { href: 'dashboard.html', label: 'Dashboard', icon: '🏠' },
    { href: 'pos.html', label: 'Punto de Venta', icon: '🛒' },
    { href: 'inventory.html', label: 'Inventario', icon: '📦' },
    ...(isAdmin ? [
      { href: 'reports.html', label: 'Reportes', icon: '📊' },
      { href: 'users.html', label: 'Usuarios', icon: '👥' },
    ] : []),
  ];

  return `
    <nav class="navbar">
      <div class="nav-brand">🥐 Don Rafa POS</div>
      <ul class="nav-links">
        ${links.map(l => `
          <li><a href="${l.href}" class="${activePage === l.href ? 'active' : ''}">${l.icon} ${l.label}</a></li>
        `).join('')}
      </ul>
      <div class="nav-user">
        <span>${user ? user.full_name : ''}</span>
        <button onclick="logout()" class="btn btn-sm btn-outline">Salir</button>
      </div>
    </nav>
  `;
}

function showToast(msg, type = 'success') {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}
