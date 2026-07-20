function showLoginMessage(message, isError) {
    const messageElement = document.getElementById("loginMessage");
    if (!messageElement) return;
    messageElement.textContent = message;
    messageElement.className = "login-message " + (isError ? "error" : "success");
}

async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById("floatingInput").value.trim();
    const password = document.getElementById("floatingPassword").value.trim();
    const rememberMe = document.getElementById("checkDefault").checked;

    if (!email || !password) {
        showLoginMessage("Please enter both email and password.", true);
        return;
    }

    try {
        const data = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password, remember_me: rememberMe })
        });

        saveSession(data.access_token, data.user);
        window.location.href = "home.htm";
    } catch (error) {
        showLoginMessage(error.message, true);
    }
}

function initLoginPage() {
    const loginForm = document.querySelector(".login-box form");
    if (!loginForm) return;

    if (isLoggedIn()) {
        window.location.href = "home.htm";
        return;
    }

    loginForm.addEventListener("submit", handleLogin);
}

document.addEventListener("DOMContentLoaded", initLoginPage);
