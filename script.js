/* ===================================
   ShopEase - Online Store Scripts
   =================================== */

// ---------- Product data ----------
// In a real project this would come from an API or database.
const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 59.99, oldPrice: 79.99, rating: 4.7, reviews: 214, emoji: "🎧", bg: "#e8e5ff", desc: "Noise-cancelling over-ear headphones with 30-hour battery life and deep bass." },
  { id: 2, name: "Smart Watch Pro", category: "Electronics", price: 129.0, rating: 4.5, reviews: 98, emoji: "⌚", bg: "#e3f4ff", desc: "Track fitness, heart rate and sleep. Water resistant up to 50 metres." },
  { id: 3, name: "Bluetooth Speaker", category: "Electronics", price: 34.5, oldPrice: 45.0, rating: 4.3, reviews: 156, emoji: "🔊", bg: "#fff1e0", desc: "Portable speaker with 360° sound and 12 hours of playtime." },
  { id: 4, name: "Instant Camera", category: "Electronics", price: 89.0, rating: 4.6, reviews: 72, emoji: "📷", bg: "#ffe6ee", desc: "Print photos in seconds. Built-in flash and selfie mirror." },
  { id: 5, name: "Running Sneakers", category: "Fashion", price: 74.99, oldPrice: 99.99, rating: 4.8, reviews: 341, emoji: "👟", bg: "#e5f8ee", desc: "Lightweight, breathable running shoes with responsive cushioning." },
  { id: 6, name: "Classic Denim Jacket", category: "Fashion", price: 49.0, rating: 4.4, reviews: 87, emoji: "🧥", bg: "#e3ecff", desc: "Timeless denim jacket with a relaxed fit. 100% cotton." },
  { id: 7, name: "Sunglasses", category: "Fashion", price: 24.99, rating: 4.2, reviews: 63, emoji: "🕶️", bg: "#fff6d6", desc: "UV400 polarised lenses with a lightweight frame." },
  { id: 8, name: "Travel Backpack", category: "Fashion", price: 42.0, oldPrice: 55.0, rating: 4.6, reviews: 190, emoji: "🎒", bg: "#ffe9e0", desc: "Water-resistant backpack with laptop sleeve and USB charging port." },
  { id: 9, name: "Ceramic Plant Pot", category: "Home", price: 18.5, rating: 4.5, reviews: 45, emoji: "🪴", bg: "#e6f7e9", desc: "Minimal ceramic pot with drainage hole. Plant not included." },
  { id: 10, name: "Scented Candle Set", category: "Home", price: 22.0, rating: 4.7, reviews: 128, emoji: "🕯️", bg: "#fff0e6", desc: "Set of 3 soy candles: vanilla, lavender and sandalwood." },
  { id: 11, name: "Yoga Mat", category: "Sports", price: 29.99, rating: 4.6, reviews: 205, emoji: "🧘", bg: "#f1e6ff", desc: "Non-slip, eco-friendly yoga mat. 6 mm thick for extra comfort." },
  { id: 12, name: "Steel Water Bottle", category: "Sports", price: 16.0, oldPrice: 20.0, rating: 4.8, reviews: 412, emoji: "🧴", bg: "#e0f7fa", desc: "Keeps drinks cold for 24 hours or hot for 12 hours. 750 ml." },
];

const FREE_SHIPPING_AT = 50;
const SHIPPING_COST = 4.99;
const STORAGE_KEY = "shopease-cart";

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);
const money = (n) => `$${n.toFixed(2)}`;
const findProduct = (id) => products.find((p) => p.id === id);

function stars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    // Ignore anything that no longer matches a real product
    return saved.filter((item) => findProduct(item.id) && item.qty > 0);
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

// ---------- State ----------
let cart = loadCart(); // [{ id, qty }]
let activeCategory = "All";
let searchTerm = "";
let sortBy = "featured";
let modalProduct = null;
let modalQty = 1;

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// ---------- Category chips ----------
function renderChips() {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  $("categoryChips").innerHTML = categories
    .map((c) => `<button class="chip ${c === activeCategory ? "active" : ""}" data-category="${c}">${c}</button>`)
    .join("");
}

$("categoryChips").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  activeCategory = chip.dataset.category;
  renderChips();
  renderProducts();
});

