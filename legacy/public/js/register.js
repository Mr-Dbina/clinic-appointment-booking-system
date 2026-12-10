const { createClient } = supabase;

const SUPABASE_URL = "https://alvgmydqyffyegcbtsyg.supabase.co";
const SUPABASE_ANON_KEY =
  "REPLACE_WITH_SUPABASE_KEY";

const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const registerBtn = document.getElementById("registerBtn");
const registerBtnText = document.getElementById("registerBtnText");
const formMessage = document.getElementById("formMessage");
const passwordInput = document.getElementById("password");

function showMsg(msg, type) {
  formMessage.textContent = msg;
  formMessage.className = "form-message " + type;
  formMessage.style.display = "block";
  formMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function setLoading(on) {
  registerBtn.disabled = on;
  registerBtnText.textContent = on ? "Creating account…" : "Register";
}

registerBtn.addEventListener("click", async () => {
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const dob = document.getElementById("dob").value;
  const sex = document.getElementById("sex").value;
  const password = passwordInput.value;
  const terms = document.getElementById("terms").checked;

  const region = document.getElementById("hiddenRegion").value;
  const province = document.getElementById("hiddenProvince").value;
  const city = document.getElementById("hiddenCity").value;
  const barangay = document.getElementById("hiddenBarangay").value;

  if (!firstName || !lastName)
    return showMsg("Please enter your first and last name.", "error");
  if (!email) return showMsg("Please enter your email address.", "error");
  if (!phone) return showMsg("Please enter your phone number.", "error");
  if (!dob) return showMsg("Please select your date of birth.", "error");
  if (!sex) return showMsg("Please select your sex.", "error");
  if (!region) return showMsg("Please select your complete address.", "error");
  if (!password || password.length < 8)
    return showMsg("Password must be at least 8 characters.", "error");
  if (!terms)
    return showMsg("You must agree to the Terms of Service.", "error");

  setLoading(true);

  const { data: authData, error: authError } = await db.auth.signUp({
    email,
    password,
  });

  if (authError) {
    setLoading(false);
    return showMsg(authError.message, "error");
  }

  const { error: profileError } = await db.from("patients").insert({
    id: authData.user.id,
    first_name: firstName,
    last_name: lastName,
    phone: phone,
    date_of_birth: dob,
    sex: sex,
    region: region,
    province: province,
    city: city,
    barangay: barangay,
  });

  if (profileError) {
    setLoading(false);
    return showMsg(profileError.message, "error");
  }

  fetch(`${BASE_URL}/api/register_api.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, firstName }),
  });

  setLoading(false);
  showMsg("✅ Account created! Redirecting to login…", "success");
  setTimeout(() => {
    window.location.href = `${BASE_URL}/auth/login.php`;
  }, 2000);
});
