const logoutBtn = document.getElementById("logoutBtn");

const INACTIVITY_TIMEOUT = 60 * 1000;
const ACTIVITY_UPDATE_INTERVAL = 15 * 1000;

let inactivityTimer;
let lastActivityUpdate = 0;
let loggingOut = false;

async function logoutUser() {
    if (loggingOut) return;
    loggingOut = true;
    clearTimeout(inactivityTimer);

    if (logoutBtn) {
        logoutBtn.disabled = true;
        logoutBtn.textContent = "Logging out...";
    }

    try {
        await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "same-origin"
        });
    } catch (error) {
        console.error("Unable to contact the logout endpoint.");
    }

    localStorage.removeItem("rangrezzToken");
    localStorage.removeItem("rangrezzLoggedInUser");
    window.location.replace("/login");

}

if (logoutBtn) {
    logoutBtn.addEventListener("click", logoutUser);
}

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);

    inactivityTimer = setTimeout(() => {
        logoutUser();
    }, INACTIVITY_TIMEOUT);

}

async function sendActivityUpdate() {
    const now = Date.now();

    if (now - lastActivityUpdate < ACTIVITY_UPDATE_INTERVAL) {
        return;
    }

    lastActivityUpdate = now;

    try {
        const response = await fetch("/api/auth/activity", {
            method: "POST",
            credentials: "same-origin"
        });

        if (response.status === 401) {
            window.location.replace("/login");
        }
    } catch (error) {
        console.error("Unable to update session activity.");
    }
}

function handleUserActivity() {
    resetInactivityTimer();
    sendActivityUpdate();
}

["click", "keydown", "mousemove", "scroll", "touchstart"].forEach(event => {
    document.addEventListener(event, handleUserActivity, { passive: true });
});

fetch("/api/auth/verify", {
    method: "GET",
    credentials: "same-origin"
})
    .then(async response => {
        if (!response.ok) {
            localStorage.removeItem("rangrezzLoggedInUser");
            window.location.replace("/login");
            return null;
        }

        return response.json();
    })
    .then(data => {
        if (!data || loggingOut) return;

        localStorage.setItem(
            "rangrezzLoggedInUser",
            JSON.stringify(data.user)
        );

        resetInactivityTimer();
        lastActivityUpdate = Date.now();
    })
    .catch(() => {
        console.error("Unable to verify your login. Please check your connection.");
    });

const profileImage = document.getElementById("profileImage");
const profileImageInput = document.getElementById("profileImageInput");
const uploadProfileBtn = document.getElementById("uploadProfileBtn");
const profileMessage = document.getElementById("profileMessage");

if (profileImage && profileImageInput && uploadProfileBtn && profileMessage) {
    let selectedImage = null;
    let previewUrl = null;

    uploadProfileBtn.addEventListener("click", async () => {
        if (!selectedImage) {
            profileImageInput.click();
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", selectedImage);

        uploadProfileBtn.disabled = true;
        profileMessage.textContent = "Uploading image...";

        try {
            const response = await fetch("/api/profile-image", {
                method: "POST",
                credentials: "include",
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Image upload failed.");
            }

            profileImage.src = result.profileImage;
            selectedImage = null;
            profileImageInput.value = "";

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
                previewUrl = null;
            }

            profileMessage.textContent = "Profile image uploaded successfully!";
        } catch (error) {
            profileMessage.textContent = error.message || "Unable to upload image.";
        } finally {
            uploadProfileBtn.disabled = false;
        }
    });

    profileImageInput.addEventListener("change", () => {
        const file = profileImageInput.files[0];

        if (!file) {
            return;
        }

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            profileMessage.textContent = "Please select a JPG, PNG, or WebP image.";
            profileImageInput.value = "";
            selectedImage = null;
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            profileMessage.textContent = "Image size must not exceed 2 MB.";
            profileImageInput.value = "";
            selectedImage = null;
            return;
        }

        selectedImage = file;

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        previewUrl = URL.createObjectURL(file);
        profileImage.src = previewUrl;

        profileMessage.textContent = "Image selected. Click Upload Profile Image to save it.";
    });
}