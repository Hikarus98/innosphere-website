import { useMemo, useState } from 'react';
import { Calendar, CalendarClock, ExternalLink, MapPin } from 'lucide-react';
import { ACTIVITIES } from '../data/siteData';
import { IconResolver } from '../components/IconResolver';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';
import { classifyEventStatus } from '../utils/validation';

const EVENT_FILTERS = ['All', 'Upcoming', 'Ongoing', 'Past'];

export function ActivitiesSection({ events = [] }) {
  const [eventFilter, setEventFilter] = useState('All');

  const classifiedEvents = useMemo(
    () =>
      events
        .filter((e) => e.published !== false)
        .map((e) => ({ ...e, classification: classifyEventStatus(e) })),
    [events]
  );

  const visibleEvents =
    eventFilter === 'All'
      ? classifiedEvents
      : classifiedEvents.filter((e) => e.classification === eventFilter);

  return (
    <section id="activities" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Activities &amp; Events"
          title="Events &amp; Year-Round Learning Formats"
          subtitle="Events are automatically classified as Upcoming, Ongoing, or Past based on their scheduled dates."
        />

        {classifiedEvents.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div className="filter-tabs" role="tablist" aria-label="Filter events by status">
              {EVENT_FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={eventFilter === f}
                  className={`filter-tab ${eventFilter === f ? 'filter-tab--active' : ''}`}
                  onClick={() => setEventFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>

            {visibleEvents.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '1.75rem', color: 'var(--text-secondary)' }}>
                No {eventFilter.toLowerCase()} events scheduled right now.
              </div>
            ) : (
              <div className="grid-3">
                {visibleEvents.map((evt) => (
                  <article key={evt.id} className="card card--interactive">
                    {evt.coverImageUrl && (
                      <img
                        src={evt.coverImageUrl}
                        alt={evt.title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '150px',
                          objectFit: 'cover',
                          borderRadius: 'var(--radius-sm)',
                          marginBottom: '0.85rem',
                        }}
                      />
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
                      <span className="badge">{evt.classification}</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={13} /> {evt.date}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>{evt.title}</h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--accent-cyan)', marginBottom: '0.45rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={13} /> {evt.venue}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.85rem' }}>
                      {evt.description || evt.details}
                    </p>
                    {evt.registrationLink && (
                      <a
                        href={evt.registrationLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--secondary btn--sm"
                      >
                        Register <ExternalLink size={13} />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid-3">
          {ACTIVITIES.map((activity, index) => (
            <Reveal key={activity.id} delayMs={index * 50}>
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
