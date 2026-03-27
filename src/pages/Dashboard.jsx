import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import {
  LayoutDashboard,
  User,
  Settings,
  LogOut,
  Menu,
  Activity,
  Users,
  TrendingUp,
  Box,
  X,
  Eye,
  EyeOff,
} from "lucide-react";
import "../styles/dashboard.css";

// ── Toast ──────────────────────────────────────────────
const Toast = ({ message, type }) => {
  if (!message) return null;
  return (
    <div style={{ position: "fixed", top: 24, right: 24, zIndex: 9999 }}>
      <div
        style={{
          background: "#fff",
          color: "#0f172a",
          padding: "14px 20px",
          borderRadius: 12,
          boxShadow: "0 10px 40px -10px rgba(0,0,0,0.2)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontWeight: 500,
          fontSize: 14,
          borderLeft: `4px solid ${type === "success" ? "#10b981" : "#ef4444"}`,
          fontFamily: "inherit",
        }}
      >
        <span>{message}</span>
      </div>
    </div>
  );
};

// ── Password strength helper ────────────────────────────
const getStrength = (pass) => {
  if (!pass) return { score: 0, text: "" };
  let s = 0;
  if (pass.length >= 8) s++;
  if (/[A-Z]/.test(pass)) s++;
  if (/[0-9]/.test(pass)) s++;
  if (/[^A-Za-z0-9]/.test(pass)) s++;
  return { score: s, text: ["Weak", "Fair", "Good", "Strong"][s - 1] || "Weak" };
};

// ── Register Modal ──────────────────────────────────────
function RegisterModal({ onClose }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });
  const [loading, setLoading] = useState(false);

  const strength = getStrength(password);

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  };

  const validate = () => {
    if (!name.trim()) return "Full name is required.";
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email address is required.";
    if (!emailRx.test(email)) return "Please enter a valid email address.";
    if (!password) return "Password is required.";
    if (strength.score < 3) return "Password must be stronger (min 8 chars, uppercase, number).";
    if (password !== confirmPassword) return "Passwords do not match.";
    if (!role) return "Please select a role.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { showToast(err, "error"); return; }

    setLoading(true);
    try {
      await api.post("/register", { name, email, password, role });
      showToast("User registered successfully!", "success");
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      showToast(err.response?.data?.message || "Registration failed. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e) => { if (e.target === e.currentTarget) onClose(); };

  const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
    </svg>
  );
  const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.676 12.553a11.249 11.249 0 01-2.631 4.31l-3.099-3.099a5.25 5.25 0 00-6.71-6.71L7.759 4.577a11.217 11.217 0 014.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113z" />
      <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0115.75 12zM12.53 15.713l-4.243-4.244a3.75 3.75 0 004.243 4.243z" />
      <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 00-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A5.25 5.25 0 016.75 12z" />
    </svg>
  );

  return (
    <div className="modal-overlay" onClick={handleBackdrop}>
      <Toast message={toast.message} type={toast.type} />
      <div className="modal-box">
        <button className="modal-close-btn" onClick={onClose} aria-label="Close">×</button>

        <h2>Register User</h2>
        <p className="subtitle">Fill in the details below to create a new account.</p>

        <form noValidate onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="input-group">
            <label htmlFor="reg-name">Full Name</label>
            <input id="reg-name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          {/* Email */}
          <div className="input-group">
            <label htmlFor="reg-email">Email Address</label>
            <input id="reg-email" type="text" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          {/* Password */}
          <div className="input-group has-icon">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type={showPass ? "text" : "password"}
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="button" className="password-toggle" onClick={() => setShowPass(!showPass)} tabIndex="-1">
              {showPass ? <EyeIcon /> : <EyeOffIcon />}
            </button>
            {password && (
              <div className={`password-strength-container strength-${strength.score}`}>
                <div className="password-strength-bars">
                  {[0, 1, 2, 3].map((i) => <div key={i} className={`strength-bar bar-${i}`} />)}
                </div>
                <span className="strength-text">{strength.text} Password</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="input-group has-icon">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              type={showConfirm ? "text" : "password"}
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <button type="button" className="password-toggle" onClick={() => setShowConfirm(!showConfirm)} tabIndex="-1">
              {showConfirm ? <EyeIcon /> : <EyeOffIcon />}
            </button>
          </div>

          {/* Role */}
          <div className="input-group">
            <label htmlFor="reg-role">Role</label>
            <select id="reg-role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="" disabled>Select a role</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="employee">Employee</option>
            </select>
          </div>

          <button type="submit" className="modal-submit-btn" disabled={loading}>
            {loading ? "Registering…" : "Register User"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Dashboard ───────────────────────────────────────────
export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/user")
      .then((res) => setUser(res.data))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("company_name");
    navigate("/");
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="dashboard-layout">
      {/* Register Modal */}
      {showRegister && <RegisterModal onClose={() => setShowRegister(false)} />}

      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="brand-logo" onClick={closeSidebar}>
            <div className="brand-icon-wrapper"><Box /></div>
            <span>Workfront</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active" onClick={closeSidebar}>
            <LayoutDashboard /><span>Dashboard</span>
          </Link>
          <Link to="/profile" className="nav-item" onClick={closeSidebar}>
            <User /><span>Profile</span>
          </Link>
          <Link to="/settings" className="nav-item" onClick={closeSidebar}>
            <Settings /><span>Settings</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="nav-item"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
            onClick={() => { closeSidebar(); setShowRegister(true); }}
          >
            <Users /><span>Register User</span>
          </button>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut /><span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? "visible" : ""}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Main Content */}
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <button type="button" className="menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
              <Menu size={24} />
            </button>
            <h2 className="header-title">Overview</h2>
          </div>
          <div className="header-right">
            <div className="user-profile-widget">
              <div className="user-avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
              <div className="user-info">
                <span className="user-name">{user?.name || "Loading..."}</span>
                <span className="user-role">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="welcome-section glass-card">
            <div className="welcome-content">
              <h1 className="welcome-title">Welcome back, {user?.name?.split(" ")[0] || "User"}! 👋</h1>
              <p className="welcome-subtitle">
                Here's what's happening with your projects today. You have 3 new notifications to review.
              </p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card glass-card">
              <div className="stat-icon indigo"><Users size={24} /></div>
              <div className="stat-info">
                <span className="stat-value">1,248</span>
                <span className="stat-label">Total Users</span>
              </div>
            </div>
            <div className="stat-card glass-card">
              <div className="stat-icon emerald"><Activity size={24} /></div>
              <div className="stat-info">
                <span className="stat-value">84.2%</span>
                <span className="stat-label">System Activity</span>
              </div>
            </div>
            <div className="stat-card glass-card">
              <div className="stat-icon rose"><TrendingUp size={24} /></div>
              <div className="stat-info">
                <span className="stat-value">+24%</span>
                <span className="stat-label">Weekly Growth</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ minHeight: "300px" }}>
            <h3 style={{ margin: "0 0 16px 0", fontSize: "18px", fontWeight: "600" }}>Recent Activity</h3>
            <p style={{ color: "#94a3b8" }}>Your recent activity will appear here once you start using the system.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
