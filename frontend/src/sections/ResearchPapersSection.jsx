import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  Maximize2,
  Minimize2,
  Search,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { getPaperSignedUrl } from '../services/researchService';
import { PROGRAMS } from '../utils/validation';

const PAGE_SIZE = 6;

export function ResearchPapersSection({
  papers = [],
  studentToken = '',
  loading = false,
  error = '',
  onPaperStatsUpdated,
}) {
  const [search, setSearch] = useState('');
  const [program, setProgram] = useState('All');
  const [year, setYear] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'alpha'
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [abstractPaper, setAbstractPaper] = useState(null);
  const [viewerState, setViewerState] = useState(null); // { paper, signedUrl, filename }
  const [viewerZoom, setViewerZoom] = useState(1);
  const [viewerFullscreen, setViewerFullscreen] = useState(false);
  const [pdfLoadingId, setPdfLoadingId] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const years = useMemo(() => {
    const set = new Set(
      papers.map((p) => String(p.publicationYear || p.academicYear || '')).filter(Boolean)
    );
    return ['All', ...Array.from(set).sort().reverse()];
  }, [papers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = papers.filter((p) => {
      const paperProg = p.program || p.department || '';
      if (program !== 'All' && paperProg !== program) return false;
      const paperYear = String(p.publicationYear || p.academicYear || '');
      if (year !== 'All' && paperYear !== year) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.abstract,
        paperProg,
        p.facultyMentor,
        ...(p.studentAuthors || p.authors || []),
        ...(p.facultyAuthors || []),
        ...(p.keywords || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return list.slice().sort((a, b) => {
      if (sortBy === 'alpha') return String(a.title || '').localeCompare(String(b.title || ''));
      const da = new Date(a.submissionDate || a.createdAt || 0).getTime();
      const db = new Date(b.submissionDate || b.createdAt || 0).getTime();
      return sortBy === 'oldest' ? da - db : db - da;
    });
  }, [papers, program, year, search, sortBy]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, program, year, sortBy]);

  useEffect(() => {
    if (!abstractPaper && !viewerState) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setAbstractPaper(null);
        setViewerState(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abstractPaper, viewerState]);

  const clearFilters = () => {
    setSearch('');
    setProgram('All');
    setYear('All');
    setSortBy('newest');
  };

  const handleViewPdf = async (paper) => {
    setActionMsg('');
    setPdfLoadingId(paper.id);
    try {
      const res = await getPaperSignedUrl(paper.id, studentToken, 'view');
      setViewerZoom(1);
      setViewerFullscreen(false);
      setViewerState({ paper, signedUrl: res.signedUrl, filename: res.filename || 'paper.pdf' });
      onPaperStatsUpdated?.();
    } catch (err) {
      setActionMsg(err.message || 'Unable to open PDF viewer.');
    } finally {
      setPdfLoadingId('');
    }
  };

  const handleDownloadPdf = async (paper) => {
    setActionMsg('');
    setPdfLoadingId(paper.id);
    try {
      const res = await getPaperSignedUrl(paper.id, studentToken, 'download');
      const link = document.createElement('a');
      link.href = res.signedUrl;
      link.download = res.filename || 'research-paper.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
      onPaperStatsUpdated?.();
    } catch (err) {
      setActionMsg(err.message || 'Unable to download PDF.');
    } finally {
      setPdfLoadingId('');
    }
  };

  const handleShare = async (paper) => {
    const url = `${window.location.origin}/#research-papers`;
    try {
      if (navigator.share) {
        await navigator.share({ title: paper.title, text: `${paper.title} — UICSA InnoSphere`, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${paper.title} — ${url}`);
        setActionMsg('Paper link copied to clipboard.');
        window.setTimeout(() => setActionMsg(''), 2500);
      }
    } catch {
      // User cancelled share
    }
  };

  const visible = filtered.slice(0, visibleCount);

  return (
    <section id="research-papers" className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Research Repository"
          title="Research Papers"
          subtitle="Discover research contributed by the students and faculty of UICSA."
        />

        {/* Compact Filter Bar */}
        <div
          className="card"
          style={{
            padding: '1rem',
            marginBottom: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div className="filter-tabs" role="tablist" aria-label="Filter by program" style={{ marginBottom: 0 }}>
            {['All', ...PROGRAMS].map((prog) => (
              <button
                key={prog}
                type="button"
                role="tab"
                aria-selected={program === prog}
                className={`filter-tab ${program === prog ? 'filter-tab--active' : ''}`}
                onClick={() => setProgram(prog)}
              >
                {prog === 'All' ? 'All Programs' : prog}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', flex: '1 1 320px', justifyContent: 'flex-end' }}>
            <div className="search-bar" style={{ minWidth: '210px', flex: '1 1 210px', maxWidth: '300px' }}>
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
              aria-label="Filter by publication year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              style={{ width: 'auto', minWidth: '115px' }}
            >
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === 'All' ? 'All Years' : yr}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              aria-label="Sort papers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: 'auto', minWidth: '130px' }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="alpha">A – Z</option>
            </select>

            {(search || program !== 'All' || year !== 'All' || sortBy !== 'newest') && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
        </div>

        {actionMsg && (
          <div role="status" className="card" style={{ padding: '0.75rem 1rem', marginBottom: '1rem', borderColor: '#67E8F9' }}>
            {actionMsg}
          </div>
        )}

        {loading && (
          <div className="grid-3" aria-busy="true" aria-label="Loading research papers">
            {[1, 2, 3].map((n) => (
              <div key={n} className="card" style={{ minHeight: '220px', opacity: 0.6 }}>
                <div style={{ height: '18px', width: '40%', background: 'rgba(255,255,255,0.08)', borderRadius: '6px', marginBottom: '1rem' }} />
                <div style={{ height: '24px', width: '85%', background: 'rgba(255,255,255,0.08)', borderRadius: '6px', marginBottom: '0.75rem' }} />
                <div style={{ height: '64px', width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: '6px' }} />
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="card" role="alert" style={{ textAlign: 'center', padding: '2rem', color: '#F87171' }}>
            {error}
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '2.75rem 1.5rem' }}>
            <BookOpen size={32} color="#67E8F9" style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.18rem', marginBottom: '0.4rem' }}>No Approved Research Papers Yet</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', maxWidth: '480px', margin: '0 auto' }}>
              Verified UICSA student and faculty papers appear here once reviewed and approved by
              administrators.
            </p>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <>
            <div className="grid-3">
              {visible.map((paper) => (
                <article
                  key={paper.id}
                  className="card card--interactive"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.9rem' }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.65rem', flexWrap: 'wrap' }}>
                      <span className="badge">{paper.program || paper.department}</span>
                      {(paper.publicationYear || paper.academicYear) && (
                        <span className="tag" style={{ fontFamily: 'var(--font-mono)' }}>
                          {paper.publicationYear || paper.academicYear}
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: '1.12rem', marginBottom: '0.45rem' }}>{paper.title}</h3>
                    <p
                      style={{
                        color: 'var(--text-muted)',
                        fontSize: '0.9rem',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        marginBottom: '0.75rem',
                      }}
                    >
                      {paper.abstract}
                    </p>

                    <p style={{ fontSize: '0.82rem', color: '#67E8F9' }}>
                      {(paper.studentAuthors || paper.authors || []).join(', ') || 'UICSA Researcher'}
                      {paper.facultyMentor ? ` • Mentor: ${paper.facultyMentor}` : ''}
                    </p>
                  </div>

                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.76rem',
                        color: '#94A3B8',
                        fontFamily: 'var(--font-mono)',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <span>Views: {paper.viewCount ?? 0}</span>
                      <span>Downloads: {paper.downloadCount ?? 0}</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => setAbstractPaper(paper)}
                      >
                        Read Abstract
                      </button>
                      {paper.pdfFileId && (
                        <>
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            disabled={pdfLoadingId === paper.id}
                            onClick={() => handleViewPdf(paper)}
                          >
                            <Eye size={14} /> View PDF
                          </button>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            aria-label={`Download ${paper.title}`}
                            disabled={pdfLoadingId === paper.id}
                            onClick={() => handleDownloadPdf(paper)}
                          >
                            <Download size={14} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        aria-label={`Share ${paper.title}`}
                        onClick={() => handleShare(paper)}
                      >
                        <Share2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {visibleCount < filtered.length && (
              <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load More Papers ({filtered.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Read Abstract Modal */}
      {abstractPaper && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="abstract-modal-title"
          onClick={() => setAbstractPaper(null)}
        >
          <div className="modal-card" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close abstract"
              onClick={() => setAbstractPaper(null)}
            >
              <X size={18} />
            </button>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <span className="badge">{abstractPaper.program || abstractPaper.department}</span>
              {(abstractPaper.publicationYear || abstractPaper.academicYear) && (
                <span className="tag">{abstractPaper.publicationYear || abstractPaper.academicYear}</span>
              )}
            </div>
            <h3 id="abstract-modal-title" style={{ fontSize: '1.38rem', marginBottom: '0.5rem' }}>
              {abstractPaper.title}
            </h3>
            <p style={{ color: '#67E8F9', fontSize: '0.88rem', marginBottom: '0.9rem' }}>
              Authors: {(abstractPaper.studentAuthors || abstractPaper.authors || []).join(', ')}
              {abstractPaper.facultyAuthors?.length ? ` • Faculty: ${abstractPaper.facultyAuthors.join(', ')}` : ''}
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
              {abstractPaper.abstract}
            </p>
            {abstractPaper.doi && (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#94A3B8', marginBottom: '0.75rem' }}>
                DOI: {abstractPaper.doi}
              </p>
            )}
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {abstractPaper.pdfFileId && (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    const p = abstractPaper;
                    setAbstractPaper(null);
                    handleViewPdf(p);
                  }}
                >
                  <Eye size={16} /> View PDF
                </button>
              )}
              {abstractPaper.externalUrl && (
                <a
                  href={abstractPaper.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary"
                >
                  External Publication <ExternalLink size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Responsive PDF Viewer Modal */}
      {viewerState && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="PDF Viewer"
          style={{ padding: viewerFullscreen ? '0' : '1rem' }}
          onClick={() => setViewerState(null)}
        >
          <div
            className="modal-card"
            style={{
              maxWidth: viewerFullscreen ? '100vw' : '980px',
              width: '100%',
              height: viewerFullscreen ? '100vh' : '88vh',
              borderRadius: viewerFullscreen ? '0' : 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              padding: '0.85rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                flexWrap: 'wrap',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <strong style={{ fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '420px' }}>
                {viewerState.paper.title}
              </strong>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-label="Zoom out"
                  onClick={() => setViewerZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
                >
                  <ZoomOut size={14} />
                </button>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', minWidth: '46px', textAlign: 'center' }}>
                  {Math.round(viewerZoom * 100)}%
                </span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-label="Zoom in"
                  onClick={() => setViewerZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
                >
                  <ZoomIn size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-label={viewerFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  onClick={() => setViewerFullscreen((f) => !f)}
                >
                  {viewerFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => handleDownloadPdf(viewerState.paper)}
                >
                  <Download size={14} /> Download
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  aria-label="Close PDF viewer"
                  onClick={() => setViewerState(null)}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'auto', marginTop: '0.75rem', borderRadius: 'var(--radius-sm)', background: '#050814' }}>
              <iframe
                title={viewerState.paper.title}
                src={viewerState.signedUrl}
                style={{
                  width: `${100 * viewerZoom}%`,
                  height: `${100 * viewerZoom}%`,
                  minHeight: '100%',
                  border: 'none',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
