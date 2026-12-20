import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Download, Eye, FileText, Search, X } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { getPaperSignedUrl } from '../services/researchService';
import { DEPARTMENTS, PAPER_CATEGORIES } from '../utils/validation';

const PAGE_SIZE = 6;

export function ResearchPapersSection({ papers = [], studentToken = '', loading = false, error = '' }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [department, setDepartment] = useState('All');
  const [academicYear, setAcademicYear] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [pdfActionLoading, setPdfActionLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const years = useMemo(() => {
    const set = new Set(papers.map((p) => p.academicYear).filter(Boolean));
    return ['All', ...Array.from(set).sort().reverse()];
  }, [papers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return papers.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (department !== 'All' && p.department !== department) return false;
      if (academicYear !== 'All' && p.academicYear !== academicYear) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.abstract,
        p.department,
        ...(p.authors || []),
        ...(p.keywords || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [papers, category, department, academicYear, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, category, department, academicYear]);

  useEffect(() => {
    if (!selectedPaper) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedPaper(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPaper]);

  const handleOpenPdf = async (paper) => {
    setPdfError('');
    setPdfActionLoading(true);
    try {
      const { signedUrl } = await getPaperSignedUrl(paper.id, studentToken);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setPdfError(err.message || 'Unable to open PDF.');
    } finally {
      setPdfActionLoading(false);
    }
  };

  return (
    <section id="research-papers" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Research Papers"
          title="Published Student Research Across Time"
          subtitle="Explore approved and published papers organized into Past, Present, and Future categories."
        />

        {/* Category Tabs: All | Past | Present | Future */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <div className="filter-tabs" role="tablist" aria-label="Filter papers by category" style={{ marginBottom: 0 }}>
            {['All', ...PAPER_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`filter-tab ${category === cat ? 'filter-tab--active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <div className="search-bar" style={{ minWidth: '220px' }}>
              <Search size={15} className="search-bar__icon" aria-hidden="true" />
              <input
                type="search"
                className="search-bar__input"
                placeholder="Search title, author, keyword..."
                aria-label="Search research papers"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="form-select"
              aria-label="Filter by department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={{ width: 'auto', minWidth: '130px' }}
            >
              <option value="All">All Depts</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            {years.length > 1 && (
              <select
                className="form-select"
                aria-label="Filter by academic year"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                style={{ width: 'auto', minWidth: '120px' }}
              >
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr === 'All' ? 'All Years' : yr}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {loading && (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-secondary)' }}>
            Loading approved research papers...
          </div>
        )}

        {!loading && error && (
          <div className="card" role="alert" style={{ textAlign: 'center', padding: '2rem', color: '#f87171' }}>
            {error}
          </div>
        )}

        {!loading && !error && paginated.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
            <BookOpen size={30} color="#38bdf8" style={{ margin: '0 auto 0.65rem' }} />
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>No Published Research Papers Found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Approved student papers will appear here automatically once reviewed by an administrator.
            </p>
          </div>
        )}

        {!loading && !error && paginated.length > 0 && (
          <>
            <div className="grid-3">
              {paginated.map((paper) => (
                <article
                  key={paper.id}
                  className="card card--interactive"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => {
                    setPdfError('');
                    setSelectedPaper(paper);
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <span className="badge">{paper.category}</span>
                      <span className="tag">{paper.department}</span>
                    </div>

                    <h3 style={{ fontSize: '1.12rem', marginBottom: '0.5rem' }}>{paper.title}</h3>
                    <p
                      style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                        marginBottom: '0.85rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {paper.abstract}
                    </p>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', marginBottom: '0.65rem' }}>
                      {(paper.authors || []).join(', ') || 'InnoSphere Researcher'}
                      {paper.academicYear ? ` • ${paper.academicYear}` : ''}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPdfError('');
                          setSelectedPaper(paper);
                        }}
                      >
                        <Eye size={14} /> View Details
                      </button>
                      {paper.pdfFileId && (
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenPdf(paper);
                          }}
                        >
                          <Download size={14} /> PDF
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span style={{ alignSelf: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedPaper && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="paper-detail-title"
          onClick={() => setSelectedPaper(null)}
        >
          <div className="modal-card" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close paper details"
              onClick={() => setSelectedPaper(null)}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <span className="badge">{selectedPaper.category}</span>
              <span className="tag">{selectedPaper.department}</span>
              {selectedPaper.academicYear && <span className="tag">{selectedPaper.academicYear}</span>}
            </div>

            <h3 id="paper-detail-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
              {selectedPaper.title}
            </h3>
            <p style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Authors: {(selectedPaper.authors || []).join(', ') || 'InnoSphere Researcher'}
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              {selectedPaper.abstract}
            </p>

            {selectedPaper.keywords?.length > 0 && (
              <div className="tag-list" style={{ marginBottom: '1.25rem' }}>
                {selectedPaper.keywords.map((kw) => (
                  <span key={kw} className="tag">
                    {kw}
                  </span>
                ))}
              </div>
            )}

            {pdfError && (
              <p role="alert" className="form-error" style={{ marginBottom: '0.75rem' }}>
                {pdfError}
              </p>
            )}

            {selectedPaper.pdfFileId && (
              <button
                type="button"
                className="btn btn--primary"
                disabled={pdfActionLoading}
                onClick={() => handleOpenPdf(selectedPaper)}
              >
                <FileText size={16} /> {pdfActionLoading ? 'Preparing Secure Link...' : 'View / Download PDF'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
