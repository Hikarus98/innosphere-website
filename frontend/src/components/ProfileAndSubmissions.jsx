import { useState } from 'react';
import { Award, CheckCircle2, Edit3, FilePlus2, FileUp, FolderOpen, LogIn, LogOut, UserCheck } from 'lucide-react';
import { getPaperSignedUrl, reviewPaperOnServer, submitResearchPaper, updateResearchPaper } from '../services/researchService';
import { PROGRAMS, fileToBase64, validatePdfFile } from '../utils/validation';

export function ProfileView({
  user,
  studentSession,
  studentRecords,
  onOpenStudentAuth,
  onStudentLogout,
  onUpdateProfile,
  onOpenSubmissions,
  dataError,
  submissions = [],
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(user);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await onUpdateProfile(draft);
      setEditing(false);
    } catch (err) {
      setSaveError(err.message || 'Unable to save profile.');
    } finally { setSaving(false); }
  };

  const membership = studentRecords?.memberships?.[0] || null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>My Profile</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            UICSA ResearchVerse identity, membership status, and submission tracking.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={!studentSession || !studentRecords?.profile}
          onClick={() => {
            setDraft(user);
            setEditing((prev) => !prev);
          }}
        >
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {dataError && <p role="alert">{dataError}</p>}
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
                <label className="form-label" htmlFor="prof-prog">Program (UICSA)</label>
                <select
                  id="prof-prog"
                  className="form-select"
                  value={draft.department}
                  onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                >
                  <option value="">Select program</option>
                  {PROGRAMS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-year">Academic Year</label>
                <input id="prof-year" className="form-input" value={draft.academicYear || ''} onChange={(e)=>setDraft({...draft,academicYear:e.target.value})} />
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
              {saveError && <p role="alert">{saveError}</p>}
              <button type="submit" disabled={saving} className="btn btn--primary btn--sm">{saving ? "Saving..." : "Save Profile"}</button>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="rv-avatar-circle" style={{ width: '56px', height: '56px', fontSize: '1.2rem' }}>
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.3rem' }}>{user.name}</h2>
                  <p style={{ color: '#67E8F9', fontSize: '0.88rem' }}>
                    {studentSession?.user?.email || 'Not signed in'} &bull; UICSA ({user.department})
                  </p>
                </div>
              </div>

              {!studentSession ? (
                <button type="button" className="btn btn--primary btn--sm" onClick={onOpenStudentAuth}>
                  <LogIn size={14} /> Login with @gnuindia.org
                </button>
              ) : (
                onStudentLogout && (
                  <button type="button" className="btn btn--secondary btn--sm" onClick={onStudentLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                )
              )}
            </>
          )}
        </div>

        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <UserCheck size={18} color="#67E8F9" />
              <h3 style={{ fontSize: '1.05rem' }}>Membership &amp; Papers</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.45rem' }}>
              Membership Status: <strong>{membership ? `${membership.status} (${membership.referenceId})` : 'Not Applied'}</strong>
            </p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Research Papers: <strong>{submissions.length}</strong>
            </p>
            {studentSession && <button type="button" className="btn btn--primary btn--sm" onClick={onOpenSubmissions}><FilePlus2 size={14} /> My Research Papers</button>}
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Award size={18} color="#A78BFA" />
              <h3 style={{ fontSize: '1.05rem' }}>Verified Role</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {studentSession
                ? studentSession.user?.emailVerified === false
                  ? `Self-service university account (unverified email): ${studentSession.user.email} (Student)`
                  : `Verified university account: ${studentSession.user.email} (${user.role === 'faculty' ? 'Faculty' : user.role === 'admin' ? 'Administrator' : 'Student'})`
                : 'Sign in with your @gnuindia.org email to manage drafts, submit papers, and track reviews.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubmissionsView({
  submissions = [],
  userRole = 'student',
  studentSession,
  onOpenStudentAuth,
  onPaperSubmitted,
  dataError,
}) {
  const [editingId, setEditingId] = useState('');
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [studentAuthors, setStudentAuthors] = useState('');
  const [facultyMentor, setFacultyMentor] = useState('');
  const [program, setProgram] = useState(PROGRAMS[0]);
  const [publicationYear, setPublicationYear] = useState(String(new Date().getFullYear()));
  const [keywords, setKeywords] = useState('');
  const [doi, setDoi] = useState('');
  const [consentToPublish, setConsentToPublish] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSavedMsg, setJustSavedMsg] = useState('');
  const [reviewNotes, setReviewNotes] = useState({});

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

  const resetForm = () => {
    setEditingId('');
    setTitle('');
    setAbstract('');
    setStudentAuthors('');
    setFacultyMentor('');
    setKeywords('');
    setDoi('');
    setPdfFile(null);
  };

  const submitWithStatus = async (publicationStatus) => {
    setError('');
    setJustSavedMsg('');
    if (!studentSession?.accessToken) {
      onOpenStudentAuth?.();
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        await updateResearchPaper({
          studentToken: studentSession.accessToken,
          payload: {
            id: editingId,
            title: title.trim(),
            abstract: abstract.trim(),
            studentAuthors: studentAuthors.trim() || studentSession.user.email,
            facultyMentor: facultyMentor.trim(),
            program,
            publicationYear: publicationYear.trim(),
            keywords,
            doi: doi.trim(),
            publicationStatus,
            consentToPublish,
          },
        });
        setJustSavedMsg(publicationStatus === 'Draft' ? 'Draft updated.' : 'Paper resubmitted for review.');
      } else {
        if (!pdfFile) {
          setError('Please upload a valid PDF file (up to 25 MB).');
          setSubmitting(false);
          return;
        }
        const contentBase64 = await fileToBase64(pdfFile);
        await submitResearchPaper({
          studentToken: studentSession.accessToken,
          payload: {
            title: title.trim(),
            abstract: abstract.trim(),
            studentAuthors: studentAuthors.trim() || studentSession.user.email,
            facultyMentor: facultyMentor.trim(),
            program,
            publicationYear: publicationYear.trim(),
            keywords,
            doi: doi.trim(),
            publicationStatus,
            consentToPublish,
            pdf: { filename: pdfFile.name, mimeType: 'application/pdf', contentBase64 },
          },
        });
        setJustSavedMsg(
          publicationStatus === 'Draft' ? 'Saved as Draft.' : 'Submitted! Pending faculty & admin review.'
        );
      }
      resetForm();
      await onPaperSubmitted?.();
    } catch (err) {
      setError(err.message || 'Failed to save research paper.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {dataError && <p role="alert">{dataError}</p>}
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
        {userRole === 'faculty' ? 'Faculty Research & Review Portal' : 'My Research Papers'}
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
        Submit UICSA research papers (PDF up to 25 MB), save drafts, and track review status.
      </p>

      <div className="rv-two-col">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FilePlus2 size={18} color="#67E8F9" />
            <h2 style={{ fontSize: '1.15rem' }}>{editingId ? 'Edit Draft / Revision' : 'Submit Research Paper'}</h2>
          </div>

          {!studentSession ? (
            <div style={{ padding: '1.25rem 0', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.9rem' }}>
                Sign in with your official <code>@gnuindia.org</code> email to submit a paper.
              </p>
              <button type="button" className="btn btn--primary" onClick={onOpenStudentAuth}>
                <LogIn size={15} /> University Login
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitWithStatus('Submitted');
              }}
              style={{ display: 'grid', gap: '0.85rem' }}
            >
              {justSavedMsg && (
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
                  <CheckCircle2 size={16} color="#22C55E" />
                  <span>{justSavedMsg}</span>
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
                  <label className="form-label" htmlFor="paper-prog">Program *</label>
                  <select
                    id="paper-prog"
                    className="form-select"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                  >
                    {PROGRAMS.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="paper-year">Publication Year</label>
                  <input
                    id="paper-year"
                    type="text"
                    className="form-input"
                    value={publicationYear}
                    onChange={(e) => setPublicationYear(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-authors">Student Authors</label>
                  <input
                    id="paper-authors"
                    type="text"
                    className="form-input"
                    placeholder="Comma-separated names"
                    value={studentAuthors}
                    onChange={(e) => setStudentAuthors(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-mentor">Faculty Mentor</label>
                  <input
                    id="paper-mentor"
                    type="text"
                    className="form-input"
                    placeholder="Optional mentor name"
                    value={facultyMentor}
                    onChange={(e) => setFacultyMentor(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-keywords">Keywords</label>
                  <input
                    id="paper-keywords"
                    type="text"
                    className="form-input"
                    placeholder="AI, Security, Systems"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-doi">Optional DOI</label>
                  <input
                    id="paper-doi"
                    type="text"
                    className="form-input"
                    placeholder="10.xxxx/..."
                    value={doi}
                    onChange={(e) => setDoi(e.target.value)}
                  />
                </div>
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

              {!editingId && (
                <div className="form-field">
                  <label className="form-label" htmlFor="paper-pdf-file">PDF Document (max 25 MB) *</label>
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
              )}

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input
                  type="checkbox"
                  checked={consentToPublish}
                  onChange={(e) => setConsentToPublish(e.target.checked)}
                />
                <span>Consent to publish on ResearchVerse if approved</span>
              </label>

              {error && <p role="alert" className="form-error">{error}</p>}

              <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn--primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : editingId ? 'Resubmit Paper' : 'Submit for Review'}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  disabled={submitting}
                  onClick={() => submitWithStatus('Draft')}
                >
                  Save Draft
                </button>
                {editingId && (
                  <button type="button" className="btn btn--ghost" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FolderOpen size={18} color="#67E8F9" />
            <h2 style={{ fontSize: '1.15rem' }}>
              {userRole === 'faculty' ? `Assigned & Repository Submissions (${submissions.length})` : `My Submissions (${submissions.length})`}
            </h2>
          </div>

          {submissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No submissions yet. Your drafts, submitted papers, and reviewer feedback appear here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.8rem' }}>
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '0.95rem' }}>{sub.title}</strong>
                    <span className="badge">{sub.publicationStatus}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#67E8F9', marginBottom: '0.35rem' }}>
                    {sub.program} &bull; {sub.publicationYear}
                  </p>
                  {sub.reviewerFeedback && (
                    <p style={{ fontSize: '0.82rem', color: '#FBBF24', marginBottom: '0.45rem' }}>
                      Feedback: {sub.reviewerFeedback}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                    {sub.pdfFileId && (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={async () => {
                          const { signedUrl } = await getPaperSignedUrl(sub.id, studentSession?.accessToken || '', 'download');
                          window.open(signedUrl, '_blank', 'noopener,noreferrer');
                        }}
                      >
                        Download PDF
                      </button>
                    )}
                    {['Draft', 'Revision Requested'].includes(sub.publicationStatus) && (
                      <button
                        type="button"
                        className="btn btn--secondary btn--sm"
                        onClick={() => {
                          setEditingId(sub.id);
                          setTitle(sub.title);
                          setAbstract(sub.abstract);
                          setStudentAuthors((sub.studentAuthors || []).join(', '));
                          setFacultyMentor(sub.facultyMentor || '');
                          setProgram(sub.program || PROGRAMS[0]);
                          setPublicationYear(sub.publicationYear || '');
                          setKeywords((sub.keywords || []).join(', '));
                          setDoi(sub.doi || '');
                        }}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                    )}
                  </div>

                  {userRole === 'faculty' && (
                    <div style={{ marginTop: '0.65rem', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)', display: 'grid', gap: '0.45rem' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Faculty review feedback..."
                        value={reviewNotes[sub.id] || ''}
                        onChange={(e) => setReviewNotes((p) => ({ ...p, [sub.id]: e.target.value }))}
                      />
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={async () => {
                            await reviewPaperOnServer({
                              user: { role: 'faculty' },
                              studentToken: studentSession?.accessToken || '',
                              paperId: sub.id,
                              publicationStatus: 'Revision Requested',
                              approvalStatus: 'Pending',
                              adminNotes: reviewNotes[sub.id] || '',
                            });
                            onPaperSubmitted?.();
                          }}
                        >
                          Request Revision
                        </button>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={async () => {
                            await reviewPaperOnServer({
                              user: { role: 'faculty' },
                              studentToken: studentSession?.accessToken || '',
                              paperId: sub.id,
                              publicationStatus: 'Approved',
                              approvalStatus: 'Pending',
                              adminNotes: reviewNotes[sub.id] || 'Recommended for approval by Faculty.',
                            });
                            onPaperSubmitted?.();
                          }}
                        >
                          Recommend Approval
                        </button>
                      </div>
                    </div>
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
