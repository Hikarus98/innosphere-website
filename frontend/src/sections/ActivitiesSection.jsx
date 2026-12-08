import { CalendarClock } from 'lucide-react';
import { ACTIVITIES } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

export function ActivitiesSection() {
  return (
    <section id="activities" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Activities &amp; Events"
          title="Year-Round Learning &amp; Building Formats"
          subtitle="As a permanent campus organization, InnoSphere runs continuous technical, creative, and entrepreneurial tracks throughout the academic year."
        />

        <div className="grid-3">
          {ACTIVITIES.map((activity, index) => (
            <Reveal key={activity.id} delayMs={index * 60}>
            <article className="card card--interactive">
              <div className="icon-box">
                <IconResolver name={activity.icon} size={22} />
              </div>

              <h3 style={{ fontSize: '1.16rem', marginBottom: '0.5rem' }}>{activity.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', marginBottom: '1rem' }}>
                {activity.description}
              </p>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  color: 'var(--accent-cyan)',
                  fontSize: '0.82rem',
                  fontWeight: 500,
                }}
              >
                <CalendarClock size={15} aria-hidden="true" />
                <span>{activity.cadence}</span>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
