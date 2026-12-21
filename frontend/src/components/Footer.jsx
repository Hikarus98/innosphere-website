import innoLogo from '../assets/innosphere-logo.jpg';

export function Footer() {
  return (
    <footer className="footer" style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: '#03050C' }}>
      <div
        className="container"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          padding: '1.75rem 1.25rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <img src={innoLogo} alt="InnoSphere" className="brand-logo-img" />
          <div>
            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
              InnoSphere &bull; ResearchVerse
            </strong>
            <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>
              UICSA Research &amp; Development Club &bull; Guru Nanak University
            </div>
          </div>
        </div>

        <nav aria-label="Footer navigation" style={{ display: 'flex', gap: '1.15rem', flexWrap: 'wrap', fontSize: '0.84rem' }}>
          <a href="#home" style={{ color: '#94A3B8' }}>Universe</a>
          <a href="#join" style={{ color: '#94A3B8' }}>Join</a>
          <a href="#team" style={{ color: '#94A3B8' }}>Team</a>
          <a href="#research-papers" style={{ color: '#94A3B8' }}>Research Papers</a>
          <a href="#activities" style={{ color: '#94A3B8' }}>Events</a>
          <a href="#contact" style={{ color: '#94A3B8' }}>Contact</a>
        </nav>

        <div style={{ fontSize: '0.78rem', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
          &copy; {new Date().getFullYear()} UICSA InnoSphere
        </div>
      </div>
    </footer>
  );
}
