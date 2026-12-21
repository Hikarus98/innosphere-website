import { useState } from 'react';
import { Building2, CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { submitContactInquiry } from '../services/researchService';
import { CONTACT_CATEGORIES } from '../utils/validation';

export function ContactSection({ contactSettings = {} }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    subject: '',
    category: 'Membership',
    message: '',
    _hp: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const officialEmail = contactSettings?.email?.trim() || '';
  const facultyContact = contactSettings?.facultyContact?.trim() || '';
  const researchSupport = contactSettings?.researchSupport?.trim() || '';
  const membershipSupport = contactSettings?.membershipSupport?.trim() || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.email.trim() || !form.subject.trim() || form.message.trim().length < 10) {
      setError('Please complete all required fields (message at least 10 characters).');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactInquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        category: form.category,
        message: form.message.trim(),
        _hp: form._hp,
      });
      setSent(true);
      setForm({ fullName: '', email: '', subject: '', category: 'Membership', message: '', _hp: '' });
    } catch (err) {
      setError(err.message || 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Support &amp; Inquiries"
          title="Contact Us &amp; Support"
          subtitle="Reach out to the InnoSphere Research &amp; Development Club at UICSA, Guru Nanak University."
        />

        <div className="contact-grid">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <Building2 size={20} color="#67E8F9" />
              <div>
                <h3 style={{ fontSize: '1.12rem' }}>Guru Nanak University</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  University Institute of Computer Science and Applications (UICSA) &bull; Research
                  &amp; Development Club
                </p>
              </div>
            </div>

            {officialEmail && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                <Mail size={16} color="#67E8F9" />
                <span>Official Email: <strong>{officialEmail}</strong></span>
              </div>
            )}

            {facultyContact && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                <ShieldCheck size={16} color="#A78BFA" />
                <span>Faculty Coordinator: <strong>{facultyContact}</strong></span>
              </div>
            )}

            <div style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', fontSize: '0.88rem', color: 'var(--text-muted)', display: 'grid', gap: '0.45rem' }}>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Research Submission Support:</strong>{' '}
                {researchSupport || 'Use the Research Paper category in the support form for submission or review queries.'}
              </div>
              <div>
                <strong style={{ color: 'var(--text-primary)' }}>Membership Support:</strong>{' '}
                {membershipSupport || 'Use the Membership category for @gnuindia.org onboarding or application status queries.'}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Send a Support Inquiry</h3>

            {sent ? (
              <div className="form-success" role="status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.5rem' }}>
                  <CheckCircle2 size={20} color="#22C55E" />
                  <strong>Inquiry Received</strong>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.9rem' }}>
                  Your message has been logged securely for review by UICSA InnoSphere administrators.
                </p>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSent(false)}>
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '0.85rem' }}>
                <input
                  type="text"
                  name="_hp"
                  value={form._hp}
                  onChange={(e) => setForm((p) => ({ ...p, _hp: e.target.value }))}
                  tabIndex={-1}
                  autoComplete="off"
                  style={{ display: 'none' }}
                  aria-hidden="true"
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-field">
                    <label htmlFor="contact-name" className="form-label">Full Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      className="form-input"
                      value={form.fullName}
                      onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="contact-email" className="form-label">Email *</label>
                    <input
                      id="contact-email"
                      type="email"
                      className="form-input"
                      value={form.email}
                      onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-field">
                    <label htmlFor="contact-subject" className="form-label">Subject *</label>
                    <input
                      id="contact-subject"
                      type="text"
                      className="form-input"
                      value={form.subject}
                      onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="contact-category" className="form-label">Category *</label>
                    <select
                      id="contact-category"
                      className="form-select"
                      value={form.category}
                      onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    >
                      {CONTACT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="form-label">Message *</label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    className="form-textarea"
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                    required
                  />
                </div>

                {error && <p role="alert" className="form-error">{error}</p>}

                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  <Send size={15} /> {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
