import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarPlus,
  Check,
  FileText,
  FolderKanban,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  deleteCmsItemOnServer,
  deleteEventOnServer,
  deleteTeamMember,
  fetchMembershipsOnServer,
  getFileSignedUrl,
  getPaperSignedUrl,
  reviewMembershipOnServer,
  reviewPaperOnServer,
  saveCmsItemOnServer,
  saveTeamMember,
  upsertEventOnServer,
} from '../services/researchService';
import { classifyEventStatus } from '../utils/validation';

const ADMIN_TABS = [
  { id: 'papers', label: 'Research Papers', icon: BookOpen },
  { id: 'memberships', label: 'Memberships', icon: Users },
  { id: 'team', label: 'Our Team', icon: ShieldCheck },
  { id: 'events', label: 'Events', icon: CalendarPlus },
  { id: 'projects', label: 'Projects & Notices', icon: FolderKanban },
  { id: 'settings', label: 'About & Contact', icon: Settings },
];

const TEAM_ROLE_PRESETS = [
  'HOD',
  'Faculty Coordinator',
  'President',
  'Vice President',
  'Secretary',
  'Treasurer',
  'Research Coordinator',
];

export function AdminPanel({
  currentUser,
  researchPapers = [],
  team = { faculty: [], studentLeadership: [] },
  events = [],
  projects = [],
  announcements = [],
  siteSettings = {},
  onRefreshState,
  onToast,
}) {
  const [tab, setTab] = useState('papers');
  const [memberships, setMemberships] = useState([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);
  const [notesMap, setNotesMap] = useState({});
  const [busyId, setBusyId] = useState('');

  const allTeam = [...(team?.faculty || []), ...(team?.studentLeadership || [])];

  const [teamForm, setTeamForm] = useState({
    id: '',
    name: '',
    role: 'HOD',
    groupType: 'faculty',
    department: '',
    note: '',
    displayOrder: 0,
  });
  const [teamPhoto, setTeamPhoto] = useState(null);

  const [eventForm, setEventForm] = useState({
    id: '',
    title: '',
    date: '',
    startAt: '',
    endAt: '',
    venue: '',
    description: '',
    registrationLink: '',
    coverImageUrl: '',
    published: true,
  });

  const [projectForm, setProjectForm] = useState({
    title: '',
    category: 'Prototypes',
    status: 'Active',
    summary: '',
    tags: '',
    repoUrl: '',
    published: true,
  });

  const [annForm, setAnnForm] = useState({
    tag: 'General',
    title: '',
    body: '',
    expiresAt: '',
    published: true,
  });

  const [aboutForm, setAboutForm] = useState({
    vision: siteSettings?.about?.vision || '',
    mission: siteSettings?.about?.mission || '',
    description: siteSettings?.about?.description || '',
    objectivesText: (siteSettings?.about?.objectives || []).join('\n'),
  });

  const [contactForm, setContactForm] = useState({
    email: siteSettings?.contact?.email || '',
    location: siteSettings?.contact?.location || '',
    hours: siteSettings?.contact?.hours || '',
    linkedin: siteSettings?.contact?.linkedin || '',
    github: siteSettings?.contact?.github || '',
    instagram: siteSettings?.contact?.instagram || '',
  });

  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    setLoadingMemberships(true);
    fetchMembershipsOnServer(currentUser)
      .then((list) => setMemberships(list))
      .catch((err) => onToast?.(err.message))
      .finally(() => setLoadingMemberships(false));
  }, [currentUser, onToast]);

  if (currentUser?.role !== 'admin') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <ShieldAlert size={36} color="#f87171" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.45rem' }}>Access Restricted</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Administrator authorization is required. Access is verified via Supabase email allowlist
          and HttpOnly session cookies.
        </p>
      </div>
    );
  }

  const handlePreviewPaperPdf = async (paperId) => {
    try {
      const { signedUrl } = await getPaperSignedUrl(paperId);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handlePreviewFilePdf = async (fileId) => {
    try {
      const { signedUrl } = await getFileSignedUrl(fileId);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      onToast?.(err.message);
    }
  };

  const handleReviewPaper = async (paperId, publicationStatus, approvalStatus) => {
    setBusyId(paperId);
    try {
      await reviewPaperOnServer({
        user: currentUser,
        paperId,
        publicationStatus,
        approvalStatus,
        adminNotes: notesMap[paperId] || '',
      });
      onToast?.(`Paper marked ${publicationStatus}`);
      await onRefreshState?.();
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleReviewMembership = async (referenceId, status, allowResubmit = false) => {
    setBusyId(referenceId);
    try {
      const updated = await reviewMembershipOnServer({
        user: currentUser,
        referenceId,
        status,
        adminNotes: notesMap[referenceId] || '',
        allowResubmit,
      });
      setMemberships((prev) => prev.map((m) => (m.referenceId === referenceId ? updated : m)));
      onToast?.(`Membership ${referenceId} updated to ${status}`);
    } catch (err) {
      onToast?.(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>
          <ShieldCheck size={18} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
            Admin Content Management System
          </span>
        </div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.3rem' }}>InnoSphere Administration</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Review research papers, membership applications, leadership hierarchy, events, and public
          site content.
        </p>
      </div>

      <div className="rv-stat-grid" style={{ marginBottom: '1.5rem' }}>
        <div className="rv-stat-card">
          <div className="rv-stat-card__label">Research Papers</div>
          <div className="rv-stat-card__value">{researchPapers.length}</div>
        </div>
        <div className="rv-stat-card">
          <div className="rv-stat-card__label">Memberships</div>
          <div className="rv-stat-card__value">{memberships.length}</div>
        </div>
        <div className="rv-stat-card">
          <div className="rv-stat-card__label">Team Members</div>
          <div className="rv-stat-card__value">{allTeam.length}</div>
        </div>
        <div className="rv-stat-card">
          <div className="rv-stat-card__label">Events</div>
          <div className="rv-stat-card__value">{events.length}</div>
        </div>
      </div>

      <div className="filter-tabs" role="tablist" aria-label="Admin sections">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`filter-tab ${tab === t.id ? 'filter-tab--active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <Icon size={14} style={{ marginRight: '0.35rem', verticalAlign: '-2px' }} />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'papers' && (
        <section className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
            Research Papers Review ({researchPapers.length})
          </h2>
          {researchPapers.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No research papers submitted yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {researchPapers.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(5, 11, 28, 0.55)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <strong>{p.title}</strong>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <span className="badge">{p.category}</span>
                      <span className="tag">{p.department}</span>
                      <span className="badge">{p.publicationStatus}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                    {(p.authors || []).join(', ')} &bull; {p.abstract.slice(0, 180)}...
                  </p>
                  <input
                    type="text"
                    className="form-input"
                    style={{ marginBottom: '0.6rem', fontSize: '0.85rem' }}
                    placeholder="Admin review notes..."
                    value={notesMap[p.id] ?? p.adminNotes ?? ''}
                    onChange={(e) => setNotesMap((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {p.pdfFileId && (
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => handlePreviewPaperPdf(p.id)}>
                        <FileText size={14} /> Preview PDF
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={busyId === p.id}
                      onClick={() => handleReviewPaper(p.id, 'Published', 'Approved')}
                    >
                      <Check size={14} /> Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={busyId === p.id}
                      onClick={() => handleReviewPaper(p.id, 'Rejected', 'Rejected')}
                    >
                      <X size={14} /> Reject
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      disabled={busyId === p.id}
                      onClick={() => handleReviewPaper(p.id, 'Archived', p.approvalStatus)}
                    >
                      Archive
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'memberships' && (
        <section className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
            Membership Applications ({memberships.length})
          </h2>
          {loadingMemberships ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading membership applications...</p>
          ) : memberships.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No membership applications yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {memberships.map((m) => (
                <div
                  key={m.referenceId}
                  style={{
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(5, 11, 28, 0.55)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <strong>
                      {m.fullName} ({m.referenceId})
                    </strong>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <span className="tag">{m.department}</span>
                      <span className="badge">{m.status || 'New'}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--accent-cyan)', marginBottom: '0.35rem' }}>
                    {m.email} &bull; {m.yearOfStudy} &bull; {m.preferredDomain}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                    {m.motivation}
                  </p>
                  <input
                    type="text"
                    className="form-input"
                    style={{ marginBottom: '0.6rem', fontSize: '0.85rem' }}
                    placeholder="Admin notes..."
                    value={notesMap[m.referenceId] ?? m.adminNotes ?? ''}
                    onChange={(e) => setNotesMap((prev) => ({ ...prev, [m.referenceId]: e.target.value }))}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {m.paperFileId && (
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => handlePreviewFilePdf(m.paperFileId)}>
                        <FileText size={14} /> View Attached PDF
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={busyId === m.referenceId}
                      onClick={() => handleReviewMembership(m.referenceId, 'Reviewing')}
                    >
                      Mark Reviewing
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={busyId === m.referenceId}
                      onClick={() => handleReviewMembership(m.referenceId, 'Accepted')}
                    >
                      <Check size={14} /> Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={busyId === m.referenceId}
                      onClick={() => handleReviewMembership(m.referenceId, 'Rejected', true)}
                    >
                      <X size={14} /> Reject (Allow Resubmit)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'team' && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              {teamForm.id ? 'Edit Team Member' : 'Add Team Member'}
            </h2>
            <form
              style={{ display: 'grid', gap: '0.7rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await saveTeamMember({
                    id: teamForm.id || undefined,
                    fields: {
                      groupType: teamForm.groupType,
                      role: teamForm.role,
                      name: teamForm.name,
                      department: teamForm.department,
                      note: teamForm.note,
                      displayOrder: Number(teamForm.displayOrder) || 0,
                    },
                    photo: teamPhoto || undefined,
                  });
                  onToast?.('Team member saved');
                  setTeamForm({
                    id: '',
                    name: '',
                    role: 'HOD',
                    groupType: 'faculty',
                    department: '',
                    note: '',
                    displayOrder: 0,
                  });
                  setTeamPhoto(null);
                  await onRefreshState?.();
                } catch (err) {
                  onToast?.(err.message);
                }
              }}
            >
              <select
                className="form-select"
                value={teamForm.groupType}
                onChange={(e) => setTeamForm((p) => ({ ...p, groupType: e.target.value }))}
              >
                <option value="faculty">Faculty</option>
                <option value="student_leadership">Student Leadership</option>
              </select>
              <input
                type="text"
                className="form-input"
                list="team-role-presets"
                placeholder="Role (e.g., HOD, Faculty Coordinator, President)"
                value={teamForm.role}
                onChange={(e) => setTeamForm((p) => ({ ...p, role: e.target.value }))}
                required
              />
              <datalist id="team-role-presets">
                {TEAM_ROLE_PRESETS.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
              <input
                type="text"
                className="form-input"
                placeholder="Full Name"
                value={teamForm.name}
                onChange={(e) => setTeamForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <input
                type="text"
                className="form-input"
                placeholder="Department or Academic Year"
                value={teamForm.department}
                onChange={(e) => setTeamForm((p) => ({ ...p, department: e.target.value }))}
                required
              />
              <input
                type="number"
                className="form-input"
                placeholder="Display Order (0 appears first)"
                value={teamForm.displayOrder}
                onChange={(e) => setTeamForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
              />
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Short biography"
                value={teamForm.note}
                onChange={(e) => setTeamForm((p) => ({ ...p, note: e.target.value }))}
              />
              <label className="form-label" style={{ fontSize: '0.82rem' }}>
                Profile Photo (JPG/PNG/WEBP, max 2 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setTeamPhoto(e.target.files?.[0] || null)}
                  style={{ display: 'block', marginTop: '0.3rem' }}
                />
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn--primary btn--sm">
                  {teamForm.id ? 'Update Member' : 'Add Member'}
                </button>
                {teamForm.id && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() =>
                      setTeamForm({ id: '', name: '', role: 'HOD', groupType: 'faculty', department: '', note: '', displayOrder: 0 })
                    }
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Team Directory ({allTeam.length})</h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {allTeam.map((m) => (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(5, 11, 28, 0.55)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{m.name}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {m.groupType === 'faculty' ? 'Faculty' : 'Student Leadership'} &bull; {m.role} &bull; Order #{m.displayOrder}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() =>
                        setTeamForm({
                          id: m.id,
                          name: m.name,
                          role: m.role,
                          groupType: m.groupType,
                          department: m.department || '',
                          note: m.note || '',
                          displayOrder: m.displayOrder ?? 0,
                        })
                      }
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      aria-label={`Delete ${m.name}`}
                      onClick={async () => {
                        if (!window.confirm(`Remove ${m.name} from the team?`)) return;
                        await deleteTeamMember(m.id);
                        onToast?.('Team member removed');
                        await onRefreshState?.();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'events' && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              {eventForm.id ? 'Edit Event' : 'Create Event'}
            </h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await upsertEventOnServer({ user: currentUser, payload: eventForm });
                  onToast?.('Event saved');
                  setEventForm({
                    id: '',
                    title: '',
                    date: '',
                    startAt: '',
                    endAt: '',
                    venue: '',
                    description: '',
                    registrationLink: '',
                    coverImageUrl: '',
                    published: true,
                  });
                  await onRefreshState?.();
                } catch (err) {
                  onToast?.(err.message);
                }
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Event title"
                value={eventForm.title}
                onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
              <input
                type="text"
                className="form-input"
                placeholder="Display date (e.g., Jan 15, 2027)"
                value={eventForm.date}
                onChange={(e) => setEventForm((p) => ({ ...p, date: e.target.value }))}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>Start Date/Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={eventForm.startAt ? eventForm.startAt.slice(0, 16) : ''}
                    onChange={(e) =>
                      setEventForm((p) => ({
                        ...p,
                        startAt: e.target.value ? new Date(e.target.value).toISOString() : '',
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.78rem' }}>End Date/Time</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={eventForm.endAt ? eventForm.endAt.slice(0, 16) : ''}
                    onChange={(e) =>
                      setEventForm((p) => ({
                        ...p,
                        endAt: e.target.value ? new Date(e.target.value).toISOString() : '',
                      }))
                    }
                  />
                </div>
              </div>
              <input
                type="text"
                className="form-input"
                placeholder="Venue"
                value={eventForm.venue}
                onChange={(e) => setEventForm((p) => ({ ...p, venue: e.target.value }))}
              />
              <input
                type="url"
                className="form-input"
                placeholder="Registration link (optional)"
                value={eventForm.registrationLink}
                onChange={(e) => setEventForm((p) => ({ ...p, registrationLink: e.target.value }))}
              />
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Description"
                value={eventForm.description}
                onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={eventForm.published}
                  onChange={(e) => setEventForm((p) => ({ ...p, published: e.target.checked }))}
                />
                <span>Published publicly</span>
              </label>
              <button type="submit" className="btn btn--primary btn--sm">
                {eventForm.id ? 'Update Event' : 'Add Event'}
              </button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Events ({events.length})</h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {events.map((evt) => (
                <div
                  key={evt.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.7rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(5, 11, 28, 0.55)',
                  }}
                >
                  <div>
                    <strong>{evt.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {classifyEventStatus(evt)} &bull; {evt.date} &bull; {evt.venue}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEventForm({ ...evt })}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      aria-label={`Delete ${evt.title}`}
                      onClick={async () => {
                        if (!window.confirm(`Delete event "${evt.title}"?`)) return;
                        await deleteEventOnServer({ user: currentUser, id: evt.id });
                        onToast?.('Event deleted');
                        await onRefreshState?.();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'projects' && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              Projects &amp; Prototypes ({projects.length})
            </h2>
            <form
              style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({
                  user: currentUser,
                  kind: 'project',
                  payload: {
                    ...projectForm,
                    tags: projectForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
                  },
                });
                onToast?.('Project saved');
                setProjectForm({ title: '', category: 'Prototypes', status: 'Active', summary: '', tags: '', repoUrl: '', published: true });
                await onRefreshState?.();
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Project title"
                value={projectForm.title}
                onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Project summary"
                value={projectForm.summary}
                onChange={(e) => setProjectForm((p) => ({ ...p, summary: e.target.value }))}
              />
              <button type="submit" className="btn btn--primary btn--sm">Save Project</button>
            </form>
            {projects.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.88rem' }}>{p.title}</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={async () => {
                    if (!window.confirm(`Delete project "${p.title}"?`)) return;
                    await deleteCmsItemOnServer({ user: currentUser, kind: 'project', id: p.id });
                    await onRefreshState?.();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              <Bell size={16} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} />
              Announcements ({announcements.length})
            </h2>
            <form
              style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({ user: currentUser, kind: 'announcement', payload: annForm });
                onToast?.('Announcement saved');
                setAnnForm({ tag: 'General', title: '', body: '', expiresAt: '', published: true });
                await onRefreshState?.();
              }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Announcement title"
                value={annForm.title}
                onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
              <textarea
                rows={2}
                className="form-textarea"
                placeholder="Announcement message"
                value={annForm.body}
                onChange={(e) => setAnnForm((p) => ({ ...p, body: e.target.value }))}
                required
              />
              <input
                type="datetime-local"
                className="form-input"
                aria-label="Expiration date"
                onChange={(e) => setAnnForm((p) => ({ ...p, expiresAt: e.target.value ? new Date(e.target.value).toISOString() : '' }))}
              />
              <button type="submit" className="btn btn--primary btn--sm">Publish Announcement</button>
            </form>
            {announcements.map((a) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.88rem' }}>{a.title}</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={async () => {
                    if (!window.confirm(`Delete announcement "${a.title}"?`)) return;
                    await deleteCmsItemOnServer({ user: currentUser, kind: 'announcement', id: a.id });
                    await onRefreshState?.();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>About Us Content</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({
                  user: currentUser,
                  kind: 'setting',
                  id: 'about',
                  payload: {
                    vision: aboutForm.vision,
                    mission: aboutForm.mission,
                    description: aboutForm.description,
                    objectives: aboutForm.objectivesText.split('\n').map((s) => s.trim()).filter(Boolean),
                  },
                });
                onToast?.('About Us updated');
                await onRefreshState?.();
              }}
            >
              <textarea rows={2} className="form-textarea" placeholder="Vision" value={aboutForm.vision} onChange={(e) => setAboutForm((p) => ({ ...p, vision: e.target.value }))} />
              <textarea rows={2} className="form-textarea" placeholder="Mission" value={aboutForm.mission} onChange={(e) => setAboutForm((p) => ({ ...p, mission: e.target.value }))} />
              <textarea rows={3} className="form-textarea" placeholder="Club Description" value={aboutForm.description} onChange={(e) => setAboutForm((p) => ({ ...p, description: e.target.value }))} />
              <textarea rows={3} className="form-textarea" placeholder="Objectives (one per line)" value={aboutForm.objectivesText} onChange={(e) => setAboutForm((p) => ({ ...p, objectivesText: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">Save About Us</button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Contact &amp; Social Links</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({
                  user: currentUser,
                  kind: 'setting',
                  id: 'contact',
                  payload: contactForm,
                });
                onToast?.('Contact info updated');
                await onRefreshState?.();
              }}
            >
              <input type="email" className="form-input" placeholder="Contact Email" value={contactForm.email} onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Campus Location" value={contactForm.location} onChange={(e) => setContactForm((p) => ({ ...p, location: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Meeting Hours" value={contactForm.hours} onChange={(e) => setContactForm((p) => ({ ...p, hours: e.target.value }))} />
              <input type="url" className="form-input" placeholder="LinkedIn URL (leave blank to hide)" value={contactForm.linkedin} onChange={(e) => setContactForm((p) => ({ ...p, linkedin: e.target.value }))} />
              <input type="url" className="form-input" placeholder="GitHub URL (leave blank to hide)" value={contactForm.github} onChange={(e) => setContactForm((p) => ({ ...p, github: e.target.value }))} />
              <input type="url" className="form-input" placeholder="Instagram URL (leave blank to hide)" value={contactForm.instagram} onChange={(e) => setContactForm((p) => ({ ...p, instagram: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">Save Contact Info</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
