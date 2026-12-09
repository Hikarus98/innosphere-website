import { useState } from 'react';
import { CheckCircle2, Send, Sparkles } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { submitMembershipApplication } from '../services/membershipService';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  department: '',
  yearOfStudy: '',
  skills: '',
  preferredDomain: '',
  motivation: '',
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
  'Doctoral / Research Scholar',
];

function validateForm(values) {
  const errors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim()) {
    errors.email = 'College email address is required.';
  } else if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.department.trim()) {
    errors.department = 'Please enter your academic department.';
  }

  if (!values.yearOfStudy) {
    errors.yearOfStudy = 'Please select your current year of study.';
  }

  if (!values.skills.trim() || values.skills.trim().length < 3) {
    errors.skills = 'Please list at least one skill or area of interest.';
  }

  if (!values.preferredDomain) {
    errors.preferredDomain = 'Please choose a preferred domain.';
  }

  if (!values.motivation.trim() || values.motivation.trim().length < 15) {
    errors.motivation = 'Please share a brief reason for joining (at least 15 characters).';
  }

  return errors;
}

export function JoinSection({ preferredDomain, onPreferredDomainChange }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'preferredDomain') {
      onPreferredDomainChange?.(value);
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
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
    if (errors.skills) {
      setErrors((prev) => ({ ...prev, skills: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const currentForm = { ...form, preferredDomain };
    const validationErrors = validateForm(currentForm);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitMembershipApplication({
        ...currentForm,
        fullName: currentForm.fullName.trim(),
        email: currentForm.email.trim(),
        department: currentForm.department.trim(),
        skills: currentForm.skills.trim(),
        motivation: currentForm.motivation.trim(),
      });
      setSubmitResult({
        referenceId: response.referenceId,
        fullName: currentForm.fullName.trim(),
        preferredDomain: currentForm.preferredDomain,
      });
      setForm(INITIAL_FORM);
      onPreferredDomainChange?.('');
      setErrors({});
    } catch {
      setSubmitError('Unable to submit right now. Please try again.');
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
              subtitle="Open to students from every department. Register your interest to join a domain cohort, collaborate on research, or build prototypes."
            />

            <div className="join-benefits">
              <div className="join-benefit">
                <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>Collaborate across engineering, science, design, and business students.</span>
              </div>
              <div className="join-benefit">
                <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>Gain structured mentorship for papers, prototypes, and startup ideas.</span>
              </div>
              <div className="join-benefit">
                <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>No prior advanced experience required—bring curiosity and commitment.</span>
              </div>
            </div>
          </div>

          <div className="card form-card">
            {submitResult ? (
              <div className="form-success" role="status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.7rem' }}>
                  <CheckCircle2 size={22} color="#22c55e" />
                  <h3 style={{ fontSize: '1.2rem' }}>Application Recorded</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Thank you, <strong>{submitResult.fullName}</strong>! Your registration for{' '}
                  <strong>{submitResult.preferredDomain}</strong> was saved.
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.15rem' }}>
                  Reference ID: <code>{submitResult.referenceId}</code>.
                </p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setSubmitResult(null)}
                >
                  Submit Another Response
                </button>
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
                      className={`form-input ${errors.fullName ? 'form-input--error' : ''}`}
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={handleChange}
                    />
                    {errors.fullName && <span className="form-error">{errors.fullName}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="email" className="form-label">
                      College Email *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                      placeholder="name@college.edu"
                      value={form.email}
                      onChange={handleChange}
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="department" className="form-label">
                      Department *
                    </label>
                    <input
                      id="department"
                      name="department"
                      type="text"
                      className={`form-input ${errors.department ? 'form-input--error' : ''}`}
                      placeholder="e.g., CSE, ECE, Physics, Design"
                      value={form.department}
                      onChange={handleChange}
                    />
                    {errors.department && <span className="form-error">{errors.department}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="yearOfStudy" className="form-label">
                      Year of Study *
                    </label>
                    <select
                      id="yearOfStudy"
                      name="yearOfStudy"
                      className={`form-select ${errors.yearOfStudy ? 'form-input--error' : ''}`}
                      value={form.yearOfStudy}
                      onChange={handleChange}
                    >
                      <option value="">Select year</option>
                      {YEAR_OPTIONS.map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                    {errors.yearOfStudy && <span className="form-error">{errors.yearOfStudy}</span>}
                  </div>

                  <div className="form-field form-field--full">
                    <label htmlFor="preferredDomain" className="form-label">
                      Preferred Domain *
                    </label>
                    <select
                      id="preferredDomain"
                      name="preferredDomain"
                      className={`form-select ${errors.preferredDomain ? 'form-input--error' : ''}`}
                      value={preferredDomain}
                      onChange={handleChange}
                    >
                      <option value="">Choose a domain</option>
                      {DOMAINS.map((domain) => (
                        <option key={domain.id} value={domain.title}>
                          {domain.title}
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
                      className={`form-input ${errors.skills ? 'form-input--error' : ''}`}
                      placeholder="e.g., Python, UI/UX, CAD, Research Writing, Robotics"
                      value={form.skills}
                      onChange={handleChange}
                    />
                    <div className="tag-list" style={{ marginTop: '0.35rem' }}>
                      {SUGGESTED_SKILLS.map((skill) => {
                        const isSelected = form.skills
                          .toLowerCase()
                          .split(',')
                          .map((s) => s.trim())
                          .includes(skill.toLowerCase());
                        return (
                          <button
                            key={skill}
                            type="button"
                            className={`skill-chip ${isSelected ? 'skill-chip--selected' : ''}`}
                            onClick={() => handleSkillToggle(skill)}
                          >
                            {isSelected ? `✓ ${skill}` : `+ ${skill}`}
                          </button>
                        );
                      })}
                    </div>
                    {errors.skills && <span className="form-error">{errors.skills}</span>}
                  </div>

                  <div className="form-field form-field--full">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="motivation" className="form-label">
                        Why do you want to join? *
                      </label>
                      <span
                        style={{
                          fontSize: '0.76rem',
                          color:
                            form.motivation.trim().length >= 15
                              ? 'var(--status-success)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {form.motivation.trim().length} / 15 min chars
                      </span>
                    </div>
                    <textarea
                      id="motivation"
                      name="motivation"
                      rows={4}
                      className={`form-textarea ${errors.motivation ? 'form-input--error' : ''}`}
                      placeholder="Tell us what you want to explore, research, or build with InnoSphere..."
                      value={form.motivation}
                      onChange={handleChange}
                    />
                    {errors.motivation && <span className="form-error">{errors.motivation}</span>}
                  </div>
                </div>

                {submitError && (
                  <p className="form-error" style={{ marginTop: '0.8rem' }}>
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn--primary"
                  style={{ width: '100%', marginTop: '1.25rem' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting Application...' : 'Submit Membership Form'}
                  {!isSubmitting && <Send size={16} />}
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
