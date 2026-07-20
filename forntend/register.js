function showRegisterMessage(message, isError) {
    const messageElement = document.getElementById("registerMessage");
    if (!messageElement) return;
    messageElement.textContent = message;
    messageElement.className = "login-message " + (isError ? "error" : "success");
}

async function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const confirmPassword = document.getElementById("registerConfirmPassword").value.trim();

    if (!fullName || !email || !password || !confirmPassword) {
        showRegisterMessage("Please fill in all fields.", true);
        return;
    }

    if (password !== confirmPassword) {
        showRegisterMessage("Passwords do not match.", true);
        return;
    }

    try {
        await apiRequest("/auth/register", {
            method: "POST",
            body: JSON.stringify({ full_name: fullName, email, password })
        });

        const loginData = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password, remember_me: true })
        });

        saveSession(loginData.access_token, loginData.user);
        window.location.href = "home.htm";
    } catch (error) {
        showRegisterMessage(error.message, true);
    }
}

function showRegisterPageMessageIfNeeded() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reason") === "notRegistered") {
        showRegisterMessage("You were redirected because no account exists with that email.", true);
    }
}

function togglePasswordVisibility(event) {
    const button = event.currentTarget;
    const input = document.getElementById(button.getAttribute("data-target"));
    if (!input) return;

    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
}

function initRegisterPage() {
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", handleRegister);
    }

    document.querySelectorAll(".show-password-toggle").forEach(function (toggle) {
        toggle.addEventListener("click", togglePasswordVisibility);
    });

    showRegisterPageMessageIfNeeded();
}

document.addEventListener("DOMContentLoaded", initRegisterPage);
