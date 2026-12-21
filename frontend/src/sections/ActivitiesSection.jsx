import { useMemo, useState } from 'react';
import { Calendar, ExternalLink, MapPin, User } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { classifyEventStatus, formatIST } from '../utils/validation';

const EVENT_TABS = [
  { id: 'All', label: 'All Events' },
  { id: 'Upcoming', label: 'Upcoming Events' },
  { id: 'Ongoing', label: 'Ongoing Events' },
  { id: 'Completed', label: 'Completed Events' },
];

export function ActivitiesSection({ events = [] }) {
  const [filter, setFilter] = useState('All');

  const classified = useMemo(
    () =>
      events
        .filter((e) => e.published !== false && !e.archived)
        .map((e) => ({ ...e, status: classifyEventStatus(e) })),
    [events]
  );

  const visible = filter === 'All' ? classified : classified.filter((e) => e.status === filter);

  return (
    <section id="activities" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Calendar &amp; Workshops"
          title="Activities and Events"
          subtitle="Workshops, seminars, hackathons, and research colloquia at UICSA (all timings in IST)."
        />

        <div className="filter-tabs" role="tablist" aria-label="Filter events by status">
          {EVENT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={filter === t.id}
              className={`filter-tab ${filter === t.id ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
            <Calendar size={28} color="#67E8F9" style={{ margin: '0 auto 0.6rem' }} />
            <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>
              No {filter === 'All' ? '' : `${filter} `}Events Scheduled
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Events created by administrators appear here automatically classified by date in IST.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {visible.map((evt) => (
              <article key={evt.id} className="card card--interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                <div>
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.55rem', flexWrap: 'wrap' }}>
                    <span className="badge">{evt.status}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: '#94A3B8' }}>
                      {evt.startAt ? formatIST(evt.startAt) : evt.date}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>{evt.title}</h3>
                  <p style={{ fontSize: '0.84rem', color: '#67E8F9', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={13} /> {evt.venue || 'UICSA, Guru Nanak University'}
                  </p>
                  {evt.coordinator && (
                    <p style={{ fontSize: '0.82rem', color: '#A78BFA', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <User size={13} /> Coordinator: {evt.coordinator}
                    </p>
                  )}
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {evt.description || evt.details}
                  </p>
                </div>

                <div>
                  {evt.registrationDeadline && (
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: '#94A3B8', marginBottom: '0.55rem' }}>
                      Register by: {formatIST(evt.registrationDeadline)}
                    </p>
                  )}
                  {evt.registrationLink && evt.status !== 'Completed' && (
                    <a
                      href={evt.registrationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--secondary btn--sm"
                    >
                      Register <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
