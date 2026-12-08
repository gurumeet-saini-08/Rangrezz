const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearErrors();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const studentClass = document.getElementById("class").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    let valid = true;

    if (name === "") {
        showError("name", "Name is required.");
        valid = false;
    } else if (name.length < 2 || name.length > 50) {
        showError("name", "Name must be between 2 and 50 characters.");
        valid = false;
    } else if (!/^[A-Za-z ]+$/.test(name)) {
        showError("name", "Name should contain only letters and spaces.");
        valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {
        showError("email", "Email is required.");
        valid = false;
    } else if (!emailPattern.test(email)) {
        showError("email", "Enter a valid email address.");
        valid = false;
    }

    if (studentClass === "") {
        showError("class", "Please select your class.");
        valid = false;
    }

    if (password === "") {
        showError("password", "Password is required.");
        valid = false;
    } else if (password.length < 8) {
        showError("password", "Password must be at least 8 characters long.");
        valid = false;
    }

    if (confirmPassword === "") {
        showError("confirmPassword", "Please confirm your password.");
        valid = false;
    } else if (password !== confirmPassword) {
        showError("confirmPassword", "Passwords do not match.");
        valid = false;
    }

    if (!valid) {
        return;
    }

    const submitButton = registerForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                studentClass,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("successMessage").innerText =
                "❌ " + (data.message || "Registration failed. Please try again.");
            document.getElementById("successMessage").style.color = "#e53935";
            return;
        }

        document.getElementById("successMessage").innerText =
            "🎉 Account created successfully!";
        document.getElementById("successMessage").style.color = "#2e9d58";

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "/login";
        }, 1200);

    } catch (error) {
        document.getElementById("successMessage").innerText =
            "❌ Unable to connect to the server. Please try again.";
        document.getElementById("successMessage").style.color = "#e53935";
    } finally {
        submitButton.disabled = false;
    }

});

function showError(field, message) {
    const input = document.getElementById(field);
    const error = document.getElementById(field + "Error");

    input.classList.add("error");
    error.innerText = message;

}

function clearErrors() {
    const inputs = registerForm.querySelectorAll("input, select");
    const errors = registerForm.querySelectorAll("small");

    inputs.forEach(input => {
        input.classList.remove("error");
    });

    errors.forEach(error => {
        error.innerText = "";
    });

    document.getElementById("successMessage").innerText = "";

}