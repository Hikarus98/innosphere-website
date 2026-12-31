import { useState } from 'react';
import { CheckCircle2, LogIn, Send, Sparkles } from 'lucide-react';
import { submitMembershipApplication } from '../services/membershipService';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';
import {
  DEPARTMENT,
  DEPARTMENT_FULL_NAME,
  PROGRAMS,
  validateUniversityEmail,
} from '../utils/validation';

const MEMBERSHIP_BENEFITS = [
  'Research paper publication opportunities',
  'Faculty mentorship',
  'Technical workshops',
  'Collaborative research projects',
  'Leadership opportunities',
  'Innovation challenges',
  'Academic networking',
];

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', 'Final Year'];

const INITIAL_FORM = {
  fullName: '',
  rollNumber: '',
  email: '',
  mobileNumber: '',
  program: '',
  yearOfStudy: '',
  preferredDomain: '',
  skills: '',
  motivation: '',
  consentToPublish: false,
};

function validateForm(values, verifiedEmail) {
  const errors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!values.rollNumber.trim() || values.rollNumber.trim().length < 4) {
    errors.rollNumber = 'Please enter your valid university roll number.';
  }
  const emailToCheck = verifiedEmail || values.email;
  const emailCheck = validateUniversityEmail(emailToCheck);
  if (!emailCheck.valid) {
    errors.email = emailCheck.error;
  }
  if (!/^[0-9+\-\s]{10,15}$/.test(values.mobileNumber.trim())) {
    errors.mobileNumber = 'Please enter a valid 10–15 digit mobile number.';
  }
  if (!PROGRAMS.includes(values.program)) {
    errors.program = `Please select your program (${PROGRAMS.join(', ')}).`;
  }
  if (!values.yearOfStudy) {
    errors.yearOfStudy = 'Please select your academic year.';
  }
  if (!values.preferredDomain.trim()) {
    errors.preferredDomain = 'Please list your research interests.';
  }
  if (!values.skills.trim() || values.skills.trim().length < 3) {
    errors.skills = 'Please list at least one skill.';
  }
  if (!values.motivation.trim() || values.motivation.trim().length < 15) {
    errors.motivation = 'Please share your reason for joining (at least 15 characters).';
  }
  if (!values.consentToPublish) {
    errors.consentToPublish = 'Please confirm consent to proceed.';
  }
  return errors;
}

