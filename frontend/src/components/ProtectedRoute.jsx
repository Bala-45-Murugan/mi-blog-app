import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = ['user', 'admin'] }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center'
        }}
      >
        <div
          className="mi-glass-card"
          style={{ padding: '28px 36px', display: 'flex', alignItems: 'center', gap: 14 }}
        >
          <Loader2 size={24} className="spin" color="#F2C94C" />
          <span style={{ color: '#FFF5D6', fontWeight: 600 }}>Verifying stadium pass...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const target = allowedRoles.includes('admin') && !allowedRoles.includes('user')
      ? '/admin/login'
      : '/login';
    return <Navigate to={target} state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
        replace
      />
    );
  }

  return children;
}
