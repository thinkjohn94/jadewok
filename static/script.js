// Cart stored in localStorage
const CART_KEY = 'jadewok_cart';

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}
function updateCartBadge() {
  const cart = getCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? 'inline' : 'none';
  });
}

function addToCart(name, price) {
  const cart = getCart();
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price: parseFloat(price), qty: 1 });
  }
  saveCart(cart);
  showToast(`Added ${name}`);
}

function changeQty(name, delta) {
  const cart = getCart();
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart.splice(cart.indexOf(item), 1);
  }
  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
  if (typeof renderCart === 'function') renderCart();
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 1800);
}

// Cart page rendering
function renderCart() {
  const container = document.getElementById('cart-items');
  const summary = document.getElementById('cart-summary');
  const empty = document.getElementById('cart-empty');
  const success = document.getElementById('order-success');
  if (!container) return;

  const cart = getCart();
  if (success) success.style.display = 'none';

  if (cart.length === 0) {
    container.innerHTML = '';
    if (summary) summary.style.display = 'none';
    if (empty) empty.style.display = 'block';
    return;
  }

  if (empty) empty.style.display = 'none';
  if (summary) summary.style.display = 'block';

  let total = 0;
  container.innerHTML = cart.map(item => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    return `
      <div class="cart-item">
        <div class="ci-name">${item.name}</div>
        <div class="qty-controls">
          <button onclick="changeQty('${item.name.replace(/'/g, "\\'")}', -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.name.replace(/'/g, "\\'")}', 1)">+</button>
        </div>
        <div class="ci-price">$${subtotal.toFixed(2)}</div>
      </div>`;
  }).join('');

  const totalEl = document.getElementById('cart-total-amount');
  if (totalEl) totalEl.textContent = '$' + total.toFixed(2);
}

// Submit order
function submitOrder(e) {
  e.preventDefault();
  const cart = getCart();
  if (cart.length === 0) return;

  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const address = document.getElementById('cust-address').value.trim();

  if (!name || !phone) {
    showToast('Please enter name and phone');
    return;
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const btn = document.getElementById('submit-btn');
  btn.disabled = true;
  btn.textContent = 'Placing Order...';

  fetch('/api/order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, address, items: cart, total })
  })
  .then(r => r.json())
  .then(data => {
    if (data.success) {
      clearCart();
      document.getElementById('cart-items').innerHTML = '';
      document.getElementById('cart-summary').style.display = 'none';
      const success = document.getElementById('order-success');
      success.style.display = 'block';
      document.getElementById('order-number').textContent = data.order_id;
    } else {
      showToast(data.error || 'Order failed');
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  })
  .catch(() => {
    showToast('Connection error. Please call us.');
    btn.disabled = false;
    btn.textContent = 'Place Order';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();
  renderCart();
  const form = document.getElementById('order-form');
  if (form) form.addEventListener('submit', submitOrder);
});
