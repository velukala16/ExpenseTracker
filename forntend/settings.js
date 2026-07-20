function initSettingsPage() {
    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', logout);
    }
}

document.addEventListener('DOMContentLoaded', initSettingsPage);