export function JoinSection({ studentSession, onOpenAuthModal, onMembershipSubmitted }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const verifiedEmail = studentSession?.user?.email || '';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateForm(form, verifiedEmail);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (!studentSession?.accessToken) {
      onOpenAuthModal?.();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitMembershipApplication(
        {
          fullName: form.fullName.trim(),
          rollNumber: form.rollNumber.trim().toUpperCase(),
          email: verifiedEmail || form.email.trim().toLowerCase(),
          mobileNumber: form.mobileNumber.trim(),
          department: DEPARTMENT,
          program: form.program,
          yearOfStudy: form.yearOfStudy,
          preferredDomain: form.preferredDomain.trim(),
          skills: form.skills.trim(),
          motivation: form.motivation.trim(),
          consentToPublish: Boolean(form.consentToPublish),
        },
        studentSession.accessToken
      );
      setSubmitResult(response);
      setForm(INITIAL_FORM);
      setErrors({});
      onMembershipSubmitted?.(response);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit membership application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="join" className="section">
      <div className="container">
        <Reveal>
          <div className="join-layout">
            <div>
              <SectionHeader
                eyebrow="Membership"
                title="Join InnoSphere"
                subtitle="Become part of UICSA's research and innovation community."
              />

              <div className="join-benefits">
                {MEMBERSHIP_BENEFITS.map((benefit) => (
                  <div key={benefit} className="join-benefit">
                    <Sparkles size={17} color="#67E8F9" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card form-card">
              {!studentSession ? (
                <div style={{ textAlign: 'center', padding: '1.75rem 1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                    Sign In with Your University Email
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                    Sign in or register with your official <code>@gnuindia.org</code> email address to submit your
                    UICSA membership application and track review status.
                  </p>
                  <button type="button" className="btn btn--primary" onClick={onOpenAuthModal}>
                    <LogIn size={16} /> Sign In / Register with University Email
                  </button>
                </div>
              ) : submitResult ? (
                <div className="form-success" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.7rem' }}>
                    <CheckCircle2 size={22} color="#22C55E" />
                    <h3 style={{ fontSize: '1.2rem' }}>Application Submitted</h3>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
                    Thank you, <strong>{submitResult.data?.fullName}</strong>! Your UICSA ({submitResult.data?.program})
                    membership application is recorded with status <strong>New</strong>.
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    Reference ID: <code>{submitResult.referenceId}</code> &bull; Track status anytime
                    in your Dashboard.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="join-fullName" className="form-label">Full Name *</label>
                      <input
                        id="join-fullName"
                        name="fullName"
                        type="text"
                        className="form-input"
                        placeholder="Your full name"
                        value={form.fullName}
                        onChange={handleChange}
                      />
                      {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-rollNumber" className="form-label">University Roll Number *</label>
                      <input
                        id="join-rollNumber"
                        name="rollNumber"
                        type="text"
                        className="form-input"
                        placeholder="e.g., 24GNU00123"
                        value={form.rollNumber}
                        onChange={handleChange}
                      />
                      {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-email" className="form-label">University Email *</label>
                      <input
                        id="join-email"
                        name="email"
                        type="email"
                        className="form-input"
                        value={verifiedEmail}
                        readOnly
                        aria-readonly="true"
                        style={{ opacity: 0.85, cursor: 'not-allowed' }}
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-mobile" className="form-label">Mobile Number *</label>
                      <input
                        id="join-mobile"
                        name="mobileNumber"
                        type="tel"
                        className="form-input"
                        placeholder="10-digit mobile number"
                        value={form.mobileNumber}
                        onChange={handleChange}
                      />
                      {errors.mobileNumber && <span className="form-error">{errors.mobileNumber}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-department" className="form-label">Department</label>
                      <input
                        id="join-department"
                        type="text"
                        className="form-input"
                        value={`${DEPARTMENT} — ${DEPARTMENT_FULL_NAME}`}
                        readOnly
                        aria-readonly="true"
                        style={{ opacity: 0.85, cursor: 'not-allowed' }}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-program" className="form-label">Program *</label>
                      <select
                        id="join-program"
                        name="program"
                        className="form-select"
                        value={form.program}
                        onChange={handleChange}
                      >
                        <option value="">Select program</option>
                        {PROGRAMS.map((prog) => (
                          <option key={prog} value={prog}>
                            {prog}
                          </option>
                        ))}
                      </select>
                      {errors.program && <span className="form-error">{errors.program}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-year" className="form-label">Academic Year *</label>
                      <select
                        id="join-year"
                        name="yearOfStudy"
                        className="form-select"
                        value={form.yearOfStudy}
                        onChange={handleChange}
                      >
                        <option value="">Select academic year</option>
                        {YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                      {errors.yearOfStudy && <span className="form-error">{errors.yearOfStudy}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="join-interests" className="form-label">Research Interests *</label>
                      <input
                        id="join-interests"
                        name="preferredDomain"
                        type="text"
                        className="form-input"
                        placeholder="e.g., AI, Cybersecurity, Cloud Systems"
                        value={form.preferredDomain}
                        onChange={handleChange}
                      />
                      {errors.preferredDomain && <span className="form-error">{errors.preferredDomain}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="join-skills" className="form-label">Skills *</label>
                      <input
                        id="join-skills"
                        name="skills"
                        type="text"
                        className="form-input"
                        placeholder="e.g., Python, React, Data Analysis, Technical Writing"
                        value={form.skills}
                        onChange={handleChange}
                      />
                      {errors.skills && <span className="form-error">{errors.skills}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="join-motivation" className="form-label">Reason for Joining *</label>
                      <textarea
                        id="join-motivation"
                        name="motivation"
                        rows={3}
                        className="form-textarea"
                        placeholder="Share what you hope to research, build, or learn in InnoSphere..."
                        value={form.motivation}
                        onChange={handleChange}
                      />
                      {errors.motivation && <span className="form-error">{errors.motivation}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.88rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          name="consentToPublish"
                          checked={form.consentToPublish}
                          onChange={handleChange}
                        />
                        <span>
                          I confirm that the details above are accurate and consent to club membership
                          review by UICSA faculty and administrators.
                        </span>
                      </label>
                      {errors.consentToPublish && <span className="form-error">{errors.consentToPublish}</span>}
                    </div>
                  </div>

                  {submitError && (
                    <p role="alert" className="form-error" style={{ marginTop: '0.85rem' }}>
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={isSubmitting}
                    style={{ width: '100%', marginTop: '1.15rem' }}
                  >
                    <Send size={16} />
                    {isSubmitting ? 'Submitting Application...' : 'Submit Membership Application'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
