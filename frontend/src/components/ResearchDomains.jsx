import { ArrowRight, Atom, Bot, BriefcaseBusiness, Cpu, HeartPulse, Rocket, ShieldCheck, Sprout, Users } from 'lucide-react';
import { getResearchDomain, isPublishedResearch, matchesResearchDomain, RESEARCH_DOMAINS } from '../data/researchDomains';
import { ResearchPapersSection } from '../sections/ResearchPapersSection';
import { ProjectsSection } from '../sections/ProjectsSection';

const icons = { Bot, BriefcaseBusiness, Cpu, HeartPulse, Rocket, ShieldCheck, Sprout, Users };

export function ResearchDomainCards({ onOpenDomain }) {
  return (
    <section aria-label="Research domains" style={{ marginBottom: '2rem' }}>
      <h2 style={{ fontSize: '1.4rem', marginBottom: '.35rem' }}>Research Domains</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Choose a field that interests you. Beginners and interdisciplinary teams are welcome.</p>
      <div className="rv-domain-grid">
        {RESEARCH_DOMAINS.map((domain) => {
          const Icon = icons[domain.icon] || Atom;
          return (
            <article key={domain.id} className="card card--interactive rv-domain-card">
              <Icon aria-hidden="true" size={26} color={domain.color} />
              <h3>{domain.title}</h3>
              <p>{domain.description}</p>
              <button type="button" className="btn btn--ghost" onClick={() => onOpenDomain(domain.id)}
                aria-label={`Explore ${domain.title}`}>Explore domain <ArrowRight size={15} /></button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ResearchDomains({
  domainId, onOpenDomain, onSelectTab, onOpenTopics, onOpenCommunity,
  papers, projects, events, studentToken, loading, error, onPaperStatsUpdated,
}) {
  const domain = getResearchDomain(domainId);
  if (!domain) return <ResearchDomainCards onOpenDomain={onOpenDomain} />;
  const relatedPapers = papers.filter((p) => isPublishedResearch(p) && matchesResearchDomain(p, domain.id));
  const relatedProjects = projects.filter((p) => p.published !== false && matchesResearchDomain(p, domain.id));
  const relatedEvents = events.filter((event) => event.published !== false && !event.archived && event.title && !event.title.startsWith('[Event Placeholder]') && matchesResearchDomain(event, domain.id));
  return (
    <div>
      <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpenDomain(null)}>← All Research Domains</button>
      <div className="rv-hero-banner" style={{ marginTop: '1rem' }}>
        <div>
          <span className="badge">Research Domain</span>
          <h1 style={{ margin: '.6rem 0' }}>{domain.title}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{domain.description}</p>
        </div>
        <button className="btn btn--primary btn--sm" type="button" onClick={() => onSelectTab('submissions')}>Submit Research</button>
      </div>
      <section className="card" style={{ marginBottom: '1.4rem' }}>
        <h2 style={{ marginBottom: '.6rem' }}>Starter Project Ideas</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '.8rem' }}>Suggested starting points for student projects, not existing publications or assigned projects.</p>
        <ul style={{ paddingLeft: '1.25rem', display: 'grid', gap: '.55rem' }}>{domain.ideas.map((idea) => <li key={idea}>{idea}</li>)}</ul>
      </section>
      <section className="card" style={{ marginBottom: '1.4rem' }}>
        <h2 style={{ marginBottom: '.55rem' }}>Research Opportunities</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '.8rem' }}>Explore research questions, find collaborators or propose a paper through InnoSphere.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.65rem' }}>
          <button className="btn btn--secondary" type="button" onClick={() => onOpenTopics(domain.id)}>Explore research questions</button>
          <button className="btn btn--secondary" type="button" onClick={() => onOpenCommunity(domain.id)}>Find collaborators</button>
        </div>
        <h3 style={{ marginTop: '1rem', marginBottom: '.5rem' }}>Related events</h3>
        {relatedEvents.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No published matching events yet.</p> :
          <ul style={{ paddingLeft: '1.2rem' }}>{relatedEvents.map((event) => <li key={event.id}>{event.title} — {event.date || 'Date TBA'}</li>)}</ul>}
      </section>
      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>Related records are matched using their existing titles, descriptions and keywords. All records remain accessible in the original library.</p>
      <ResearchPapersSection key={domain.id + '-papers'} papers={relatedPapers} studentToken={studentToken} loading={loading} error={error} onPaperStatsUpdated={onPaperStatsUpdated} />
      <ProjectsSection key={domain.id + '-projects'} projects={relatedProjects} />
    </div>
  );
}
