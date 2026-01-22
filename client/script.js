const API = "http://localhost:5000/api/auth";
const rName = document.getElementById("rName");
const rEmail = document.getElementById("rEmail");
const rMobile = document.getElementById("rMobile");
const rNic = document.getElementById("rNic");

const lEmail = document.getElementById("lEmail");
const lPassword = document.getElementById("lPassword");

const fEmail = document.getElementById("fEmail");

const rpEmail = document.getElementById("rpEmail");
const rpCode = document.getElementById("rpCode");
const rpPassword = document.getElementById("rpPassword");


// Function to show message
function showMessage(elementId, message, type) {
  const msgEl = document.getElementById(elementId);
  msgEl.innerText = message;
  msgEl.className = `message ${type}`; // success or error
}

// -------- REGISTER --------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async e => {
    e.preventDefault();

    const data = {
      name: rName.value,
      email: rEmail.value,
      mobile: rMobile.value,
      nic: rNic.value
    };

    try {
      const res = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok) {
        showMessage("registerMsg", result.message || "Registered successfully!", "success");
        registerForm.reset();
      } else {
        showMessage("registerMsg", result.message || "Registration failed", "error");
      }

    } catch (err) {
      console.error(err);
      showMessage("registerMsg", "Server error, try again", "error");
    }
  });
}

// -------- LOGIN --------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();

    const data = { email: lEmail.value, password: lPassword.value };

    try {
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok) {
        showMessage("loginMsg", result.message || "Login successful!", "success");
        loginForm.reset();
      } else {
        showMessage("loginMsg", result.message || "Login failed", "error");
      }

    } catch (err) {
      console.error(err);
      showMessage("loginMsg", "Server error, try again", "error");
    }
  });
}

// -------- FORGOT PASSWORD --------
const forgotForm = document.getElementById("forgotForm");
if (forgotForm) {
  forgotForm.addEventListener("submit", async e => {
    e.preventDefault();
    const data = { email: fEmail.value };
    try {
      const res = await fetch(`${API}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (res.ok) {
        // Show success message
        showMessage("forgotMsg", result.message || "Reset code sent!", "success");
        forgotForm.reset();

        // Redirect to reset.html after 2 seconds
        setTimeout(() => {
          window.location.href = "reset.html"; // same folder
        }, 2000); // 2000ms = 2 seconds

      } else {
        showMessage("forgotMsg", result.message || "Failed to send code", "error");
      }
    } catch (err) {
      showMessage("forgotMsg", "Server error, try again", "error");
    }
  });
}


// -------- RESET PASSWORD --------
const resetForm = document.getElementById("resetForm");
if (resetForm) {
  resetForm.addEventListener("submit", async e => {
    e.preventDefault();

    const data = {
      email: rpEmail.value,
      resetCode: rpCode.value,
      newPassword: rpPassword.value
    };

    try {
      const res = await fetch(`${API}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (res.ok) {
        showMessage("resetMsg", result.message || "Password reset successfully!", "success");
        resetForm.reset();
      } else {
        showMessage("resetMsg", result.message || "Reset failed", "error");
      }

    } catch (err) {
      console.error(err);
      showMessage("resetMsg", "Server error, try again", "error");
    }
  });
}
