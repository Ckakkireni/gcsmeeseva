import { Link, Outlet, useNavigate } from "react-router-dom";
import { adminLogout } from "../../services/appwrite/authService.js";

export default function AdminLayout() {
  const navigate = useNavigate();

  const onLogout = async () => {
    await adminLogout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-shell admin-shell--desktop">
      <header className="admin-header card">
        <div>
          <strong>GCS Secure Submissions</strong>
          <p className="muted small">Administrator console — ciphertext only; decrypt offline.</p>
        </div>
        <nav className="admin-nav">
          <Link to="/admin/dashboard">Dashboard</Link>
          <Link to="/admin/submissions">Submissions</Link>
          <Link to="/admin/contacts">Contact</Link>
          <Link to="/admin/pricing">Pricing</Link>
          <button type="button" className="text-btn" onClick={onLogout}>
            Log out
          </button>
        </nav>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}