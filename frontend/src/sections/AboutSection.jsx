import { Compass, Eye, GraduationCap, Lightbulb, Target, Users } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';

const PILLARS = [
  {
    icon: Eye,
    title: 'Our Vision',
    key: 'vision',
    fallback:
      'To establish UICSA as a thriving hub of student-led inquiry, peer-reviewed scholarship, and applied technological innovation at Guru Nanak University.',
  },
  {
    icon: Target,
    title: 'Our Mission',
    key: 'mission',
    fallback:
      'To mentor BCA, MCA, and BSc students through structured research methodologies, collaborative prototyping, and academic publishing.',
  },
  {
    icon: Compass,
    title: 'Research Culture',
    key: 'researchCulture',
    fallback:
      'Rigorous problem formulation, literature synthesis, ethical experimentation, and open knowledge sharing across academic cohorts.',
  },
  {
    icon: Lightbulb,
    title: 'Student Innovation',
    key: 'studentInnovation',
    fallback:
      'Transforming classroom concepts into working software systems, security tools, and interdisciplinary prototypes.',
  },
  {
    icon: GraduationCap,
    title: 'Faculty Mentorship',
    key: 'facultyMentorship',
    fallback:
      'Direct guidance from UICSA faculty coordinators and subject experts to elevate student papers to publication quality.',
  },
  {
    icon: Users,
    title: 'Collaborative Learning',
    key: 'collaborativeLearning',
    fallback:
      'Peer paper reviews, technical workshops, and cross-program teams uniting undergraduate and postgraduate scholars.',
  },
];

export function AboutSection({ aboutSettings = {} }) {
  return (
    <section id="about" className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="UICSA • Guru Nanak University"
          title="About InnoSphere"
          subtitle="The Research &amp; Development Club of the University Institute of Computer Science and Applications (UICSA), Guru Nanak University."
        />

        <div className="grid-3">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.key} className="card">
                <div className="icon-box" style={{ marginBottom: '0.85rem' }}>
                  <Icon size={20} color="#67E8F9" />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.45rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.65 }}>
                  {aboutSettings?.[item.key] || item.fallback}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
