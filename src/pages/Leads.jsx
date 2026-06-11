import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard } from "lucide-react";
import NotesFeed from "../components/NotesFeed";
import Loader from "../components/Loader";
import { getLeads, createLead, updateLead } from "../api/modules";
import "../styles/dashboard.css";

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const navigate = useNavigate();

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await getLeads();
      const list = res.data?.data || res.data;
      setLeads(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch leads", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSaveLead = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    
    // Parse numeric fields if needed
    if (data.value) data.value = parseFloat(data.value);

    try {
      if (selectedLead.id === 'new') {
        await createLead(data);
      } else {
        await updateLead(selectedLead.id, data);
      }
      setSelectedLead(null);
      fetchLeads();
    } catch (err) {
      console.error("Failed to save lead", err);
      alert("Failed to save lead. Please check the inputs.");
    }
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
          <Link to="/dashboard" className="nav-item" onClick={closeSidebar}><LayoutDashboard /><span>Dashboard</span></Link>
          <Link to="/leads" className="nav-item active" onClick={closeSidebar}><Users /><span>Leads</span></Link>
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
            <h2 className="header-title">Leads</h2>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="glass-card" style={{ minHeight: "300px" }}>
            {loading && <Loader />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: "0", fontSize: "18px", fontWeight: "600" }}>Leads Management</h3>
              <button onClick={() => setSelectedLead({ id: 'new', name: '', status: 'new' })} className="modal-submit-btn" style={{ width: 'auto', padding: '8px 16px', margin: 0 }}>Add Lead</button>
            </div>
            
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #334155" }}>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Name</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Company</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Status</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Value</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map(lead => (
                  <tr key={lead.id} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td style={{ padding: "12px", color: "#f8fafc" }}>
                      <div>{lead.name}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>{lead.email}</div>
                    </td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>{lead.company}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}><span style={{ padding: "4px 8px", background: "#334155", borderRadius: "12px", fontSize: "12px", textTransform: "capitalize" }}>{lead.status}</span></td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>${lead.value || 0}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => setSelectedLead(lead)} style={{ background: "transparent", border: "1px solid #475569", color: "#f8fafc", padding: "4px 8px", borderRadius: "4px", cursor: "pointer" }}>View / Edit</button>
                    </td>
                  </tr>
                ))}
                {leads.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: "12px", textAlign: "center", color: "#94a3b8" }}>No leads found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Lead Modal (Edit/View + Notes Feed) */}
          {selectedLead && (
            <div className="modal-overlay" onClick={(e) => { if(e.target === e.currentTarget) setSelectedLead(null) }}>
              <div className="modal-box" style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                <button className="modal-close-btn" onClick={() => setSelectedLead(null)}>×</button>
                <h2>{selectedLead.id === 'new' ? 'Create Lead' : 'Lead Details'}</h2>
                <form onSubmit={handleSaveLead}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="input-group">
                      <label>Name</label>
                      <input name="name" required defaultValue={selectedLead.name} placeholder="Lead Name" />
                    </div>
                    <div className="input-group">
                      <label>Email</label>
                      <input name="email" type="email" defaultValue={selectedLead.email} placeholder="Email" />
                    </div>
                    <div className="input-group">
                      <label>Phone</label>
                      <input name="phone" defaultValue={selectedLead.phone} placeholder="Phone" />
                    </div>
                    <div className="input-group">
                      <label>Company</label>
                      <input name="company" defaultValue={selectedLead.company} placeholder="Company" />
                    </div>
                    <div className="input-group">
                      <label>Status</label>
                      <select name="status" defaultValue={selectedLead.status || "new"}>
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="qualified">Qualified</option>
                        <option value="lost">Lost</option>
                        <option value="converted">Converted</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Source</label>
                      <select name="source" defaultValue={selectedLead.source || "Website"}>
                        <option value="Website">Website</option>
                        <option value="Referral">Referral</option>
                        <option value="Cold-Call">Cold-Call</option>
                      </select>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Value ($)</label>
                    <input name="value" type="number" step="0.01" defaultValue={selectedLead.value} placeholder="0" />
                  </div>
                  <div className="input-group">
                    <label>Notes</label>
                    <textarea name="notes" defaultValue={selectedLead.notes} placeholder="Any additional details..." rows={3}></textarea>
                  </div>
                  <button type="submit" className="modal-submit-btn">Save Lead</button>
                </form>

                {/* Render Notes Feed for existing leads */}
                {selectedLead.id !== 'new' && (
                  <NotesFeed relatedType="lead" relatedId={selectedLead.id} />
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}


