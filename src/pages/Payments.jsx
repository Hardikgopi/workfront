import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard, IndianRupee, CircleCheckBig, Clock3, RotateCw } from "lucide-react";
import Loader from "../components/Loader";
import { createPayment, getPayments, syncPayment } from "../api/modules";
import "../styles/dashboard.css";

export default function Payments() {
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [payments, setPayments] = useState([]);
  const [syncingId, setSyncingId] = useState(null);
  const [form, setForm] = useState({
    amount: "",
    currency: "INR",
    reference_id: "",
    description: "",
    ticket_id: "",
    customer_name: "",
    customer_contact: "",
    customer_email: "",
    callback_url: "",
  });
  const navigate = useNavigate();

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await getPayments();
      const list = res.data?.data || res.data;
      setPayments(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch payments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleCreatePayment = async (e) => {
    e.preventDefault();

    const payload = {
      amount: Number(form.amount),
      currency: form.currency || "INR",
      reference_id: form.reference_id || undefined,
      description: form.description || undefined,
      ticket_id: form.ticket_id ? Number(form.ticket_id) : undefined,
      callback_url: form.callback_url || undefined,
      customer: {
        name: form.customer_name || undefined,
        contact: form.customer_contact || undefined,
        email: form.customer_email || undefined,
      },
      notify: { sms: true, email: true },
      reminder_enable: true,
      callback_method: "get",
    };

    try {
      await createPayment(payload);
      setForm({
        amount: "",
        currency: "INR",
        reference_id: "",
        description: "",
        ticket_id: "",
        customer_name: "",
        customer_contact: "",
        customer_email: "",
        callback_url: "",
      });
      fetchPayments();
      alert("Payment link created");
    } catch (err) {
      console.error("Failed to create payment", err);
      alert(err?.response?.data?.message || "Failed to create payment link");
    }
  };

  const handleSync = async (id) => {
    setSyncingId(id);
    try {
      await syncPayment(id);
      fetchPayments();
    } catch (err) {
      console.error("Failed to sync payment", err);
      alert("Failed to sync payment status");
    } finally {
      setSyncingId(null);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "paid") return { background: "#14532d", color: "#dcfce7", border: "1px solid #22c55e" };
    if (s === "cancelled") return { background: "#7f1d1d", color: "#fee2e2", border: "1px solid #ef4444" };
    if (s === "expired") return { background: "#78350f", color: "#ffedd5", border: "1px solid #f59e0b" };
    return { background: "#1e293b", color: "#e2e8f0", border: "1px solid #475569" };
  };

  const formatDateTime = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleString();
  };

  const summary = useMemo(() => {
    const total = payments.length;
    const paid = payments.filter((p) => (p.status || "").toLowerCase() === "paid").length;
    const amountPaid = payments.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0);
    const pending = payments.filter((p) => (p.status || "").toLowerCase() === "created").length;
    return { total, paid, amountPaid, pending };
  }, [payments]);

  const labelStyle = { color: "#cbd5e1", fontSize: "13px", marginBottom: "6px", display: "block" };
  const inputStyle = {
    width: "100%",
    background: "#0b1220",
    border: "1px solid #243247",
    color: "#e2e8f0",
    borderRadius: "10px",
    padding: "11px 12px",
    outline: "none",
  };

  return (
    <div className="dashboard-layout">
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
          <Link to="/contacts" className="nav-item" onClick={closeSidebar}><User /><span>Contacts</span></Link>
          <Link to="/tasks" className="nav-item" onClick={closeSidebar}><Settings /><span>Tasks</span></Link>
          <Link to="/payments" className="nav-item active" onClick={closeSidebar}><CreditCard /><span>Payments</span></Link>
          <Link to="/register" className="nav-item" onClick={closeSidebar}><UserPlus /><span>Register User</span></Link>
        </nav>
        <div className="sidebar-footer">
          <button type="button" className="logout-btn" onClick={handleLogout}><LogOut /><span>Sign Out</span></button>
        </div>
      </aside>

      <div className={`sidebar-backdrop ${sidebarOpen ? "visible" : ""}`} onClick={closeSidebar} aria-hidden="true" />

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-left">
            <button type="button" className="menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
              <Menu size={24} />
            </button>
            <h2 className="header-title">Payments Hub</h2>
          </div>
        </header>

        <main className="dashboard-content">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "12px", marginBottom: "16px" }}>
            <div className="glass-card" style={{ padding: "14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: "#94a3b8" }}>Total Links</span><CreditCard size={18} color="#38bdf8" /></div><div style={{ fontSize: "24px", fontWeight: 700, color: "#f8fafc", marginTop: "8px" }}>{summary.total}</div></div>
            <div className="glass-card" style={{ padding: "14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: "#94a3b8" }}>Paid</span><CircleCheckBig size={18} color="#22c55e" /></div><div style={{ fontSize: "24px", fontWeight: 700, color: "#86efac", marginTop: "8px" }}>{summary.paid}</div></div>
            <div className="glass-card" style={{ padding: "14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: "#94a3b8" }}>Amount Paid</span><IndianRupee size={18} color="#f59e0b" /></div><div style={{ fontSize: "24px", fontWeight: 700, color: "#fcd34d", marginTop: "8px" }}>{summary.amountPaid}</div></div>
            <div className="glass-card" style={{ padding: "14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><span style={{ color: "#94a3b8" }}>Pending</span><Clock3 size={18} color="#cbd5e1" /></div><div style={{ fontSize: "24px", fontWeight: 700, color: "#e2e8f0", marginTop: "8px" }}>{summary.pending}</div></div>
          </div>

          <div className="glass-card" style={{ marginBottom: "16px", padding: "0", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", background: "linear-gradient(90deg, rgba(14,116,144,0.25), rgba(30,41,59,0.4))", borderBottom: "1px solid #263246" }}>
              <h3 style={{ margin: 0, color: "#e2e8f0" }}>Create Payment Link</h3>
              <p style={{ margin: "4px 0 0", color: "#94a3b8", fontSize: "13px" }}>Create and send a new Razorpay payment link with customer details.</p>
            </div>

            <form onSubmit={handleCreatePayment} style={{ padding: "16px", display: "grid", gap: "14px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Amount (Paise)</label>
                  <input required type="number" min="100" placeholder="1000" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Currency</label>
                  <input placeholder="INR" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} style={inputStyle} />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Reference ID</label>
                  <input placeholder="ORDER-1001" value={form.reference_id} onChange={(e) => setForm({ ...form, reference_id: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Ticket ID (Optional)</label>
                  <input placeholder="9" value={form.ticket_id} onChange={(e) => setForm({ ...form, ticket_id: e.target.value })} style={inputStyle} />
                </div>
              </div>

              <div style={{ padding: "12px", border: "1px solid #263246", borderRadius: "10px", background: "rgba(8,15,28,0.45)" }}>
                <div style={{ color: "#cbd5e1", fontWeight: 600, marginBottom: "10px", fontSize: "13px" }}>Customer Info</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={labelStyle}>Name</label>
                    <input placeholder="Customer name" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Contact</label>
                    <input placeholder="+919000000000" value={form.customer_contact} onChange={(e) => setForm({ ...form, customer_contact: e.target.value })} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Email</label>
                    <input placeholder="mail@example.com" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} style={inputStyle} />
                  </div>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Callback URL</label>
                <input placeholder="https://your-domain.com/payment/callback" value={form.callback_url} onChange={(e) => setForm({ ...form, callback_url: e.target.value })} style={inputStyle} />
              </div>

              <div>
                <label style={labelStyle}>Description</label>
                <textarea rows={3} placeholder="Payment description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ ...inputStyle, resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" className="modal-submit-btn" style={{ width: "auto", minWidth: "220px", margin: 0 }}>Generate Payment Link</button>
              </div>
            </form>
          </div>

          <div className="glass-card" style={{ minHeight: "260px" }}>
            {loading && <Loader />}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
              <h3 style={{ marginTop: 0, marginBottom: 0 }}>Payment Records</h3>
              <button type="button" onClick={fetchPayments} style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#0f172a", border: "1px solid #334155", color: "#e2e8f0", padding: "6px 10px", borderRadius: "8px", cursor: "pointer" }}><RotateCw size={14} /> Refresh</button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 8px", minWidth: "980px" }}>
                <thead>
                  <tr>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>ID</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Reference</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Amount</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Paid</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Due</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Status</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Paid At</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Link</th>
                    <th style={{ padding: "8px", color: "#94a3b8", textAlign: "left" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} style={{ background: "rgba(15,23,42,0.55)", border: "1px solid #1e293b" }}>
                      <td style={{ padding: "10px", color: "#e2e8f0", borderTopLeftRadius: "8px", borderBottomLeftRadius: "8px" }}>#{p.id}</td>
                      <td style={{ padding: "10px", color: "#e2e8f0" }}>{p.reference_id || "-"}</td>
                      <td style={{ padding: "10px", color: "#e2e8f0" }}>{p.amount} {p.currency}</td>
                      <td style={{ padding: "10px", color: "#86efac" }}>{p.amount_paid ?? 0}</td>
                      <td style={{ padding: "10px", color: "#fca5a5" }}>{p.amount_due ?? 0}</td>
                      <td style={{ padding: "10px" }}><span style={{ ...getStatusBadgeStyle(p.status), padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600 }}>{p.status || "created"}</span></td>
                      <td style={{ padding: "10px", color: "#e2e8f0" }}>{formatDateTime(p.paid_at)}</td>
                      <td style={{ padding: "10px" }}>{p.short_url ? <a href={p.short_url} target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>Open</a> : <span style={{ color: "#64748b" }}>-</span>}</td>
                      <td style={{ padding: "10px", borderTopRightRadius: "8px", borderBottomRightRadius: "8px" }}>
                        <button type="button" onClick={() => handleSync(p.id)} disabled={syncingId === p.id} style={{ background: "transparent", border: "1px solid #475569", color: "#f8fafc", padding: "4px 8px", borderRadius: "6px", cursor: "pointer" }}>{syncingId === p.id ? "Syncing..." : "Sync"}</button>
                      </td>
                    </tr>
                  ))}
                  {!loading && payments.length === 0 && (
                    <tr><td colSpan="9" style={{ padding: "16px", textAlign: "center", color: "#94a3b8" }}>No payments found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
