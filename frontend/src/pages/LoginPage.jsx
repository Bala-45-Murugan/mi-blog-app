import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Flame, Lock, User, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const prefilledIdentifier = location.state?.username || '';

  const [identifier, setIdentifier] = useState(prefilledIdentifier);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login({ identifier, password });
      showToast(`Welcome back, ${data.user.fullName}!`, 'gold');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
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
          maxWidth: 480,
          padding: '36px 34px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 18
          }}
        >
          <div className="brand-crest">
            <Flame size={22} color="#FFE285" />
          </div>
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 4 }}>
              Player Locker Access
            </span>
            <h1 className="font-display" style={{ fontSize: '1.75rem' }}>
              Sign In to Paltan Ink
            </h1>
          </div>
        </div>

        <p style={{ color: '#A8C4F5', margin: '0 0 22px', lineHeight: 1.55, fontSize: '0.94rem' }}>
          Enter your registered credentials to write stories, manage your blog locker, and explore
          community voices.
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
            <label className="field-label" htmlFor="login-identifier">
              Username or Email
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                color="#8EB0EA"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="login-identifier"
                className="mi-input"
                style={{ paddingLeft: 38 }}
                placeholder="e.g. rohit_sharma or email@domain.com"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="login-password">
              <span>Password</span>
              <Link to="/forgot-password" style={{ fontSize: '0.82rem' }}>Forgot password?</Link>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#8EB0EA"
                style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="login-password"
                type="password"
                className="mi-input"
                style={{ paddingLeft: 38 }}
                placeholder="Enter your password"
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
            {submitting ? <Loader2 size={18} className="spin" /> : <LogIn size={18} />}
            {submitting ? 'Signing In...' : 'Enter the Arena'}
          </button>
        </form>

        <div
          style={{
            marginTop: 24,
            paddingTop: 18,
            borderTop: '1px solid rgba(242, 201, 76, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            fontSize: '0.9rem',
            textAlign: 'center'
          }}
        >
          <div>
            New to Paltan Ink?{' '}
            <Link to="/signup" style={{ fontWeight: 700 }}>
              Create an Account
            </Link>
          </div>
          <div style={{ fontSize: '0.86rem' }}>
            Need to verify your email?{' '}
            <Link to={`/verify-email${identifier.includes('@') ? `?email=${encodeURIComponent(identifier)}` : ''}`}>Verify email</Link>
          </div>
          <div>
            <Link
              to="/admin/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: '#9EC8FF',
                fontWeight: 600,
                fontSize: '0.86rem'
              }}
            >
              <ShieldCheck size={15} color="#F2C94C" /> Administrator Login Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
