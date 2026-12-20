import { CheckCircle2, Eye, Layers, Target } from 'lucide-react';
import { ABOUT_CONTENT } from '../data/siteData';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

export function AboutSection({ aboutSettings }) {
  const content = {
    overview: aboutSettings?.description || ABOUT_CONTENT.overview,
    interdisciplinary: aboutSettings?.interdisciplinary || ABOUT_CONTENT.interdisciplinary,
    vision: aboutSettings?.vision || ABOUT_CONTENT.vision,
    mission: aboutSettings?.mission || ABOUT_CONTENT.mission,
    objectives:
      Array.isArray(aboutSettings?.objectives) && aboutSettings.objectives.length > 0
        ? aboutSettings.objectives
        : ABOUT_CONTENT.objectives,
  };

  return (
    <section id="about" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="About Us"
          title="An Interdisciplinary Hub for Curious Builders"
          subtitle="Permanent campus ecosystem uniting students across departments to research, design, engineer, and launch impactful ideas."
        />

        <Reveal>
          <div className="about-grid">
            <div className="about-story">
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.8rem' }}>
                  <Layers size={20} color="#38bdf8" />
                  <h3 style={{ fontSize: '1.18rem' }}>Our Interdisciplinary Identity</h3>
                </div>
                <p style={{ marginBottom: '0.9rem' }}>{content.overview}</p>
                <p>{content.interdisciplinary}</p>
              </div>
            </div>

            <div className="about-cards">
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
                  <Eye size={20} color="#38bdf8" />
                  <h3 style={{ fontSize: '1.15rem' }}>Our Vision</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
                  {content.vision}
                </p>
              </div>

              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
                  <Target size={20} color="#38bdf8" />
                  <h3 style={{ fontSize: '1.15rem' }}>Our Mission</h3>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
                  {content.mission}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div style={{ marginTop: '2.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>Core Objectives</h3>
            <div className="objectives-grid">
              {content.objectives.map((objective) => (
                <div key={objective} className="card objective-item">
                  <CheckCircle2 size={20} className="objective-item__icon" />
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>{objective}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
