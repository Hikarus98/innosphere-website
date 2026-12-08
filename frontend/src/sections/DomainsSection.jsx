import { ArrowUpRight } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';
import { SectionHeader } from '../components/SectionHeader';

export function DomainsSection({ onSelectDomain }) {
  return (
    <section id="domains" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Our Domains"
          title="Six Pillars of Exploration &amp; Creation"
          subtitle="Choose a primary track or collaborate across multiple domains—each designed to support beginners and advanced builders alike."
        />

        <div className="grid-3">
          {DOMAINS.map((domain) => (
            <article key={domain.id} className="card card--interactive domain-card">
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

              <a
                href="#join"
                className="btn btn--ghost"
                onClick={() => onSelectDomain?.(domain.title)}
              >
                Join this domain <ArrowUpRight size={16} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
