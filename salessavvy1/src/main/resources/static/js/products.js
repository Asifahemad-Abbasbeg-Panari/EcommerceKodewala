/* ===== Products listing — search, filter, sort, paginate ===== */
(async function () {
  App.init({ page: "products.html" });

  const grid = document.getElementById("products-grid");
  const countEl = document.getElementById("result-count");
  const sortSel = document.getElementById("sort");
  const searchInput = document.getElementById("page-search");
  const chipsWrap = document.getElementById("cat-chips");
  const filterToggle = document.getElementById("filter-toggle");
  const sidebar = document.getElementById("filter-sidebar");
  const priceRange = document.getElementById("price-range");
  const priceVal = document.getElementById("price-val");
  const applyFilters = document.getElementById("apply-filters");
  const clearFilters = document.getElementById("clear-filters");

  const state = {
    all: [],
    search: App.getParam("search") || "",
    category: App.getParam("category") || "",
    sort: "featured",
    maxPrice: Infinity,
  };

  const CATEGORIES = ["Electronics", "Fashion", "Footwear", "Home", "Watches", "Audio", "Accessories", "Beauty"];

  // Category chips
  if (chipsWrap) {
    chipsWrap.innerHTML = `<button class="chip ${!state.category ? "active" : ""}" data-cat="">All</button>` +
      CATEGORIES.map(c => `<button class="chip ${state.category === c.toLowerCase() ? "active" : ""}" data-cat="${c.toLowerCase()}">${c}</button>`).join("");
    chipsWrap.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-cat]");
      if (!chip) return;
      state.category = chip.dataset.cat;
      chipsWrap.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === chip));
      // sync sidebar checkboxes
      document.querySelectorAll(".filter-cat").forEach(cb => { cb.checked = state.category === cb.value.toLowerCase(); });
      render();
    });
  }

  // Pre-fill search box
  if (searchInput) searchInput.value = state.search;
  searchInput?.addEventListener("input", App.debounce((e) => { state.search = e.target.value.trim(); render(); }, 250));

  sortSel?.addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  filterToggle?.addEventListener("click", () => sidebar?.classList.toggle("open"));

  priceRange?.addEventListener("input", () => {
    const v = Number(priceRange.value);
    state.maxPrice = v;
    if (priceVal) priceVal.textContent = v ? App.formatPrice(v) : "Any";
  });

  applyFilters?.addEventListener("click", render);
  clearFilters?.addEventListener("click", () => {
    state.category = ""; state.search = ""; state.maxPrice = Infinity; state.sort = "featured";
    if (searchInput) searchInput.value = "";
    if (sortSel) sortSel.value = "featured";
    if (priceRange) { priceRange.value = ""; priceVal.textContent = "Any"; }
    document.querySelectorAll(".filter-cat").forEach(cb => cb.checked = false);
    chipsWrap?.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", !c.dataset.cat));
    render();
  });

  // Sidebar category checkboxes
  document.querySelectorAll(".filter-cat").forEach(cb => {
    cb.checked = state.category === cb.value.toLowerCase();
    cb.addEventListener("change", () => {
      const checked = Array.from(document.querySelectorAll(".filter-cat:checked")).map(x => x.value.toLowerCase());
      state.category = checked.length === 1 ? checked[0] : (checked.length ? checked.join(",") : "");
      chipsWrap?.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.cat === state.category));
      render();
    });
  });

  // Initial skeleton
  grid.innerHTML = App.skeletonCards(12);

  // Load
  try {
    const data = await API.getProducts();
    state.all = Array.isArray(data) ? data : (data.products || data.content || []);
    render();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <i data-lucide="cloud-off"></i>
      <h3>Could not load products</h3>
      <p>${App.escapeHtml(err.message || "Please check your connection and try again.")}</p>
      <button class="btn btn-ghost mt-4" onclick="location.reload()"><i data-lucide="refresh-cw" style="width:16px;height:16px"></i> Retry</button>
    </div>`;
    App.refreshIcons();
  }

  function render() {
    let items = [...state.all];

    // Search
    if (state.search) {
      const q = state.search.toLowerCase();
      items = items.filter(p => (p.name || p.title || "").toLowerCase().includes(q) || (p.category || "").toLowerCase().includes(q));
    }
    // Category (supports comma list)
    if (state.category) {
      const cats = state.category.split(",").map(s => s.trim()).filter(Boolean);
      items = items.filter(p => cats.includes((p.category || "").toLowerCase()));
    }
    // Price
    if (state.maxPrice && state.maxPrice < Infinity) {
      items = items.filter(p => Number(p.price) <= state.maxPrice);
    }
    // Sort
    switch (state.sort) {
      case "price-asc": items.sort((a, b) => a.price - b.price); break;
      case "price-desc": items.sort((a, b) => b.price - a.price); break;
      case "name": items.sort((a, b) => (a.name || "").localeCompare(b.name || "")); break;
      case "newest": items.reverse(); break;
    }

    if (countEl) countEl.textContent = `${items.length} product${items.length !== 1 ? "s" : ""}`;

    if (!items.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <i data-lucide="search-x"></i>
        <h3>No products found</h3>
        <p>Try adjusting your search or filters to find what you're looking for.</p>
      </div>`;
      App.refreshIcons();
      return;
    }

    grid.innerHTML = items.map(App.productCard).join("");
    App.initReveal();
    App.refreshIcons();
  }
})();
