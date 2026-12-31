import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminLogin } from "../../services/appwrite/authService.js";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminLogin(email.trim(), password);
      navigate("/admin/dashboard", { replace: true });
    } catch {
      setError("Invalid credentials.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section admin-login-section">
      <div className="container card form-card admin-login-card">
        <h1>Administrator login</h1>
        <p className="muted">Provisioned accounts only. Enable MFA in your Appwrite account settings.</p>
        <form onSubmit={onSubmit} noValidate>
          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="muted small">
          <Link to="/">← Back to public website</Link>
        </p>
      </div>
    </section>
  );
}