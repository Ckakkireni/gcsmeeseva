import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "./components/PublicLayout";
import DashboardLayout from "./components/DashboardLayout";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";
import DashboardHome from "./pages/dashboard/DashboardHome";
import ServicePage from "./pages/dashboard/ServicePage";
import MemberPage from "./pages/dashboard/MemberPage";
import AdminLayout from "./components/admin/AdminLayout";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminSubmissionsPage from "./pages/admin/AdminSubmissionsPage";
import AdminSubmissionDetailPage from "./pages/admin/AdminSubmissionDetailPage";
import AdminContactsPage from "./pages/admin/AdminContactsPage";
import AdminServicePricingPage from "./pages/admin/AdminServicePricingPage";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="partners" element={<Navigate to="/" replace />} />
        <Route path="members/login" element={<Navigate to="/dashboard" replace />} />
        <Route path="members/create-account" element={<Navigate to="/dashboard" replace />} />
        <Route path="members/forgot-password" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardHome />} />
        <Route path="register" element={<Navigate to="/dashboard" replace />} />
        <Route path="wallet" element={<Navigate to="/dashboard" replace />} />
        <Route path="m/:slug" element={<MemberPage />} />
        <Route path="services/:slug" element={<ServicePage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="submissions" element={<AdminSubmissionsPage />} />
        <Route path="submissions/:submissionId" element={<AdminSubmissionDetailPage />} />
        <Route path="contacts" element={<AdminContactsPage />} />
        <Route path="pricing" element={<AdminServicePricingPage />} />
        <Route path="settings" element={<Navigate to="/admin/pricing" replace />} />
      </Route>
    </Routes>
  );
}