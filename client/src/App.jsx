import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";

import Dashboard from "./pages/user/Dashboard";
import Vault from "./pages/user/Vault";
import SecureNotes from "./pages/user/SecureNotes";
import Profile from "./pages/user/Profile";
import Support from "./pages/support/Support";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import LoginHistory from "./pages/admin/LoginHistory";
import RegistrationStatistics from "./pages/admin/RegistrationStatistics";
import SupportManagement from "./pages/admin/SupportManagement";

import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./components/layout/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";
import MainLayout from "./components/layout/MainLayout";
import AdminLayout from "./components/layout/AdminLayout";

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/passwords" element={<Vault />} />
            <Route path="/notes" element={<SecureNotes />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/support" element={<Support />} />

            
          </Route>
        </Route>
        <Route element={<AdminRoute />}>
  <Route element={<AdminLayout />}>
    <Route path="/admin/dashboard" element={<AdminDashboard />} />
    <Route path="/admin/users" element={<UserManagement />} />
    <Route path="/admin/login-history" element={<LoginHistory />} />
    <Route
      path="/admin/registration-stats"
      element={<RegistrationStatistics />}
    />
    <Route path="/admin/profile" element={<Profile />} />
    <Route path="/admin/support" element={<SupportManagement />} />
  </Route>
</Route>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
    </>
  );
}

export default App;