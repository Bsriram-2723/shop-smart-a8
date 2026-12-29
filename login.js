const form = document.querySelector("#loginForm");
const feedback = document.querySelector("#loginFeedback");
const togglePassword = document.querySelector("#togglePassword");

togglePassword.addEventListener("click", event => {
  const passwordInput = form.elements.password;
  const isHidden = passwordInput.type === "password";

  passwordInput.type = isHidden ? "text" : "password";
  event.currentTarget.textContent = isHidden ? "Hide" : "Show";
  event.currentTarget.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
});

form.addEventListener("submit", event => {
  event.preventDefault();

  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;

  if (!emailInput.validity.valid) {
    feedback.textContent = "Please enter a valid email address.";
    emailInput.focus();
    return;
  }

  if (passwordInput.value.length < 6) {
    feedback.textContent = "Use a password with at least 6 characters.";
    passwordInput.focus();
    return;
  }

  const profile = {
    email: emailInput.value.trim(),
    signedInAt: new Date().toISOString()
  };

  try {
    localStorage.setItem("shopsmart-demo-user", JSON.stringify(profile));
    feedback.textContent = "You’re signed in for this demo. Welcome back!";
  } catch {
    feedback.textContent =
      "Sign-in could not be saved in this browser. Please try again.";
  }
});

document.querySelector("#forgotLink").addEventListener("click", event => {
  event.preventDefault();
  feedback.textContent =
    "Password reset is unavailable in this local demo.";
});

document.querySelector("#signupLink").addEventListener("click", event => {
  event.preventDefault();
  feedback.textContent =
    "Account creation is unavailable in this local demo.";
});
