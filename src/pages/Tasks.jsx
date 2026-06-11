import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, User, Settings, LogOut, Menu, Box, UserPlus, CreditCard } from "lucide-react";
import NotesFeed from "../components/NotesFeed";
import Loader from "../components/Loader";
import { getTasks, createTask, updateTask } from "../api/modules";
import "../styles/dashboard.css";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await getTasks();
      const list = res.data?.data || res.data;
      setTasks(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const closeSidebar = () => setSidebarOpen(false);
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
      if (selectedTask.id === 'new') {
        await createTask(data);
      } else {
        await updateTask(selectedTask.id, data);
      }
      setSelectedTask(null);
      fetchTasks();
    } catch (err) {
      console.error("Failed to save task", err);
      alert("Failed to save task.");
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
          <Link to="/contacts" className="nav-item" onClick={closeSidebar}><User /><span>Contacts</span></Link>
          <Link to="/tasks" className="nav-item active" onClick={closeSidebar}><Settings /><span>Tasks</span></Link>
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
            <h2 className="header-title">Tasks Management</h2>
          </div>
        </header>

        <main className="dashboard-content">

          {/* KPI Cards for Kanban View Simulation */}
          <div className="stats-grid" style={{ marginBottom: "24px" }}>
            <div className="stat-card glass-card">
              <div className="stat-info">
                <span className="stat-value">{tasks.filter(t => t.status === 'todo').length}</span>
                <span className="stat-label">To Do</span>
              </div>
            </div>
            <div className="stat-card glass-card">
              <div className="stat-info">
                <span className="stat-value">{tasks.filter(t => t.status === 'in_progress').length}</span>
                <span className="stat-label">In Progress</span>
              </div>
            </div>
            <div className="stat-card glass-card">
              <div className="stat-info">
                <span className="stat-value">{tasks.filter(t => t.status === 'done').length}</span>
                <span className="stat-label">Done</span>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ minHeight: "300px" }}>
            {loading && <Loader />}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: "0", fontSize: "18px", fontWeight: "600" }}>Task List</h3>
              <button onClick={() => setSelectedTask({ id: 'new', title: '' })} className="modal-submit-btn" style={{ width: 'auto', padding: '8px 16px', margin: 0 }}>Add Task</button>
            </div>
            
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #334155" }}>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Title</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Status</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Priority</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Due Date</th>
                  <th style={{ padding: "12px", color: "#94a3b8" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task.id} style={{ borderBottom: "1px solid #1e293b" }}>
                    <td style={{ padding: "12px", color: "#f8fafc" }}>{task.title}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0", textTransform: "capitalize" }}>{(task.status || '').replace('_', ' ')}</td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>
                      <span style={{ 
                        padding: "4px 8px", borderRadius: "12px", fontSize: "12px",
                        background: task.priority === 'high' ? '#ef4444' : task.priority === 'medium' ? '#f59e0b' : '#334155',
                        color: task.priority === 'high' || task.priority === 'medium' ? '#fff' : '#e2e8f0', textTransform: "capitalize"
                      }}>{task.priority}</span>
                    </td>
                    <td style={{ padding: "12px", color: "#e2e8f0" }}>{task.due_date ? new Date(task.due_date).toLocaleDateString() : 'None'}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => setSelectedTask(task)} style={{ background: "transparent", border: "1px solid #475569", color: "#f8fafc", padding: "4px 8px", borderRadius: "4px", cursor: "pointer" }}>View</button>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr><td colSpan="5" style={{ padding: "12px", textAlign: "center", color: "#94a3b8" }}>No tasks found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {selectedTask && (
            <div className="modal-overlay" onClick={(e) => { if(e.target === e.currentTarget) setSelectedTask(null) }}>
              <div className="modal-box" style={{ maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                <button className="modal-close-btn" onClick={() => setSelectedTask(null)}>×</button>
                <h2>{selectedTask.id === 'new' ? 'Create Task' : 'Task Details'}</h2>
                <form onSubmit={handleSaveTask}>
                  <div className="input-group">
                    <label>Title</label>
                    <input name="title" required defaultValue={selectedTask.title} placeholder="Task title" />
                  </div>
                  <div className="input-group">
                    <label>Description</label>
                    <textarea name="description" defaultValue={selectedTask.description} placeholder="Description" rows={3}></textarea>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="input-group">
                      <label>Priority</label>
                      <select name="priority" defaultValue={selectedTask.priority || "medium"}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Status</label>
                      <select name="status" defaultValue={selectedTask.status || "todo"}>
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Due Date</label>
                    <input name="due_date" type="date" defaultValue={selectedTask.due_date ? selectedTask.due_date.split('T')[0] : ''} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <div className="input-group">
                      <label>Related Type</label>
                      <select name="related_type" defaultValue={selectedTask.related_type || ""}>
                        <option value="">None</option>
                        <option value="lead">Lead</option>
                        <option value="ticket">Ticket</option>
                        <option value="contact">Contact</option>
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Related ID</label>
                      <input name="related_id" type="number" defaultValue={selectedTask.related_id || ""} placeholder="ID" />
                    </div>
                  </div>

                  <button type="submit" className="modal-submit-btn">Save Task</button>
                </form>
                
                {selectedTask.id !== 'new' && (
                  <NotesFeed relatedType="task" relatedId={selectedTask.id} />
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}


