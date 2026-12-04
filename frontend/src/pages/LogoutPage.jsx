import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, LogIn, ShieldCheck, UserPlus, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LogoutPage() {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const fromAdmin = location.state?.fromAdmin;

  useEffect(() => {
    if (isAuthenticated) {
      logout();
    }
  }, [isAuthenticated, logout]);

  return (
    <div
      className="animate-fade-up"
      style={{
        minHeight: 'calc(100vh - 150px)',
        display: 'grid',
        placeItems: 'center',
        padding: '20px 0'
      }}
    >
      <div
        className="mi-glass-card"
        style={{
          width: '100%',
          maxWidth: 480,
          padding: '40px 34px',
          textAlign: 'center'
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            margin: '0 auto 18px',
            borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(0, 75, 160, 0.65), rgba(242, 201, 76, 0.28))',
            border: '1.5px solid #F2C94C',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 10px 28px rgba(242, 201, 76, 0.24)'
          }}
        >
          <LogOut size={30} color="#FFE285" />
        </div>

        <span className="badge badge-success" style={{ marginBottom: 12 }}>
          <CheckCircle2 size={13} /> Session Closed
        </span>

        <h1 className="font-display" style={{ fontSize: '1.85rem', marginBottom: 10 }}>
          You&apos;ve Signed Out Safely
        </h1>

        <p style={{ color: '#A8C4F5', lineHeight: 1.6, margin: '0 0 26px', fontSize: '0.96rem' }}>
          Your Paltan Ink session token has been cleared. Whenever you&apos;re ready to step back
          onto the pitch, sign in below.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          <Link
            to={fromAdmin ? '/admin/login' : '/login'}
            className="btn btn-gold btn-shimmer"
            style={{ width: '100%' }}
          >
            {fromAdmin ? <ShieldCheck size={17} /> : <LogIn size={17} />}
            {fromAdmin ? 'Return to Admin Login' : 'Sign In Again'}
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Link to="/signup" className="btn btn-outline-gold btn-sm">
              <UserPlus size={15} /> Create Account
            </Link>
            <Link
              to={fromAdmin ? '/login' : '/admin/login'}
              className="btn btn-royal btn-sm"
            >
              {fromAdmin ? <LogIn size={15} /> : <ShieldCheck size={15} />}
              {fromAdmin ? 'User Login' : 'Admin Portal'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
