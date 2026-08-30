document.addEventListener('DOMContentLoaded', async () => {
  if (!isLoggedIn()) {
    window.location.href = '/login';
    return;
  }

  const container = document.getElementById('orders-list');
  if (!container) return;

  try {
    const data = await api('/orders/my');
    const orders = data.orders;

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No orders yet</h3>
          <p>Start shopping to place your first order</p>
          <a href="/" class="btn btn-primary" style="margin-top:1rem;">Shop Now</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(order => `
      <div class="order-card">
        <div class="order-header">
          <div>
            <span class="order-id">Order #${order._id.slice(-8).toUpperCase()}</span>
            <span style="color:var(--text-muted);font-size:0.85rem;margin-left:0.75rem;">
              ${formatDate(order.createdAt)}
            </span>
          </div>
          <span class="status-badge status-${order.status}">${order.status}</span>
        </div>
        <div style="margin:0.5rem 0;color:var(--text-muted);font-size:0.9rem;">
          ${order.items.map(i => `${i.name} × ${i.quantity}`).join(', ')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.75rem;">
          <strong>${formatPrice(order.totalPrice)}</strong>
          <a href="/order/${order._id}" class="btn btn-outline btn-sm">View Details</a>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Error</h3><p>${err.message}</p></div>`;
  }
});
