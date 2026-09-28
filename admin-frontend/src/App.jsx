import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';

function AdminRouteGuard() {
  const { user } = useAuth();
  if (user && user.role === 'admin') {
    return <AdminDashboard />;
  }
  return <AdminLogin />;
}

function AdminAppContent() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      <Routes>
        <Route path="/" element={<AdminRouteGuard />} />
        <Route path="/login" element={<AdminLogin />} />
        <Route path="*" element={<AdminRouteGuard />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AdminAppContent />
    </AuthProvider>
  );
}
