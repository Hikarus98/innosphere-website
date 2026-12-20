import { useState } from 'react';
import { ShieldCheck, UserCircle2, Users } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';

const HIERARCHY_GROUPS = ['All Roles', 'Faculty', 'Student Leadership'];

export function TeamSection({ team = { faculty: [], studentLeadership: [] } }) {
  const [selectedGroup, setSelectedGroup] = useState('All Roles');

  const faculty = Array.isArray(team?.faculty) ? team.faculty : [];
  const studentLeadership = Array.isArray(team?.studentLeadership) ? team.studentLeadership : [];
  const totalCount = faculty.length + studentLeadership.length;

  const groupsToShow = [
    selectedGroup === 'All Roles' || selectedGroup === 'Faculty'
      ? { title: 'Faculty', members: faculty }
      : null,
    selectedGroup === 'All Roles' || selectedGroup === 'Student Leadership'
      ? { title: 'Student Leadership', members: studentLeadership }
      : null,
  ].filter((g) => g && g.members.length > 0);

  return (
    <section id="team" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Our Team"
          title="Faculty &amp; Student Leadership"
          subtitle="Structured academic mentorship (HOD, Faculty Coordinator) and student leadership driving InnoSphere."
        />

        <div className="filter-tabs" role="tablist" aria-label="Filter team roles">
          {HIERARCHY_GROUPS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={selectedGroup === name}
              className={`filter-tab ${selectedGroup === name ? 'filter-tab--active' : ''}`}
              onClick={() => setSelectedGroup(name)}
            >
              {name}
            </button>
          ))}
        </div>

        {totalCount === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
            <Users size={30} color="#38bdf8" style={{ margin: '0 auto 0.65rem' }} />
            <h3 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>Leadership Directory</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Faculty (HOD, Faculty Coordinator) and Student Leadership profiles will appear here once
              added in the Admin Panel.
            </p>
          </div>
        ) : (
          groupsToShow.map((group) => (
            <div key={group.title} className="team-group">
              <h3 className="team-group__title">
                <ShieldCheck size={19} color="#38bdf8" aria-hidden="true" />
                <span>{group.title}</span>
              </h3>

              <div className="grid-3">
                {group.members.map((member) => (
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
                    <span className="badge" style={{ marginBottom: '0.65rem' }}>
                      {member.role}
                    </span>
                    <h4 style={{ fontSize: '1.08rem', marginBottom: '0.25rem' }}>{member.name}</h4>
                    {member.department && (
                      <p style={{ color: 'var(--accent-cyan)', fontSize: '0.86rem', marginBottom: '0.45rem' }}>
                        {member.department}
                      </p>
                    )}
                    {member.note && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{member.note}</p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
