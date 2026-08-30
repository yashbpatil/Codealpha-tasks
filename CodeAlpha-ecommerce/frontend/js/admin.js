document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn() || !isAdmin()) {
    showToast('Admin access required', 'error');
    setTimeout(() => window.location.href = '/login', 1000);
    return;
  }

  // Tabs
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  loadAdminProducts();
  loadAdminOrders();

  // Add product
  document.getElementById('add-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      name: document.getElementById('p-name').value.trim(),
      description: document.getElementById('p-desc').value.trim(),
      price: Number(document.getElementById('p-price').value),
      category: document.getElementById('p-category').value,
      image: document.getElementById('p-image').value.trim() || undefined,
      stock: Number(document.getElementById('p-stock').value)
    };

    try {
      await api('/products', { method: 'POST', body: JSON.stringify(body) });
      document.getElementById('add-alert').innerHTML = '<div class="alert alert-success">Product added!</div>';
      document.getElementById('add-product-form').reset();
      loadAdminProducts();
      setTimeout(() => {
        document.querySelector('[data-tab="products"]').click();
      }, 800);
    } catch (err) {
      document.getElementById('add-alert').innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  });

  // Edit form
  document.getElementById('edit-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-id').value;
    const body = {
      name: document.getElementById('edit-name').value.trim(),
      description: document.getElementById('edit-desc').value.trim(),
      price: Number(document.getElementById('edit-price').value),
      category: document.getElementById('edit-category').value,
      image: document.getElementById('edit-image').value.trim(),
      stock: Number(document.getElementById('edit-stock').value)
    };

    try {
      await api(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) });
      closeModal();
      showToast('Product updated');
      loadAdminProducts();
    } catch (err) {
      document.getElementById('edit-alert').innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  });

  document.getElementById('close-modal').addEventListener('click', closeModal);
});

async function loadAdminProducts() {
  const tbody = document.getElementById('admin-products-body');
  try {
    const data = await api('/products');
    if (data.products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No products</td></tr>';
      return;
    }
    tbody.innerHTML = data.products.map(p => `
      <tr>
        <td><img src="${p.image}" alt="" style="width:50px;height:50px;object-fit:cover;border-radius:4px;" onerror="this.src='https://via.placeholder.com/50'"></td>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${formatPrice(p.price)}</td>
        <td>${p.stock}</td>
        <td class="admin-actions">
          <button class="btn btn-outline btn-sm" onclick="openEdit('${p._id}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p._id}')">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

async function loadAdminOrders() {
  const tbody = document.getElementById('admin-orders-body');
  try {
    const data = await api('/orders');
    if (data.orders.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6">No orders</td></tr>';
      return;
    }
    tbody.innerHTML = data.orders.map(o => `
      <tr>
        <td>#${o._id.slice(-8).toUpperCase()}</td>
        <td>${o.user?.name || 'N/A'}<br><small style="color:var(--text-muted)">${o.user?.email || ''}</small></td>
        <td>${formatPrice(o.totalPrice)}</td>
        <td>
          <select onchange="updateStatus('${o._id}', this.value)" style="padding:0.3rem;border-radius:4px;border:1px solid var(--border);">
            ${['Pending','Processing','Shipped','Delivered','Cancelled'].map(s =>
              `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
        </td>
        <td>${formatDate(o.createdAt)}</td>
        <td><a href="/order/${o._id}" class="btn btn-outline btn-sm">View</a></td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6">${err.message}</td></tr>`;
  }
}

async function openEdit(id) {
  try {
    const data = await api(`/products/${id}`);
    const p = data.product;
    document.getElementById('edit-id').value = p._id;
    document.getElementById('edit-name').value = p.name;
    document.getElementById('edit-desc').value = p.description;
    document.getElementById('edit-price').value = p.price;
    document.getElementById('edit-category').value = p.category;
    document.getElementById('edit-image').value = p.image;
    document.getElementById('edit-stock').value = p.stock;
    document.getElementById('edit-modal').classList.add('show');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function closeModal() {
  document.getElementById('edit-modal').classList.remove('show');
  document.getElementById('edit-alert').innerHTML = '';
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await api(`/products/${id}`, { method: 'DELETE' });
    showToast('Product deleted');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function updateStatus(orderId, status) {
  try {
    await api(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    showToast('Status updated');
  } catch (err) {
    showToast(err.message, 'error');
    loadAdminOrders();
  }
}
