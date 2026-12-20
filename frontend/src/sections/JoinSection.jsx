import { useState } from 'react';
import { CheckCircle2, FileUp, LogIn, Send, Sparkles } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { submitMembershipApplication } from '../services/membershipService';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';
import { DEPARTMENTS, fileToBase64, validatePdfFile } from '../utils/validation';

const INITIAL_FORM = {
  fullName: '',
  department: '',
  yearOfStudy: '',
  skills: '',
  preferredDomain: '',
  motivation: '',
  consentToPublish: false,
};

const SUGGESTED_SKILLS = [
  'Python',
  'React',
  'UI/UX Design',
  'Research Writing',
  'Robotics & IoT',
  'Product Strategy',
];

const YEAR_OPTIONS = [
  '1st Year (Undergraduate)',
  '2nd Year (Undergraduate)',
  '3rd Year (Undergraduate)',
  '4th Year (Undergraduate)',
  'Postgraduate / Masters',
];

function validateForm(values, pdfFile) {
  const errors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  if (!DEPARTMENTS.includes(values.department)) {
    errors.department = `Please select your department (${DEPARTMENTS.join(', ')}).`;
  }
  if (!values.yearOfStudy) {
    errors.yearOfStudy = 'Please select your current academic year.';
  }
  if (!values.skills.trim() || values.skills.trim().length < 3) {
    errors.skills = 'Please list at least one skill or area of interest.';
  }
  if (!values.preferredDomain) {
    errors.preferredDomain = 'Please choose a preferred research area.';
  }
  if (!values.motivation.trim() || values.motivation.trim().length < 15) {
    errors.motivation = 'Please share your motivation (at least 15 characters).';
  }
  if (!pdfFile) {
    errors.pdf = 'Please upload your research-paper PDF.';
  }
  return errors;
}

