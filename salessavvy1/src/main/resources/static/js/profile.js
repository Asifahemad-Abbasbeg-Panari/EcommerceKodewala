/* ===== Profile + Orders + Wishlist page logic ===== */
async function initProfile() {
  if (!App.requireAuth("login.html")) return;
  App.init({ page: "profile.html" });

  const user = API.getUser() || {};
  const avatar = document.getElementById("p-avatar");
  const nameEl = document.getElementById("p-name");
  const emailEl = document.getElementById("p-email");
  const sinceEl = document.getElementById("p-since");
  const form = document.getElementById("profile-form");
  const statOrders = document.getElementById("stat-orders");
  const statWish = document.getElementById("stat-wish");
  const statSpent = document.getElementById("stat-spent");
  const logoutBtn = document.getElementById("logout-btn");

  if (avatar) avatar.textContent = (user.name || user.email || "U").charAt(0).toUpperCase();
  if (nameEl) nameEl.textContent = user.name || "Member";
  if (emailEl) emailEl.textContent = user.email || "—";
  if (sinceEl) sinceEl.textContent = user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long" }) : "Premium Member";

  // Prefill form
  if (form) {
    const nameInput = document.getElementById("pf-name");
    const emailInput = document.getElementById("pf-email");
    const phoneInput = document.getElementById("pf-phone");
    if (nameInput) nameInput.value = user.name || "";
    if (emailInput) emailInput.value = user.email || "";
    if (phoneInput) phoneInput.value = user.phone || "";
  }

  // Stats
  let orderCount = 0, totalSpent = 0;
  try {
    const orders = await API.getOrders();
    const list = Array.isArray(orders) ? orders : (orders.orders || orders.content || []);
    orderCount = list.length;
    totalSpent = list.reduce((s, o) => s + Number(o.total || o.totalAmount || 0), 0);
  } catch {}
  if (statOrders) statOrders.textContent = orderCount;
  if (statWish) statWish.textContent = App.wishlist.count();
  if (statSpent) statSpent.textContent = App.formatPrice(totalSpent);

  // Save profile (local only — backend profile endpoint out of scope)
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      ...user,
      name: document.getElementById("pf-name").value.trim(),
      email: document.getElementById("pf-email").value.trim(),
      phone: document.getElementById("pf-phone").value.trim(),
    };
    API.setAuth(API.getToken(), updated);
    if (avatar) avatar.textContent = (updated.name || "U").charAt(0).toUpperCase();
    if (nameEl) nameEl.textContent = updated.name;
    if (emailEl) emailEl.textContent = updated.email;
    App.toast("Profile updated.", "success");
  });

  logoutBtn?.addEventListener("click", () => {
    App.modal({
      title: "Sign out?",
      body: "<p style='color:var(--text-secondary)'>You'll need to sign in again to access your cart and orders.</p>",
      actions: [
        { label: "Cancel", class: "btn-ghost" },
        { label: "Sign out", class: "btn-primary", onClick: () => { API.logout(); window.location.href = "index.html"; } },
      ],
    });
  });
}

async function initOrders() {
  if (!App.requireAuth("login.html")) return;
  App.init({ page: "orders.html" });

  const wrap = document.getElementById("orders-list");
  wrap.innerHTML = Array.from({ length: 2 }).map(() => `
    <div class="skeleton-card skeleton" style="height:200px"></div>`).join("");

  try {
    const data = await API.getOrders();
    const orders = Array.isArray(data) ? data : (data.orders || data.content || []);
    if (!orders.length) {
      wrap.innerHTML = `<div class="empty-state">
        <i data-lucide="package"></i>
        <h3>No orders yet</h3>
        <p>When you place orders, they'll appear here.</p>
        <a class="btn btn-primary mt-4" href="products.html">Start Shopping</a>
      </div>`;
      App.refreshIcons();
      return;
    }
    wrap.innerHTML = orders.map(o => {
      const items = o.items || o.orderItems || [];
      const status = (o.status || "processing").toLowerCase();
      const date = o.orderDate || o.createdAt || o.date;
      return `
        <div class="order-card reveal">
          <div class="order-head">
            <div>
              <div class="order-id">Order #${o.id ?? o.orderId ?? "—"}</div>
              <div class="order-date">${date ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}</div>
            </div>
            <span class="order-status ${status}">${App.escapeHtml(status)}</span>
          </div>
          <div class="order-items">
            ${items.map(i => {
              const p = i.product || {};
              const img = i.imageUrl || p.imageUrl || p.image || "";
              return `<div class="order-item">
                <div class="oi-img"><img src="${img}" alt="" onerror="this.style.opacity=0"></div>
                <div>
                  <div class="oi-name">${App.escapeHtml(i.name || p.name || p.title || "Item")}</div>
                  <div class="oi-qty">Qty ${i.quantity || 1}</div>
                </div>
              </div>`;
            }).join("") || "<div class='oi-qty'>No items</div>"}
          </div>
          <div class="order-foot">
            <div class="order-total">${App.formatPrice(o.total || o.totalAmount || 0)} <span>· ${items.length} item${items.length !== 1 ? "s" : ""}</span></div>
            <a class="btn btn-ghost btn-sm" href="orders.html">View Details</a>
          </div>
        </div>`;
    }).join("");
    App.initReveal();
    App.refreshIcons();
  } catch (err) {
    wrap.innerHTML = `<div class="empty-state">
      <i data-lucide="cloud-off"></i>
      <h3>Could not load orders</h3>
      <p>${App.escapeHtml(err.message || "Please try again later.")}</p>
      <button class="btn btn-ghost mt-4" onclick="location.reload()"><i data-lucide="refresh-cw" style="width:16px;height:16px"></i> Retry</button>
    </div>`;
    App.refreshIcons();
  }
}

async function initWishlist() {
  App.init({ page: "wishlist.html" });
  const grid = document.getElementById("wishlist-grid");
  const ids = App.wishlist.get();
  if (!ids.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <i data-lucide="heart"></i>
      <h3>Your wishlist is empty</h3>
      <p>Tap the heart on any product to save it for later.</p>
      <a class="btn btn-primary mt-4" href="products.html">Browse Products</a>
    </div>`;
    App.refreshIcons();
    return;
  }

  grid.innerHTML = App.skeletonCards(ids.length);

  // Fetch each product
  const products = [];
  for (const id of ids) {
    try { const p = await API.getProduct(id); products.push(p); }
    catch { /* skip missing */ }
  }
  if (!products.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <i data-lucide="package-x"></i>
      <h3>Could not load wishlist items</h3>
      <p>Some products may no longer be available.</p>
    </div>`;
    App.refreshIcons();
    return;
  }
  grid.innerHTML = products.map(App.productCard).join("");
  App.initReveal();
  App.refreshIcons();
  App.updateBadges();
}

window.ProfileInit = { initProfile, initOrders, initWishlist };
