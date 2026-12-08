import { useMemo, useState } from 'react';
import { BookOpen, HelpCircle, MessageSquarePlus, Tag } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { ERAS } from '../data/researchData';

export function TopicsExplorer({
  topics,
  questions,
  initialEra = 'All',
  searchQuery = '',
  onAddQuestionContribution,
}) {
  const [selectedEra, setSelectedEra] = useState(initialEra);
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [activeTopicId, setActiveTopicId] = useState(topics[0]?.id || null);
  const [contributionDraft, setContributionDraft] = useState({});

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return topics
      .filter((t) => {
        if (selectedEra !== 'All' && t.era !== selectedEra) return false;
        if (selectedDomain !== 'All' && t.domain !== selectedDomain) return false;
        if (!q) return true;
        return [t.title, t.description, t.domain, t.era, ...t.tags]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) =>
        sortBy === 'popular'
          ? b.popularity - a.popularity
          : b.createdAt.localeCompare(a.createdAt)
      );
  }, [topics, selectedEra, selectedDomain, sortBy, searchQuery]);

  const activeTopic =
    filteredTopics.find((t) => t.id === activeTopicId) || filteredTopics[0] || null;

  const relatedQuestions = activeTopic
    ? questions.filter((q) => q.topicId === activeTopic.id)
    : [];

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Research Topics &amp; Questions
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Explore structured topics across eras, inspect research backgrounds, and contribute to
          open questions.
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <div className="filter-tabs" role="tablist" aria-label="Filter by era" style={{ marginBottom: 0 }}>
          {ERAS.map((era) => (
            <button
              key={era}
              type="button"
              role="tab"
              aria-selected={selectedEra === era}
              className={`filter-tab ${selectedEra === era ? 'filter-tab--active' : ''}`}
              onClick={() => setSelectedEra(era)}
            >
              {era}
            </button>
          ))}
        </div>

        <select
          className="form-select"
          aria-label="Filter by research domain"
          style={{ width: 'auto', minWidth: '210px' }}
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
        >
          <option value="All">All Research Domains</option>
          {DOMAINS.map((d) => (
            <option key={d.id} value={d.title}>
              {d.title}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          aria-label="Sort topics"
          style={{ width: 'auto' }}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="popular">Sort: Popularity</option>
          <option value="recent">Sort: Recently Added</option>
        </select>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>
            No research topics match the active filters.
          </p>
        </div>
      ) : (
        <div className="rv-two-col">
          {/* Topic List */}
          <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
            {filteredTopics.map((topic) => {
              const isSelected = activeTopic?.id === topic.id;
              return (
                <article
                  key={topic.id}
                  className="card card--interactive"
                  style={{
                    cursor: 'pointer',
                    borderColor: isSelected ? 'var(--accent-cyan)' : undefined,
                  }}
                  onClick={() => setActiveTopicId(topic.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className="badge">{topic.era}</span>
                    <span className="badge badge--placeholder">{topic.domain}</span>
                  </div>
                  <h2 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{topic.title}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '0.75rem' }}>
                    {topic.description}
                  </p>
                  <div className="tag-list">
                    {topic.tags.map((tag) => (
                      <span key={tag} className="tag">
                        <Tag size={11} style={{ display: 'inline', marginRight: '4px' }} />
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Topic Details & Questions */}
          {activeTopic && (
            <aside className="card" style={{ alignSelf: 'start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', color: 'var(--accent-cyan)' }}>
                <BookOpen size={17} />
                <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  Topic Details
                </span>
              </div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '0.6rem' }}>{activeTopic.title}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                {activeTopic.background}
              </p>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '0.35rem' }}>
                  Relevant Publications &amp; Projects
                </strong>
                <ul style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'grid', gap: '0.25rem' }}>
                  {activeTopic.publications.map((p) => (
                    <li key={p}>&bull; {p}</li>
                  ))}
                  {activeTopic.relatedProjects.map((p) => (
                    <li key={p}>&bull; {p}</li>
                  ))}
                </ul>
              </div>

              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.75rem' }}>
                  <HelpCircle size={16} color="#a855f7" />
                  <strong style={{ fontSize: '0.94rem' }}>
                    Related Research Questions ({relatedQuestions.length})
                  </strong>
                </div>

                {relatedQuestions.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    No questions linked to this topic yet.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '1rem' }}>
                    {relatedQuestions.map((q) => (
                      <div
                        key={q.id}
                        style={{
                          padding: '0.9rem',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(5, 11, 28, 0.6)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>{q.title}</h3>
                        <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                          {q.description}
                        </p>

                        {q.contributions.length > 0 && (
                          <div style={{ marginBottom: '0.6rem', display: 'grid', gap: '0.35rem' }}>
                            {q.contributions.map((c, idx) => (
                              <div
                                key={`${q.id}-c-${idx}`}
                                style={{
                                  fontSize: '0.8rem',
                                  color: 'var(--text-secondary)',
                                  paddingLeft: '0.6rem',
                                  borderLeft: '2px solid var(--accent-cyan)',
                                }}
                              >
                                <strong>{c.author}:</strong> {c.text}
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          style={{ display: 'flex', gap: '0.45rem' }}
                          onSubmit={(e) => {
                            e.preventDefault();
                            const text = (contributionDraft[q.id] || '').trim();
                            if (!text) return;
                            onAddQuestionContribution(q.id, text);
                            setContributionDraft((prev) => ({ ...prev, [q.id]: '' }));
                          }}
                        >
                          <input
                            type="text"
                            className="form-input"
                            style={{ padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
                            placeholder="Add a research note or answer..."
                            value={contributionDraft[q.id] || ''}
                            onChange={(e) =>
                              setContributionDraft((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                          />
                          <button type="submit" className="btn btn--primary btn--sm" aria-label="Post contribution">
                            <MessageSquarePlus size={14} />
                          </button>
                        </form>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
