import { ArrowRight, Compass, Cpu, FlaskConical, Rocket, Sparkles } from 'lucide-react';
import { CLUB_INFO, DOMAINS } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';

export function HeroSection() {
  const featuredDomains = DOMAINS.filter((d) => d.featured);

  return (
    <section id="home" className="hero">
      <div className="hero__grid-bg" aria-hidden="true" />

      <div className="container">
        <div className="hero__layout">
          <div>
            <div className="hero__eyebrow">
              <Sparkles size={15} />
              <span>Interdisciplinary College Innovation &amp; Research Club</span>
            </div>

            <h1 className="hero__title">
              <span className="gradient-text">{CLUB_INFO.name}</span>
              <br />
              {CLUB_INFO.tagline}
            </h1>

            <p className="hero__tagline">{CLUB_INFO.supportingText}</p>
            <p className="hero__desc">{CLUB_INFO.intro}</p>

            <div className="hero__cta">
              <a href="#domains" className="btn btn--primary">
                Explore Domains <ArrowRight size={17} />
              </a>
              <a href="#join" className="btn btn--secondary">
                Join Us
              </a>
            </div>

            <div className="hero__pillars" aria-label="Core Focus Areas">
              <span className="hero__pillar">Open to All Departments</span>
              <span className="hero__pillar">Research &amp; Publications</span>
              <span className="hero__pillar">AI &amp; Engineering</span>
              <span className="hero__pillar">Design &amp; Startups</span>
            </div>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <div className="orbital-panel">
              <div className="orbital-ring orbital-ring--outer" />
              <div className="orbital-ring orbital-ring--inner" />

              <div className="orbital-core">
                <span className="orbital-core__label">
                  INNO
                  <br />
                  SPHERE
                </span>
              </div>

              <div className="orbital-chip orbital-chip--tl">
                <FlaskConical size={14} color="#38bdf8" />
                <span>Research</span>
              </div>
              <div className="orbital-chip orbital-chip--tr">
                <Cpu size={14} color="#38bdf8" />
                <span>AI &amp; Tech</span>
              </div>
              <div className="orbital-chip orbital-chip--bl">
                <Compass size={14} color="#38bdf8" />
                <span>Design</span>
              </div>
              <div className="orbital-chip orbital-chip--br">
                <Rocket size={14} color="#38bdf8" />
                <span>Startups</span>
              </div>
            </div>
          </div>
        </div>

        <div className="featured-domains">
          <p className="featured-domains__label">Featured Club Domains</p>
          <div className="featured-domains__grid">
            {featuredDomains.map((domain) => (
              <a
                key={domain.id}
                href="#domains"
                className="card card--interactive"
                style={{ display: 'block' }}
              >
                <div className="icon-box">
                  <IconResolver name={domain.icon} size={22} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.45rem' }}>{domain.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {domain.shortDesc}
                </p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
