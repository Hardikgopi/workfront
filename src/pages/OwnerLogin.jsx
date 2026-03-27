import { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import "../styles/owner.css";

// ── Toast ───────────────────────────────────────────────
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

// ── Password strength ───────────────────────────────────
const getStrength = (pass) => {
  if (!pass) return { score: 0, text: "" };
  let s = 0;
  if (pass.length >= 8) s++;
  if (/[A-Z]/.test(pass)) s++;
  if (/[0-9]/.test(pass)) s++;
  if (/[^A-Za-z0-9]/.test(pass)) s++;
  return { score: s, text: ["Weak", "Fair", "Good", "Strong"][s - 1] || "Weak" };
};

// ── Eye SVGs ────────────────────────────────────────────
const EyeOn = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
    <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
  </svg>
);
const EyeOff = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3.53 2.47a.75.75 0 00-1.06 1.06l18 18a.75.75 0 101.06-1.06l-18-18zM22.676 12.553a11.249 11.249 0 01-2.631 4.31l-3.099-3.099a5.25 5.25 0 00-6.71-6.71L7.759 4.577a11.217 11.217 0 014.242-.827c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113z" />
    <path d="M15.75 12c0 .18-.013.357-.037.53l-4.244-4.243A3.75 3.75 0 0115.75 12zM12.53 15.713l-4.243-4.244a3.75 3.75 0 004.243 4.243z" />
    <path d="M6.75 12c0-.619.107-1.213.304-1.764l-3.1-3.1a11.25 11.25 0 00-2.63 4.31c-.12.362-.12.752 0 1.114 1.489 4.467 5.704 7.69 10.675 7.69 1.5 0 2.933-.294 4.242-.827l-2.477-2.477A5.25 5.25 0 016.75 12z" />
  </svg>
);

// ── STEP 1 — Email ──────────────────────────────────────
function StepEmail({ onSuccess }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return showToast("Email address is required.");
    if (!emailRx.test(email)) return showToast("Please enter a valid email address.");

    setLoading(true);
    try {
      await api.post("/owner/send-otp", { email });
      showToast("OTP sent to your email!", "success");
      setTimeout(() => onSuccess(email), 1000);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toast message={toast.message} type={toast.type} />
      <div className="owner-step-badge">Step 1 of 3</div>
      <h2>Owner Access</h2>
      <p className="subtitle">Enter your email to receive a one-time password.</p>

      <form className="owner-form" noValidate onSubmit={handleSendOtp}>
        <div className="input-group">
          <label htmlFor="owner-email">Email Address</label>
          <input
            id="owner-email"
            type="text"
            placeholder="owner@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button type="submit" className="owner-submit-btn" disabled={loading}>
          {loading ? (
            <span className="btn-loading"><span className="spinner" />Sending OTP…</span>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Generate OTP
            </>
          )}
        </button>
      </form>
    </>
  );
}

