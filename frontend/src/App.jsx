import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LogoutPage from './pages/LogoutPage';
import AdminLoginPage from './pages/AdminLoginPage';
import MyDashboardPage from './pages/MyDashboardPage';
import BlogStudioPage from './pages/BlogStudioPage';
import OtherBlogsPage from './pages/OtherBlogsPage';
import SettingsPage from './pages/SettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function HomeRedirect() {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
}

function GuestOnlyRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/dashboard'} replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="app-shell">
            {/* Ambient Royal Blue & Gold Stadium Floodlights */}
            <div className="stadium-ambient" aria-hidden="true">
              <div className="stadium-orb blue" />
              <div className="stadium-orb gold" />
            </div>

            <Navbar />

            <main className="app-main">
              <Routes>
                <Route path="/" element={<HomeRedirect />} />

                <Route
                  path="/login"
                  element={
                    <GuestOnlyRoute>
                      <LoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route
                  path="/signup"
                  element={
                    <GuestOnlyRoute>
                      <SignupPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route
                  path="/admin/login"
                  element={
                    <GuestOnlyRoute>
                      <AdminLoginPage />
                    </GuestOnlyRoute>
                  }
                />
                <Route path="/logout" element={<LogoutPage />} />

                {/* Standard User Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['user']}>
                      <MyDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/create"
                  element={
                    <ProtectedRoute allowedRoles={['user']}>
                      <BlogStudioPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/other-blogs"
                  element={
                    <ProtectedRoute allowedRoles={['user']}>
                      <OtherBlogsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute allowedRoles={['user']}>
                      <SettingsPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Route */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<HomeRedirect />} />
              </Routes>
            </main>
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
