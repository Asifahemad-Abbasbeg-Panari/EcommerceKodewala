/* =========================================================
   Sales Savvy — API Layer
   Fetch API wrapper for the Spring Boot REST backend.
   Endpoints (only these are used):
     POST   /api/users/signup
     POST   /api/users/login
     GET    /api/products
     GET    /api/products/{id}
     POST   /api/cart
     GET    /api/cart
     DELETE /api/cart/{id}
     POST   /api/orders
     GET    /api/orders
   ========================================================= */

const API = (() => {
  // Base URL — same origin by default. Override with window.API_BASE if needed.
  const BASE = (typeof window !== "undefined" && window.API_BASE) || "";

  /** Read JWT + user from localStorage */
  function getToken() {
    return localStorage.getItem("ss_token") || null;
  }
  function getUser() {
    try { return JSON.parse(localStorage.getItem("ss_user") || "null"); }
    catch { return null; }
  }
  function setAuth(token, user) {
    localStorage.setItem("ss_token", token);
    localStorage.setItem("ss_user", JSON.stringify(user));
  }
  function clearAuth() {
    localStorage.removeItem("ss_token");
    localStorage.removeItem("ss_user");
  }
  function isLoggedIn() { return !!getToken(); }

  /** Build headers, attaching JWT when present */
  function headers(json = true) {
    const h = {};
    if (json) h["Content-Type"] = "application/json";
    const t = getToken();
    if (t) h["Authorization"] = `Bearer ${t}`;
    return h;
  }

  /** Core fetch with timeout + normalized error */
  async function request(path, { method = "GET", body, auth = true } = {}) {
    const url = `${BASE}${path}`;
    const opts = { method, headers: headers(true) };
    if (auth === false) delete opts.headers["Authorization"];
    if (body !== undefined) opts.body = JSON.stringify(body);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    opts.signal = controller.signal;

    try {
      const res = await fetch(url, opts);
      clearTimeout(timer);

      const isJson = res.headers.get("content-type")?.includes("application/json");
      const data = isJson ? await res.json() : await res.text();

      if (!res.ok) {
        const msg = (data && data.message) ? data.message
                  : (typeof data === "string" && data) ? data
                  : `Request failed (${res.status})`;
        const err = new Error(msg);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    } catch (e) {
      clearTimeout(timer);
      if (e.name === "AbortError") throw new Error("Request timed out. Please try again.");
      throw e;
    }
  }

  /* ---------- Auth ---------- */
  async function signup(payload) {
    // payload: { name, email, password, ... }
    const data = await request("/api/users/signup", { method: "POST", body: payload, auth: false });
    // Expected: { token, user } or { id, email, ... } — normalize
    if (data.token) setAuth(data.token, data.user || { name: payload.name, email: payload.email });
    return data;
  }

  async function login(payload) {
    // payload: { email, password }
    const data = await request("/api/users/login", { method: "POST", body: payload, auth: false });
    if (data.token) setAuth(data.token, data.user || { email: payload.email });
    return data;
  }

  function logout() { clearAuth(); }

  /* ---------- Products ---------- */
  async function getProducts(params = {}) {
    // Optional query: ?category=...&search=...&sort=...
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v != null && v !== "") qs.append(k, v); });
    const q = qs.toString();
    return request(`/api/products${q ? `?${q}` : ""}`, { auth: false });
  }

  async function getProduct(id) {
    return request(`/api/products/${id}`, { auth: false });
  }

  /* ---------- Cart ---------- */
  async function getCart(userId) {
      return request(`/api/cart/${userId}`, { auth: true });
  }

  async function addToCart(payload) {
    // payload: { productId, quantity, ... }
    return request("/api/cart", { method: "POST", body: payload, auth: true });
  }

  async function removeFromCart(id) {
    return request(`/api/cart/${id}`, { method: "DELETE", auth: true });
  }

  /* ---------- Orders ---------- */
  async function getOrders() {
    return request("/api/orders", { auth: true });
  }

  async function placeOrder(payload) {
    // payload: { items, shippingAddress, paymentMethod, total }
    return request("/api/orders", { method: "POST", body: payload, auth: true });
  }

  /* ---------- Public API ---------- */
  return {
    // auth
    signup, login, logout,
    getToken, getUser, isLoggedIn, setAuth,
    // products
    getProducts, getProduct,
    // cart
    getCart, addToCart, removeFromCart,
    // orders
    getOrders, placeOrder,
    // generic
    request,
  };
})();

// Expose globally
window.API = API;
