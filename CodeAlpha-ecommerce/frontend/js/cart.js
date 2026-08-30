function renderCart() {
  const container = document.getElementById('cart-content');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Browse products and add items to your cart</p>
        <a href="/" class="btn btn-primary" style="margin-top:1rem;">Continue Shopping</a>
      </div>
    `;
    return;
  }

  const total = getCartTotal();

  container.innerHTML = `
    <div style="overflow-x:auto;">
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${cart.map(item => `
            <tr>
              <td>
                <div style="display:flex;align-items:center;gap:0.75rem;">
                  <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/60'">
                  <span>${item.name}</span>
                </div>
              </td>
              <td>${formatPrice(item.price)}</td>
              <td>
                <div class="qty-control">
                  <button onclick="changeQty('${item.product}', ${item.quantity - 1})">−</button>
                  <span>${item.quantity}</span>
                  <button onclick="changeQty('${item.product}', ${item.quantity + 1})">+</button>
                </div>
              </td>
              <td>${formatPrice(item.price * item.quantity)}</td>
              <td>
                <button class="btn btn-danger btn-sm" onclick="removeItem('${item.product}')">Remove</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="cart-summary">
      <h3>Order Summary</h3>
      <div class="summary-row">
        <span>Items (${getCartCount()})</span>
        <span>${formatPrice(total)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>Free</span>
      </div>
      <div class="summary-row summary-total">
        <span>Total</span>
        <span>${formatPrice(total)}</span>
      </div>
      <a href="/checkout" class="btn btn-primary btn-block" style="margin-top:1rem;">Proceed to Checkout</a>
      <a href="/" class="btn btn-outline btn-block" style="margin-top:0.5rem;">Continue Shopping</a>
    </div>
  `;
}

function changeQty(productId, qty) {
  updateCartQty(productId, qty);
  renderCart();
}

function removeItem(productId) {
  removeFromCart(productId);
  showToast('Item removed');
  renderCart();
}

document.addEventListener('DOMContentLoaded', () => {
  if (!isLoggedIn()) {
    document.getElementById('cart-content').innerHTML = `
      <div class="empty-state">
        <h3>Please login to view your cart</h3>
        <a href="/login" class="btn btn-primary" style="margin-top:1rem;">Login</a>
      </div>
    `;
    return;
  }
  renderCart();
});
