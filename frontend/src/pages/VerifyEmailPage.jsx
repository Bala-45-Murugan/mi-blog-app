import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email, otp })
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Could not verify this email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    setResending(true);
    try {
      const data = await apiRequest('/auth/resend-verification', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Could not send a new verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="animate-fade-up" style={{ minHeight: 'calc(100vh - 150px)', display: 'grid', placeItems: 'center', padding: '20px 0' }}>
      <section className="mi-glass-card" style={{ width: '100%', maxWidth: 480, padding: '36px 34px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div className="brand-crest"><MailCheck size={22} color="#FFE285" /></div>
          <div>
            <span className="badge badge-gold" style={{ marginBottom: 4 }}>Email Verification</span>
            <h1 className="font-display" style={{ fontSize: '1.7rem' }}>Confirm your email</h1>
          </div>
        </div>
        <p style={{ color: '#A8C4F5', lineHeight: 1.55, margin: '0 0 22px' }}>
          Enter the six-digit code sent to your inbox. Codes expire after 10 minutes.
        </p>

        {(error || message) && (
          <div role="status" style={{ padding: '11px 14px', borderRadius: 12, marginBottom: 18, color: error ? '#FFD5DC' : '#9EF7D5', background: error ? 'rgba(173, 35, 68, 0.28)' : 'rgba(20, 138, 102, 0.24)', border: `1px solid ${error ? '#FF6B81' : 'rgba(44, 230, 164, 0.45)'}` }}>
            {error || message}
          </div>
        )}

        {!message.startsWith('Email verified') ? (
          <>
            <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="verify-email">Email address</label>
                <input id="verify-email" type="email" className="mi-input" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="verify-otp">Six-digit code</label>
                <input id="verify-otp" className="mi-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))} required />
              </div>
              <button type="submit" disabled={submitting} className="btn btn-gold btn-shimmer" style={{ width: '100%', padding: '13px 20px' }}>
                {submitting ? <Loader2 size={18} className="spin" /> : <CheckCircle2 size={18} />}
                {submitting ? 'Verifying...' : 'Verify Email'}
              </button>
            </form>
            <button type="button" disabled={resending || !email} onClick={handleResend} className="btn btn-outline-gold" style={{ marginTop: 14, width: '100%' }}>
              {resending ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
              {resending ? 'Sending...' : 'Send a new code'}
            </button>
          </>
        ) : (
          <Link className="btn btn-gold btn-shimmer" style={{ width: '100%' }} to="/login">Continue to sign in</Link>
        )}
      </section>
    </div>
  );
}
