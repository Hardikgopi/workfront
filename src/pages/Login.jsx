import { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import { requestForToken } from "../firebase";
import "../styles/auth.css";

// Simple custom Toast component inline
const Toast = ({ message, type }) => {
  if (!message) return null;
  return (
    <div className="toast-wrapper">
      <div className={`toast ${type}`}>
        {type === "error" ? (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ) : (
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
        <span>{message}</span>
      </div>
    </div>
  );
};

export default function Login() {
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [toast, setToast] = useState({ message: "", type: "" });
  const navigate = useNavigate();

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  };

  const validateForm = () => {
    if (!companyName.trim()) return "Company name is required.";

    // Manual Email Check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email address is required.";
    if (!emailRegex.test(email)) return "Please enter a valid modern email address.";

    if (!password) return "Password is required.";

    return null;
  };

  // Send FCM token to the backend after login
  const sendFcmTokenToBackend = async (authToken) => {
    try {
      const fcmToken = await requestForToken();
      if (fcmToken) {
        await api.post(
          "/fcm-token",
          { fcm_token: fcmToken },
          { headers: { Authorization: `Bearer ${authToken}` } }
        );
        console.log("FCM token sent to backend successfully");
      }
    } catch (err) {
      console.error("Failed to send FCM token to backend:", err);
      // Don't block login if FCM token fails
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const errorMsg = validateForm();
    if (errorMsg) {
      showToast(errorMsg, "error");
      return;
    }

    try {
      const res = await api.post("/login", { company_name: companyName, email, password });
      const authToken = res.data.token;
      localStorage.setItem("token", authToken);
      localStorage.setItem("company_name", companyName);

      // Send FCM token to backend (non-blocking)
      sendFcmTokenToBackend(authToken);

      showToast("Successfully logged in!", "success");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (err) {
      showToast(err.response?.data?.message || "Invalid email or password. Please try again.", "error");
    }
  };

  return (
    <div className="auth-page-wrapper">
      <Toast message={toast.message} type={toast.type} />

      <div className="auth-container">
        {/* Left Side: Graphic */}
        <div className="auth-graphic">
          <h1>Welcome Back</h1>
          <p>Sign in to continue exploring our amazing features and tools.</p>
        </div>

        {/* Right Side: Login Form */}
        <div className="auth-form-container">
          <h2>Sign In</h2>
          <p className="subtitle">Please enter your details to access your account.</p>

          <form className="auth-form" noValidate onSubmit={handleLogin}>
            <div className="input-group">
              <label htmlFor="companyName">Company Name</label>
              <input
                id="companyName"
                type="text"
                placeholder="Your Company Ltd."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="text"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group has-icon">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
                    <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.676 12.553a11.249 11.249 0 01-2.631 4.31l-3.099-3.099a5.25 5.25 0 00-6.71-6.71L7.759 4.577a11.217 11.217 0 014.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113z" />
                    <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0115.75 12zM12.53 15.713l-4.243-4.244a3.75 3.75 0 004.243 4.243z" />
                    <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 00-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A5.25 5.25 0 016.75 12z" />
                  </svg>
                )}
              </button>
            </div>

            <button type="submit" className="auth-submit-btn">Login to Account</button>
          </form>


        </div>
      </div>
    </div>
  );
}
