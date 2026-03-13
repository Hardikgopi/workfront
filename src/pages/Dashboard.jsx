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
  Box
} from "lucide-react";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/user")
      .then((res) => {
        setUser(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/");
        }
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="brand-logo" onClick={closeSidebar}>
            <div className="brand-icon-wrapper">
              <Box />
            </div>
            <span>Workfront</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active" onClick={closeSidebar}>
            <LayoutDashboard />
            <span>Dashboard</span>
          </Link>
          <Link to="/profile" className="nav-item" onClick={closeSidebar}>
            <User />
            <span>Profile</span>
          </Link>
          <Link to="/settings" className="nav-item" onClick={closeSidebar}>
            <Settings />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="logout-btn" onClick={handleLogout}>
            <LogOut />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? "visible" : ""}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      {/* Main Content Area */}
      <div className="dashboard-main">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>
            <h2 className="header-title">Overview</h2>
          </div>

          <div className="header-right">
            <div className="user-profile-widget">
              <div className="user-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="user-info">
                <span className="user-name">{user?.name || "Loading..."}</span>
                <span className="user-role">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="dashboard-content">
          <div className="welcome-section glass-card">
            <div className="welcome-content">
              <h1 className="welcome-title">
                Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
              </h1>
              <p className="welcome-subtitle">
                Here's what's happening with your projects today. You have 3 new notifications to review.
              </p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card glass-card">
              <div className="stat-icon indigo">
                <Users size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-value">1,248</span>
                <span className="stat-label">Total Users</span>
              </div>
            </div>

            <div className="stat-card glass-card">
              <div className="stat-icon emerald">
                <Activity size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-value">84.2%</span>
                <span className="stat-label">System Activity</span>
              </div>
            </div>

            <div className="stat-card glass-card">
              <div className="stat-icon rose">
                <TrendingUp size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-value">+24%</span>
                <span className="stat-label">Weekly Growth</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ minHeight: '300px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Recent Activity</h3>
            <p style={{ color: '#94a3b8' }}>Your recent activity will appear here once you start using the system.</p>
          </div>
        </main>
      </div>
    </div>
  );
}
