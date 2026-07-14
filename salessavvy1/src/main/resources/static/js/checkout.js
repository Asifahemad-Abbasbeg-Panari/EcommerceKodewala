/* ===== Checkout page logic ===== */
(async function () {
  if (!App.requireAuth("login.html")) return;
  App.init({ page: "checkout.html" });

  const form = document.getElementById("checkout-form");
  const osItems = document.getElementById("os-items");
  const osSubtotal = document.getElementById("os-subtotal");
  const osShipping = document.getElementById("os-shipping");
  const osTax = document.getElementById("os-tax");
  const osTotal = document.getElementById("os-total");
  const placeBtn = document.getElementById("place-order");
  const emptyWrap = document.getElementById("checkout-empty");

  let items = [];

  // Load snapshot from cart page, else fetch cart
  try {
    const snap = JSON.parse(localStorage.getItem("ss_checkout") || "[]");
    if (snap.length) {
      items = snap;
    } else {
      const data = await API.getCart();
      const raw = Array.isArray(data) ? data : (data.items || data.cartItems || []);
      items = raw.map(it => {
        const p = it.product || {};
        return {
          productId: it.productId ?? p.id,
          quantity: it.quantity || 1,
          name: it.name || p.name || p.title || "Product",
          price: Number(it.price ?? p.price ?? 0),
          imageUrl: it.imageUrl || p.imageUrl || p.image || "",
        };
      });
    }
  } catch (err) {
    items = [];
  }

  if (!items.length) {
    form?.classList.add("hidden");
    emptyWrap?.classList.remove("hidden");
    App.refreshIcons();
  } else {
    renderSummary();
  }

  // Prefill profile if available
  try {
    const user = API.getUser();
    if (user) {
      if (document.getElementById("email")) document.getElementById("email").value = user.email || "";
      if (document.getElementById("name")) document.getElementById("name").value = user.name || "";
    }
  } catch {}

  function renderSummary() {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal < 5000 ? 99 : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + shipping + tax;

    osItems.innerHTML = items.map(i => `
      <div class="os-item">
        <div class="os-img"><img src="${i.imageUrl}" alt="" onerror="this.style.opacity=0"></div>
        <div>
          <div class="os-title">${App.escapeHtml(i.name)}</div>
          <div class="os-qty">Qty ${i.quantity}</div>
        </div>
        <div class="os-price">${App.formatPrice(i.price * i.quantity)}</div>
      </div>`).join("");

    osSubtotal.textContent = App.formatPrice(subtotal);
    osShipping.textContent = shipping ? App.formatPrice(shipping) : "Free";
    osTax.textContent = App.formatPrice(tax);
    osTotal.textContent = App.formatPrice(total);

    App.refreshIcons();
    return { subtotal, shipping, tax, total };
  }

  // Payment method selection
  document.querySelectorAll(".pay-opt").forEach(opt => {
    opt.addEventListener("click", () => {
      document.querySelectorAll(".pay-opt").forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
      opt.querySelector("input").checked = true;
    });
  });

  // Place order
  placeBtn?.addEventListener("click", async (e) => {
    e.preventDefault();
    if (!items.length) { App.toast("Cart is empty.", "info"); return; }

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const city = document.getElementById("city").value.trim();
    const state = document.getElementById("state").value.trim();
    const pincode = document.getElementById("pincode").value.trim();
    const paymentMethod = document.querySelector(".pay-opt input:checked")?.value || "cod";

    // Validate
    const required = { name, email, phone, address, city, state, pincode };
    const missing = Object.entries(required).filter(([k, v]) => !v).map(([k]) => k);
    if (missing.length) { App.toast(`Please fill: ${missing.join(", ")}`, "error"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { App.toast("Invalid email.", "error"); return; }
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ""))) { App.toast("Enter a valid 10-digit phone.", "error"); return; }
    if (!/^\d{4,6}$/.test(pincode)) { App.toast("Enter a valid pincode.", "error"); return; }

    const totals = renderSummary();
    const payload = {
      items: items.map(i => ({ productId: i.productId, quantity: i.quantity, price: i.price })),
      shippingAddress: { name, email, phone, address, city, state, pincode },
      paymentMethod,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
    };

    placeBtn.disabled = true;
    const original = placeBtn.innerHTML;
    placeBtn.innerHTML = `<span class="loader-ring" style="width:18px;height:18px;border-width:2px"></span> Placing order…`;

    try {
      await API.placeOrder(payload);
      localStorage.removeItem("ss_checkout");
      App.localCart.clear();
      App.toast("Order placed successfully!", "success");
      App.modal({
        title: "Order Confirmed",
        body: `<div style="text-align:center;padding:8px 0">
            <div style="width:64px;height:64px;border-radius:50%;background:rgba(34,197,94,0.15);display:grid;place-items:center;margin:0 auto 16px">
              <i data-lucide="check" style="width:32px;height:32px;color:var(--success)"></i>
            </div>
            <p style="color:var(--text-secondary)">Thank you for your order. A confirmation has been sent to ${App.escapeHtml(email)}.</p>
          </div>`,
        actions: [{ label: "View Orders", class: "btn-primary btn-block", onClick: () => { window.location.href = "orders.html"; } }],
      });
      App.refreshIcons();
    } catch (err) {
      App.toast(err.message || "Could not place order. Please try again.", "error");
      placeBtn.disabled = false;
      placeBtn.innerHTML = original;
    }
  });
})();
