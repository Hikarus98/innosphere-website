import { useState } from 'react';
import { MessageSquare, PlusCircle, Send, Users } from 'lucide-react';
import { RESEARCH_DOMAINS, getResearchDomain, matchesResearchDomain } from '../data/researchDomains';

export function CommunityHub({
  discussions,
  initialDomain = 'All',
  searchQuery = '',
  onCreateDiscussion,
  onAddReply,
}) {
  const [title, setTitle] = useState('');
  const [domain, setDomain] = useState(getResearchDomain(initialDomain)?.title || RESEARCH_DOMAINS[0].title);
  const [filterDomain, setFilterDomain] = useState(initialDomain);
  const [category, setCategory] = useState('Discussion');
  const [body, setBody] = useState('');
  const [replyDraft, setReplyDraft] = useState({});

  const q = searchQuery.trim().toLowerCase();
  const filtered = discussions.filter((d) => {
    if (!matchesResearchDomain(d, filterDomain)) return false;
    if (!q) return true;
    return [d.title, d.body, d.domain, d.category, d.author]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    if (!await onCreateDiscussion({
      title: title.trim(),
      domain,
      category,
      body: body.trim(),
    })) return;
    setTitle('');
    setBody('');
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Research Community &amp; Collaboration
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Start interdisciplinary discussions, ask research questions, or request collaborators.
        </p>
      </div>

      <select className="form-select" aria-label="Filter collaboration by domain" style={{width: "auto", maxWidth: "100%", marginBottom: "1rem"}} value={filterDomain} onChange={(e) => setFilterDomain(e.target.value)}>
        <option value="All">All Research Domains</option>
        {RESEARCH_DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
      </select>
      <div className="rv-two-col">
        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          {filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: 'var(--text-secondary)' }}>No discussions match your search.</p>
            </div>
          ) : (
            filtered.map((thread) => (
              <article key={thread.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span className="badge">{thread.category}</span>
                  <span className="badge badge--placeholder">{thread.domain}</span>
                </div>
                <h2 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{thread.title}</h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
                  Started by {thread.author} &bull; {thread.createdAt}
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.9rem' }}>
                  {thread.body}
                </p>

                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <MessageSquare size={13} />
                    <span>Replies ({thread.replies.length})</span>
                  </div>
                  {thread.replies.map((r, i) => (
                    <p key={`${thread.id}-rep-${i}`} style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      <strong>{r.author}:</strong> {r.text}
                    </p>
                  ))}
                  <form
                    style={{ display: 'flex', gap: '0.45rem', marginTop: '0.5rem' }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const text = (replyDraft[thread.id] || '').trim();
                      if (!text) return;
                      onAddReply(thread.id, text);
                      setReplyDraft((prev) => ({ ...prev, [thread.id]: '' }));
                    }}
                  >
                    <input
                      type="text"
                      className="form-input"
                      style={{ padding: '0.42rem 0.7rem', fontSize: '0.82rem' }}
                      placeholder="Reply to this thread..."
                      value={replyDraft[thread.id] || ''}
                      onChange={(e) =>
                        setReplyDraft((prev) => ({ ...prev, [thread.id]: e.target.value }))
                      }
                    />
                    <button type="submit" className="btn btn--primary btn--sm" aria-label="Send reply">
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              </article>
            ))
          )}
        </div>

        <aside className="card" style={{ alignSelf: 'start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <PlusCircle size={18} color="#38bdf8" />
            <h2 style={{ fontSize: '1.12rem' }}>Start a Thread</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="disc-title">
                Thread Title
              </label>
              <input
                id="disc-title"
                type="text"
                className="form-input"
                placeholder="e.g., Seeking Robotics collaborator..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="disc-cat">
                Category
              </label>
              <select
                id="disc-cat"
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Discussion">Research Discussion</option>
                <option value="Q&A">Q&amp;A</option>
                <option value="Collaboration Request">Collaboration Request</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="disc-domain">
                Domain
              </label>
              <select
                id="disc-domain"
                className="form-select"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              >
                {RESEARCH_DOMAINS.map((d) => (
                  <option key={d.id} value={d.title}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="disc-body">
                Details
              </label>
              <textarea
                id="disc-body"
                rows={4}
                className="form-textarea"
                placeholder="Describe your question, topic, or collaboration goal..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn--primary btn--sm">
              <Users size={15} /> Publish Thread
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