// ---------- Product list ----------
function getVisibleProducts() {
  let list = products.filter((p) => {
    const matchCategory = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm);
    return matchCategory && matchSearch;
  });

  if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
  return list;
}

function renderProducts() {
  const list = getVisibleProducts();

  $("resultCount").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
  $("emptyState").hidden = list.length > 0;

  $("productGrid").innerHTML = list
    .map((p, i) => {
      const discount = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
      return `
        <article class="card" style="animation-delay:${i * 0.04}s">
          <div class="card-image" style="background:${p.bg}" data-view="${p.id}">
            <span>${p.emoji}</span>
            ${discount ? `<span class="sale-badge">-${discount}%</span>` : ""}
            <button class="quick-view" data-view="${p.id}">Quick view</button>
          </div>
          <div class="card-body">
            <span class="card-category">${p.category}</span>
            <h3 class="card-title">${p.name}</h3>
            <div class="rating">${stars(p.rating)} <small>${p.rating} (${p.reviews})</small></div>
            <div class="card-foot">
              <div>
                <span class="price">${money(p.price)}</span>
                ${p.oldPrice ? `<span class="old-price">${money(p.oldPrice)}</span>` : ""}
              </div>
              <button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button>
            </div>
          </div>
        </article>`;
    })
    .join("");
}

$("productGrid").addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToCart(Number(addBtn.dataset.add));
    addBtn.classList.add("added");
    addBtn.textContent = "✓";
    setTimeout(() => {
      addBtn.classList.remove("added");
      addBtn.textContent = "+";
    }, 1000);
    return;
  }

  const viewTarget = e.target.closest("[data-view]");
  if (viewTarget) openProductModal(Number(viewTarget.dataset.view));
});

// Search (with a small delay so we don't re-render on every keystroke)
let searchTimer;
$("searchInput").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderProducts();
  }, 200);
});

$("sortSelect").addEventListener("change", (e) => {
  sortBy = e.target.value;
  renderProducts();
});

// ---------- Cart logic ----------
function addToCart(id, qty = 1) {
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });

  saveCart();
  renderCart();
  showToast(`${findProduct(id).name} added to cart`);

  const count = $("cartCount");
  count.classList.remove("bump");
  void count.offsetWidth; // restart animation
  count.classList.add("bump");
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

function getTotals() {
  const subtotal = cart.reduce((sum, item) => sum + findProduct(item.id).price * item.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_COST;
  return { subtotal, shipping, total: subtotal + shipping };
}

function renderCart() {
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const { subtotal, shipping, total } = getTotals();
  const isEmpty = cart.length === 0;

  $("cartCount").textContent = count;
  $("cartEmpty").hidden = !isEmpty;
  $("cartFooter").hidden = isEmpty;
  $("shippingProgress").hidden = isEmpty;

  $("cartItems").innerHTML = cart
    .map(({ id, qty }) => {
      const p = findProduct(id);
      return `
        <li class="cart-item">
          <div class="cart-thumb" style="background:${p.bg}">${p.emoji}</div>
          <div>
            <h4>${p.name}</h4>
            <span class="unit">${money(p.price)} each</span><br>
            <div class="qty">
              <button data-qty="-1" data-id="${id}" aria-label="Decrease quantity">−</button>
              <span>${qty}</span>
              <button data-qty="1" data-id="${id}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div class="cart-right">
            <strong>${money(p.price * qty)}</strong>
            <button class="remove-btn" data-remove="${id}">Remove</button>
          </div>
        </li>`;
    })
    .join("");

  $("subtotal").textContent = money(subtotal);
  $("shipping").textContent = shipping === 0 ? "Free" : money(shipping);
  $("total").textContent = money(total);

  // Free shipping progress bar
  const remaining = FREE_SHIPPING_AT - subtotal;
  const percent = Math.min((subtotal / FREE_SHIPPING_AT) * 100, 100);
  $("shippingBar").style.width = `${percent}%`;
  $("shippingBar").classList.toggle("full", remaining <= 0);
  $("shippingText").innerHTML =
    remaining > 0
      ? `Add <strong>${money(remaining)}</strong> more for <strong>free shipping</strong> 🚚`
      : `🎉 You've unlocked <strong>free shipping!</strong>`;
}

$("cartItems").addEventListener("click", (e) => {
  const qtyBtn = e.target.closest("[data-qty]");
  if (qtyBtn) return changeQty(Number(qtyBtn.dataset.id), Number(qtyBtn.dataset.qty));

  const removeBtn = e.target.closest("[data-remove]");
  if (removeBtn) removeFromCart(Number(removeBtn.dataset.remove));
});

// ---------- Drawer open / close ----------
function openCart() {
  $("cartDrawer").classList.add("open");
  $("cartDrawer").setAttribute("aria-hidden", "false");
  $("overlay").classList.add("show");
  document.body.classList.add("locked");
}

function closeCart() {
  $("cartDrawer").classList.remove("open");
  $("cartDrawer").setAttribute("aria-hidden", "true");
  $("overlay").classList.remove("show");
  document.body.classList.remove("locked");
}

$("cartBtn").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
$("continueShopping").addEventListener("click", closeCart);

// ---------- Modals ----------
function openModal(modal) {
  modal.hidden = false;
  document.body.classList.add("locked");
  modal.querySelector("[data-close]")?.focus();
}

function closeModal(modal) {
  modal.hidden = true;
  if (!$("cartDrawer").classList.contains("open")) document.body.classList.remove("locked");
}

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    // Close when clicking the dark background or any [data-close] button
    if (e.target === modal || e.target.closest("[data-close]")) closeModal(modal);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const openModalEl = document.querySelector(".modal:not([hidden])");
  if (openModalEl) closeModal(openModalEl);
  else closeCart();
});

