const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {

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
    } else if (name.length < 2) {
        showError("name", "Name must contain at least 2 characters.");
        valid = false;
    } else if (!/^[a-zA-Z ]+$/.test(name)) {
        showError("name", "Name can contain only letters.");
        valid = false;
    }

    const emailPattern =/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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

    } else if (password.length < 6) {
        showError(
            "password",
            "Password must contain at least 6 characters."
        );
        valid = false;
    }

    if (confirmPassword === "") {
        showError(
            "confirmPassword",
            "Please confirm your password."
        );
        valid = false;
    } else if (password !== confirmPassword) {                               
        showError(
            "confirmPassword",
            "Passwords do not match."
        );
        valid = false;
    }
    if (!valid) {
        return;
    }

    const users =JSON.parse(localStorage.getItem("rangrezzUsers")) || [];
    const existingUser =users.find(user => user.email === email);
    if (existingUser) { 
        showError(
            "email",
            "An account with this email already exists."
        );
        return;
    }

    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        class: studentClass,
        password: password,
        coins: 0,
        stars: 0,
        totalScore: 0,
        completedTopics: [],
        games: [],
        quizzes: []
    };
    users.push(newUser);
    localStorage.setItem(
        "rangrezzUsers",
        JSON.stringify(users)
    );
    document.getElementById("successMessage").innerText ="🎉 Account created successfully!";
    registerForm.reset();
    setTimeout(() => {
        window.location.href = "/templates/login.html";
    }, 1200);
});


function showError(field, message) {
    const input =document.getElementById(field);
    const error =document.getElementById(field + "Error");
    input.classList.add("error");
    error.innerText = message;
}

function clearErrors() {
    const inputs =registerForm.querySelectorAll("input, select");
    const errors =registerForm.querySelectorAll("small");
    inputs.forEach(input => {
        input.classList.remove("error");
        input.classList.remove("success");
    });
    errors.forEach(error => {
        error.innerText = "";
    });
    document.getElementById("successMessage").innerText = "";
}