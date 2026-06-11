import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard } from "lucide-react";
import "../styles/dashboard.css";

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="brand-logo" onClick={closeSidebar}>
            <div className="brand-icon-wrapper"><Box /></div>
            <span>Workfront</span>
          </Link>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active" onClick={closeSidebar}><LayoutDashboard /><span>Dashboard</span></Link>
          <Link to="/leads" className="nav-item" onClick={closeSidebar}><Users /><span>Leads</span></Link>
          <Link to="/tickets" className="nav-item" onClick={closeSidebar}><Box /><span>Tickets</span></Link>
          <Link to="/contacts" className="nav-item" onClick={closeSidebar}><User /><span>Contacts</span></Link>
          <Link to="/tasks" className="nav-item" onClick={closeSidebar}><Settings /><span>Tasks</span></Link>
          <Link to="/payments" className="nav-item" onClick={closeSidebar}><CreditCard /><span>Payments</span></Link>
          <Link to="/register" className="nav-item" onClick={closeSidebar}><UserPlus /><span>Register User</span></Link>
        </nav>
        <div className="sidebar-footer">
          <button type="button" className="logout-btn" onClick={handleLogout}><LogOut /><span>Sign Out</span></button>
        </div>
      </aside>

      <div className={`sidebar-backdrop ${sidebarOpen ? "visible" : ""}`} onClick={closeSidebar} aria-hidden="true" />

      {/* Main Content */}
      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <button type="button" className="menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
              <Menu size={24} />
            </button>
            <h2 className="header-title">Dashboard</h2>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="glass-card">
            <h3>Welcome to Workfront Dashboard</h3>
            <p>Select a module from the sidebar to continue.</p>
          </div>
        </main>
      </div>
    </div>
  );
}


