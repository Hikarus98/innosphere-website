import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

export function DomainsSection({ onSelectDomain }) {
  const [activeDomain, setActiveDomain] = useState(null);

  useEffect(() => {
    if (!activeDomain) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setActiveDomain(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDomain]);

  return (
    <section id="domains" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Our Domains"
          title="Six Pillars of Exploration &amp; Creation"
          subtitle="Click any domain card to inspect focus areas, or jump straight to registration with that domain pre-selected."
        />

        <div className="grid-3">
          {DOMAINS.map((domain, index) => (
            <Reveal key={domain.id} delayMs={index * 60}>
            <article
              className="card card--interactive domain-card"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveDomain(domain)}
            >
              <div className="icon-box">
                <IconResolver name={domain.icon} size={23} />
              </div>

              <h3 className="domain-card__title">{domain.title}</h3>
              <p className="domain-card__desc">{domain.description}</p>

              <div className="tag-list" style={{ marginBottom: '1.15rem' }}>
                {domain.focusAreas.map((area) => (
                  <span key={area} className="tag">
                    {area}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveDomain(domain);
                  }}
                >
                  Explore details
                </button>
                <a
                  href="#join"
                  className="btn btn--ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDomain?.(domain.title);
                  }}
                >
                  Join <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </div>

      {activeDomain && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="domain-modal-title"
          onClick={() => setActiveDomain(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close domain details"
              onClick={() => setActiveDomain(null)}
            >
              <X size={18} />
            </button>

            <div className="icon-box">
              <IconResolver name={activeDomain.icon} size={24} />
            </div>
            <h3 id="domain-modal-title" style={{ fontSize: '1.45rem', marginBottom: '0.65rem' }}>
              {activeDomain.title}
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.2rem' }}>
              {activeDomain.description}
            </p>

            <p style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent-cyan)', marginBottom: '0.55rem' }}>
              Key Focus Areas
            </p>
            <div className="tag-list" style={{ marginBottom: '1.5rem' }}>
              {activeDomain.focusAreas.map((area) => (
                <span key={area} className="tag">
                  {area}
                </span>
              ))}
            </div>

            <a
              href="#join"
              className="btn btn--primary"
              style={{ width: '100%' }}
              onClick={() => {
                onSelectDomain?.(activeDomain.title);
                setActiveDomain(null);
              }}
            >
              Apply for {activeDomain.title} <ArrowRight size={16} />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
