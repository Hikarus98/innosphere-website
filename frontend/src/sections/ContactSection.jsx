import { useState } from 'react';
import { Bell, Check, ChevronDown, Clock, Copy, Globe, Mail, MapPin } from 'lucide-react';
import { ANNOUNCEMENTS, CONTACT_INFO, FAQS } from '../data/siteData';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

export function ContactSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section id="contact" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Contact &amp; Updates"
          title="Connect, Stay Updated &amp; Explore FAQs"
          subtitle="Official contact placeholders, social channels, club announcements, and answers to common questions."
        />

        <Reveal>
        <div className="contact-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Contact &amp; Social Channels</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', color: 'var(--text-secondary)' }}>
                  <Mail size={18} color="#38bdf8" aria-hidden="true" />
                  <span>{CONTACT_INFO.email}</span>
                  <button type="button" className="copy-btn" onClick={handleCopyEmail}>
                    {copiedEmail ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', color: 'var(--text-secondary)' }}>
                  <MapPin size={18} color="#38bdf8" aria-hidden="true" />
                  <span>{CONTACT_INFO.location}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', color: 'var(--text-secondary)' }}>
                  <Clock size={18} color="#38bdf8" aria-hidden="true" />
                  <span>{CONTACT_INFO.hours}</span>
                </div>
              </div>

              <div className="tag-list">
                {CONTACT_INFO.socials.map((social) => (
                  <a key={social.label} href={social.href} className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Globe size={13} aria-hidden="true" />
                    <span>
                      {social.label}: {social.handle}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '1rem' }}>
                <Bell size={19} color="#38bdf8" aria-hidden="true" />
                <h3 style={{ fontSize: '1.2rem' }}>Announcements</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {ANNOUNCEMENTS.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      padding: '0.95rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'rgba(5, 11, 24, 0.55)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <span className="badge">{item.tag}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{item.date}</span>
                    </div>
                    <h4 style={{ fontSize: '0.98rem', marginBottom: '0.3rem' }}>{item.title}</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Frequently Asked Questions</h3>
            <div className="faq-list">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={faq.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 180ms ease',
                          flexShrink: 0,
                        }}
                      />
                    </button>
                    {isOpen && <div className="faq-answer">{faq.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
