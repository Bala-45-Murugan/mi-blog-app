import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, UserCog, Loader2, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await adminLogin({ username, password });
      showToast('Admin Command Center unlocked!', 'gold');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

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
          maxWidth: 470,
          padding: '36px 34px',
          borderColor: 'rgba(255, 226, 133, 0.55)',
          boxShadow: '0 24px 60px rgba(2, 12, 38, 0.8), 0 0 42px rgba(242, 201, 76, 0.16)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: 15,
              background: 'linear-gradient(135deg, #D1AB3E, #FFE285)',
              color: '#05163A',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 8px 24px rgba(242, 201, 76, 0.35)'
            }}
          >
            <ShieldCheck size={27} />
          </div>
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 4 }}>
              Restricted Command Zone
            </span>
            <h1 className="font-display" style={{ fontSize: '1.65rem' }}>
              Admin Portal Login
            </h1>
          </div>
        </div>

        <p style={{ color: '#A8C4F5', margin: '0 0 22px', lineHeight: 1.55, fontSize: '0.93rem' }}>
          Role-verified administrator access to oversee all authors, stories, and platform health.
        </p>

        {error && (
          <div
            style={{
              padding: '11px 14px',
              borderRadius: 12,
              background: 'rgba(173, 35, 68, 0.28)',
              border: '1px solid #FF6B81',
              color: '#FFD5DC',
              marginBottom: 18,
              fontSize: '0.9rem'
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="admin-username">
              Admin Username
            </label>
            <div style={{ position: 'relative' }}>
              <UserCog
                size={16}
                color="#F2C94C"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="admin-username"
                className="mi-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="admin-password">
              Admin Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#F2C94C"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="admin-password"
                type="password"
                className="mi-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-gold btn-shimmer"
            style={{ marginTop: 6, width: '100%', padding: '13px 20px' }}
          >
            {submitting ? <Loader2 size={18} className="spin" /> : <ShieldCheck size={18} />}
            {submitting ? 'Verifying Clearance...' : 'Access Admin Command Center'}
          </button>
        </form>

        <div
          style={{
            marginTop: 22,
            paddingTop: 16,
            borderTop: '1px solid rgba(242, 201, 76, 0.2)',
            textAlign: 'center'
          }}
        >
          <Link
            to="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.9rem',
              fontWeight: 600
            }}
          >
            <ArrowLeft size={15} /> Back to Standard User Login
          </Link>
        </div>
      </div>
    </div>
  );
}
