import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SignupPage() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    tagline: 'Paltan Storyteller',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        fullName: form.fullName,
        username: form.username,
        email: form.email,
        tagline: form.tagline,
        password: form.password
      });
      showToast('Account created! Check your email for a verification code.', 'gold');
      navigate(`/verify-email?email=${encodeURIComponent(form.email.trim().toLowerCase())}`, {
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
          maxWidth: 540,
          padding: '34px 32px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Sparkles size={20} color="#F2C94C" />
          <span className="badge badge-gold">Join the Paltan</span>
        </div>
        <h1 className="font-display" style={{ fontSize: '1.8rem', marginBottom: 8 }}>
          Create Your Author Account
        </h1>
        <p style={{ color: '#A8C4F5', margin: '0 0 22px', fontSize: '0.94rem', lineHeight: 1.55 }}>
          Register once, then sign in with your credentials to unlock the Paltan Ink Studio.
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="signup-fullname">
                Full Name
              </label>
              <input
                id="signup-fullname"
                className="mi-input"
                placeholder="Surya Yadav"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="signup-username">
                Username
              </label>
              <input
                id="signup-username"
                className="mi-input"
                placeholder="surya_360"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="signup-email">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              className="mi-input"
              placeholder="surya@paltanink.club"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="signup-tagline">
              Author Tagline
            </label>
            <input
              id="signup-tagline"
              className="mi-input"
              placeholder="Bleeding Blue & Gold"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              maxLength={80}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="signup-password">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                className="mi-input"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="signup-confirm">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type="password"
                className="mi-input"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-gold btn-shimmer"
            style={{ marginTop: 8, width: '100%', padding: '13px 20px' }}
          >
            {submitting ? <Loader2 size={18} className="spin" /> : <UserPlus size={18} />}
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid rgba(242, 201, 76, 0.2)',
            textAlign: 'center',
            fontSize: '0.92rem'
          }}
        >
          Already registered?{' '}
          <Link to="/login" style={{ fontWeight: 700 }}>
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
