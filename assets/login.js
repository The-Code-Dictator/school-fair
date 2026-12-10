const authTabs = document.querySelectorAll("[data-auth-tab]");
const loginForm = document.getElementById("login-panel");
const signupForm = document.getElementById("signup-panel");
const authStatus = document.getElementById("auth-status");

function showAuthPanel(panelName) {
  const isSignup = panelName === "signup";
  loginForm.hidden = isSignup;
  signupForm.hidden = !isSignup;
  authTabs.forEach((tab) => {
    const isActive = tab.dataset.authTab === panelName;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });
  authStatus.textContent = "";
}

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => showAuthPanel(tab.dataset.authTab));
});

showAuthPanel(window.location.hash === "#signup" ? "signup" : "login");

function getAccounts() {
  const savedAccounts = localStorage.getItem("nestora-accounts");
  if (!savedAccounts) {
    return [];
  }

  const accounts = JSON.parse(savedAccounts);
  if (!Array.isArray(accounts)) {
    throw new Error("Saved account data is invalid.");
  }
  return accounts;
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Use HTTPS or localhost to create a demo account.");
  }

  const passwordKey = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const saltBytes = salt ? Uint8Array.from(salt.match(/.{2}/g), (byte) => parseInt(byte, 16)) : window.crypto.getRandomValues(new Uint8Array(16));
  const derivedBits = await window.crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: 120000, hash: "SHA-256" },
    passwordKey,
    256,
  );

  return { salt: toHex(saltBytes), hash: toHex(new Uint8Array(derivedBits)) };
}

function startSession(user) {
  localStorage.setItem("nestora-session", JSON.stringify({
    name: user.name,
    email: user.email,
    role: user.role,
  }));
  window.location.href = "../index.html";
}

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authStatus.textContent = "";

  const formData = new FormData(signupForm);
  const email = String(formData.get("email")).trim().toLowerCase();
  const role = String(formData.get("signup-role"));

  try {
    const accounts = getAccounts();
    if (accounts.some((account) => account.email === email)) {
      authStatus.textContent = "An account with this email already exists. Please log in.";
      return;
    }

    const passwordData = await hashPassword(String(formData.get("password")));
    const user = {
      name: String(formData.get("name")).trim(),
      email,
      phone: String(formData.get("phone")).trim(),
      role,
      paymentMethod: String(formData.get("payment-method")),
      ...passwordData,
    };

    accounts.push(user);
    localStorage.setItem("nestora-accounts", JSON.stringify(accounts));
    startSession(user);
  } catch (error) {
    authStatus.textContent = error.message.includes("HTTPS or localhost")
      ? error.message
      : "Unable to create the account. Check browser storage settings and try again.";
  }
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  authStatus.textContent = "";

  const loginSubmit = loginForm.querySelector(".auth-submit");
  const formData = new FormData(loginForm);
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password"));
  loginSubmit.disabled = true;
  authStatus.textContent = "Checking your login...";

  try {
    const user = getAccounts().find((account) => account.email === email);
    if (!user) {
      authStatus.textContent = "No account was found for this email in this browser. Use the same browser you signed up with.";
      return;
    }

    const passwordData = await hashPassword(password, user.salt);
    if (passwordData.hash !== user.hash) {
      authStatus.textContent = "That password is incorrect. Use the password you chose when signing up.";
      return;
    }

    startSession(user);
  } catch (error) {
    authStatus.textContent = error.message.includes("HTTPS or localhost")
      ? error.message
      : "Unable to log in. Check browser storage settings and try again.";
  } finally {
    loginSubmit.disabled = false;
  }
});