export function JoinSection({
  preferredDomain,
  onPreferredDomainChange,
  studentSession,
  onOpenStudentAuth,
  onMembershipSubmitted,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [pdfFile, setPdfFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'preferredDomain') {
      onPreferredDomainChange?.(value);
    } else {
      setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSkillToggle = (skill) => {
    const existing = form.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const hasSkill = existing.some((s) => s.toLowerCase() === skill.toLowerCase());
    const nextSkills = hasSkill
      ? existing.filter((s) => s.toLowerCase() !== skill.toLowerCase())
      : [...existing, skill];
    setForm((prev) => ({ ...prev, skills: nextSkills.join(', ') }));
    if (errors.skills) setErrors((prev) => ({ ...prev, skills: '' }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setErrors((prev) => ({ ...prev, pdf: '' }));
    if (!file) {
      setPdfFile(null);
      return;
    }
    const check = await validatePdfFile(file);
    if (!check.valid) {
      setPdfFile(null);
      setErrors((prev) => ({ ...prev, pdf: check.error }));
      return;
    }
    setPdfFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!studentSession?.accessToken) {
      onOpenStudentAuth?.();
      return;
    }

    const currentForm = { ...form, preferredDomain: preferredDomain || form.preferredDomain };
    const validationErrors = validateForm(currentForm, pdfFile);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const contentBase64 = await fileToBase64(pdfFile);
      const response = await submitMembershipApplication(
        {
          fullName: currentForm.fullName.trim(),
          department: currentForm.department,
          yearOfStudy: currentForm.yearOfStudy,
          preferredDomain: currentForm.preferredDomain,
          skills: currentForm.skills.trim(),
          motivation: currentForm.motivation.trim(),
          consentToPublish: Boolean(currentForm.consentToPublish),
          pdf: {
            filename: pdfFile.name,
            mimeType: 'application/pdf',
            contentBase64,
          },
        },
        studentSession.accessToken
      );
      setSubmitResult(response);
      setForm(INITIAL_FORM);
      setPdfFile(null);
      onPreferredDomainChange?.('');
      setErrors({});
      onMembershipSubmitted?.(response);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit right now. Please try again.');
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
                eyebrow="Join InnoSphere"
                title="Become Part of the Collective"
                subtitle="Open to verified Guru Nanak University students (@gnuindia.org). Submit your membership application and initial research-paper PDF."
              />

              <div className="join-benefits">
                <div className="join-benefit">
                  <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span>Collaborate across BSc IDF, BSc, BCA, and MCA cohorts.</span>
                </div>
                <div className="join-benefit">
                  <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span>Gain structured mentorship for papers, prototypes, and startup ideas.</span>
                </div>
                <div className="join-benefit">
                  <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                  <span>Track your membership and paper review status directly from your account.</span>
                </div>
              </div>
            </div>

            <div className="card form-card">
              {!studentSession ? (
                <div style={{ textAlign: 'center', padding: '1.75rem 1rem' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                    Student Verification Required
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.25rem' }}>
                    Sign in with your official <code>@gnuindia.org</code> email address to submit a
                    membership application and upload your research paper.
                  </p>
                  <button type="button" className="btn btn--primary" onClick={onOpenStudentAuth}>
                    <LogIn size={16} /> Sign In with @gnuindia.org Email
                  </button>
                </div>
              ) : submitResult ? (
                <div className="form-success" role="status">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.7rem' }}>
                    <CheckCircle2 size={22} color="#22c55e" />
                    <h3 style={{ fontSize: '1.2rem' }}>Application Recorded</h3>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                    Thank you, <strong>{submitResult.data.fullName}</strong>! Your membership application
                    and research PDF have been stored securely for review.
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.15rem' }}>
                    Reference ID: <code>{submitResult.referenceId}</code> &bull; Verified Email:{' '}
                    <code>{submitResult.data.email}</code>
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="fullName" className="form-label">
                        Full Name *
                      </label>
                      <input
                        id="fullName"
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
                      <label htmlFor="verifiedEmail" className="form-label">
                        Verified Student Email (Read-only)
                      </label>
                      <input
                        id="verifiedEmail"
                        type="email"
                        className="form-input"
                        value={studentSession.user.email}
                        readOnly
                        aria-readonly="true"
                        style={{ opacity: 0.8, cursor: 'not-allowed' }}
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="department" className="form-label">
                        Department *
                      </label>
                      <select
                        id="department"
                        name="department"
                        className="form-select"
                        value={form.department}
                        onChange={handleChange}
                      >
                        <option value="">Select department</option>
                        {DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                      {errors.department && <span className="form-error">{errors.department}</span>}
                    </div>

                    <div className="form-field">
                      <label htmlFor="yearOfStudy" className="form-label">
                        Academic Year *
                      </label>
                      <select
                        id="yearOfStudy"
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

                    <div className="form-field form-field--full">
                      <label htmlFor="preferredDomain" className="form-label">
                        Preferred Research Area *
                      </label>
                      <select
                        id="preferredDomain"
                        name="preferredDomain"
                        className="form-select"
                        value={preferredDomain || form.preferredDomain}
                        onChange={handleChange}
                      >
                        <option value="">Choose a research area</option>
                        {DOMAINS.map((d) => (
                          <option key={d.id} value={d.title}>
                            {d.title}
                          </option>
                        ))}
                      </select>
                      {errors.preferredDomain && (
                        <span className="form-error">{errors.preferredDomain}</span>
                      )}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="skills" className="form-label">
                        Skills &amp; Interests *
                      </label>
                      <input
                        id="skills"
                        name="skills"
                        type="text"
                        className="form-input"
                        placeholder="e.g., Python, Data Science, UI/UX, Technical Writing"
                        value={form.skills}
                        onChange={handleChange}
                      />
                      <div className="tag-list" style={{ marginTop: '0.45rem' }}>
                        {SUGGESTED_SKILLS.map((skill) => (
                          <button
                            key={skill}
                            type="button"
                            className="tag"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleSkillToggle(skill)}
                          >
                            + {skill}
                          </button>
                        ))}
                      </div>
                      {errors.skills && <span className="form-error">{errors.skills}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="motivation" className="form-label">
                        Motivation *
                      </label>
                      <textarea
                        id="motivation"
                        name="motivation"
                        rows={3}
                        className="form-textarea"
                        placeholder="Tell us what you want to research, build, or explore with InnoSphere..."
                        value={form.motivation}
                        onChange={handleChange}
                      />
                      {errors.motivation && <span className="form-error">{errors.motivation}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label htmlFor="joinPaperPdf" className="form-label">
                        Research-Paper PDF Upload (PDF only, max 10 MB) *
                      </label>
                      <label
                        htmlFor="joinPaperPdf"
                        className="btn btn--secondary btn--sm"
                        style={{ cursor: 'pointer', width: 'fit-content' }}
                      >
                        <FileUp size={15} /> {pdfFile ? pdfFile.name : 'Choose PDF File'}
                      </label>
                      <input
                        id="joinPaperPdf"
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={handleFileChange}
                        style={{ display: 'none' }}
                      />
                      {errors.pdf && <span className="form-error">{errors.pdf}</span>}
                    </div>

                    <div className="form-field form-field--full">
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.9rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          name="consentToPublish"
                          checked={form.consentToPublish}
                          onChange={handleChange}
                        />
                        <span>I consent to publish my approved work on ResearchVerse.</span>
                      </label>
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
                    {isSubmitting ? 'Uploading & Submitting...' : 'Submit Membership Application'}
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
