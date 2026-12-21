import { ExternalLink, Mail, ShieldCheck, UserCircle2 } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import hodPhoto from '../assets/faculty-hod-krishna-kumar.jpg';
import coordinatorPhoto from '../assets/faculty-coordinator-gopaldas-madhu.jpg';

const FACULTY_LEADERSHIP = [
  {
    id: 'faculty-hod',
    name: 'Dr. N. Krishna Kumar',
    designation: 'Associate Professor & HOD, UICSA',
    qualification: '',
    institution: 'Guru Nanak University',
    photo: hodPhoto,
    objectPosition: 'center top',
  },
  {
    id: 'faculty-coordinator',
    name: 'Mr. Gopaldas Madhu',
    designation: 'Assistant Professor & Faculty Coordinator, UICSA',
    qualification: 'MCA, B.Ed, PGDE, NET, (Ph.D)',
    institution: 'Guru Nanak University',
    photo: coordinatorPhoto,
    objectPosition: 'center top',
  },
];

const STUDENT_PLACEHOLDER_ROLES = [
  { id: 'slot-president', role: 'President' },
  { id: 'slot-vp', role: 'Vice President' },
  { id: 'slot-secretary', role: 'Secretary' },
  { id: 'slot-treasurer', role: 'Treasurer' },
  { id: 'slot-research', role: 'Research Coordinator' },
];

export function TeamSection({ team = { faculty: [], studentLeadership: [] } }) {
  const dbStudents = Array.isArray(team?.studentLeadership) ? team.studentLeadership : [];
  const studentCards =
    dbStudents.length > 0
      ? dbStudents
      : STUDENT_PLACEHOLDER_ROLES.map((slot) => ({
          id: slot.id,
          role: slot.role,
          name: `${slot.role} (Open Position)`,
          department: 'UICSA • BCA / MCA / BSc',
          academicYear: 'Editable via Admin Panel',
          imageUrl: '',
          isPlaceholder: true,
        }));

  return (
    <section id="team" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Leadership"
          title="Our Team"
          subtitle="The people driving research and innovation at UICSA."
        />

        {/* A. FACULTY LEADERSHIP */}
        <div className="team-group" style={{ marginBottom: '3rem' }}>
          <h3 className="team-group__title">
            <ShieldCheck size={19} color="#67E8F9" aria-hidden="true" />
            <span>Faculty Leadership</span>
          </h3>

          <div className="grid-2">
            {FACULTY_LEADERSHIP.map((faculty) => (
              <article
                key={faculty.id}
                className="card card--interactive"
                style={{
                  display: 'flex',
                  gap: '1.25rem',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    width: '108px',
                    height: '128px',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    border: '1px solid rgba(103, 232, 249, 0.28)',
                    background: '#080D1B',
                  }}
                >
                  <img
                    src={faculty.photo}
                    alt={`${faculty.name} — ${faculty.designation}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: faculty.objectPosition,
                      display: 'block',
                    }}
                  />
                </div>

                <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                  <span className="badge" style={{ marginBottom: '0.5rem' }}>
                    {faculty.designation}
                  </span>
                  <h4 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', color: '#F8FAFC' }}>
                    {faculty.name}
                  </h4>
                  {faculty.qualification && (
                    <p
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.78rem',
                        color: '#67E8F9',
                        marginBottom: '0.3rem',
                      }}
                    >
                      {faculty.qualification}
                    </p>
                  )}
                  <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>{faculty.institution}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* B. STUDENT LEADERSHIP */}
        <div className="team-group">
          <h3 className="team-group__title">
            <ShieldCheck size={19} color="#A78BFA" aria-hidden="true" />
            <span>Student Leadership</span>
          </h3>

          <div className="grid-3">
            {studentCards.map((member) => (
              <article key={member.id} className="card card--interactive">
                <div className="team-avatar">
                  {member.imageUrl ? (
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                    />
                  ) : (
                    <UserCircle2 size={28} aria-hidden="true" />
                  )}
                </div>

                <span className="badge" style={{ marginBottom: '0.6rem' }}>
                  {member.role}
                </span>
                <h4 style={{ fontSize: '1.08rem', marginBottom: '0.25rem' }}>{member.name}</h4>
                <p style={{ color: '#67E8F9', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                  {member.program || member.department || 'UICSA'}
                  {member.academicYear ? ` • ${member.academicYear}` : ''}
                </p>
                {member.note && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginBottom: '0.6rem' }}>
                    {member.note}
                  </p>
                )}
                {(member.linkedinUrl || member.email) && (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                    {member.linkedinUrl && (
                      <a
                        href={member.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tag"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        <ExternalLink size={12} /> LinkedIn
                      </a>
                    )}
                    {member.email && (
                      <a
                        href={`mailto:${member.email}`}
                        className="tag"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      >
                        <Mail size={12} /> Email
                      </a>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
