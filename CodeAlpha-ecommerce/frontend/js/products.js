let allProducts = [];

async function loadProducts() {
  const container = document.getElementById('products-container');
  if (!container) return;

  try {
    const search = document.getElementById('search-input')?.value || '';
    const category = document.getElementById('category-filter')?.value || 'All';

    let url = '/products?';
    if (search) url += `search=${encodeURIComponent(search)}&`;
    if (category && category !== 'All') url += `category=${encodeURIComponent(category)}`;

    const data = await api(url);
    allProducts = data.products;

    if (allProducts.length === 0) {
      container.innerHTML = '<div class="empty-state"><h3>No products found</h3><p>Try a different search or category</p></div>';
      return;
    }

    container.innerHTML = allProducts.map(p => `
      <div class="product-card">
        <a href="/product/${p._id}">
          <img src="${p.image}" alt="${p.name}" class="product-img" onerror="this.src='https://via.placeholder.com/300x300?text=Product'">
        </a>
        <div class="product-info">
          <span class="product-category">${p.category}</span>
          <a href="/product/${p._id}"><h3 class="product-name">${p.name}</h3></a>
          <p class="product-stock">${p.stock > 0 ? `In stock (${p.stock})` : 'Out of stock'}</p>
          <div class="product-price">${formatPrice(p.price)}</div>
          <div class="product-actions">
            <a href="/product/${p._id}" class="btn btn-outline btn-sm">View</a>
            <button class="btn btn-primary btn-sm" onclick="handleAddToCart('${p._id}')" ${p.stock <= 0 ? 'disabled' : ''}>
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Error loading products</h3><p>${err.message}</p></div>`;
  }
}

function handleAddToCart(productId) {
  if (!isLoggedIn()) {
    showToast('Please login to add items to cart', 'error');
    setTimeout(() => window.location.href = '/login', 1500);
    return;
  }
  const product = allProducts.find(p => p._id === productId);
  if (product) {
    addToCart(product);
  }
}

// Search & filter listeners
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();

  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');

  let debounce;
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(loadProducts, 300);
    });
  }
  if (categoryFilter) {
    categoryFilter.addEventListener('change', loadProducts);
  }
});
