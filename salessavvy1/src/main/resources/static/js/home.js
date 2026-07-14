/* ===== Home page logic — dynamic products + categories ===== */
(async function () {
  App.init({ landing: false, page: "home.html" });

  const featuredGrid = document.getElementById("featured-grid");
  const newGrid = document.getElementById("new-grid");
  const catGrid = document.getElementById("cat-grid");

  // Render skeleton first
  if (featuredGrid) featuredGrid.innerHTML = App.skeletonCards(8);
  if (newGrid) newGrid.innerHTML = App.skeletonCards(4);

  // Categories (static labels — products come from API)
  const CATEGORIES = [
    { name: "Electronics", img: "https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "electronics" },
    { name: "Fashion", img: "https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "fashion" },
    { name: "Footwear", img: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "footwear" },
    { name: "Home", img: "https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "home" },
    { name: "Watches", img: "https://images.pexels.com/photos/277390/pexels-photo-277390.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "watches" },
    { name: "Audio", img: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=600", slug: "audio" },
  ];

  if (catGrid) {
    catGrid.innerHTML = CATEGORIES.map(c => `
      <a class="cat-tile reveal" href="products.html?category=${c.slug}">
        <img src="${c.img}" alt="${c.name}" loading="lazy">
        <span>${c.name}</span>
      </a>`).join("");
    App.initReveal();
    App.refreshIcons();
  }

  // Load products
  try {
    const products = await API.getProducts();
    const list = Array.isArray(products) ? products : (products.products || products.content || []);

    if (featuredGrid) {
      const featured = list.slice(0, 8);
      featuredGrid.innerHTML = featured.length
        ? featured.map(App.productCard).join("")
        : emptyState("No products available yet.");
      App.initReveal();
    }
    if (newGrid) {
      const latest = list.slice(-4).reverse();
      newGrid.innerHTML = latest.length
        ? latest.map(App.productCard).join("")
        : emptyState("New arrivals coming soon.");
      App.initReveal();
    }
    App.refreshIcons();
  } catch (err) {
    if (featuredGrid) featuredGrid.innerHTML = emptyState("Could not load products. Please try again later.", true);
    if (newGrid) newGrid.innerHTML = "";
    App.toast("Failed to load products.", "error");
  }

  function emptyState(msg, retry = false) {
    return `<div class="empty-state" style="grid-column:1/-1">
      <i data-lucide="package-x"></i>
      <h3>Nothing here yet</h3>
      <p>${msg}</p>
      ${retry ? `<button class="btn btn-ghost mt-4" onclick="location.reload()"><i data-lucide="refresh-cw" style="width:16px;height:16px"></i> Retry</button>` : ""}
    </div>`;
  }
})();
