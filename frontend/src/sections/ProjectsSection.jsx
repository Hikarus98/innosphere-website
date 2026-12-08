import { useState } from 'react';
import { Award, FileText, Search } from 'lucide-react';
import { ACHIEVEMENT_PLACEHOLDERS, PROJECTS_SHOWCASE } from '../data/siteData';
import { SectionHeader } from '../components/SectionHeader';
import { Reveal } from '../components/Reveal';

const CATEGORIES = ['All', 'Research & Publications', 'Prototypes', 'Innovations'];

export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = PROJECTS_SHOWCASE.filter((item) => {
    const matchesCategory =
      activeCategory === 'All' || item.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchableText = [item.title, item.summary, item.category, ...item.tags]
      .join(' ')
      .toLowerCase();
    return searchableText.includes(normalizedQuery);
  });

  return (
    <section id="projects" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Projects &amp; Research"
          title="Research Showcase, Prototypes &amp; Innovations"
          subtitle="Structured repository slots for student-led research papers, working prototypes, and achievements. Filter by category or keyword."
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

          <div className="search-bar">
            <Search size={16} className="search-bar__icon" aria-hidden="true" />
            <input
              type="search"
              className="search-bar__input"
              placeholder="Search projects or tags..."
              aria-label="Search projects or tags"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '0.85rem' }}>
              No matching entries for &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {filteredItems.map((item) => (
              <article key={item.id} className="card card--interactive">
                <div className="showcase-card__meta">
                  <span className="badge">{item.category}</span>
                  <span className="badge badge--placeholder">{item.status}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.5rem' }}>
                  <FileText size={18} color="#38bdf8" aria-hidden="true" />
                  <h3 className="showcase-card__title" style={{ marginBottom: 0 }}>
                    {item.title}
                  </h3>
                </div>

                <p className="showcase-card__desc">{item.summary}</p>

                <div className="tag-list">
                  {item.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        <Reveal>
        <div className="achievements-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <Award size={20} color="#38bdf8" aria-hidden="true" />
            <h3 style={{ fontSize: '1.15rem' }}>Achievements &amp; Recognitions (Placeholders)</h3>
          </div>
          <div className="grid-3">
            {ACHIEVEMENT_PLACEHOLDERS.map((ach) => (
              <div key={ach.title} className="card" style={{ padding: '1.15rem' }}>
                <h4 style={{ fontSize: '0.98rem', marginBottom: '0.35rem' }}>{ach.title}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{ach.detail}</p>
              </div>
            ))}
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
