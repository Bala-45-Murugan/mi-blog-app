import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserCog, KeyRound, Save, Shield, Loader2, CheckCircle2, Clock3, CircleCheck, CircleX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { formatDateTime } from '../utils/formatters';

export default function SettingsPage() {
  const { user, updateLocalUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    email: user?.email || '',
    tagline: user?.tagline || '',
    bio: user?.bio || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [loginHistory, setLoginHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/auth/login-history')
      .then((data) => {
        if (active) setLoginHistory(data.entries);
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Could not load login history.', 'error');
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => { active = false; };
  }, [showToast]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      const data = await apiRequest('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm)
      });
      updateLocalUser(data.user);
      if (data.user.isEmailVerified === false) {
        showToast('Profile updated. Verify your new email address to continue using your account.', 'info');
      } else {
        showToast('Profile details updated!', 'gold');
      }
    } catch (err) {
      setProfileError(err.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await apiRequest('/users/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      showToast('Password updated securely!', 'success');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <section
        className="mi-glass-card"
        style={{
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          flexWrap: 'wrap'
        }}
      >
        <div>
          <span className="badge badge-gold" style={{ marginBottom: 8 }}>
            Account &amp; Locker Preferences
          </span>
          <h1 className="font-display" style={{ fontSize: '1.9rem' }}>
            Profile &amp; Password Settings
          </h1>
          <p style={{ margin: '6px 0 0', color: '#B8D0FA', fontSize: '0.94rem' }}>
            Keep your author identity crisp and your account credentials protected.
          </p>
          {user?.isEmailVerified === false && (
            <p style={{ margin: '10px 0 0', color: '#F7C744', fontSize: '0.9rem' }}>
              Your email needs verification. <Link to={`/verify-email?email=${encodeURIComponent(user.email)}`}>Enter your code</Link>
            </p>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '10px 16px',
            borderRadius: 14,
            background: 'rgba(0, 75, 160, 0.36)',
            border: '1px solid rgba(242, 201, 76, 0.35)'
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #D1AB3E, #FFE285)',
              color: '#05163A',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: '1.05rem'
            }}
          >
            {(user?.fullName || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#FFF5D6' }}>{user?.fullName}</div>
            <div style={{ fontSize: '0.8rem', color: '#F2C94C' }}>@{user?.username}</div>
          </div>
        </div>
      </section>

      {/* Two Panels */}
      <div className="studio-split" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Profile Details */}
        <section className="mi-glass-card" style={{ padding: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <UserCog size={20} color="#F2C94C" />
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
              Profile Details
            </h2>
          </div>

          {profileError && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(173, 35, 68, 0.28)',
                border: '1px solid #FF6B81',
                color: '#FFD5DC',
                marginBottom: 14,
                fontSize: '0.88rem'
              }}
            >
              {profileError}
            </div>
          )}

          <form
            onSubmit={handleProfileSave}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div className="field-group">
              <label className="field-label" htmlFor="set-fullname">
                Full Name
              </label>
              <input
                id="set-fullname"
                className="mi-input"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="set-username">
                  Username
                </label>
                <input
                  id="set-username"
                  className="mi-input"
                  value={profileForm.username}
                  onChange={(e) => setProfileForm((p) => ({ ...p, username: e.target.value }))}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="set-email">
                  Email Address
                </label>
                <input
                  id="set-email"
                  type="email"
                  className="mi-input"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-tagline">
                Author Tagline
              </label>
              <input
                id="set-tagline"
                className="mi-input"
                value={profileForm.tagline}
                onChange={(e) => setProfileForm((p) => ({ ...p, tagline: e.target.value }))}
                maxLength={80}
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-bio">
                Short Bio
              </label>
              <textarea
                id="set-bio"
                className="mi-textarea"
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Tell readers a bit about your writing style..."
                maxLength={300}
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn btn-gold btn-shimmer"
              style={{ marginTop: 6 }}
            >
              {savingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
              {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
          </form>
        </section>

        {/* Password Management */}
        <section className="mi-glass-card" style={{ padding: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
            <KeyRound size={20} color="#F2C94C" />
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>
              Password Management
            </h2>
          </div>

          {passwordError && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(173, 35, 68, 0.28)',
                border: '1px solid #FF6B81',
                color: '#FFD5DC',
                marginBottom: 14,
                fontSize: '0.88rem'
              }}
            >
              {passwordError}
            </div>
          )}

          <form
            onSubmit={handlePasswordSave}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div className="field-group">
              <label className="field-label" htmlFor="set-cur-pass">
                Current Password
              </label>
              <input
                id="set-cur-pass"
                type="password"
                className="mi-input"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-new-pass">
                New Password
              </label>
              <input
                id="set-new-pass"
                type="password"
                className="mi-input"
                placeholder="Minimum 6 characters"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="set-confirm-pass">
                Confirm New Password
              </label>
              <input
                id="set-confirm-pass"
                type="password"
                className="mi-input"
                placeholder="Repeat new password"
                value={passwordForm.confirmNewPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                }
                required
              />
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(0, 75, 160, 0.26)',
                border: '1px solid rgba(88, 166, 255, 0.26)',
                fontSize: '0.84rem',
                color: '#B8D0FA',
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}
            >
              <Shield size={18} color="#F2C94C" />
              <span>
                Passwords are salted &amp; hashed with bcryptjs before storing in MongoDB.
              </span>
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="btn btn-royal btn-shimmer"
              style={{ marginTop: 6 }}
            >
              {savingPassword ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {savingPassword ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>

      <section className="mi-glass-card" style={{ padding: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Clock3 size={20} color="#F2C94C" />
          <div>
            <h2 className="font-display" style={{ fontSize: '1.35rem' }}>Recent Login Activity</h2>
            <p style={{ margin: '4px 0 0', color: '#8EB0EA', fontSize: '0.86rem' }}>Your latest sign-in attempts, including unsuccessful attempts.</p>
          </div>
        </div>
        <div className="mi-table-wrap">
          <table className="mi-table">
            <thead>
              <tr><th>Result</th><th>When</th><th>IP Address</th><th>Activity</th></tr>
            </thead>
            <tbody>
              {loginHistory.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 22, color: '#8EB0EA' }}>{historyLoading ? 'Loading activity...' : 'No login activity recorded yet.'}</td></tr>
              ) : loginHistory.map((entry) => (
                <tr key={entry._id}>
                  <td>
                    <span className={`badge ${entry.success ? 'badge-success' : 'badge-danger'}`}>
                      {entry.success ? <CircleCheck size={13} /> : <CircleX size={13} />}
                      {entry.success ? 'Successful' : 'Failed'}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(entry.createdAt)}</td>
                  <td>{entry.ipAddress || 'Unavailable'}</td>
                  <td>{entry.reason || 'Sign-in completed'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
