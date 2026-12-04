import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [requested, setRequested] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestCode = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setRequested(true);
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Could not request a reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, otp, password })
      });
      setComplete(true);
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Could not reset the password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-up" style={{ minHeight: 'calc(100vh - 150px)', display: 'grid', placeItems: 'center', padding: '20px 0' }}>
      <section className="mi-glass-card" style={{ width: '100%', maxWidth: 480, padding: '36px 34px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div className="brand-crest"><KeyRound size={21} color="#FFE285" /></div>
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 4 }}>Account Recovery</span>
            <h1 className="font-display" style={{ fontSize: '1.7rem' }}>{complete ? 'Password updated' : 'Reset your password'}</h1>
          </div>
        </div>
        <p style={{ color: '#A8C4F5', lineHeight: 1.55, margin: '0 0 22px' }}>
          {requested ? 'Use the six-digit code emailed to you to choose a new password.' : 'We will email a short-lived reset code if an account matches that address.'}
        </p>

        {(error || message) && (
          <div role="status" style={{ padding: '11px 14px', borderRadius: 12, marginBottom: 18, color: error ? '#FFD5DC' : '#9EF7D5', background: error ? 'rgba(173, 35, 68, 0.28)' : 'rgba(20, 138, 102, 0.24)', border: `1px solid ${error ? '#FF6B81' : 'rgba(44, 230, 164, 0.45)'}` }}>
            {error || message}
          </div>
        )}

        {!complete && !requested && (
          <form onSubmit={requestCode} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field-group">
              <label className="field-label" htmlFor="forgot-email">Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#8EB0EA" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }} />
                <input id="forgot-email" type="email" className="mi-input" style={{ paddingLeft: 38 }} value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
            </div>
            <button type="submit" disabled={submitting} className="btn btn-gold btn-shimmer" style={{ width: '100%', padding: '13px 20px' }}>
              {submitting ? <Loader2 size={18} className="spin" /> : <Mail size={18} />}
              {submitting ? 'Sending...' : 'Email me a reset code'}
            </button>
          </form>
        )}

        {!complete && requested && (
          <>
            <form onSubmit={resetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="reset-otp">Six-digit code</label>
                <input id="reset-otp" className="mi-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} required />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="reset-password">New password</label>
                <input id="reset-password" type="password" className="mi-input" minLength={6} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
              <button type="submit" disabled={submitting} className="btn btn-gold btn-shimmer" style={{ width: '100%', padding: '13px 20px' }}>
                {submitting ? <Loader2 size={18} className="spin" /> : <ShieldCheck size={18} />}
                {submitting ? 'Updating...' : 'Reset password'}
              </button>
            </form>
            <button type="button" className="btn btn-outline-gold" style={{ width: '100%', marginTop: 12 }} onClick={() => { setRequested(false); setOtp(''); setMessage(''); }}>
              Request another code
            </button>
          </>
        )}

        {complete && <Link className="btn btn-gold btn-shimmer" style={{ width: '100%' }} to="/login">Return to sign in</Link>}
        {!complete && (
          <div style={{ marginTop: 22, textAlign: 'center', fontSize: '0.9rem' }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ArrowLeft size={15} /> Back to sign in</Link>
          </div>
        )}
      </section>
    </div>
  );
}
