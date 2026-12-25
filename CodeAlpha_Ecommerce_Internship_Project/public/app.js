const API = "/api";
let products = [], cart = JSON.parse(localStorage.getItem("shopCart") || "[]");
let token = localStorage.getItem("shopToken") || "";
let authMode = "login";

const $ = id => document.getElementById(id);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const headers = () => ({ "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) });
function message(text) { $("notice").textContent = text || ""; }
function saveCart() { localStorage.setItem("shopCart", JSON.stringify(cart)); updateCartCount(); }
function updateCartCount() { $("cartCount").textContent = cart.reduce((sum, x) => sum + x.quantity, 0); }
function updateAuthButtons() {
  $("loginOpen").classList.toggle("hidden", !!token);
  $("registerOpen").classList.toggle("hidden", !!token);
  $("logoutBtn").classList.toggle("hidden", !token);
}
async function loadProducts() {
  const params = new URLSearchParams();
  if ($("category").value) params.set("category", $("category").value);
  if ($("search").value.trim()) params.set("search", $("search").value.trim());
  try {
    const res = await fetch(`${API}/products?${params}`);
    products = await res.json();
    renderProducts();
  } catch { message("Could not connect to the server. Please try again."); }
}
function renderProducts() {
  $("productGrid").innerHTML = products.length ? products.map(p => `
    <article class="product">
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" onerror="this.src='https://placehold.co/600x400?text=Product'">
      <div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description)}</p>
      <div class="price">${money(p.price)}</div><small>${p.stock} in stock</small>
      <button class="details-btn" onclick="showDetails('${p._id}')">View details</button><button onclick="addToCart('${p._id}')">Add to cart</button></div>
    </article>`).join("") : "<p>No products found.</p>";
}
function escapeHtml(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c])); }
function addToCart(id) {
  const p = products.find(x => x._id === id); if (!p) return;
  const existing = cart.find(x => x.productId === id);
  if (existing) existing.quantity++; else cart.push({ productId: id, name: p.name, price: p.price, quantity: 1 });
  saveCart(); message(`${p.name} added to your cart.`);
}

async function showDetails(id) {
  try {
    const res = await fetch(`${API}/products/${id}`);
    const p = await res.json();
    if (!res.ok) throw new Error(p.message || "Could not load product.");
    $("productDetails").innerHTML = `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" style="width:100%;height:210px;object-fit:cover;border-radius:10px"><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description)}</p><h3>${money(p.price)}</h3><p>Category: ${escapeHtml(p.category)} · Available stock: ${p.stock}</p><button class="primary" onclick="addToCart('${p._id}'); document.getElementById('detailsModal').classList.add('hidden')">Add to cart</button>`;
    $("detailsModal").classList.remove("hidden");
  } catch (err) { message(err.message); }
}

function renderCart() {
  $("cartItems").innerHTML = cart.length ? cart.map(x => `<div class="cart-row"><span><b>${escapeHtml(x.name)}</b><br>${money(x.price)} × ${x.quantity}</span><span><button onclick="changeQty('${x.productId}',-1)">−</button> <button onclick="changeQty('${x.productId}',1)">+</button> <button onclick="removeItem('${x.productId}')">Remove</button></span></div>`).join("") : "<p>Your cart is empty.</p>";
  $("cartTotal").textContent = "Total: " + money(cart.reduce((s,x) => s + x.price*x.quantity, 0));
}
function changeQty(id, delta) { const item = cart.find(x => x.productId === id); if (!item) return; item.quantity += delta; if (item.quantity < 1) cart = cart.filter(x => x.productId !== id); saveCart(); renderCart(); }
function removeItem(id) { cart = cart.filter(x => x.productId !== id); saveCart(); renderCart(); }
function openAuth(mode) {
  authMode = mode; $("authTitle").textContent = mode === "login" ? "Login" : "Create account";
  $("authSubmit").textContent = mode === "login" ? "Login" : "Register";
  $("authName").classList.toggle("hidden", mode === "login"); $("authName").required = mode === "register";
  $("authMessage").textContent = ""; $("authForm").reset(); $("authModal").classList.remove("hidden");
}
$("authForm").addEventListener("submit", async e => {
  e.preventDefault();
  const body = { email: $("authEmail").value, password: $("authPassword").value };
  if (authMode === "register") body.name = $("authName").value;
  try {
    const res = await fetch(`${API}/auth/${authMode}`, { method:"POST", headers:headers(), body:JSON.stringify(body) });
    const data = await res.json(); if (!res.ok) throw new Error(data.message);
    if (authMode === "login") { token = data.token; localStorage.setItem("shopToken", token); updateAuthButtons(); }
    $("authMessage").textContent = data.message || "Logged in successfully.";
    if (authMode === "login") setTimeout(() => $("authModal").classList.add("hidden"), 700);
  } catch(err) { $("authMessage").textContent = err.message; }
});
$("checkoutBtn").addEventListener("click", async () => {
  $("cartMessage").textContent = "";
  if (!token) { $("cartMessage").textContent = "Please log in before placing an order."; return; }
  if (!cart.length) { $("cartMessage").textContent = "Your cart is empty."; return; }
  const deliveryAddress = $("deliveryAddress").value.trim();
  if (!deliveryAddress) { $("cartMessage").textContent = "Please enter your delivery address."; return; }
  try {
    const res = await fetch(`${API}/orders`, { method:"POST", headers:headers(), body:JSON.stringify({ items:cart.map(x => ({ productId:x.productId, quantity:x.quantity })), deliveryAddress }) });
    const data = await res.json(); if (!res.ok) throw new Error(data.message);
    cart = []; saveCart(); renderCart(); $("deliveryAddress").value = "";
    $("cartMessage").textContent = `Order placed! Order ID: ${data.order._id}`;
    loadProducts();
  } catch(err) { $("cartMessage").textContent = err.message; }
});
$("loginOpen").onclick = () => openAuth("login");
$("registerOpen").onclick = () => openAuth("register");
$("cartOpen").onclick = () => { renderCart(); $("cartModal").classList.remove("hidden"); };
$("logoutBtn").onclick = () => { token=""; localStorage.removeItem("shopToken"); updateAuthButtons(); message("You have logged out."); };
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => $(b.dataset.close).classList.add("hidden"));
$("category").onchange = loadProducts;
let searchTimer; $("search").oninput = () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadProducts, 250); };
updateAuthButtons(); updateCartCount(); loadProducts();
