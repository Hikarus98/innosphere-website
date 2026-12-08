import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, Menu, X } from 'lucide-react';
import { CLUB_INFO, NAV_LINKS } from '../data/siteData';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('#home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.href.slice(1));

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);

      let current = '#home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) {
          current = `#${id}`;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <div
        className="scroll-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a href="#home" className="navbar__brand" aria-label={`${CLUB_INFO.name} Home`}>
            <img
              src={innoLogo}
              alt="UICSA InnoSphere Logo"
              className="brand-logo-img"
            />
            <span>{CLUB_INFO.name}</span>
            <img
              src={gnuEmblem}
              alt="Guru Nanak University Emblem"
              className="university-emblem"
              style={{ width: '30px', height: '30px' }}
            />
          </a>

          <nav className="navbar__links" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`navbar__link ${activeSection === item.href ? 'navbar__link--active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="navbar__actions">
            <a href="#join" className="btn btn--primary btn--sm">
              Join Us <ArrowRight size={15} />
            </a>
          </div>

          <button
            type="button"
            className="navbar__toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileOpen && (
          <nav className="mobile-menu" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-menu__link"
                onClick={handleLinkClick}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#join"
              className="btn btn--primary"
              style={{ marginTop: '0.5rem' }}
              onClick={handleLinkClick}
            >
              Join Us <ArrowRight size={16} />
            </a>
          </nav>
        )}
      </header>

      {scrolled && (
        <button
          type="button"
          className="back-to-top"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={18} />
        </button>
      )}
    </>
  );
}
