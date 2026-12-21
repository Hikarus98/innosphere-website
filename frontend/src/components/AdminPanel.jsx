import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarPlus,
  Check,
  Download,
  FileText,
  FolderKanban,
  History,
  MessageSquare,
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
  fetchAuditLogsOnServer,
  fetchContactInquiriesOnServer,
  fetchMembershipsOnServer,
  getPaperSignedUrl,
  reviewMembershipOnServer,
  reviewPaperOnServer,
  saveCmsItemOnServer,
  saveTeamMember,
  upsertEventOnServer,
} from '../services/researchService';
import { PROGRAMS, PROJECT_STATUSES, classifyEventStatus } from '../utils/validation';

const ADMIN_TABS = [
  { id: 'papers', label: 'Research Papers', icon: BookOpen },
  { id: 'memberships', label: 'Memberships', icon: Users },
  { id: 'team', label: 'Leadership', icon: ShieldCheck },
  { id: 'events', label: 'Events', icon: CalendarPlus },
  { id: 'projects', label: 'Projects & Notices', icon: FolderKanban },
  { id: 'support', label: 'Support', icon: MessageSquare },
  { id: 'settings', label: 'Content & Contact', icon: Settings },
  { id: 'audit', label: 'Audit History', icon: History },
];

const STUDENT_ROLE_PRESETS = [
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
  const [inquiries, setInquiries] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingMemberships, setLoadingMemberships] = useState(false);
  const [notesMap, setNotesMap] = useState({});
  const [busyId, setBusyId] = useState('');

  const allTeam = [...(team?.faculty || []), ...(team?.studentLeadership || [])];

  const [teamForm, setTeamForm] = useState({
    id: '',
    name: '',
    role: 'President',
    groupType: 'student_leadership',
    department: 'BCA',
    academicYear: '',
    linkedinUrl: '',
    email: '',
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
    registrationDeadline: '',
    coordinator: '',
    venue: 'UICSA, Guru Nanak University',
    description: '',
    registrationLink: '',
    coverImageUrl: '',
    published: true,
    archived: false,
  });

  const [projectForm, setProjectForm] = useState({
    title: '',
    program: 'BCA',
    status: 'In Progress',
    description: '',
    contributors: '',
    facultyMentor: '',
    technologies: '',
    repoUrl: '',
    demoUrl: '',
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
    researchCulture: siteSettings?.about?.researchCulture || '',
    studentInnovation: siteSettings?.about?.studentInnovation || '',
    facultyMentorship: siteSettings?.about?.facultyMentorship || '',
    collaborativeLearning: siteSettings?.about?.collaborativeLearning || '',
  });

  const [contactForm, setContactForm] = useState({
    email: siteSettings?.contact?.email || '',
    facultyContact: siteSettings?.contact?.facultyContact || '',
    researchSupport: siteSettings?.contact?.researchSupport || '',
    membershipSupport: siteSettings?.contact?.membershipSupport || '',
  });

  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    setLoadingMemberships(true);
    Promise.all([
      fetchMembershipsOnServer(currentUser).then(setMemberships),
      fetchContactInquiriesOnServer(currentUser).then(setInquiries).catch(() => {}),
      fetchAuditLogsOnServer(currentUser).then(setAuditLogs).catch(() => {}),
    ])
      .catch((err) => onToast?.(err.message))
      .finally(() => setLoadingMemberships(false));
  }, [currentUser, onToast]);

  if (currentUser?.role !== 'admin') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <ShieldAlert size={36} color="#F87171" style={{ margin: '0 auto 0.75rem' }} />
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.45rem' }}>Access Restricted</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Administrator authorization is required. Access is verified via Supabase email allowlist
          and HttpOnly session cookies.
        </p>
      </div>
    );
  }

  const handleExportMembershipsCsv = () => {
    const header = ['ReferenceID', 'FullName', 'RollNumber', 'Email', 'Program', 'AcademicYear', 'Status', 'SubmittedAt'];
    const rows = memberships.map((m) =>
      [m.referenceId, m.fullName, m.rollNumber, m.email, m.program || m.department, m.yearOfStudy, m.status, m.submittedAt]
        .map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `innosphere-memberships-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePreviewPaperPdf = async (paperId) => {
    try {
      const { signedUrl } = await getPaperSignedUrl(paperId, '', 'view');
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#67E8F9', marginBottom: '0.35rem' }}>
          <ShieldCheck size={18} />
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            UICSA Admin Control Center
          </span>
        </div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.3rem' }}>InnoSphere Administration</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Manage UICSA memberships, research papers, student leadership, events, projects, and support inquiries.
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
          <div className="rv-stat-card__label">Events</div>
          <div className="rv-stat-card__value">{events.length}</div>
        </div>
        <div className="rv-stat-card">
          <div className="rv-stat-card__label">Support Inquiries</div>
          <div className="rv-stat-card__value">{inquiries.length}</div>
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
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Research Papers ({researchPapers.length})</h2>
          {researchPapers.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No research papers submitted yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {researchPapers.map((p) => (
                <div key={p.id} style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <strong>{p.title}</strong>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <span className="badge">{p.program}</span>
                      <span className="badge">{p.publicationStatus}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
                    {(p.studentAuthors || []).join(', ')} &bull; {p.abstract.slice(0, 180)}...
                  </p>
                  <input
                    type="text"
                    className="form-input"
                    style={{ marginBottom: '0.6rem', fontSize: '0.85rem' }}
                    placeholder="Reviewer feedback / revision notes..."
                    value={notesMap[p.id] ?? p.reviewerFeedback ?? ''}
                    onChange={(e) => setNotesMap((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {p.pdfFileId && (
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => handlePreviewPaperPdf(p.id)}>
                        <FileText size={14} /> Preview PDF
                      </button>
                    )}
                    <button type="button" className="btn btn--primary btn--sm" disabled={busyId === p.id} onClick={() => handleReviewPaper(p.id, 'Published', 'Approved')}>
                      <Check size={14} /> Approve &amp; Publish
                    </button>
                    <button type="button" className="btn btn--secondary btn--sm" disabled={busyId === p.id} onClick={() => handleReviewPaper(p.id, 'Revision Requested', 'Pending')}>
                      Request Revision
                    </button>
                    <button type="button" className="btn btn--secondary btn--sm" disabled={busyId === p.id} onClick={() => handleReviewPaper(p.id, 'Rejected', 'Rejected')}>
                      <X size={14} /> Reject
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Membership Applications ({memberships.length})</h2>
            <button type="button" className="btn btn--secondary btn--sm" onClick={handleExportMembershipsCsv}>
              <Download size={14} /> Export CSV
            </button>
          </div>
          {loadingMemberships ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading membership applications...</p>
          ) : memberships.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No membership applications yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.9rem' }}>
              {memberships.map((m) => (
                <div key={m.referenceId} style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <strong>{m.fullName} {m.rollNumber ? `(${m.rollNumber})` : ''}</strong>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <span className="tag">{m.program || m.department}</span>
                      <span className="badge">{m.status || 'New'}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.84rem', color: '#67E8F9', marginBottom: '0.35rem' }}>
                    {m.email} &bull; {m.yearOfStudy} &bull; {m.preferredDomain}
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>{m.motivation}</p>
                  <input
                    type="text"
                    className="form-input"
                    style={{ marginBottom: '0.6rem', fontSize: '0.85rem' }}
                    placeholder="Admin notes..."
                    value={notesMap[m.referenceId] ?? m.adminNotes ?? ''}
                    onChange={(e) => setNotesMap((prev) => ({ ...prev, [m.referenceId]: e.target.value }))}
                  />
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn--primary btn--sm" disabled={busyId === m.referenceId} onClick={() => handleReviewMembership(m.referenceId, 'Accepted')}>
                      <Check size={14} /> Accept
                    </button>
                    <button type="button" className="btn btn--secondary btn--sm" disabled={busyId === m.referenceId} onClick={() => handleReviewMembership(m.referenceId, 'Rejected', true)}>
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
              {teamForm.id ? 'Edit Leadership Member' : 'Add Student / Faculty Leader'}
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
                      academicYear: teamForm.academicYear,
                      linkedinUrl: teamForm.linkedinUrl,
                      email: teamForm.email,
                      note: teamForm.note,
                      displayOrder: Number(teamForm.displayOrder) || 0,
                    },
                    photo: teamPhoto || undefined,
                  });
                  onToast?.('Team member saved');
                  setTeamForm({ id: '', name: '', role: 'President', groupType: 'student_leadership', department: 'BCA', academicYear: '', linkedinUrl: '', email: '', note: '', displayOrder: 0 });
                  setTeamPhoto(null);
                  await onRefreshState?.();
                } catch (err) {
                  onToast?.(err.message);
                }
              }}
            >
              <select className="form-select" value={teamForm.groupType} onChange={(e) => setTeamForm((p) => ({ ...p, groupType: e.target.value }))}>
                <option value="student_leadership">Student Leadership</option>
                <option value="faculty">Faculty Leadership</option>
              </select>
              <input type="text" className="form-input" list="student-role-presets" placeholder="Role (President, Vice President, Secretary, Treasurer, Research Coordinator)" value={teamForm.role} onChange={(e) => setTeamForm((p) => ({ ...p, role: e.target.value }))} required />
              <datalist id="student-role-presets">
                {STUDENT_ROLE_PRESETS.map((r) => <option key={r} value={r} />)}
              </datalist>
              <input type="text" className="form-input" placeholder="Full Name" value={teamForm.name} onChange={(e) => setTeamForm((p) => ({ ...p, name: e.target.value }))} required />
              <select className="form-select" value={teamForm.department} onChange={(e) => setTeamForm((p) => ({ ...p, department: e.target.value }))}>
                {PROGRAMS.map((prog) => <option key={prog} value={prog}>{prog}</option>)}
              </select>
              <input type="text" className="form-input" placeholder="Academic Year (e.g., 2nd Year)" value={teamForm.academicYear} onChange={(e) => setTeamForm((p) => ({ ...p, academicYear: e.target.value }))} />
              <input type="url" className="form-input" placeholder="Optional LinkedIn URL" value={teamForm.linkedinUrl} onChange={(e) => setTeamForm((p) => ({ ...p, linkedinUrl: e.target.value }))} />
              <input type="email" className="form-input" placeholder="Optional @gnuindia.org email" value={teamForm.email} onChange={(e) => setTeamForm((p) => ({ ...p, email: e.target.value }))} />
              <input type="number" className="form-input" placeholder="Display Order" value={teamForm.displayOrder} onChange={(e) => setTeamForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))} />
              <label className="form-label" style={{ fontSize: '0.82rem' }}>
                Profile Photo (JPG/PNG/WEBP, max 2 MB)
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setTeamPhoto(e.target.files?.[0] || null)} style={{ display: 'block', marginTop: '0.3rem' }} />
              </label>
              <button type="submit" className="btn btn--primary btn--sm">{teamForm.id ? 'Update Member' : 'Add Member'}</button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Team Directory ({allTeam.length})</h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {allTeam.map((m) => (
                <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.7rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)' }}>
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{m.name}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {m.role} &bull; {m.department} &bull; Order #{m.displayOrder}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => setTeamForm({ ...m })}>Edit</button>
                    <button type="button" className="btn btn--secondary btn--sm" aria-label={`Delete ${m.name}`} onClick={async () => { if (!window.confirm(`Remove ${m.name}?`)) return; await deleteTeamMember(m.id); onToast?.('Removed'); await onRefreshState?.(); }}>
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
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>{eventForm.id ? 'Edit Event' : 'Create Event'}</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await upsertEventOnServer({ user: currentUser, payload: eventForm });
                onToast?.('Event saved');
                setEventForm({ id: '', title: '', date: '', startAt: '', endAt: '', registrationDeadline: '', coordinator: '', venue: 'UICSA, Guru Nanak University', description: '', registrationLink: '', coverImageUrl: '', published: true, archived: false });
                await onRefreshState?.();
              }}
            >
              <input type="text" className="form-input" placeholder="Event title" value={eventForm.title} onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))} required />
              <input type="datetime-local" className="form-input" aria-label="Start Date/Time (IST)" onChange={(e) => setEventForm((p) => ({ ...p, startAt: e.target.value ? new Date(e.target.value).toISOString() : '' }))} />
              <input type="datetime-local" className="form-input" aria-label="End Date/Time (IST)" onChange={(e) => setEventForm((p) => ({ ...p, endAt: e.target.value ? new Date(e.target.value).toISOString() : '' }))} />
              <input type="text" className="form-input" placeholder="Venue" value={eventForm.venue} onChange={(e) => setEventForm((p) => ({ ...p, venue: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Coordinator" value={eventForm.coordinator} onChange={(e) => setEventForm((p) => ({ ...p, coordinator: e.target.value }))} />
              <input type="url" className="form-input" placeholder="Registration link" value={eventForm.registrationLink} onChange={(e) => setEventForm((p) => ({ ...p, registrationLink: e.target.value }))} />
              <textarea rows={2} className="form-textarea" placeholder="Description" value={eventForm.description} onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">{eventForm.id ? 'Update Event' : 'Add Event'}</button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Events ({events.length})</h2>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {events.map((evt) => (
                <div key={evt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.7rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)' }}>
                  <div>
                    <strong>{evt.title}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{classifyEventStatus(evt)} &bull; {evt.venue}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEventForm({ ...evt })}>Edit</button>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={async () => { if (!window.confirm(`Delete "${evt.title}"?`)) return; await deleteEventOnServer({ user: currentUser, id: evt.id }); await onRefreshState?.(); }}>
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
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Projects ({projects.length})</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({
                  user: currentUser,
                  kind: 'project',
                  payload: {
                    ...projectForm,
                    contributors: projectForm.contributors.split(',').map((s) => s.trim()).filter(Boolean),
                    technologies: projectForm.technologies.split(',').map((s) => s.trim()).filter(Boolean),
                  },
                });
                onToast?.('Project saved');
                setProjectForm({ title: '', program: 'BCA', status: 'In Progress', description: '', contributors: '', facultyMentor: '', technologies: '', repoUrl: '', demoUrl: '', published: true });
                await onRefreshState?.();
              }}
            >
              <input type="text" className="form-input" placeholder="Project title" value={projectForm.title} onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <select className="form-select" value={projectForm.program} onChange={(e) => setProjectForm((p) => ({ ...p, program: e.target.value }))}>
                  {PROGRAMS.map((prog) => <option key={prog} value={prog}>{prog}</option>)}
                </select>
                <select className="form-select" value={projectForm.status} onChange={(e) => setProjectForm((p) => ({ ...p, status: e.target.value }))}>
                  {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <input type="text" className="form-input" placeholder="Contributors (comma-separated)" value={projectForm.contributors} onChange={(e) => setProjectForm((p) => ({ ...p, contributors: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Technologies (comma-separated)" value={projectForm.technologies} onChange={(e) => setProjectForm((p) => ({ ...p, technologies: e.target.value }))} />
              <input type="url" className="form-input" placeholder="GitHub repository URL" value={projectForm.repoUrl} onChange={(e) => setProjectForm((p) => ({ ...p, repoUrl: e.target.value }))} />
              <textarea rows={2} className="form-textarea" placeholder="Description" value={projectForm.description} onChange={(e) => setProjectForm((p) => ({ ...p, description: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">Save Project</button>
            </form>
            {projects.map((p) => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.88rem' }}>{p.title} ({p.program})</span>
                <button type="button" className="btn btn--secondary btn--sm" onClick={async () => { await deleteCmsItemOnServer({ user: currentUser, kind: 'project', id: p.id }); await onRefreshState?.(); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              <Bell size={16} style={{ marginRight: '0.4rem', verticalAlign: '-2px' }} /> Announcements ({announcements.length})
            </h2>
            <form
              style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({ user: currentUser, kind: 'announcement', payload: annForm });
                onToast?.('Announcement published');
                setAnnForm({ tag: 'General', title: '', body: '', expiresAt: '', published: true });
                await onRefreshState?.();
              }}
            >
              <input type="text" className="form-input" placeholder="Title" value={annForm.title} onChange={(e) => setAnnForm((p) => ({ ...p, title: e.target.value }))} required />
              <textarea rows={2} className="form-textarea" placeholder="Message" value={annForm.body} onChange={(e) => setAnnForm((p) => ({ ...p, body: e.target.value }))} required />
              <button type="submit" className="btn btn--primary btn--sm">Publish Notice</button>
            </form>
            {announcements.map((a) => (
              <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '0.88rem' }}>{a.title}</span>
                <button type="button" className="btn btn--secondary btn--sm" onClick={async () => { await deleteCmsItemOnServer({ user: currentUser, kind: 'announcement', id: a.id }); await onRefreshState?.(); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'support' && (
        <section className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Contact &amp; Support Inquiries ({inquiries.length})</h2>
          {inquiries.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No support inquiries yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {inquiries.map((inq) => (
                <div key={inq.id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <strong>{inq.subject}</strong>
                    <span className="badge">{inq.category}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: '#67E8F9', marginBottom: '0.35rem' }}>
                    {inq.full_name} ({inq.email})
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'settings' && (
        <div className="grid-2">
          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>About InnoSphere Content</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({ user: currentUser, kind: 'setting', id: 'about', payload: aboutForm });
                onToast?.('About Us updated');
                await onRefreshState?.();
              }}
            >
              <textarea rows={2} className="form-textarea" placeholder="Our Vision" value={aboutForm.vision} onChange={(e) => setAboutForm((p) => ({ ...p, vision: e.target.value }))} />
              <textarea rows={2} className="form-textarea" placeholder="Our Mission" value={aboutForm.mission} onChange={(e) => setAboutForm((p) => ({ ...p, mission: e.target.value }))} />
              <textarea rows={2} className="form-textarea" placeholder="Research Culture" value={aboutForm.researchCulture} onChange={(e) => setAboutForm((p) => ({ ...p, researchCulture: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">Save About Content</button>
            </form>
          </section>

          <section className="card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>Official Contact Settings</h2>
            <form
              style={{ display: 'grid', gap: '0.65rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                await saveCmsItemOnServer({ user: currentUser, kind: 'setting', id: 'contact', payload: contactForm });
                onToast?.('Contact info updated');
                await onRefreshState?.();
              }}
            >
              <input type="email" className="form-input" placeholder="Official @gnuindia.org email" value={contactForm.email} onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Faculty Coordinator Contact" value={contactForm.facultyContact} onChange={(e) => setContactForm((p) => ({ ...p, facultyContact: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Research Submission Support note" value={contactForm.researchSupport} onChange={(e) => setContactForm((p) => ({ ...p, researchSupport: e.target.value }))} />
              <input type="text" className="form-input" placeholder="Membership Support note" value={contactForm.membershipSupport} onChange={(e) => setContactForm((p) => ({ ...p, membershipSupport: e.target.value }))} />
              <button type="submit" className="btn btn--primary btn--sm">Save Contact Info</button>
            </form>
          </section>
        </div>
      )}

      {tab === 'audit' && (
        <section className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Audit History ({auditLogs.length})</h2>
          {auditLogs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No audit events recorded yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              {auditLogs.map((log) => (
                <div key={log.id} style={{ padding: '0.55rem 0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span>[{log.actor_role}] {log.action} ({log.target_id})</span>
                  <span style={{ color: '#94A3B8' }}>{log.created_at}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
