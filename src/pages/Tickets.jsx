import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard } from "lucide-react";
import NotesFeed from "../components/NotesFeed";
import Loader from "../components/Loader";
import { getTickets, createTicket, updateTicket, getUsers } from "../api/modules";
import "../styles/dashboard.css";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filterPriority, setFilterPriority] = useState("all");
  const navigate = useNavigate();

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await getTickets();
      const list = res.data?.data || res.data;
      setTickets(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch tickets", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await getUsers();
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, []);

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSaveTicket = async (e) => {
    e.preventDefault();
    const data = new FormData(e.target);

    if (!data.get("assigned_to")) data.delete("assigned_to");
    if (!data.get("category")) data.delete("category");

    try {
      if (selectedTicket.id === "new") {
        await createTicket(data);
      } else {
        await updateTicket(selectedTicket.id, data);
      }
      setSelectedTicket(null);
      fetchTickets();
    } catch (err) {
      console.error("Failed to save ticket", err);
      alert("Failed to save ticket.");
    }
  };

  const filteredTickets = filterPriority === "all"
    ? tickets
    : tickets.filter((t) => t.priority === filterPriority);

  const getUserName = (userId) => {
    if (!userId) return "Unassigned";
    const user = users.find((u) => u.id === userId);
    return user ? user.name : "Unknown";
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
          <Link to="/tickets" className="nav-item active" onClick={closeSidebar}><Box /><span>Tickets</span></Link>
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
            <h2 className="header-title">Support Tickets</h2>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="glass-card" style={{ minHeight: "300px" }}>
            {loading && <Loader />}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
              <h3 style={{ margin: "0", fontSize: "18px", fontWeight: "600" }}>Manage Tickets</h3>
              <div style={{ display: "flex", gap: "10px" }}>
                <select
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "#f8fafc" }}
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <button onClick={() => setSelectedTicket({ id: "new", title: "", priority: "medium", status: "open" })} className="modal-submit-btn" style={{ width: "auto", padding: "8px 16px", margin: 0 }}>Create Ticket</button>
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #334155" }}>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Ticket ID</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Title</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Category</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Assigned To</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Attachment</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Priority</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Status</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td style={{ padding: "12px", color: "#94a3b8", fontFamily: "monospace" }}>#{ticket.id}</td>
                    <td style={{ padding: "12px", color: "#f8fafc" }}>{ticket.title}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0", textTransform: "capitalize" }}>{ticket.category || "Uncategorized"}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>{getUserName(ticket.assigned_to)}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>
                      {ticket.attachment_url ? (
                        <a href={ticket.attachment_url} target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>
                          {ticket.attachment_name || "View File"}
                        </a>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>-</span>
                      )}
                    </td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>
                      <span style={{
                        padding: "4px 8px", borderRadius: "12px", fontSize: "12px",
                        background: ticket.priority === "critical" ? "#ef4444" : "#334155",
                        color: ticket.priority === "critical" ? "#fff" : "#e2e8f0", textTransform: "capitalize"
                      }}>{ticket.priority}</span>
                    </td>
                    <td style={{ padding: "12px", color: "#10b981", textTransform: "capitalize" }}>{ticket.status.replace("_", " ")}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => setSelectedTicket(ticket)} style={{ background: "transparent", border: "1px solid #475569", color: "#f8fafc", padding: "4px 8px", borderRadius: "4px", cursor: "pointer" }}>View</button>
                    </td>
                  </tr>
                ))}
                {filteredTickets.length === 0 && (
                  <tr><td colSpan="8" style={{ padding: "12px", textAlign: "center", color: "#94a3b8" }}>No tickets found for this criteria</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedTicket && (
            <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedTicket(null); }}>
              <div className="modal-box" style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                <button className="modal-close-btn" onClick={() => setSelectedTicket(null)}>X</button>
                <h2>{selectedTicket.id === "new" ? "New Support Ticket" : `Ticket #${selectedTicket.id}`}</h2>
                <form onSubmit={handleSaveTicket}>
                  <div className="input-group">
                    <label>Title</label>
                    <input name="title" required defaultValue={selectedTicket.title} placeholder="Ticket Title" />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <textarea name="description" defaultValue={selectedTicket.description} rows={4} placeholder="Describe the issue..."></textarea>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="input-group">
                      <label>Priority</label>
                      <select name="priority" defaultValue={selectedTicket.priority || "medium"}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Status</label>
                      <select name="status" defaultValue={selectedTicket.status || "open"}>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Category</label>
                      <select name="category" defaultValue={selectedTicket.category || ""}>
                        <option value="">(Auto-detect by AI)</option>
                        <option value="billing">Billing</option>
                        <option value="technical">Technical</option>
                        <option value="general">General</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Assigned To</label>
                      <select name="assigned_to" defaultValue={selectedTicket.assigned_to || ""}>
                        <option value="">Unassigned</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Attachment</label>
                    <input name="attachment" type="file" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" />
                    {selectedTicket.attachment_url && (
                      <div style={{ marginTop: "8px", color: "#cbd5e1", fontSize: "14px" }}>
                        File: {selectedTicket.attachment_name || "Attached file"}
                        <div>
                          <a href={selectedTicket.attachment_url} target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>
                            View current file
                          </a>
                        </div>
                      </div>
                    )}
                    {selectedTicket.id !== "new" && selectedTicket.attachment_url && (
                      <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px", fontSize: "14px", color: "#cbd5e1" }}>
                        <input type="checkbox" name="remove_attachment" value="1" />
                        Remove current attachment
                      </label>
                    )}
                  </div>

                  <button type="submit" className="modal-submit-btn">Save Ticket</button>
                </form>

                {selectedTicket.id !== "new" && (
                  <NotesFeed relatedType="ticket" relatedId={selectedTicket.id} />
                )}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}




