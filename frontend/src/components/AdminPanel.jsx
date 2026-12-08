import { useState } from 'react';
import { CalendarPlus, Check, ShieldAlert, ShieldCheck, Trash2, X } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { ERAS } from '../data/researchData';

export function AdminPanel({
  currentUser,
  submissions,
  topics,
  events,
  discussions,
  onReviewSubmission,
  onAddTopic,
  onAddEvent,
  onRemoveDiscussion,
}) {
  const [feedbackMap, setFeedbackMap] = useState({});
  const [topicTitle, setTopicTitle] = useState('');
  const [topicEra, setTopicEra] = useState('Present');
  const [topicDomain, setTopicDomain] = useState(DOMAINS[0].title);
  const [topicDesc, setTopicDesc] = useState('');

  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventVenue, setEventVenue] = useState('');

  if (currentUser?.role !== 'admin') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <ShieldAlert size={36} color="#f87171" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.45rem' }}>Access Restricted</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Administrator authorization is required. In production, access control is enforced by the
          backend API / database RLS policies.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>
          <ShieldCheck size={18} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
            Admin Dashboard &bull; RBAC Protected
          </span>
        </div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.3rem' }}>
          ResearchVerse Administration
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Review submissions, manage research topics &amp; events, and moderate community threads.
          Backend enforcement is wired via <code>assertAdminRole</code> in{' '}
          <code>researchService.js</code>.
        </p>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Review Submissions */}
        <section className="card">
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>
            Submission Review Queue ({submissions.length})
          </h2>
          {submissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No submissions pending review.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.85rem' }}>
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(5, 11, 28, 0.55)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <strong style={{ fontSize: '0.94rem' }}>{sub.title}</strong>
                    <span className="badge badge--placeholder">{sub.status}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    {sub.type} &bull; {sub.domain}
                  </p>
                  <input
                    type="text"
                    className="form-input"
                    style={{ padding: '0.4rem 0.65rem', fontSize: '0.82rem', marginBottom: '0.5rem' }}
                    placeholder="Optional review feedback..."
                    value={feedbackMap[sub.id] || ''}
                    onChange={(e) =>
                      setFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                    }
                  />
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onReviewSubmission(sub.id, 'Approved', feedbackMap[sub.id] || '')}
                    >
                      <Check size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onReviewSubmission(sub.id, 'Rejected', feedbackMap[sub.id] || '')}
                    >
                      <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Moderate Community & Manage Topics */}
        <section className="card">
          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>
            Community Moderation ({discussions.length})
          </h2>
          <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1.5rem' }}>
            {discussions.map((d) => (
              <div
                key={d.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(5, 11, 28, 0.55)',
                }}
              >
                <span style={{ fontSize: '0.86rem' }}>{d.title}</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-label={`Remove ${d.title}`}
                  onClick={() => onRemoveDiscussion(d.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <h2 style={{ fontSize: '1.12rem', marginBottom: '0.75rem' }}>
            Add Research Topic ({topics.length} total)
          </h2>
          <form
            style={{ display: 'grid', gap: '0.65rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!topicTitle.trim() || !topicDesc.trim()) return;
              onAddTopic({
                title: topicTitle.trim(),
                era: topicEra,
                domain: topicDomain,
                description: topicDesc.trim(),
              });
              setTopicTitle('');
              setTopicDesc('');
            }}
          >
            <input
              type="text"
              className="form-input"
              placeholder="Topic title"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              required
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <select className="form-select" value={topicEra} onChange={(e) => setTopicEra(e.target.value)}>
                {ERAS.filter((e) => e !== 'All').map((eOpt) => (
                  <option key={eOpt} value={eOpt}>{eOpt}</option>
                ))}
              </select>
              <select className="form-select" value={topicDomain} onChange={(e) => setTopicDomain(e.target.value)}>
                {DOMAINS.map((d) => (
                  <option key={d.id} value={d.title}>{d.title}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              className="form-textarea"
              placeholder="Topic description"
              value={topicDesc}
              onChange={(e) => setTopicDesc(e.target.value)}
              required
            />
            <button type="submit" className="btn btn--primary btn--sm">Add Topic</button>
          </form>
        </section>
      </div>

      {/* Manage Events */}
      <section className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <CalendarPlus size={18} color="#38bdf8" />
          <h2 style={{ fontSize: '1.12rem' }}>Manage Events ({events.length})</h2>
        </div>
        <form
          style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '0.65rem' }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!eventTitle.trim()) return;
            onAddEvent({
              title: eventTitle.trim(),
              date: eventDate.trim() || 'TBA',
              venue: eventVenue.trim() || 'Campus Innovation Center',
            });
            setEventTitle('');
            setEventDate('');
            setEventVenue('');
          }}
        >
          <input
            type="text"
            className="form-input"
            placeholder="Event title"
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
            required
          />
          <input
            type="text"
            className="form-input"
            placeholder="Date (e.g. Jan 15)"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Venue"
            value={eventVenue}
            onChange={(e) => setEventVenue(e.target.value)}
          />
          <button type="submit" className="btn btn--primary btn--sm">Add Event</button>
        </form>
      </section>
    </div>
  );
}
