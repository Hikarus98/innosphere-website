import { useState } from 'react';
import { CheckCircle2, KeyRound, Mail, X } from 'lucide-react';
import { sendStudentOtp, syncStudentProfile, verifyStudentOtp } from '../services/studentAuthService';
import { STUDENT_EMAIL_ERROR, validateGnuIndiaEmail } from '../utils/validation';

export function StudentAuthModal({ open, onClose, onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!open) return null;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    const check = validateGnuIndiaEmail(email);
    if (!check.valid) {
      setError(STUDENT_EMAIL_ERROR);
      return;
    }
    setLoading(true);
    try {
      const res = await sendStudentOtp(check.email);
      setEmail(res.email);
      setStep('otp');
      setInfo(`Verification code / magic link sent to ${res.email}. Check your inbox.`);
    } catch (err) {
      setError(err.message || 'Unable to send verification code.');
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
      onAuthenticated?.(session);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-auth-title"
      onClick={onClose}
    >
      <div className="modal-card" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" aria-label="Close student sign-in" onClick={onClose}>
          <X size={18} />
        </button>

        <span className="badge" style={{ marginBottom: '0.65rem' }}>
          Official GNU Student Access
        </span>
        <h2 id="student-auth-title" style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>
          Student Sign-In
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.1rem' }}>
          Sign in with your verified <code>@gnuindia.org</code> email address to submit membership
          applications, upload research papers, and track review status.
        </p>

        {error && (
          <div role="alert" className="form-error" style={{ marginBottom: '0.85rem', fontSize: '0.86rem' }}>
            {error}
          </div>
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

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-field">
              <label htmlFor="student-email" className="form-label">
                Official University Email *
              </label>
              <input
                id="student-email"
                type="email"
                className="form-input"
                placeholder="yourname@gnuindia.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <Mail size={16} /> {loading ? 'Sending...' : 'Send Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-field">
              <label htmlFor="student-otp" className="form-label">
                6-Digit Verification Code *
              </label>
              <input
                id="student-otp"
                type="text"
                inputMode="numeric"
                className="form-input"
                placeholder="Enter code from email"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <KeyRound size={16} /> {loading ? 'Verifying...' : 'Verify & Sign In'}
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
              Use a different @gnuindia.org email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
