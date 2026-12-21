import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, Mail, ShieldCheck, X } from 'lucide-react';
import { sendStudentOtp, syncStudentProfile, verifyStudentOtp } from '../services/studentAuthService';
import { getAdminSession, loginAdmin } from '../services/researchService';
import { ALLOWED_EMAIL_DOMAIN, validateUniversityEmail } from '../utils/validation';

export function AuthModal({ open, initialMode = 'student', onClose, onStudentAuthenticated, onAdminAuthenticated }) {
  const [mode, setMode] = useState(initialMode); // 'student' | 'faculty' | 'admin'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setInfo('');
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!open) return null;

  const handleSendOtp = async (e) => {
    e?.preventDefault?.();
    if (cooldown > 0) return;
    setError('');
    setInfo('');
    const check = validateUniversityEmail(email);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setLoading(true);
    try {
      const res = await sendStudentOtp(check.email);
      setEmail(res.email);
      setStep('otp');
      setCooldown(60);
      setInfo(`Verification code & sign-in link sent to ${res.email}.`);
    } catch (err) {
      setError(err.message || 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!otp.trim()) {
      setError('Enter the verification code from your email.');
      return;
    }
    setLoading(true);
    try {
      const session = await verifyStudentOtp(email, otp);
      await syncStudentProfile(session.accessToken, {}).catch(() => {});
      onStudentAuthenticated?.(session);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin(email.trim(), password);
      const session = await getAdminSession();
      if (!session?.authenticated) {
        throw new Error('Administrator session could not be verified.');
      }
      setPassword('');
      onAdminAuthenticated?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close login dialog" onClick={onClose}>
          <X size={18} />
        </button>

        <h2 id="auth-modal-title" style={{ fontSize: '1.35rem', marginBottom: '0.75rem' }}>
          InnoSphere Access
        </h2>

        <div className="filter-tabs" role="tablist" aria-label="Login type" style={{ marginBottom: '1rem' }}>
          {[
            { id: 'student', label: 'Student Login' },
            { id: 'faculty', label: 'Faculty Login' },
            { id: 'admin', label: 'Admin Login' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              className={`filter-tab ${mode === t.id ? 'filter-tab--active' : ''}`}
              onClick={() => {
                setMode(t.id);
                setStep('email');
                setError('');
                setInfo('');
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="form-error" style={{ marginBottom: '0.85rem' }}>
            {error}
          </p>
        )}
        {info && (
          <div
            role="status"
            style={{
              marginBottom: '0.85rem',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              color: '#86efac',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{info}</span>
          </div>
        )}

        {mode === 'admin' ? (
          <form onSubmit={handleAdminSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Authorized UICSA InnoSphere administrators only.
            </p>
            <div className="form-field">
              <label htmlFor="admin-login-email" className="form-label">Admin Email *</label>
              <input
                id="admin-login-email"
                type="email"
                className="form-input"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="admin-login-password" className="form-label">Password *</label>
              <input
                id="admin-login-password"
                type="password"
                className="form-input"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <ShieldCheck size={16} /> {loading ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>
        ) : step === 'email' ? (
          <form onSubmit={handleSendOtp} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {mode === 'faculty'
                ? `Faculty access is verified server-side. Sign in with your official @${ALLOWED_EMAIL_DOMAIN} email.`
                : `Sign in with your official @${ALLOWED_EMAIL_DOMAIN} university email.`}
            </p>
            <div className="form-field">
              <label htmlFor="uni-email" className="form-label">
                University Email (@{ALLOWED_EMAIL_DOMAIN}) *
              </label>
              <input
                id="uni-email"
                type="email"
                className="form-input"
                placeholder={`name@${ALLOWED_EMAIL_DOMAIN}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={loading || cooldown > 0}>
              <Mail size={16} />
              {loading
                ? 'Sending OTP...'
                : cooldown > 0
                  ? `Resend available in ${cooldown}s`
                  : 'Send Verification OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-field">
              <label htmlFor="uni-otp" className="form-label">6-Digit OTP Code *</label>
              <input
                id="uni-otp"
                type="text"
                inputMode="numeric"
                className="form-input"
                placeholder="Enter OTP from your email"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <KeyRound size={16} /> {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                disabled={cooldown > 0 || loading}
                onClick={handleSendOtp}
              >
                {cooldown > 0 ? `Resend OTP (${cooldown}s)` : 'Resend OTP'}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setError('');
                }}
              >
                Change Email
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
