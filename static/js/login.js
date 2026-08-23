const loginForm =
    document.getElementById("loginForm");
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearLoginErrors();
    const email =
        document.getElementById("email")
        .value
        .trim()
        .toLowerCase();
    const password =
        document.getElementById("password")
        .value;
    let valid = true;
    if (email === "") {
        showLoginError(
            "email",
            "Email is required."
        );
        valid = false;
    }
    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
        email !== "" &&
        !emailPattern.test(email)
    ) {
        showLoginError(
            "email",
            "Enter a valid email address."
        );
        valid = false;
    }
    if (password === "") {
        showLoginError(
            "password",
            "Password is required."
        );
        valid = false;
    }
    if (!valid) {
        return;
    }
    const users =
        JSON.parse(
            localStorage.getItem("rangrezzUsers")
        ) || [];
    const user =
        users.find(
            user =>
                user.email === email &&
                user.password === password
        );
    if (!user) {
        document.getElementById("loginMessage").innerText ="❌ Incorrect email or password.";
        document.getElementById("loginMessage").style.color ="#e53935";
        return;
    }
    localStorage.setItem(
        "rangrezzLoggedInUser",
        JSON.stringify(user)
    );
    document.getElementById("loginMessage").innerText ="🎉 Login successful!";
    document.getElementById("loginMessage").style.color ="#2e9d58";
    setTimeout(() => {
        window.location.href =
            "/templates/dashboard.html";

    }, 800);
});
function showLoginError(field, message) {
    const input =
        document.getElementById(field);
    const error =
        document.getElementById(field + "Error");
    input.classList.add("error");
    error.innerText = message;
}
function clearLoginErrors() {
    const inputs =
        loginForm.querySelectorAll("input");
    const errors =
        loginForm.querySelectorAll("small");
    inputs.forEach(input => {
        input.classList.remove("error");
    });
    errors.forEach(error => {
        error.innerText = "";
    });
    document.getElementById("loginMessage").innerText = "";
}