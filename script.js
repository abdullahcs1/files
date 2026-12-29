const API_URL = "https://jsonplaceholder.typicode.com/posts";

const form = document.getElementById("signupForm");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const result = document.getElementById("result");
const statusText = document.getElementById("status");
const responseBox = document.getElementById("response");

function getFormData() {
  const data = new FormData(form);
  return {
    fullName: data.get("fullName").trim(),
    rollNumber: data.get("rollNumber").trim(),
    email: data.get("email").trim(),
    mobile: data.get("mobile").trim(),
    dob: data.get("dob"),
    course: data.get("course"),
    gender: data.get("gender"),
    interests: data.getAll("interests"),
    address: data.get("address").trim(),
    password: data.get("password"),
    confirmPassword: data.get("confirmPassword"),
    terms: data.has("terms")
  };
}

function getAge(dob) {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}


const rules = {
  fullName: (v) => /^[A-Za-z ]+$/.test(v.fullName) ? "" : "Enter your name using letters and spaces only.",
  rollNumber: (v) => /^\d+$/.test(v.rollNumber) ? "" : "Enter your roll number using digits only.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) ? "" : "Enter a valid email, like name@example.com.",
  mobile: (v) => /^\d{11}$/.test(v.mobile) ? "" : "Enter exactly 11 digits, like 03001234567.",
  dob: (v) => {
    if (!v.dob) return "Select your date of birth.";
    return getAge(v.dob) >= 16 ? "" : "You must be at least 16 years old.";
  },
  course: (v) => v.course ? "" : "Select a course.",
  gender: (v) => v.gender ? "" : "Select your gender.",
  interests: (v) => v.interests.length > 0 ? "" : "Select at least one interest.",
  address: (v) => v.address.length >= 20 ? "" : "Write at least 20 characters.",
  password: (v) => v.password.length >= 8 ? "" : "Use at least 8 characters.",
  confirmPassword: (v) => v.confirmPassword && v.confirmPassword === v.password ? "" : "Passwords do not match.",
  terms: (v) => v.terms ? "" : "You must accept the terms and conditions."
};

function validateField(name, values) {
  const message = rules[name](values);
  document.getElementById(name + "-error").textContent = message;

  form.querySelectorAll(`[name="${name}"]`).forEach((input) => {
    input.classList.toggle("invalid", message !== "");
    input.setAttribute("aria-invalid", message !== "");
  });

  return message === "";
}

function validateForm(values) {

  const checks = Object.keys(rules).map((name) => validateField(name, values));
  return checks.every(Boolean);
}

function showResult(message, type, json = "") {
  result.hidden = false;
  statusText.textContent = message;
  statusText.className = type;
  responseBox.textContent = json;
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  resetBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Submitting..." : "Submit";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault(); 
  result.hidden = true;

  const values = getFormData();
  if (!validateForm(values)) {
    form.querySelector(".invalid").focus();
    return;
  }


  const { confirmPassword, ...payload } = values;
  setLoading(true);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });


    if (!response.ok) {
      throw new Error("Server returned status " + response.status);
    }

    const data = await response.json();
    showResult(
      `Form submitted successfully (status ${response.status}).`,
      "success",
      JSON.stringify(data, null, 2)
    );
  } catch (error) {
    showResult("Submission failed: " + error.message, "failure");
  } finally {
    setLoading(false);
  }
});


function recheck(event) {
  const name = event.target.name;
  if (form.querySelector(`[name="${name}"].invalid`)) {
    validateField(name, getFormData());
  }
}
form.addEventListener("input", recheck);
form.addEventListener("change", recheck);


form.addEventListener("reset", () => {
  form.querySelectorAll(".error").forEach((p) => (p.textContent = ""));
  form.querySelectorAll("[name]").forEach((input) => {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
  });
  result.hidden = true;
  responseBox.textContent = "";
});
