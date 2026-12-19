import { useState } from 'react';
import { Award, CheckCircle2, FilePlus2, FolderOpen, UserCheck } from 'lucide-react';
import { DOMAINS } from '../data/siteData';
import { ERAS } from '../data/researchData';

export function ProfileView({ user, onUpdateProfile, submissions }) {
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
            Manage your academic identity, research interests, and skills.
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
                <input
                  id="prof-dept"
                  type="text"
                  className="form-input"
                  value={draft.department}
                  onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-int">Research Interests (comma-separated)</label>
                <input
                  id="prof-int"
                  type="text"
                  className="form-input"
                  value={draft.interests}
                  onChange={(e) => setDraft({ ...draft, interests: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="prof-skills">Skills (comma-separated)</label>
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
                    {user.department || 'Department not set'} &bull; {user.role === 'admin' ? 'Administrator' : 'Research Member'}
                  </p>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '0.4rem' }}>
                  Research Interests
                </strong>
                <div className="tag-list">
                  {user.interests
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((item) => (
                      <span key={item} className="tag">{item}</span>
                    ))}
                </div>
              </div>

              <div>
                <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: '0.4rem' }}>
                  Skills
                </strong>
                <div className="tag-list">
                  {user.skills
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((item) => (
                      <span key={item} className="tag">{item}</span>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <UserCheck size={18} color="#38bdf8" />
              <h3 style={{ fontSize: '1.05rem' }}>Contributions &amp; Submissions</h3>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Total submitted items in this session: <strong>{submissions.length}</strong>
            </p>
          </div>

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <Award size={18} color="#fbbf24" />
              <h3 style={{ fontSize: '1.05rem' }}>Verified Achievements</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No verified achievements recorded yet. Achievements appear here only after faculty or
              admin verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SubmissionsView({ submissions, defaultType = 'Research Paper', onSubmitWork }) {
  const [type, setType] = useState(defaultType);
  const [era, setEra] = useState('Present');
  const [domain, setDomain] = useState(DOMAINS[0].title);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [link, setLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    setSubmitting(true);
    try {
      if (!await onSubmitWork({
        type,
        era,
        domain,
        title: title.trim(),
        summary: summary.trim(),
        link: link.trim(),
      })) return;
      setTitle('');
      setSummary('');
      setLink('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>My Submissions</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          Submit research papers, student projects, or innovation concepts and track review status.
        </p>
      </div>

      <div className="rv-two-col">
        <div>
          {submissions.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <FolderOpen size={34} color="#64748b" style={{ margin: '0 auto 0.85rem' }} />
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>No Submissions Yet</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                You have not submitted any research papers, student projects, or innovations yet.
                Use the form on the right to submit your first entry.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {submissions.map((sub) => (
                <article key={sub.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <span className="badge">{sub.type}</span>
                    <span
                      className="badge"
                      style={{
                        borderColor:
                          sub.status === 'Approved'
                            ? 'var(--status-success)'
                            : sub.status === 'Rejected'
                            ? 'var(--status-error)'
                            : 'var(--status-warning)',
                        color:
                          sub.status === 'Approved'
                            ? 'var(--status-success)'
                            : sub.status === 'Rejected'
                            ? 'var(--status-error)'
                            : 'var(--status-warning)',
                      }}
                    >
                      <CheckCircle2 size={12} /> {sub.status}
                    </span>
                  </div>
                  <h2 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{sub.title}</h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', marginBottom: '0.5rem' }}>
                    {sub.era} &bull; {sub.domain} &bull; ID: {sub.id}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{sub.summary}</p>
                  {sub.feedback && (
                    <p style={{ marginTop: '0.65rem', fontSize: '0.84rem', color: 'var(--text-muted)', borderLeft: '2px solid var(--accent-cyan)', paddingLeft: '0.6rem' }}>
                      <strong>Review Feedback:</strong> {sub.feedback}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="card" style={{ alignSelf: 'start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
            <FilePlus2 size={18} color="#38bdf8" />
            <h2 style={{ fontSize: '1.12rem' }}>New Submission</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
            <div className="form-field">
              <label className="form-label" htmlFor="sub-type">Submission Type</label>
              <select
                id="sub-type"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="Research Paper">Research Paper</option>
                <option value="Student Project">Student Project</option>
                <option value="Innovation Showcase">Innovation Showcase</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-era">Era</label>
              <select
                id="sub-era"
                className="form-select"
                value={era}
                onChange={(e) => setEra(e.target.value)}
              >
                {ERAS.filter((e) => e !== 'All').map((eraOpt) => (
                  <option key={eraOpt} value={eraOpt}>{eraOpt}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-domain">Domain</label>
              <select
                id="sub-domain"
                className="form-select"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
              >
                {DOMAINS.map((d) => (
                  <option key={d.id} value={d.title}>{d.title}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-title">Title</label>
              <input
                id="sub-title"
                type="text"
                className="form-input"
                placeholder="Enter paper, project, or innovation title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-summary">Abstract / Summary</label>
              <textarea
                id="sub-summary"
                rows={4}
                className="form-textarea"
                placeholder="Describe your research objective, methodology, or prototype..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sub-link">Document / Repository URL (optional)</label>
              <input
                id="sub-link"
                type="url"
                className="form-input"
                placeholder="https://..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn--primary btn--sm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit for Review'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
