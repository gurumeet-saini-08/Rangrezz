import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";

const NAME_PATTERN = /^[A-Za-z ]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  usePageCss("/css/auth.css", "Rangrezz - Register");
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    class: "",
    password: "",
    confirmPassword: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [messageColor, setMessageColor] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const nextErrors = {
      name: "",
      email: "",
      class: "",
      password: "",
      confirmPassword: "",
    };
    let valid = true;

    if (cleanName === "") {
      nextErrors.name = "Name is required.";
      valid = false;
    } else if (cleanName.length < 2 || cleanName.length > 50) {
      nextErrors.name = "Name must be between 2 and 50 characters.";
      valid = false;
    } else if (!NAME_PATTERN.test(cleanName)) {
      nextErrors.name = "Name should contain only letters and spaces.";
      valid = false;
    }

    if (cleanEmail === "") {
      nextErrors.email = "Email is required.";
      valid = false;
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
      valid = false;
    }

    if (studentClass === "") {
      nextErrors.class = "Please select your class.";
      valid = false;
    }

    if (password === "") {
      nextErrors.password = "Password is required.";
      valid = false;
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters long.";
      valid = false;
    }

    if (confirmPassword === "") {
      nextErrors.confirmPassword = "Please confirm your password.";
      valid = false;
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
      valid = false;
    }

    setErrors(nextErrors);
    setSuccessMessage("");

    if (!valid) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          studentClass,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSuccessMessage(
          "❌ " + (data.message || "Registration failed. Please try again.")
        );
        setMessageColor("#e53935");
        return;
      }

      setSuccessMessage("🎉 Account created successfully!");
      setMessageColor("#2e9d58");

      setName("");
      setEmail("");
      setStudentClass("");
      setPassword("");
      setConfirmPassword("");

      redirectTimerRef.current = setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      setSuccessMessage(
        "❌ Unable to connect to the server. Please try again."
      );
      setMessageColor("#e53935");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="authPage">
      <section className="authCard column gap1 animate__animated animate__bounceIn animate_slower animate__delay-0.5s">
        <div className="brand">
          <h1 className="font1">Rangrezz</h1>
          <p className="font2">Play Your Way to Knowledge</p>
        </div>
        <div className="formHeading">
          <h2 className="font1">Create Your Profile</h2>
          <p className="font2">Join Rangrezz and start learning!</p>
        </div>
        <form
          id="registerForm"
          className="font1 display column gap0"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-group column">
            <label htmlFor="name">Full Name :</label>
            <input
              type="text"
              id="name"
              placeholder="Enter your name"
              autoComplete="name"
              className={errors.name ? "error" : ""}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <small id="nameError">{errors.name}</small>
          </div>
          <div className="form-group column">
            <label htmlFor="email">Email :</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              autoComplete="email"
              className={errors.email ? "error" : ""}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <small id="emailError">{errors.email}</small>
          </div>
          <div className="form-group column">
            <label htmlFor="class">Class :</label>
            <select
              id="class"
              className={errors.class ? "error" : ""}
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
            >
              <option value="">Select your class</option>
              <option value="1">Class 1</option>
              <option value="2">Class 2</option>
              <option value="3">Class 3</option>
            </select>
            <small id="classError">{errors.class}</small>
          </div>
          <div className="form-group column">
            <label htmlFor="password">Password :</label>
            <input
              type="password"
              id="password"
              placeholder="Create a password"
              autoComplete="new-password"
              className={errors.password ? "error" : ""}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <small id="passwordError">{errors.password}</small>
          </div>
          <div className="form-group column">
            <label htmlFor="confirmPassword">Confirm Password :</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="Enter password again"
              autoComplete="new-password"
              className={errors.confirmPassword ? "error" : ""}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <small id="confirmPasswordError">{errors.confirmPassword}</small>
          </div>
          <button
            type="submit"
            className="authButton display font1"
            disabled={submitting}
          >
            Create Account
          </button>
          <p
            id="successMessage"
            className="success-message"
            style={messageColor ? { color: messageColor } : undefined}
          >
            {successMessage}
          </p>
        </form>
        <div className="switchPage font2">
          <p>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
