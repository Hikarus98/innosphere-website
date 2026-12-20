import { useState } from 'react';
import { Award, CheckCircle2, FilePlus2, FileUp, FolderOpen, LogIn, UserCheck } from 'lucide-react';
import { submitResearchPaper, getPaperSignedUrl } from '../services/researchService';
import { DEPARTMENTS, PAPER_CATEGORIES, fileToBase64, validatePdfFile } from '../utils/validation';

export function ProfileView({
  user,
  studentSession,
  studentRecords,
  onOpenStudentAuth,
  onUpdateProfile,
  submissions = [],
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateProfile(draft);
    setEditing(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>My Profile</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Manage your academic identity, verified student account, and submission statuses.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => {
            setDraft(user);
            setEditing((prev) => !prev);
          }}
        >
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      <div className="rv-two-col">
        <div className="card">
          {editing ? (
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '0.9rem' }}>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-name">Name</label>
                <input
                  id="prof-name"
                  type="text"
                  className="form-input"
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-dept">Department</label>
                <select
                  id="prof-dept"
                  className="form-select"
                  value={draft.department}
                  onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-int">Research Interests</label>
                <input
                  id="prof-int"
                  type="text"
                  className="form-input"
                  value={draft.interests}
                  onChange={(e) => setDraft({ ...draft, interests: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-skills">Skills</label>
                <input
                  id="prof-skills"
                  type="text"
                  className="form-input"
                  value={draft.skills}
                  onChange={(e) => setDraft({ ...draft, skills: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn--primary btn--sm">Save Profile</button>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="rv-avatar-circle" style={{ width: '56px', height: '56px', fontSize: '1.2rem' }}>
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.3rem' }}>{user.name}</h2>
                  <p style={{ color: 'var(--accent-cyan)', fontSize: '0.88rem' }}>
                    {studentSession?.user?.email || 'Not signed in'} &bull; {user.department}
                  </p>
                </div>
              </div>

              {!studentSession && (
                <button type="button" className="btn btn--primary btn--sm" onClick={onOpenStudentAuth}>
                  <LogIn size={14} /> Sign In with @gnuindia.org
                </button>
              )}
            </>
          )}
        </div>

        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <UserCheck size={18} color="#38bdf8" />
              <h3 style={{ fontSize: '1.05rem' }}>My Applications &amp; Papers</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Membership Applications: <strong>{studentRecords?.memberships?.length ?? 0}</strong>
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Research Papers: <strong>{submissions.length}</strong>
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Award size={18} color="#fbbf24" />
              <h3 style={{ fontSize: '1.05rem' }}>Account Verification</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {studentSession
                ? `Verified institutional identity: ${studentSession.user.email}`
                : 'Sign in with your @gnuindia.org email to link your submissions and track review status.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubmissionsView({
  submissions = [],
  studentSession,
  onOpenStudentAuth,
  onPaperSubmitted,
}) {
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [authors, setAuthors] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState('2026');
  const [category, setCategory] = useState('Present');
  const [keywords, setKeywords] = useState('');
  const [consentToPublish, setConsentToPublish] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) {
      setPdfFile(null);
      return;
    }
    const check = await validatePdfFile(file);
    if (!check.valid) {
      setPdfFile(null);
      setError(check.error);
      return;
    }
    setPdfFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!studentSession?.accessToken) {
      onOpenStudentAuth?.();
      return;
    }
    if (!pdfFile) {
      setError('Please upload a valid PDF file.');
      return;
    }
    setSubmitting(true);
    try {
      const contentBase64 = await fileToBase64(pdfFile);
      await submitResearchPaper({
        studentToken: studentSession.accessToken,
        payload: {
          title: title.trim(),
          abstract: abstract.trim(),
          authors: authors.trim() || studentSession.user.email,
          department,
          academicYear: academicYear.trim(),
          category,
          keywords,
          consentToPublish,
          pdf: {
            filename: pdfFile.name,
            mimeType: 'application/pdf',
            contentBase64,
          },
        },
      });
      setTitle('');
      setAbstract('');
      setAuthors('');
      setKeywords('');
      setPdfFile(null);
      setJustSubmitted(true);
      onPaperSubmitted?.();
    } catch (err) {
      setError(err.message || 'Failed to submit research paper.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>Submit Research Paper</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
        Upload a research paper PDF under your verified <code>@gnuindia.org</code> account. Papers
        remain private until approved by an administrator.
      </p>

      <div className="rv-two-col">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FilePlus2 size={18} color="#38bdf8" />
            <h2 style={{ fontSize: '1.15rem' }}>New Research Paper</h2>
          </div>

          {!studentSession ? (
            <div style={{ padding: '1.25rem 0', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Sign in with your official <code>@gnuindia.org</code> email to submit a paper.
              </p>
              <button type="button" className="btn btn--primary" onClick={onOpenStudentAuth}>
                <LogIn size={15} /> Student Sign-In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
              {justSubmitted && (
                <div
                  role="status"
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(34, 197, 94, 0.14)',
                    border: '1px solid rgba(34, 197, 94, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    fontSize: '0.88rem',
                  }}
                >
                  <CheckCircle2 size={16} color="#22c55e" />
                  <span>Submitted! Your paper is now pending administrator review.</span>
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor="paper-title">Paper Title *</label>
                <input
                  id="paper-title"
                  type="text"
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-cat">Category *</label>
                  <select
                    id="paper-cat"
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {PAPER_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="paper-dept">Department *</label>
                  <select
                    id="paper-dept"
                    className="form-select"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-authors">Authors (comma-separated)</label>
                  <input
                    id="paper-authors"
                    type="text"
                    className="form-input"
                    placeholder="Your Name, Co-author"
                    value={authors}
                    onChange={(e) => setAuthors(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="paper-year">Academic Year</label>
                  <input
                    id="paper-year"
                    type="text"
                    className="form-input"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="paper-keywords">Keywords (comma-separated)</label>
                <input
                  id="paper-keywords"
                  type="text"
                  className="form-input"
                  placeholder="AI, Sustainability, Networks"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="paper-abstract">Abstract *</label>
                <textarea
                  id="paper-abstract"
                  rows={4}
                  className="form-textarea"
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="paper-pdf-file">PDF Document (max 10 MB) *</label>
                <label htmlFor="paper-pdf-file" className="btn btn--secondary btn--sm" style={{ cursor: 'pointer', width: 'fit-content' }}>
                  <FileUp size={15} /> {pdfFile ? pdfFile.name : 'Select PDF'}
                </label>
                <input
                  id="paper-pdf-file"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={consentToPublish}
                  onChange={(e) => setConsentToPublish(e.target.checked)}
                />
                <span>Consent to publish if approved</span>
              </label>

              {error && <p role="alert" className="form-error">{error}</p>}

              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? 'Uploading PDF...' : 'Submit Research Paper'}
              </button>
            </form>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FolderOpen size={18} color="#38bdf8" />
            <h2 style={{ fontSize: '1.15rem' }}>My Submissions ({submissions.length})</h2>
          </div>

          {submissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No submissions yet. Your uploaded papers and their review status will appear here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.8rem' }}>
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <strong style={{ fontSize: '0.95rem' }}>{sub.title}</strong>
                    <span className="badge">{sub.publicationStatus || sub.status}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>
                    {sub.category} &bull; {sub.department}
                  </p>
                  {sub.adminNotes && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Admin Notes: {sub.adminNotes}
                    </p>
                  )}
                  {sub.pdfFileId && (
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      style={{ marginTop: '0.5rem' }}
                      onClick={async () => {
                        const { signedUrl } = await getPaperSignedUrl(sub.id, studentSession?.accessToken || '');
                        window.open(signedUrl, '_blank', 'noopener,noreferrer');
                      }}
                    >
                      Download My PDF
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
