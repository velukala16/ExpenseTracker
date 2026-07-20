let currentProfile = null;

async function loadProfile() {
    currentProfile = await apiRequest("/profile");
    const fullName = currentProfile.full_name || "User";

    document.getElementById('profileAvatar').textContent = fullName.charAt(0) || 'G';
    document.getElementById('profileName').textContent = fullName;
    document.getElementById('profileEmail').textContent = currentProfile.email;
    document.getElementById('profileProvider').textContent = currentProfile.provider || 'Local Account';
    document.getElementById('displayProvider').textContent = currentProfile.provider || 'Local Account';

    document.getElementById('displayFullName').textContent = fullName;
    document.getElementById('displayEmail').textContent = currentProfile.email;
    document.getElementById('displayPhone').textContent = currentProfile.phone || 'Not set';
    document.getElementById('displayLocation').textContent = currentProfile.location || 'Not set';
    document.getElementById('displayOccupation').textContent = currentProfile.occupation || 'Not set';
    document.getElementById('displayBio').textContent = currentProfile.bio || 'No bio provided yet.';
    document.getElementById('displayJoined').textContent = currentProfile.created_at ? new Date(currentProfile.created_at).toLocaleDateString() : 'Unknown';
    document.getElementById('displayLastLogin').textContent = currentProfile.last_login_at ? new Date(currentProfile.last_login_at).toLocaleString() : 'Unknown';

    document.getElementById('inputFullName').value = fullName;
    document.getElementById('inputEmail').value = currentProfile.email;
    document.getElementById('inputPhone').value = currentProfile.phone || '';
    document.getElementById('inputLocation').value = currentProfile.location || '';
    document.getElementById('inputOccupation').value = currentProfile.occupation || '';
    document.getElementById('inputBio').value = currentProfile.bio || '';
    document.getElementById('inputProvider').value = currentProfile.provider || 'Local Account';
}

function toggleProfileEdit(editMode) {
    document.querySelectorAll('.profile-view').forEach(el => el.classList.toggle('hidden', editMode));
    document.querySelectorAll('.profile-edit').forEach(el => el.classList.toggle('hidden', !editMode));
    document.getElementById('saveProfileButton').classList.toggle('hidden', !editMode);
    document.getElementById('cancelProfileButton').classList.toggle('hidden', !editMode);
}

async function handleProfileSave(event) {
    event.preventDefault();

    const data = {
        full_name: document.getElementById('inputFullName').value.trim(),
        phone: document.getElementById('inputPhone').value.trim(),
        location: document.getElementById('inputLocation').value.trim(),
        occupation: document.getElementById('inputOccupation').value.trim(),
        bio: document.getElementById('inputBio').value.trim()
    };

    try {
        currentProfile = await apiRequest("/profile", { method: "PUT", body: JSON.stringify(data) });
        const storedUser = getUser();
        saveSession(getToken(), Object.assign({}, storedUser, currentProfile));
        await loadProfile();
        toggleProfileEdit(false);
    } catch (error) {
        alert(error.message);
    }
}

function openProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) modal.classList.remove('hidden');
}

function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) modal.classList.add('hidden');
}

function initProfilePage() {
    const editButton = document.getElementById('editProfileButton');
    const cancelButton = document.getElementById('cancelProfileButton');
    const closeModalButton = document.getElementById('closeProfileModal');
    const profileForm = document.getElementById('profileForm');
    const modal = document.getElementById('profileModal');

    if (editButton) editButton.addEventListener('click', openProfileModal);

    if (cancelButton) {
        cancelButton.addEventListener('click', function () {
            loadProfile();
            closeProfileModal();
        });
    }

    if (closeModalButton) closeModalButton.addEventListener('click', closeProfileModal);

    if (profileForm) {
        profileForm.addEventListener('submit', function (event) {
            handleProfileSave(event);
            closeProfileModal();
        });
    }

    if (modal) {
        modal.addEventListener('click', function (event) {
            if (event.target === modal) {
                loadProfile();
                closeProfileModal();
            }
        });
    }

    loadProfile();
    closeProfileModal();
}

document.addEventListener('DOMContentLoaded', initProfilePage);
