import { useState } from 'react';
import { Bookmark, ExternalLink, Heart, MessageSquare, Share2 } from 'lucide-react';
import { RESEARCH_DOMAINS, matchesResearchDomain, researchDomainLabel } from '../data/researchDomains';

const FEED_TYPES = ['All', 'Research Papers', 'Student Projects', 'Innovation Showcase'];

export function ResearchFeed({
  feedItems,
  searchQuery = '',
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onShareItem,
}) {
  const [activeType, setActiveType] = useState('All');
  const [activeDomain, setActiveDomain] = useState('All');
  const [commentDraft, setCommentDraft] = useState({});

  const q = searchQuery.trim().toLowerCase();
  const filtered = feedItems.filter((item) => {
    if (activeType !== 'All' && item.type !== activeType) return false;
    if (!matchesResearchDomain(item, activeDomain)) return false;
    if (!q) return true;
    return [item.title, item.abstract, item.domain, researchDomainLabel(item), ...(item.authors || [])]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Research Library &amp; Innovation Feed
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Browse academic papers, student prototypes, and innovation showcases across ResearchVerse.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1.5rem', alignItems: 'center' }}>
        <div className="filter-tabs" role="tablist" aria-label="Filter feed type" style={{ marginBottom: 0 }}>
          {FEED_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              role="tab"
              aria-selected={activeType === type}
              className={`filter-tab ${activeType === type ? 'filter-tab--active' : ''}`}
              onClick={() => setActiveType(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <select
          className="form-select"
          aria-label="Filter feed by research domain"
          style={{ width: 'auto' }}
          value={activeDomain}
          onChange={(e) => setActiveDomain(e.target.value)}
        >
          <option value="All">All Research Domains</option>
          {RESEARCH_DOMAINS.map((domain) => <option key={domain.id} value={domain.id}>{domain.title}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No entries match your current filter.</p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((item) => (
            <article key={item.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <span className="badge">{item.type}</span>
                <span className="badge badge--placeholder">{researchDomainLabel(item)}</span>
              </div>

              <h2 style={{ fontSize: '1.12rem', marginBottom: '0.45rem' }}>{item.title}</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', marginBottom: '0.55rem' }}>
                {item.domain} &bull; {(item.authors || []).join(', ')}
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.9rem' }}>
                {item.abstract}
              </p>

              {item.techStack && (
                <div className="tag-list" style={{ marginBottom: '0.9rem' }}>
                  {item.techStack.map((tech) => (
                    <span key={tech} className="tag">
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => onToggleLike(item.id)}>
                  <Heart size={14} /> {item.likes}
                </button>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => onToggleBookmark(item.id)}>
                  <Bookmark size={14} /> {item.bookmarks}
                </button>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => onShareItem(item)}>
                  <Share2 size={14} /> Share
                </button>
                {(item.documentUrl || item.repoUrl) && (
                  <a
                    href={item.documentUrl || item.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--secondary btn--sm"
                  >
                    <ExternalLink size={14} /> Document / Repo
                  </a>
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  <MessageSquare size={13} />
                  <span>Comments ({item.comments.length})</span>
                </div>
                {item.comments.map((c, i) => (
                  <p key={`${item.id}-com-${i}`} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    <strong>{c.author}:</strong> {c.text}
                  </p>
                ))}
                <form
                  style={{ display: 'flex', gap: '0.45rem', marginTop: '0.45rem' }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = (commentDraft[item.id] || '').trim();
                    if (!text) return;
                    onAddComment(item.id, text);
                    setCommentDraft((prev) => ({ ...prev, [item.id]: '' }));
                  }}
                >
                  <input
                    type="text"
                    className="form-input"
                    style={{ padding: '0.42rem 0.7rem', fontSize: '0.82rem' }}
                    placeholder="Write a comment..."
                    value={commentDraft[item.id] || ''}
                    onChange={(e) =>
                      setCommentDraft((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                  />
                  <button type="submit" className="btn btn--primary btn--sm">
                    Post
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
