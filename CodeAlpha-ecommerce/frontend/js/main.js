const API_URL = '/api';

// Get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function setAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function isLoggedIn() {
  return !!getToken();
}

function isAdmin() {
  const user = getUser();
  return user && user.role === 'admin';
}

// API helper
async function api(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Cart helpers (localStorage)
function getCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product, quantity = 1) {
  const cart = getCart();
  const existing = cart.find(item => item.product === product._id);

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity
    });
  }

  saveCart(cart);
  showToast('Added to cart!');
}

function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.product !== productId);
  saveCart(cart);
}

function updateCartQty(productId, quantity) {
  const cart = getCart();
  const item = cart.find(i => i.product === productId);
  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      saveCart(cart);
    }
  }
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'inline' : 'none';
  });
}

function clearCart() {
  localStorage.removeItem('cart');
  updateCartBadge();
}

// Toast notification
function showToast(message, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; padding: 12px 20px;
      border-radius: 8px; color: white; font-weight: 500; z-index: 9999;
      transition: opacity 0.3s; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    document.body.appendChild(toast);
  }
  toast.style.background = type === 'error' ? '#dc2626' : '#16a34a';
  toast.textContent = message;
  toast.style.opacity = '1';
  setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}

// Format price (INR style)
function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}

// Format date
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

// Update navbar based on auth
function updateNavbar() {
  const user = getUser();
  const authLinks = document.getElementById('auth-links');
  if (!authLinks) return;

  if (user) {
    authLinks.innerHTML = `
      <span style="color:var(--text-muted);font-size:0.9rem;">Hi, ${user.name.split(' ')[0]}</span>
      <a href="/orders">My Orders</a>
      ${user.role === 'admin' ? '<a href="/admin">Admin</a>' : ''}
      <a href="#" id="logout-btn">Logout</a>
    `;
    document.getElementById('logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      clearAuth();
      clearCart();
      window.location.href = '/';
    });
  } else {
    authLinks.innerHTML = `
      <a href="/login">Login</a>
      <a href="/register" class="btn btn-primary btn-sm">Register</a>
    `;
  }
  updateCartBadge();
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();

  const toggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }
});
