// Calls the backend API, attaching the auth token when present.
// Returns the parsed JSON body, or throws an Error with the server's message.
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const headers = { "Content-Type": "application/json", ...options.headers };
    if (token) headers.Authorization = "Bearer " + token;

    const response = await fetch(API_BASE_URL + endpoint, { ...options, headers });
    const data = response.status === 204 ? null : await response.json();

    if (!response.ok) {
        throw new Error((data && data.detail) || "Something went wrong. Please try again.");
    }
    return data;
}
