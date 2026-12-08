import { useState } from 'react';
import { ArrowRight, Compass, Cpu, FlaskConical, Rocket } from 'lucide-react';
import { CLUB_INFO, DOMAINS } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';
import gnuFullLogo from '../assets/gnu-full-logo.jpg';

const ORBITAL_NODES = [
  {
    id: 'research-publications',
    label: 'Research',
    posClass: 'orbital-chip--tl',
    icon: FlaskConical,
  },
  {
    id: 'ai-emerging-tech',
    label: 'AI & Tech',
    posClass: 'orbital-chip--tr',
    icon: Cpu,
  },
  {
    id: 'design-creative',
    label: 'Design',
    posClass: 'orbital-chip--bl',
    icon: Compass,
  },
  {
    id: 'entrepreneurship-startups',
    label: 'Startups',
    posClass: 'orbital-chip--br',
    icon: Rocket,
  },
];

export function HeroSection() {
  const featuredDomains = DOMAINS.filter((d) => d.featured);
  const [activeNodeId, setActiveNodeId] = useState('ai-emerging-tech');

  const activeDomain = DOMAINS.find((d) => d.id === activeNodeId) || DOMAINS[0];

  return (
    <section id="home" className="hero">
      <div className="hero__grid-bg" aria-hidden="true" />

      <div className="container">
        <div className="hero__layout">
          <div>
            <div className="hero__eyebrow hero-anim-1">
              <span>🔬 UICSA InnoSphere – Research &amp; Innovation Club 💡</span>
            </div>

            <h1 className="hero__title hero-anim-2">
              <span className="gradient-text">{CLUB_INFO.name}</span>
              <br />
              {CLUB_INFO.tagline}
            </h1>

            <p className="hero__tagline hero-anim-3">{CLUB_INFO.supportingText}</p>
            <p className="hero__desc hero-anim-4">{CLUB_INFO.intro}</p>

            <div className="hero__cta hero-anim-5">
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

            <div className="university-strip">
              <img
                src={gnuEmblem}
                alt="Guru Nanak University Emblem"
                className="university-emblem"
              />
              <div className="university-banner-pill">
                <img
                  src={gnuFullLogo}
                  alt="Guru Nanak University Hyderabad - Empowering Youth"
                  className="university-banner-img"
                />
              </div>
            </div>
          </div>

          <div className="hero__visual" style={{ flexDirection: 'column' }}>
            <div className="orbital-panel">
              <div className="orbital-ring orbital-ring--outer" />
              <div className="orbital-ring orbital-ring--inner" />

              <div className="orbital-core orbital-core--logo">
                <img
                  src={innoLogo}
                  alt="UICSA InnoSphere Official Emblem"
                  className="orbital-core__img"
                />
              </div>

              {ORBITAL_NODES.map((node) => {
                const NodeIcon = node.icon;
                const isActive = activeNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    className={`orbital-chip ${node.posClass} ${isActive ? 'orbital-chip--active' : ''}`}
                    onClick={() => setActiveNodeId(node.id)}
                    onMouseEnter={() => setActiveNodeId(node.id)}
                    aria-pressed={isActive}
                  >
                    <NodeIcon size={14} color="#38bdf8" />
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="orbital-readout" aria-live="polite">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <strong style={{ fontSize: '0.96rem', color: 'var(--accent-cyan)' }}>
                  {activeDomain.title}
                </strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Interactive Preview
                </span>
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '0.55rem' }}>
                {activeDomain.shortDesc}
              </p>
              <div className="tag-list">
                {activeDomain.focusAreas.map((area) => (
                  <span key={area} className="tag">
                    {area}
                  </span>
                ))}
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
