import { useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

const CATEGORIES = ['All', 'Research & Publications', 'Prototypes', 'Innovations'];

export function ProjectsSection({ projects = [] }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedProjects = projects.filter((p) => p.published);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = publishedProjects.filter((item) => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const searchableText = [item.title, item.summary, item.category, ...(item.tags || [])]
      .join(' ')
      .toLowerCase();
    return searchableText.includes(normalizedQuery);
  });

  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Projects &amp; Research"
          title="Prototypes &amp; Interdisciplinary Innovations"
          subtitle="Working software, hardware prototypes, and interdisciplinary student builds published by InnoSphere."
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div className="filter-tabs" role="tablist" aria-label="Filter projects by category" style={{ marginBottom: 0 }}>
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`filter-tab ${activeCategory === category ? 'filter-tab--active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="search-bar" style={{ minWidth: '240px' }}>
            <Search size={15} className="search-bar__icon" aria-hidden="true" />
            <input
              type="search"
              className="search-bar__input"
              placeholder="Search projects..."
              aria-label="Search projects"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
            <FileText size={28} color="#38bdf8" style={{ margin: '0 auto 0.6rem' }} />
            <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>No Published Projects Yet</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Student prototypes and innovation builds will appear here once published in the Admin Panel.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredItems.map((item, idx) => (
              <Reveal key={item.id} delayMs={idx * 50}>
                <article className="card card--interactive">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.65rem' }}>
                    <span className="badge">{item.category}</span>
                    <span className="tag">{item.status}</span>
                  </div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.5rem' }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.85rem' }}>
                    {item.summary}
                  </p>
                  {item.tags?.length > 0 && (
                    <div className="tag-list">
                      {item.tags.map((t) => (
                        <span key={t} className="tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
