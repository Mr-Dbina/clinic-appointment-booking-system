const { createClient } = supabase;

const SUPABASE_URL = "https://alvgmydqyffyegcbtsyg.supabase.co";
const SUPABASE_ANON_KEY =
  "REPLACE_WITH_SUPABASE_KEY";

const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginBtn = document.getElementById("loginBtn");
const loginBtnText = document.getElementById("loginBtnText");
const formMessage = document.getElementById("formMessage");
const passwordInput = document.getElementById("password");

function showMsg(msg, type) {
  formMessage.textContent = msg;
  formMessage.className = "form-message " + type;
  formMessage.style.display = "block";
  formMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function setLoading(on) {
  loginBtn.disabled = on;
  loginBtnText.textContent = on ? "Signing in…" : "Log in";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loginBtn.click();
});

loginBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value.trim();
  const password = passwordInput.value;

  if (!email) return showMsg("Please enter your email address.", "error");
  if (!password) return showMsg("Please enter your password.", "error");

  setLoading(true);

  const { data, error } = await db.auth.signInWithPassword({ email, password });

  if (error) {
    setLoading(false);
    if (error.message.includes("Invalid login credentials"))
      return showMsg("Incorrect email or password. Please try again.", "error");
    return showMsg(error.message, "error");
  }

  setLoading(false);
  showMsg("✅ Login successful! Redirecting…", "success");

  setTimeout(() => {
    window.location.href = `${BASE_URL}/users/main.php`;
  }, 1500);
});
