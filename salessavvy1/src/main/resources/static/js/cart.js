/* ===== Cart page logic ===== */
(async function () {
  if (!App.requireAuth("login.html")) return;
  App.init({ page: "cart.html" });

  const list = document.getElementById("cart-list");
  const summaryCount = document.getElementById("summary-count");
  const subtotalEl = document.getElementById("subtotal");
  const shippingEl = document.getElementById("shipping");
  const taxEl = document.getElementById("tax");
  const totalEl = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkout-btn");
  const emptyWrap = document.getElementById("cart-empty");

  let items = [];

  // Skeleton
  list.innerHTML = Array.from({ length: 3 }).map(() => `
    <div class="skeleton-card skeleton" style="height:120px"></div>`).join("");

  async function load() {
    try {
      const data = await API.getCart();
      // Normalize: API may return array or { items: [...] }
      items = Array.isArray(data) ? data : (data.items || data.cartItems || []);
      // Each item may carry nested product or flat fields
      items = items.map(normalizeItem);
      render();
      App.updateBadges();
    } catch (err) {
      // Fallback to local cart if API fails
      const local = App.localCart.get();
      if (local.length) {
        items = local.map(i => normalizeItem({ productId: i.productId, quantity: i.quantity, product: i.product, id: i.productId }));
        render();
      } else {
        list.innerHTML = "";
        showEmpty();
      }
      App.toast("Showing local cart.", "info", 2000);
    }
  }

  function normalizeItem(it) {
    const p = it.product || {};
    return {
      id: it.id ?? it.cartItemId ?? it.productId,
      productId: it.productId ?? p.id,
      quantity: it.quantity || 1,
      name: it.name || p.name || p.title || "Product",
      category: it.category || p.category || "",
      price: Number(it.price ?? p.price ?? 0),
      imageUrl: it.imageUrl || p.imageUrl || p.image || "",
    };
  }

  function totals() {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal > 0 && subtotal < 5000 ? 99 : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + shipping + tax;
    return { subtotal, shipping, tax, total };
  }

  function render() {
    if (!items.length) { showEmpty(); return; }
    emptyWrap?.classList.add("hidden");
    list.classList.remove("hidden");

    list.innerHTML = items.map(i => `
      <div class="cart-item" data-id="${i.id}">
        <a class="ci-img" href="product-details.html?id=${i.productId}"><img src="${i.imageUrl}" alt="${App.escapeHtml(i.name)}" onerror="this.style.opacity=0"></a>
        <div class="ci-info">
          <a href="product-details.html?id=${i.productId}" class="ci-title">${App.escapeHtml(i.name)}</a>
          <div class="ci-cat">${App.escapeHtml(i.category)}</div>
          <div class="ci-price">${App.formatPrice(i.price)}</div>
        </div>
        <div class="ci-actions">
          <div class="cart-qty">
            <button data-qty="dec" aria-label="Decrease"><i data-lucide="minus" style="width:14px;height:14px"></i></button>
            <span class="val">${i.quantity}</span>
            <button data-qty="inc" aria-label="Increase"><i data-lucide="plus" style="width:14px;height:14px"></i></button>
          </div>
          <button class="ci-remove" data-remove="${i.id}"><i data-lucide="trash-2" style="width:14px;height:14px"></i> Remove</button>
        </div>
      </div>`).join("");

    const t = totals();
    if (summaryCount) summaryCount.textContent = items.length;
    if (subtotalEl) subtotalEl.textContent = App.formatPrice(t.subtotal);
    if (shippingEl) shippingEl.textContent = t.shipping ? App.formatPrice(t.shipping) : "Free";
    if (taxEl) taxEl.textContent = App.formatPrice(t.tax);
    if (totalEl) totalEl.textContent = App.formatPrice(t.total);

    App.refreshIcons();
    bindRowEvents();
  }

  function showEmpty() {
    list.classList.add("hidden");
    emptyWrap?.classList.remove("hidden");
    const t = totals();
    if (totalEl) totalEl.textContent = App.formatPrice(0);
    if (subtotalEl) subtotalEl.textContent = App.formatPrice(0);
    App.refreshIcons();
  }

  function bindRowEvents() {
    list.querySelectorAll(".cart-item").forEach(row => {
      const id = row.dataset.id;
      row.addEventListener("click", async (e) => {
        const q = e.target.closest("[data-qty]");
        const rem = e.target.closest("[data-remove]");
        if (q) {
          const item = items.find(i => String(i.id) === id);
          if (!item) return;
          if (q.dataset.qty === "inc") item.quantity++;
          else { item.quantity = Math.max(1, item.quantity - 1); }
          // Optimistic UI update
          row.querySelector(".val").textContent = item.quantity;
          updateTotalsUI();
          try {
            if (API.isLoggedIn()) await API.addToCart({ productId: item.productId, quantity: item.quantity });
          } catch { /* ignore optimistic */ }
        }
        if (rem) {
          row.style.opacity = "0.5";
          try {
            if (API.isLoggedIn()) await API.removeFromCart(id);
            App.localCart.remove(id);
            items = items.filter(i => String(i.id) !== id);
            App.toast("Removed from cart", "info", 1800);
            render();
            App.updateBadges();
          } catch (err) {
            row.style.opacity = "1";
            App.toast("Could not remove item.", "error");
          }
        }
      });
    });
  }

  function updateTotalsUI() {
    const t = totals();
    if (subtotalEl) subtotalEl.textContent = App.formatPrice(t.subtotal);
    if (shippingEl) shippingEl.textContent = t.shipping ? App.formatPrice(t.shipping) : "Free";
    if (taxEl) taxEl.textContent = App.formatPrice(t.tax);
    if (totalEl) totalEl.textContent = App.formatPrice(t.total);
  }

  checkoutBtn?.addEventListener("click", () => {
    if (!items.length) { App.toast("Your cart is empty.", "info"); return; }
    // Persist a snapshot for checkout page
    localStorage.setItem("ss_checkout", JSON.stringify(items));
    window.location.href = "checkout.html";
  });

  load();
})();
