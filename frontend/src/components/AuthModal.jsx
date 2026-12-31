import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, LogIn, Mail, ShieldCheck, UserPlus, X } from 'lucide-react';
import {
  loginStudentWithPassword,
  registerStudentAccount,
  requestStudentPasswordRecovery,
  syncStudentProfile,
  updateStudentPassword,
} from '../services/studentAuthService';
import { getAdminSession, loginAdmin } from '../services/researchService';
import {
  ALLOWED_EMAIL_DOMAIN,
  validateStudentPassword,
  validateUniversityEmail,
} from '../utils/validation';

function PasswordInput({ id, label, value, onChange, autoComplete, placeholder, show, onToggleShow, required = true }) {
  return (
    <div className="form-field">
      <label htmlFor={id} className="form-label">{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type={show ? 'text' : 'password'}
          className="form-input"
          style={{ paddingRight: '2.65rem' }}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
        />
        <button
          type="button"
          onClick={onToggleShow}
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          style={{
            position: 'absolute',
            right: '0.65rem',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: '0.2rem',
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export function AuthModal({
  open,
  initialMode = 'student',
  initialView = 'login',
  onClose,
  onStudentAuthenticated,
  onAdminAuthenticated,
}) {
  const [mode, setMode] = useState(initialMode); // 'student' | 'faculty' | 'admin'
  const [studentView, setStudentView] = useState(initialView); // 'login' | 'register' | 'forgot' | 'recovery'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!open) return null;

  const resetFeedback = () => {
    setError('');
    setInfo('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode !== 'admin' && studentView === 'recovery') {
      setStudentView('login');
    }
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    resetFeedback();
  };

  const switchStudentView = (nextView) => {
    setStudentView(nextView);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    resetFeedback();
  };

  const handleUniversityLogin = async (e) => {
    e.preventDefault();
    resetFeedback();
    const check = validateUniversityEmail(email);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    if (!password) {
      setError('Enter your InnoSphere password.');
      return;
    }
    setLoading(true);
    try {
      const session = await loginStudentWithPassword(check.email, password);
      await syncStudentProfile(session.accessToken, {}).catch(() => {});
      setPassword('');
      onStudentAuthenticated?.(session);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleStudentRegister = async (e) => {
    e.preventDefault();
    resetFeedback();
    const check = validateUniversityEmail(email);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    const pwCheck = validateStudentPassword(password, confirmPassword);
    if (!pwCheck.valid) {
      setError(pwCheck.error);
      return;
    }
    setLoading(true);
    try {
      const session = await registerStudentAccount({
        email: check.email,
        password,
        confirmPassword,
        fullName,
      });
      setPassword('');
      setConfirmPassword('');
      onStudentAuthenticated?.(session);
      onClose?.();
    } catch (err) {
      setError(err.message || 'Unable to create student account.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordRecoveryRequest = async (e) => {
    e.preventDefault();
    resetFeedback();
    const check = validateUniversityEmail(email);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setLoading(true);
    try {
      const res = await requestStudentPasswordRecovery(check.email);
      setInfo(
        `If an account exists for ${res.email}, a password recovery link has been sent to that inbox. Click the link in the email to set a new InnoSphere password.`
      );
    } catch (err) {
      setError(
        err.message ||
          'Unable to send recovery email. If university email delivery is unavailable, contact a UICSA InnoSphere administrator.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRecoveryUpdate = async (e) => {
    e.preventDefault();
    resetFeedback();
    const pwCheck = validateStudentPassword(password, confirmPassword);
    if (!pwCheck.valid) {
      setError(pwCheck.error);
      return;
    }
    setLoading(true);
    try {
      await updateStudentPassword(password, confirmPassword);
      setPassword('');
      setConfirmPassword('');
      setStudentView('login');
      setInfo('Your InnoSphere password has been updated. You are signed in.');
      window.setTimeout(() => onClose?.(), 900);
    } catch (err) {
      setError(err.message || 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    resetFeedback();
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
            { id: 'student', label: 'Student' },
            { id: 'faculty', label: 'Faculty' },
            { id: 'admin', label: 'Admin' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              className={`filter-tab ${mode === t.id ? 'filter-tab--active' : ''}`}
              onClick={() => switchMode(t.id)}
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
            <PasswordInput
              id="admin-login-password"
              label="Password *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              show={showPassword}
              onToggleShow={() => setShowPassword((s) => !s)}
            />
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <ShieldCheck size={16} /> {loading ? 'Signing in...' : 'Sign In as Administrator'}
            </button>
          </form>
        ) : studentView === 'recovery' ? (
          <form onSubmit={handleRecoveryUpdate} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Set a new InnoSphere password for your university account.
            </p>
            <PasswordInput
              id="recovery-new-password"
              label="New InnoSphere Password *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters with letters & numbers"
              show={showPassword}
              onToggleShow={() => setShowPassword((s) => !s)}
            />
            <PasswordInput
              id="recovery-confirm-password"
              label="Confirm New Password *"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="Re-enter your new InnoSphere password"
              show={showConfirmPassword}
              onToggleShow={() => setShowConfirmPassword((s) => !s)}
            />
            <button type="submit" className="btn btn--primary" disabled={loading}>
              <KeyRound size={16} /> {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        ) : (
          <>
            {mode === 'student' && (
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginBottom: '0.9rem',
                  borderBottom: '1px solid var(--border-subtle)',
                  paddingBottom: '0.65rem',
                }}
              >
                <button
                  type="button"
                  className={`btn btn--sm ${studentView === 'login' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => switchStudentView('login')}
                >
                  <LogIn size={14} /> Sign In
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${studentView === 'register' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => switchStudentView('register')}
                >
                  <UserPlus size={14} /> Register
                </button>
              </div>
            )}

            {studentView === 'register' && mode === 'student' ? (
              <form onSubmit={handleStudentRegister} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  Create your InnoSphere account using your official <code>@{ALLOWED_EMAIL_DOMAIN}</code> email.
                  Choose a new InnoSphere password — <strong>do not enter your college email password</strong>.
                </p>
                <div className="form-field">
                  <label htmlFor="student-reg-name" className="form-label">Full Name (Optional)</label>
                  <input
                    id="student-reg-name"
                    type="text"
                    className="form-input"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="student-reg-email" className="form-label">
                    University Email (@{ALLOWED_EMAIL_DOMAIN}) *
                  </label>
                  <input
                    id="student-reg-email"
                    type="email"
                    className="form-input"
                    autoComplete="email"
                    placeholder={`name@${ALLOWED_EMAIL_DOMAIN}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <PasswordInput
                  id="student-reg-password"
                  label="New InnoSphere Password *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="8+ chars with letters and numbers"
                  show={showPassword}
                  onToggleShow={() => setShowPassword((s) => !s)}
                />
                <PasswordInput
                  id="student-reg-confirm-password"
                  label="Confirm InnoSphere Password *"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter your InnoSphere password"
                  show={showConfirmPassword}
                  onToggleShow={() => setShowConfirmPassword((s) => !s)}
                />
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <UserPlus size={16} /> {loading ? 'Creating Account...' : 'Create Student Account'}
                </button>
              </form>
            ) : studentView === 'forgot' ? (
              <form onSubmit={handlePasswordRecoveryRequest} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  Enter your <code>@{ALLOWED_EMAIL_DOMAIN}</code> email to receive a secure password recovery link.
                </p>
                <div className="form-field">
                  <label htmlFor="student-forgot-email" className="form-label">
                    University Email (@{ALLOWED_EMAIL_DOMAIN}) *
                  </label>
                  <input
                    id="student-forgot-email"
                    type="email"
                    className="form-input"
                    autoComplete="email"
                    placeholder={`name@${ALLOWED_EMAIL_DOMAIN}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <Mail size={16} /> {loading ? 'Sending Recovery Link...' : 'Send Password Recovery Link'}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => switchStudentView('login')}
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleUniversityLogin} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  {mode === 'faculty'
                    ? `Faculty privileges are verified server-side. Sign in with your verified @${ALLOWED_EMAIL_DOMAIN} account and InnoSphere password.`
                    : `Sign in with your @${ALLOWED_EMAIL_DOMAIN} email and InnoSphere password.`}
                </p>
                <div className="form-field">
                  <label htmlFor="uni-email" className="form-label">
                    University Email (@{ALLOWED_EMAIL_DOMAIN}) *
                  </label>
                  <input
                    id="uni-email"
                    type="email"
                    className="form-input"
                    autoComplete="username"
                    placeholder={`name@${ALLOWED_EMAIL_DOMAIN}`}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <PasswordInput
                  id="uni-password"
                  label="InnoSphere Password *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your InnoSphere password"
                  show={showPassword}
                  onToggleShow={() => setShowPassword((s) => !s)}
                />
                <button type="submit" className="btn btn--primary" disabled={loading}>
                  <LogIn size={16} /> {loading ? 'Signing in...' : 'Sign In'}
                </button>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => switchStudentView('forgot')}
                  >
                    Forgot password?
                  </button>
                  {mode === 'student' && (
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => switchStudentView('register')}
                    >
                      New student? Register
                    </button>
                  )}
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
