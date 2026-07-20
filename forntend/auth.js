const API_BASE_URL = "http://127.0.0.1:8000";
const TOKEN_KEY = "expenseTrackerToken";
const USER_KEY = "expenseTrackerCurrentUser";

// Saves the session after a successful login/register.
function saveSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Reads the JWT payload without a network call, so expiry (1 hour,
// or 30 days when "remember me" was checked) can be checked instantly.
function decodeToken(token) {
    try {
        return JSON.parse(atob(token.split(".")[1]));
    } catch {
        return null;
    }
}

// Returns a valid token, or null (and clears storage) if missing/expired.
function getToken() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    const payload = decodeToken(token);
    if (!payload || payload.exp * 1000 < Date.now()) {
        clearSession();
        return null;
    }
    return token;
}

function getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
}

function isLoggedIn() {
    return getToken() !== null;
}

function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

function logout() {
    clearSession();
    window.location.href = "login.htm";
}

// Call at the top of any page that requires a signed-in user.
function requireAuth() {
    if (!isLoggedIn()) {
        alert("Please sign in to continue.");
        window.location.href = "login.htm";
    }
}
