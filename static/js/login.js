const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearLoginErrors();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    let valid = true;

    if (email === "") {
        showLoginError("email", "Email is required.");
        valid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email !== "" && !emailPattern.test(email)) {
        showLoginError("email", "Enter a valid email address.");
        valid = false;
    }

    if (password === "") {
        showLoginError("password", "Password is required.");
        valid = false;
    }

    if (!valid) {
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("loginMessage").innerText =
                "❌ " + (data.message || "Login failed. Please try again.");
            document.getElementById("loginMessage").style.color = "#e53935";
            return;
        }

        localStorage.removeItem("rangrezzToken");
        localStorage.setItem("rangrezzLoggedInUser", JSON.stringify(data.user));

        document.getElementById("loginMessage").innerText = "🎉 Login successful!";
        document.getElementById("loginMessage").style.color = "#2e9d58";

        setTimeout(() => {
            window.location.href = "/dashboard";
        }, 800);

    } catch (error) {
        document.getElementById("loginMessage").innerText =
            "❌ Unable to connect to the server. Please try again.";
        document.getElementById("loginMessage").style.color = "#e53935";
    } finally {
        submitButton.disabled = false;
    }

});

function showLoginError(field, message) {
    const input = document.getElementById(field);
    const error = document.getElementById(field + "Error");
    input.classList.add("error");
    error.innerText = message;

}

function clearLoginErrors() {
    const inputs = loginForm.querySelectorAll("input");
    const errors = loginForm.querySelectorAll("small");

    inputs.forEach(input => {
        input.classList.remove("error");
    });

    errors.forEach(error => {
        error.innerText = "";
    });

    document.getElementById("loginMessage").innerText = "";
}