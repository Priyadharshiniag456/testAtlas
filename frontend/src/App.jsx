import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import LandingPage from './pages/LandingPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import ExploreFoodsPage from './pages/ExploreFoodsPage';
import FoodJournalPage from './pages/FoodJournalPage';
import NutritionInsightsPage from './pages/NutritionInsightsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import AdminManageFoodsPage from './pages/AdminManageFoodsPage';
import AdminAddFoodPage from './pages/AdminAddFoodPage';

function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div className="card" style={{ padding: 40, maxWidth: 460, textAlign: 'center' }}>
        <span className="badge badge-category">404</span>
        <h1 style={{ fontSize: '2rem', marginTop: 12 }}>Page Not Found</h1>
        <p style={{ marginTop: 10, color: 'var(--color-muted)' }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <div style={{ marginTop: 22, display: 'flex', justifyContent: 'center', gap: 12 }}>
          <Link to="/" className="btn btn-primary btn-sm">
            Go Home
          </Link>
          <Link to="/dashboard" className="btn btn-secondary btn-sm">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/explore"
              element={
                <ProtectedRoute>
                  <ExploreFoodsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/journal"
              element={
                <ProtectedRoute>
                  <FoodJournalPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/insights"
              element={
                <ProtectedRoute>
                  <NutritionInsightsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/foods"
              element={
                <AdminRoute>
                  <AdminManageFoodsPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/add-food"
              element={
                <AdminRoute>
                  <AdminAddFoodPage />
                </AdminRoute>
              }
            />

            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
