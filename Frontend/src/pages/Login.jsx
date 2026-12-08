import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePageCss } from "../hooks/usePageCss";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  usePageCss("/css/auth.css", "Rangrezz - Login");
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [loginMessage, setLoginMessage] = useState("");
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

    const cleanEmail = email.trim().toLowerCase();
    const nextErrors = { email: "", password: "" };
    let valid = true;

    if (cleanEmail === "") {
      nextErrors.email = "Email is required.";
      valid = false;
    } else if (!EMAIL_PATTERN.test(cleanEmail)) {
      nextErrors.email = "Enter a valid email address.";
      valid = false;
    }

    if (password === "") {
      nextErrors.password = "Password is required.";
      valid = false;
    }

    setErrors(nextErrors);
    setLoginMessage("");

    if (!valid) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginMessage(
          "❌ " + (data.message || "Login failed. Please try again.")
        );
        setMessageColor("#e53935");
        return;
      }

      localStorage.removeItem("rangrezzToken");
      localStorage.setItem("rangrezzLoggedInUser", JSON.stringify(data.user));

      setLoginMessage("🎉 Login successful!");
      setMessageColor("#2e9d58");

      redirectTimerRef.current = setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (error) {
      setLoginMessage(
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
          <h2 className="font1">Welcome Back!</h2>
          <p className="font2">Login to continue your learning journey!</p>
        </div>
        <form
          id="loginForm"
          className="font1 display column gap0"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="form-group column">
            <label htmlFor="email">Email</label>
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
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              className={errors.password ? "error" : ""}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <small id="passwordError">{errors.password}</small>
          </div>
          <button
            type="submit"
            className="authButton display font1"
            disabled={submitting}
          >
            Login
          </button>
          <p
            id="loginMessage"
            className="message"
            style={messageColor ? { color: messageColor } : undefined}
          >
            {loginMessage}
          </p>
        </form>
        <div className="switchPage font2">
          <p>
            Don't have an account? <Link to="/register">Create Account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default Login;