// ── STEP 2 — OTP ────────────────────────────────────────
function StepOtp({ email, onSuccess, onBack }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  };

  const handleOtpChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) {
      document.getElementById(`otp-${idx + 1}`)?.focus();
    }
  };

  const handleOtpKey = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const paste = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (paste.length) {
      setOtp([...paste.split(""), ...Array(6).fill("")].slice(0, 6));
      document.getElementById(`otp-${Math.min(paste.length, 5)}`)?.focus();
    }
    e.preventDefault();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) return showToast("Please enter the complete 6-digit OTP.");

    setLoading(true);
    try {
      await api.post("/owner/verify-otp", { email, otp: code });
      showToast("OTP verified successfully!", "success");
      setTimeout(() => onSuccess(), 800);
    } catch (err) {
      showToast(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await api.post("/owner/send-otp", { email });
      showToast("OTP resent to your email!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <Toast message={toast.message} type={toast.type} />
      <div className="owner-step-badge">Step 2 of 3</div>
      <h2>Verify OTP</h2>
      <p className="subtitle">
        We sent a 6-digit code to <strong>{email}</strong>. Enter it below.
      </p>

      <form className="owner-form" noValidate onSubmit={handleVerify}>
        <div className="otp-boxes" onPaste={handleOtpPaste}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              id={`otp-${idx}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              className="otp-cell"
              onChange={(e) => handleOtpChange(e.target.value, idx)}
              onKeyDown={(e) => handleOtpKey(e, idx)}
            />
          ))}
        </div>

        <button type="submit" className="owner-submit-btn" disabled={loading}>
          {loading ? (
            <span className="btn-loading"><span className="spinner" />Verifying…</span>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Verify OTP
            </>
          )}
        </button>
      </form>

      <div className="owner-actions">
        <button className="owner-link-btn" onClick={onBack}>← Change email</button>
        <button className="owner-link-btn" onClick={handleResend} disabled={resending}>
          {resending ? "Resending…" : "Resend OTP"}
        </button>
      </div>
    </>
  );
}

// ── STEP 3 — Register ───────────────────────────────────
function StepRegister() {
  const navigate = useNavigate();
  const [companyName, setCompanyName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const strength = getStrength(adminPassword);

  const showToast = (message, type = "error") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3500);
  };

  const validate = () => {
    if (!companyName.trim()) return "Company name is required.";
    if (!adminName.trim()) return "Admin name is required.";
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!adminEmail) return "Admin email address is required.";
    if (!emailRx.test(adminEmail)) return "Please enter a valid admin email address.";
    if (!adminPassword) return "Admin password is required.";
    if (strength.score < 3) return "Password must be stronger (min 8 chars, uppercase, number).";
    if (adminPassword !== confirmPassword) return "Passwords do not match.";
    return null;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return showToast(err);

    setLoading(true);
    try {
      await api.post("/create-customer-company", {
        company_name: companyName,
        admin_name: adminName,
        admin_email: adminEmail,
        admin_password: adminPassword,
      });
      showToast("Owner account created successfully!", "success");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      showToast(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toast message={toast.message} type={toast.type} />
      <div className="owner-step-badge">Step 3 of 3</div>
      <h2>Create Owner Account</h2>
      <p className="subtitle">Complete your profile to finish registration.</p>

      <form className="owner-form" noValidate onSubmit={handleRegister}>
        {/* Company Name */}
        <div className="input-group">
          <label htmlFor="reg-company">Company Name</label>
          <input id="reg-company" placeholder="Acme Corp" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>

        {/* Admin Name */}
        <div className="input-group">
          <label htmlFor="reg-name">Admin Name</label>
          <input id="reg-name" placeholder="John Doe" value={adminName} onChange={(e) => setAdminName(e.target.value)} />
        </div>

        {/* Admin Email */}
        <div className="input-group">
          <label htmlFor="reg-email">Admin Email Address</label>
          <input id="reg-email" type="text" placeholder="admin@company.com" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
        </div>

        {/* Admin Password */}
        <div className="input-group has-icon">
          <label htmlFor="reg-password">Admin Password</label>
          <input
            id="reg-password"
            type={showPass ? "text" : "password"}
            placeholder="Create a strong password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
          />
          <button type="button" className="password-toggle" onClick={() => setShowPass(!showPass)} tabIndex="-1"
            aria-label={showPass ? "Hide password" : "Show password"}>
            {showPass ? <EyeOn /> : <EyeOff />}
          </button>
          {adminPassword && (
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
          <button type="button" className="password-toggle" onClick={() => setShowConfirm(!showConfirm)} tabIndex="-1"
            aria-label={showConfirm ? "Hide password" : "Show password"}>
            {showConfirm ? <EyeOn /> : <EyeOff />}
          </button>
        </div>

        <button type="submit" className="owner-submit-btn" disabled={loading}>
          {loading ? (
            <span className="btn-loading"><span className="spinner" />Creating Account…</span>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Create Owner Account
            </>
          )}
        </button>
      </form>
    </>
  );
}

// ── Main Page ───────────────────────────────────────────
export default function OwnerLogin() {
  const [step, setStep] = useState(1); // 1 | 2 | 3
  const [email, setEmail] = useState("");

  return (
    <div className="owner-page-wrapper">
      <div className="owner-container">
        {/* Left graphic */}
        <div className="owner-graphic">
          <div className="owner-graphic-inner">
            <div className="owner-graphic-icon">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
              </svg>
            </div>
            <h1>Owner Portal</h1>
            <p>Securely register your organisation and get full control of the platform.</p>

            <div className="owner-steps-indicator">
              {["Email", "Verify OTP", "Register"].map((label, i) => (
                <div key={i} className={`owner-step-dot ${step > i + 1 ? "done" : step === i + 1 ? "active" : ""}`}>
                  <div className="dot-circle">
                    {step > i + 1 ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>
                  <span className="dot-label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right form */}
        <div className="owner-form-container">
          {step === 1 && (
            <StepEmail onSuccess={(em) => { setEmail(em); setStep(2); }} />
          )}
          {step === 2 && (
            <StepOtp
              email={email}
              onSuccess={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <StepRegister />
          )}
        </div>
      </div>
    </div>
  );
}
