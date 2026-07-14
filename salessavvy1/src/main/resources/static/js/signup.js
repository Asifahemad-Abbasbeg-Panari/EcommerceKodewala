/* ===== Signup page logic ===== */
(async function () {
  if (API.isLoggedIn()) { window.location.href = "home.html"; return; }
  App.init({ skipFooter: false });

  const form = document.getElementById("signup-form");
  const pwInput = document.getElementById("password");
  const pwToggle = document.getElementById("pw-toggle");
  const pwStrength = document.getElementById("pw-strength-bar");
  const submitBtn = document.getElementById("signup-submit");
  const errBox = document.getElementById("signup-error");

  pwToggle?.addEventListener("click", () => {
    const show = pwInput.type === "password";
    pwInput.type = show ? "text" : "password";
    pwToggle.setAttribute("data-lucide", show ? "eye-off" : "eye");
    if (window.lucide) lucide.createIcons();
  });

  // Password strength
  pwInput?.addEventListener("input", () => {
    const v = pwInput.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const widths = ["0%", "25%", "50%", "75%", "100%"];
    const colors = ["var(--border)", "var(--error)", "var(--warning)", "var(--warning)", "var(--success)"];
    if (pwStrength) {
      pwStrength.style.width = widths[score];
      pwStrength.style.background = colors[score];
    }
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox?.classList.add("hidden");

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = pwInput.value;
    const confirm = document.getElementById("confirm").value;
    const terms = document.getElementById("terms").checked;

    if (!name || !email || !password) { App.toast("Please fill in all fields.", "error"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { App.toast("Enter a valid email.", "error"); return; }
    if (password.length < 8) { App.toast("Password must be at least 8 characters.", "error"); return; }
    if (password !== confirm) { App.toast("Passwords do not match.", "error"); return; }
    if (!terms) { App.toast("Please accept the terms to continue.", "error"); return; }

    submitBtn.disabled = true;
    const original = submitBtn.innerHTML;
    submitBtn.innerHTML = `<span class="loader-ring" style="width:18px;height:18px;border-width:2px"></span> Creating account…`;

    try {
      const data = await API.signup({ name, email, password });
      App.toast("Account created. Welcome to Sales Savvy!", "success");
      setTimeout(() => { window.location.href = "home.html"; }, 800);
    } catch (err) {
      App.toast(err.message || "Signup failed.", "error");
      if (errBox) { errBox.textContent = err.message || "Could not create account. Try a different email."; errBox.classList.remove("hidden"); }
      submitBtn.disabled = false;
      submitBtn.innerHTML = original;
    }
  });
})();
