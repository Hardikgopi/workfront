import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import OwnerLogin from "./pages/OwnerLogin";
import Leads from "./pages/Leads";
import Tickets from "./pages/Tickets";
import Contacts from "./pages/Contacts";
import Tasks from "./pages/Tasks";
import Register from "./pages/Register";
import Payments from "./pages/Payments";
import { onMessageListener } from "./firebase";

function App() {
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    // Listen for foreground messages
    const unsubscribe = onMessageListener((payload) => {
      console.log("New message received (Foreground): ", payload);

      const title = payload?.notification?.title || "New Notification";
      const body = payload?.notification?.body || "You have a new message.";

      // 1. Show custom in-app Toast
      setToastMessage({ title, body });
      setTimeout(() => setToastMessage(null), 5000); // Disappear after 5s

      // 2. Also try OS-level Notification if permitted
      if (Notification.permission === "granted") {
        new Notification(title, {
          body: body,
          icon: payload?.notification?.image || "/firebase-logo.png",
        });
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  return (
    <BrowserRouter>
      {/* GLOBAL TOAST OVERLAY FOR FOREGROUND PUSH NOTIFICATIONS */}
      {toastMessage && (
        <div style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          backgroundColor: "#4ade80",
          color: "#064e3b",
          padding: "16px 20px",
          borderRadius: "8px",
          boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
          zIndex: 9999,
          maxWidth: "350px",
          animation: "slideIn 0.3s ease-out forwards"
        }}>
          <h4 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: "bold" }}>Notification: {toastMessage.title}</h4>
          <p style={{ margin: 0, fontSize: "14px" }}>{toastMessage.body}</p>
        </div>
      )}

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/owner" element={<OwnerLogin />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
        <Route path="/tickets" element={<ProtectedRoute><Tickets /></ProtectedRoute>} />
        <Route path="/contacts" element={<ProtectedRoute><Contacts /></ProtectedRoute>} />
        <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
        <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
        <Route path="/register" element={<ProtectedRoute><Register /></ProtectedRoute>} />

      </Routes>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </BrowserRouter>
  );
}

export default App;
