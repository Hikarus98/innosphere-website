import { useState } from 'react';
import { ShieldCheck, UserCircle2 } from 'lucide-react';
import { TEAM_GROUPS } from '../data/siteData';
import { SectionHeader } from '../components/SectionHeader';

export function TeamSection({team}) {
  const groups=TEAM_GROUPS.map(group=>{
    const members=group.groupName==='Faculty Coordinators'?team?.faculty:group.groupName==='Student Leadership'?team?.studentLeadership:null;
    return members?.length?{...group,members:[...members].sort((a,b)=>a.displayOrder-b.displayOrder||a.name.localeCompare(b.name))}:group;
  });
  const [selectedGroup, setSelectedGroup] = useState('All Roles');
  const groupNames = ['All Roles', ...groups.map((g) => g.groupName)];

  const visibleGroups =
    selectedGroup === 'All Roles'
      ? groups
      : groups.filter((g) => g.groupName === selectedGroup);

  return (
    <section id="team" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Our Team"
          title="Leadership &amp; Interdisciplinary Structure"
          subtitle="Editable role directory for faculty coordinators, student leadership, domain leads, and general members. Filter by group below."
        />

        <div className="filter-tabs" role="tablist" aria-label="Filter team roles">
          {groupNames.map((name) => (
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

        {visibleGroups.map((group) => (
          <div key={group.groupName} className="team-group">
            <h3 className="team-group__title">
              <ShieldCheck size={19} color="#38bdf8" aria-hidden="true" />
              <span>{group.groupName}</span>
            </h3>

            <div className="grid-3">
              {group.members.map((member, index) => (
                <article key={`${group.groupName}-${member.role}-${index}`} className="card card--interactive">
                  <div className="team-avatar">
                    {member.imageUrl ? <img src={member.imageUrl} alt={member.name} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'50%'}}/> : <UserCircle2 size={28} aria-hidden="true" />}
                  </div>
                  <span className="badge badge--placeholder" style={{ marginBottom: '0.65rem' }}>
                    {member.role}
                  </span>
                  <h4 style={{ fontSize: '1.08rem', marginBottom: '0.25rem' }}>{member.name}</h4>
                  <p style={{ color: 'var(--accent-cyan)', fontSize: '0.86rem', marginBottom: '0.45rem' }}>
                    {member.department}
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{member.note}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
