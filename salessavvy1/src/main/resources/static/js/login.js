/* ===== Login page logic ===== */
(async function () {
  // If already logged in, redirect to home
  if (API.isLoggedIn()) { window.location.href = "home.html"; return; }

  App.init({ skipFooter: false });

  const form = document.getElementById("login-form");
  const pwToggle = document.getElementById("pw-toggle");
  const pwInput = document.getElementById("password");
  const submitBtn = document.getElementById("login-submit");
  const errBox = document.getElementById("login-error");

  pwToggle?.addEventListener("click", () => {
    const show = pwInput.type === "password";
    pwInput.type = show ? "text" : "password";
    pwToggle.setAttribute("data-lucide", show ? "eye-off" : "eye");
    if (window.lucide) lucide.createIcons();
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox?.classList.add("hidden");
    const email = document.getElementById("email").value.trim();
    const password = pwInput.value;

    if (!email || !password) { App.toast("Please fill in all fields.", "error"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { App.toast("Enter a valid email.", "error"); return; }

    submitBtn.disabled = true;
    const original = submitBtn.innerHTML;
    submitBtn.innerHTML = `<span class="loader-ring" style="width:18px;height:18px;border-width:2px"></span> Signing in…`;

    try {
      const data = await API.login({ email, password });
      App.toast("Welcome back!", "success");
      setTimeout(() => { window.location.href = "home.html"; }, 700);
    } catch (err) {
      App.toast(err.message || "Login failed. Check your credentials.", "error");
      errBox?.classList.remove("hidden");
      if (errBox) errBox.textContent = err.message || "Login failed. Please try again.";
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
})();
