/* =========================================================
   Sales Savvy — Shared App Layer
   Navbar, footer, toast, modal, skeleton, theme, reveal,
   cart/wishlist counts, auth guard, helpers.
   Loaded on every page. Depends on api.js.
   ========================================================= */

const App = (() => {

  /* ---------- Helpers ---------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function formatPrice(n) {
    const num = Number(n || 0);
    return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
  }

  function getParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  function debounce(fn, ms = 300) {
    let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  }

  /* ---------- Local cart/wishlist fallback ----------
     The Spring backend stores cart server-side for logged-in users.
     For guests we keep a local mirror so the UI is always functional
     and can be synced on login. Wishlist is always local. */
  const localCart = {
    get() { try { return JSON.parse(localStorage.getItem("ss_cart") || "[]"); } catch { return []; } },
    set(items) { localStorage.setItem("ss_cart", JSON.stringify(items)); updateBadges(); },
    add(product, qty = 1) {
      const items = this.get();
      const found = items.find(i => i.productId === product.id);
      if (found) found.quantity += qty;
      else items.push({ productId: product.id, quantity: qty, product });
      this.set(items);
    },
    remove(id) { this.set(this.get().filter(i => i.productId !== id && i.id !== id)); },
    count() { return this.get().reduce((s, i) => s + (i.quantity || 1), 0); },
    clear() { localStorage.removeItem("ss_cart"); updateBadges(); },
  };

  const wishlist = {
    get() { try { return JSON.parse(localStorage.getItem("ss_wishlist") || "[]"); } catch { return []; } },
    set(ids) { localStorage.setItem("ss_wishlist", JSON.stringify(ids)); updateBadges(); },
    has(id) { return this.get().includes(id); },
    toggle(id) {
      const ids = this.get();
      const i = ids.indexOf(id);
      if (i > -1) { ids.splice(i, 1); this.set(ids); return false; }
      ids.push(id); this.set(ids); return true;
    },
    count() { return this.get().length; },
  };

  /* ---------- Badge updates ---------- */
  function updateBadges() {
    const cartBadge = $(".nav-badge.cart-badge");
    const wishBadge = $(".nav-badge.wish-badge");
    const cc = localCart.count();
    const wc = wishlist.count();
    if (cartBadge) { cartBadge.textContent = cc; cartBadge.style.display = cc ? "grid" : "none"; }
    if (wishBadge) { wishBadge.textContent = wc; wishBadge.style.display = wc ? "grid" : "none"; }
  }

  /* ---------- Toast ---------- */
  function toast(message, type = "info", ms = 3200) {
    let wrap = $(".toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toast-wrap"; document.body.appendChild(wrap); }
    const icons = { success: "check-circle", error: "alert-circle", info: "info" };
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<i data-lucide="${icons[type] || "info"}"></i><span>${message}</span>`;
    wrap.appendChild(el);
    if (window.lucide) lucide.createIcons();
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 320);
    }, ms);
  }

  /* ---------- Modal ---------- */
  function modal({ title, body, actions = [] }) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    const actionHtml = actions.map((a, i) =>
      `<button class="btn ${a.class || "btn-primary"}" data-act="${i}">${a.label}</button>`
    ).join("");
    backdrop.innerHTML = `
      <div class="modal">
        <div class="modal-head">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" aria-label="Close"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body">${body}</div>
        ${actions.length ? `<div class="flex gap-3 mt-6">${actionHtml}</div>` : ""}
      </div>`;
    document.body.appendChild(backdrop);
    if (window.lucide) lucide.createIcons();
    requestAnimationFrame(() => backdrop.classList.add("open"));

    const close = () => { backdrop.classList.remove("open"); setTimeout(() => backdrop.remove(), 400); };
    backdrop.querySelector(".modal-close").onclick = close;
    backdrop.addEventListener("click", e => { if (e.target === backdrop) close(); });
    actions.forEach((a, i) => {
      const btn = backdrop.querySelector(`[data-act="${i}"]`);
      if (btn) btn.onclick = () => { const r = a.onClick?.(close); if (r === false) return; close(); };
    });
    return { close, el: backdrop };
  }

  /* ---------- Auth guard ---------- */
  function requireAuth(redirect = "login.html") {
    if (!API.isLoggedIn()) {
      toast("Please sign in to continue.", "info");
      setTimeout(() => (window.location.href = redirect), 900);
      return false;
    }
    return true;
  }

  /* ---------- Navbar + Footer injection ---------- */
  const NAV_LINKS = [
    { href: "home.html", label: "Home" },
    { href: "products.html", label: "Shop" },
    { href: "about.html", label: "About" },
    { href: "contact.html", label: "Contact" },
  ];

  function activeNav(href) {
    return NAV_LINKS.some(l => l.href === href) ? "active" : "";
  }

  function injectNavbar(opts = {}) {
    const isLanding = opts.landing;
    const page = opts.page || "";
    const user = API.getUser();
    const linksHtml = NAV_LINKS.map(l =>
      `<a class="nav-link ${l.href === page ? "active" : ""}" href="${l.href}">${l.label}</a>`
    ).join("");

    const mount = $("#nav-mount") || document.body;
    const nav = document.createElement("header");
    nav.className = `navbar ${isLanding ? "landing-nav" : ""}`;
    nav.innerHTML = `
      <div class="container">
        <a class="brand" href="${isLanding ? "#top" : "index.html"}">
          <span class="brand-mark">S</span> Sales<span> Savvy</span>
        </a>
        <nav class="nav-links">${linksHtml}</nav>
        <div class="nav-spacer"></div>
        <div class="nav-search">
          <i data-lucide="search" class="search-icon"></i>
          <input type="search" id="nav-search-input" placeholder="Search products…" aria-label="Search" />
        </div>
        <div class="nav-actions">
          <a class="nav-icon-btn" href="wishlist.html" aria-label="Wishlist">
            <i data-lucide="heart"></i>
            <span class="nav-badge wish-badge" style="display:none">0</span>
          </a>
          <a class="nav-icon-btn" href="cart.html" aria-label="Cart">
            <i data-lucide="shopping-bag"></i>
            <span class="nav-badge cart-badge" style="display:none">0</span>
          </a>
          ${user
            ? `<a class="nav-icon-btn" href="profile.html" aria-label="Profile"><i data-lucide="user"></i></a>`
            : `<a class="btn btn-ghost btn-sm" href="login.html">Sign in</a>`}
          <button class="nav-toggle" id="nav-toggle" aria-label="Menu"><i data-lucide="menu"></i></button>
        </div>
      </div>`;
    mount.prepend(nav);

    // Mobile menu
    const drawer = document.createElement("div");
    drawer.className = "mobile-menu";
    drawer.innerHTML = `
      <div class="mobile-search">
        <i data-lucide="search" class="search-icon"></i>
        <input type="search" id="mobile-search-input" placeholder="Search products…" />
      </div>
      <a class="nav-link" href="home.html">Home</a>
      <a class="nav-link" href="products.html">Shop</a>
      <a class="nav-link" href="wishlist.html">Wishlist</a>
      <a class="nav-link" href="cart.html">Cart</a>
      <a class="nav-link" href="orders.html">Orders</a>
      <a class="nav-link" href="profile.html">Profile</a>
      <a class="nav-link" href="about.html">About</a>
      <a class="nav-link" href="contact.html">Contact</a>
      ${user ? "" : `<a class="nav-link" href="login.html">Sign in</a>`}`;
    nav.after(drawer);

    if (window.lucide) lucide.createIcons();

    // Scroll behaviour
    const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

    // Toggle
    const toggle = $("#nav-toggle");
    toggle?.addEventListener("click", () => drawer.classList.toggle("open"));
    drawer.querySelectorAll("a").forEach(a => a.addEventListener("click", () => drawer.classList.remove("open")));

    // Search wiring
    const goSearch = (val) => { if (val && val.trim()) window.location.href = `products.html?search=${encodeURIComponent(val.trim())}`; };
    $("#nav-search-input")?.addEventListener("keydown", e => { if (e.key === "Enter") goSearch(e.target.value); });
    $("#mobile-search-input")?.addEventListener("keydown", e => { if (e.key === "Enter") goSearch(e.target.value); });

    updateBadges();
  }

  function injectFooter() {
    const year = new Date().getFullYear();
    const f = document.createElement("footer");
    f.className = "footer";
    f.innerHTML = `
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            <a class="brand" href="index.html"><span class="brand-mark">S</span> Sales<span> Savvy</span></a>
            <p>The premium marketplace for those who demand excellence. Curated products, effortless checkout, luxury delivered.</p>
            <div class="footer-social">
              <a href="#" aria-label="Instagram"><i data-lucide="instagram"></i></a>
              <a href="#" aria-label="Twitter"><i data-lucide="twitter"></i></a>
              <a href="#" aria-label="YouTube"><i data-lucide="youtube"></i></a>
              <a href="#" aria-label="Github"><i data-lucide="github"></i></a>
            </div>
          </div>
          <div class="footer-col">
            <h5>Shop</h5>
            <a href="products.html">All Products</a>
            <a href="products.html?category=electronics">Electronics</a>
            <a href="products.html?category=fashion">Fashion</a>
            <a href="products.html?category=home">Home</a>
          </div>
          <div class="footer-col">
            <h5>Company</h5>
            <a href="about.html">About Us</a>
            <a href="contact.html">Contact</a>
            <a href="orders.html">Track Order</a>
            <a href="home.html">Careers</a>
          </div>
          <div class="footer-col">
            <h5>Account</h5>
            <a href="login.html">Sign In</a>
            <a href="signup.html">Create Account</a>
            <a href="profile.html">My Profile</a>
            <a href="wishlist.html">Wishlist</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} Sales Savvy. All rights reserved.</span>
          <span>Crafted with precision · Premium Black & White</span>
        </div>
      </div>`;
    document.body.appendChild(f);
    if (window.lucide) lucide.createIcons();
  }

  /* ---------- Page loader ---------- */
  function hideLoader() {
    const loader = $(".page-loader");
    if (loader) { loader.classList.add("hidden"); setTimeout(() => loader.remove(), 600); }
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (!els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Lucide icons safe init ---------- */
  function refreshIcons() {
    if (window.lucide) lucide.createIcons();
  }

  /* ---------- Skeletons ---------- */
  function skeletonCards(n = 8) {
    return Array.from({ length: n }).map(() => `
      <div class="skeleton-card skeleton">
        <div class="sk-media"></div>
        <div class="sk-line"></div>
        <div class="sk-line short"></div>
      </div>`).join("");
  }

  /* ---------- Product card template ---------- */
  function productCard(p) {
    const id = p.id ?? p.productId;
    const img = p.imageUrl || p.image || p.images?.[0] || "";
    const title = p.name || p.title || "Untitled";
    const cat = p.category || "Product";
    const price = p.price ?? 0;
    const oldPrice = p.oldPrice || p.mrp || p.compareAtPrice;
    const onSale = oldPrice && Number(oldPrice) > Number(price);
    const wished = wishlist.has(id);
    return `
      <article class="product-card reveal" data-id="${id}">
        <a href="product-details.html?id=${id}" class="card-media">
          ${img ? `<img src="${img}" alt="${escapeHtml(title)}" loading="lazy" onerror="this.style.display='none'">` : ""}
          ${onSale ? `<span class="card-badge sale">Sale</span>` : `<span class="card-badge">${escapeHtml(cat)}</span>`}
        </a>
        <button class="wishlist-btn ${wished ? "active" : ""}" data-wish="${id}" aria-label="Wishlist">
          <i data-lucide="heart"></i>
        </button>
        <div class="card-body">
          <span class="card-cat">${escapeHtml(cat)}</span>
          <a href="product-details.html?id=${id}" class="card-title">${escapeHtml(title)}</a>
          <div class="card-price">
            <span class="price">${formatPrice(price)}</span>
            ${onSale ? `<span class="old-price">${formatPrice(oldPrice)}</span>` : ""}
          </div>
        </div>
        <div class="quick-actions">
          <button class="btn btn-primary btn-sm" data-add="${id}"><i data-lucide="shopping-bag" style="width:16px;height:16px"></i> Add</button>
          <a class="btn btn-ghost btn-sm" href="product-details.html?id=${id}"><i data-lucide="eye" style="width:16px;height:16px"></i> View</a>
        </div>
      </article>`;
  }

  function escapeHtml(s = "") {
    return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }

  /* ---------- Card interactions (event delegation) ---------- */
  function bindCardEvents(container = document) {
    container.addEventListener("click", async (e) => {
      const wish = e.target.closest("[data-wish]");
      if (wish) {
        e.preventDefault();
        const id = Number(wish.dataset.wish) || wish.dataset.wish;
        const on = wishlist.toggle(id);
        wish.classList.toggle("active", on);
        const icon = wish.querySelector("i");
        if (icon) icon.setAttribute("fill", on ? "currentColor" : "none");
        toast(on ? "Added to wishlist" : "Removed from wishlist", on ? "success" : "info", 1800);
        updateBadges();
        return;
      }
      const add = e.target.closest("[data-add]");
      if (add) {
        e.preventDefault();
        const id = Number(add.dataset.add) || add.dataset.add;
        add.disabled = true;
        try {
          if (API.isLoggedIn()) {
            await API.addToCart({ productId: id, quantity: 1 });
          } else {
            // Fetch product then store locally
            const p = await API.getProduct(id);
            localCart.add(p, 1);
          }
          toast("Added to cart", "success", 1800);
        } catch (err) {
          // Fallback to local cart on network error
          try { const p = await API.getProduct(id); localCart.add(p, 1); toast("Added to cart", "success", 1800); }
          catch { toast(err.message || "Could not add to cart", "error"); }
        } finally {
          add.disabled = false;
          updateBadges();
        }
      }
    });
  }

  /* ---------- Theme toggle (persisted) ---------- */
  function initTheme() {
    const saved = localStorage.getItem("ss_theme");
    if (saved === "light") document.documentElement.setAttribute("data-theme", "light");
  }
  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "light" ? "dark" : "light";
    if (next === "dark") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem("ss_theme", next);
  }

  /* ---------- Boot ---------- */
  function init(opts = {}) {
    initTheme();
    if (!opts.skipNav) injectNavbar(opts);
    if (!opts.skipFooter) injectFooter();
    initReveal();
    bindCardEvents(document);
    refreshIcons();
    // Hide loader once everything is wired
    if (document.readyState === "complete") hideLoader();
    else window.addEventListener("load", hideLoader);
  }

  return {
    // helpers
    $, $$, formatPrice, getParam, debounce, escapeHtml,
    // state
    localCart, wishlist, updateBadges,
    // ui
    toast, modal, hideLoader, refreshIcons, initReveal, initTheme, toggleTheme,
    skeletonCards, productCard,
    // nav/footer
    injectNavbar, injectFooter,
    // auth
    requireAuth,
    // boot
    init,
  };
})();

window.App = App;
