import { useState } from 'react';
import { ExternalLink, FolderGit2, GitBranch, Search } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { PROGRAMS, PROJECT_STATUSES } from '../utils/validation';

export function ProjectsSection({ projects = [] }) {
  const [programFilter, setProgramFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const published = projects.filter((p) => p.published !== false);
  const q = searchQuery.trim().toLowerCase();

  const filtered = published.filter((p) => {
    if (programFilter !== 'All' && p.program !== programFilter) return false;
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    if (!q) return true;
    const text = [
      p.title,
      p.description || p.summary,
      p.program,
      p.facultyMentor,
      ...(p.contributors || []),
      ...(p.technologies || p.tags || []),
    ]
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Prototypes &amp; Builds"
          title="Projects and Research"
          subtitle="Applied research prototypes and software systems built by UICSA students and faculty mentors."
        />

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.85rem',
            marginBottom: '1.75rem',
          }}
        >
          <div className="filter-tabs" role="tablist" aria-label="Filter projects by program" style={{ marginBottom: 0 }}>
            {['All', ...PROGRAMS].map((prog) => (
              <button
                key={prog}
                type="button"
                role="tab"
                aria-selected={programFilter === prog}
                className={`filter-tab ${programFilter === prog ? 'filter-tab--active' : ''}`}
                onClick={() => setProgramFilter(prog)}
              >
                {prog === 'All' ? 'All Programs' : prog}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <select
              className="form-select"
              aria-label="Filter projects by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ width: 'auto', minWidth: '140px' }}
            >
              <option value="All">All Statuses</option>
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <div className="search-bar" style={{ minWidth: '220px' }}>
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
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
            <FolderGit2 size={28} color="#67E8F9" style={{ margin: '0 auto 0.6rem' }} />
            <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>No Published Projects Yet</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              UICSA research projects appear here once added and published via the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map((proj) => (
              <article key={proj.id} className="card card--interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.8rem' }}>
                <div>
                  {proj.imageUrl && (
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '150px',
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        marginBottom: '0.8rem',
                      }}
                    />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                    <span className="badge">{proj.program || 'UICSA'}</span>
                    <span className="tag">{proj.status || 'In Progress'}</span>
                  </div>
                  <h3 style={{ fontSize: '1.12rem', marginBottom: '0.45rem' }}>{proj.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.7rem' }}>
                    {proj.description || proj.summary}
                  </p>
                  {proj.contributors?.length > 0 && (
                    <p style={{ fontSize: '0.82rem', color: '#67E8F9', marginBottom: '0.4rem' }}>
                      Contributors: {proj.contributors.join(', ')}
                    </p>
                  )}
                  {proj.facultyMentor && (
                    <p style={{ fontSize: '0.8rem', color: '#A78BFA' }}>
                      Faculty Mentor: {proj.facultyMentor}
                    </p>
                  )}
                </div>

                <div>
                  {(proj.technologies || proj.tags)?.length > 0 && (
                    <div className="tag-list" style={{ marginBottom: '0.75rem' }}>
                      {(proj.technologies || proj.tags).map((t) => (
                        <span key={t} className="tag">{t}</span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {proj.repoUrl && (
                      <a href={proj.repoUrl} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
                        <GitBranch size={13} /> GitHub
                      </a>
                    )}
                    {proj.demoUrl && (
                      <a href={proj.demoUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                        <ExternalLink size={13} /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