// Product quick view
function openProductModal(id) {
  modalProduct = findProduct(id);
  modalQty = 1;
  const p = modalProduct;

  $("modalImage").style.background = p.bg;
  $("modalImage").textContent = p.emoji;
  $("modalCategory").textContent = p.category;
  $("modalTitle").textContent = p.name;
  $("modalRating").innerHTML = `${stars(p.rating)} <small>${p.rating} · ${p.reviews} reviews</small>`;
  $("modalPrice").innerHTML = `${money(p.price)}${p.oldPrice ? ` <span class="old-price">${money(p.oldPrice)}</span>` : ""}`;
  $("modalDesc").textContent = p.desc;
  $("modalQty").textContent = modalQty;

  openModal($("productModal"));
}

$("modalMinus").addEventListener("click", () => {
  modalQty = Math.max(1, modalQty - 1);
  $("modalQty").textContent = modalQty;
});

$("modalPlus").addEventListener("click", () => {
  modalQty = Math.min(20, modalQty + 1);
  $("modalQty").textContent = modalQty;
});

$("modalAdd").addEventListener("click", () => {
  addToCart(modalProduct.id, modalQty);
  closeModal($("productModal"));
});

// ---------- Checkout (demo) ----------
$("checkoutBtn").addEventListener("click", () => {
  closeCart();
  $("checkoutStep").hidden = false;
  $("successStep").hidden = true;
  $("checkoutError").textContent = "";
  openModal($("checkoutModal"));
});

$("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  let firstInvalid = null;

  [...form.elements].forEach((el) => {
    if (el.tagName !== "INPUT") return;
    const valid = el.checkValidity() && el.value.trim().length > 0;
    el.classList.toggle("invalid", !valid);
    if (!valid && !firstInvalid) firstInvalid = el;
  });

  if (firstInvalid) {
    $("checkoutError").textContent = "Please fill in all fields correctly.";
    firstInvalid.focus();
    return;
  }

  // Simulate a short network request
  const btn = $("placeOrderBtn");
  btn.disabled = true;
  btn.textContent = "Placing order...";

  setTimeout(() => {
    const { total } = getTotals();
    const orderId = Math.floor(100000 + Math.random() * 900000);
    const name = form.elements.name.value.trim().split(" ")[0];

    $("successText").textContent = `Thanks ${name}! Your order #${orderId} for ${money(total)} is confirmed. (Demo only: nothing was charged.)`;
    $("checkoutStep").hidden = true;
    $("successStep").hidden = false;

    cart = [];
    saveCart();
    renderCart();
    form.reset();
    btn.disabled = false;
    btn.textContent = "Place Order";
  }, 1200);
});

// ---------- Init ----------
$("year").textContent = new Date().getFullYear();
renderChips();
renderProducts();
renderCart();
