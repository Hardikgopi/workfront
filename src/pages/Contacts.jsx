import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard } from "lucide-react";
import NotesFeed from "../components/NotesFeed";
import Loader from "../components/Loader";
import { getContacts, createContact, updateContact } from "../api/modules";
import "../styles/dashboard.css";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const navigate = useNavigate();

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const res = await getContacts();
      const list = res.data?.data || res.data;
      setContacts(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch contacts", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
      if (selectedContact.id === 'new') {
        await createContact(data);
      } else {
        await updateContact(selectedContact.id, data);
      }
      setSelectedContact(null);
      fetchContacts();
    } catch (err) {
      console.error("Failed to save contact", err);
      alert("Failed to save contact.");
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
          <Link to="/leads" className="nav-item" onClick={closeSidebar}><Users /><span>Leads</span></Link>
          <Link to="/tickets" className="nav-item" onClick={closeSidebar}><Box /><span>Tickets</span></Link>
          <Link to="/contacts" className="nav-item active" onClick={closeSidebar}><User /><span>Contacts</span></Link>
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
            <h2 className="header-title">Contacts</h2>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="glass-card" style={{ minHeight: "300px" }}>
            {loading && <Loader />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: "0", fontSize: "18px", fontWeight: "600" }}>Contact Book</h3>
              <button onClick={() => setSelectedContact({ id: 'new', first_name: '' })} className="modal-submit-btn" style={{ width: 'auto', padding: '8px 16px', margin: 0 }}>Add Contact</button>
            </div>
            
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #334155" }}>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Name</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Job Title</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Company</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map(contact => (
                  <tr key={contact.id} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td style={{ padding: "12px", color: "#f8fafc" }}>
                      <div>{contact.first_name} {contact.last_name}</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>{contact.email} | {contact.phone}</div>
                    </td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>{contact.job_title}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>{contact.company}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => setSelectedContact(contact)} style={{ background: "transparent", border: "1px solid #475569", color: "#f8fafc", padding: "4px 8px", borderRadius: "4px", cursor: "pointer" }}>Profile</button>
                    </td>
                  </tr>
                ))}
                {contacts.length === 0 && (
                  <tr><td colSpan="4" style={{ padding: "12px", textAlign: "center", color: "#94a3b8" }}>No contacts found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          
          {selectedContact && (
            <div className="modal-overlay" onClick={(e) => { if(e.target === e.currentTarget) setSelectedContact(null) }}>
              <div className="modal-box" style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                <button className="modal-close-btn" onClick={() => setSelectedContact(null)}>×</button>
                <h2>{selectedContact.id === 'new' ? 'New Contact' : 'Contact Profile'}</h2>
                <form onSubmit={handleSaveContact}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="input-group">
                      <label>First Name</label>
                      <input name="first_name" required defaultValue={selectedContact.first_name} placeholder="First Name" />
                    </div>
                    <div className="input-group">
                      <label>Last Name</label>
                      <input name="last_name" defaultValue={selectedContact.last_name} placeholder="Last Name" />
                    </div>
                    <div className="input-group">
                      <label>Email</label>
                      <input name="email" type="email" defaultValue={selectedContact.email} placeholder="Email" />
                    </div>
                    <div className="input-group">
                      <label>Phone</label>
                      <input name="phone" defaultValue={selectedContact.phone} placeholder="Phone" />
                    </div>
                    <div className="input-group">
                      <label>Company</label>
                      <input name="company" defaultValue={selectedContact.company} placeholder="Company" />
                    </div>
                    <div className="input-group">
                      <label>Job Title</label>
                      <input name="job_title" defaultValue={selectedContact.job_title} placeholder="Job Title" />
                    </div>
                    <div className="input-group">
                      <label>Address</label>
                      <input name="address" defaultValue={selectedContact.address} placeholder="Address" />
                    </div>
                    <div className="input-group">
                      <label>City</label>
                      <input name="city" defaultValue={selectedContact.city} placeholder="City" />
                    </div>
                    <div className="input-group">
                      <label>Country</label>
                      <input name="country" defaultValue={selectedContact.country} placeholder="Country" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Notes</label>
                    <textarea name="notes" defaultValue={selectedContact.notes} placeholder="Additional notes..." rows={3}></textarea>
                  </div>
                  <button type="submit" className="modal-submit-btn">Save Contact</button>
                </form>

                {selectedContact.id !== 'new' && (
                  <NotesFeed relatedType="contact" relatedId={selectedContact.id} />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}


