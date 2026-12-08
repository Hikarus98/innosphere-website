import { useEffect, useState } from 'react';
import { Menu, Orbit, X, ArrowRight } from 'lucide-react';
import { CLUB_INFO, NAV_LINKS } from '../data/siteData';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a href="#home" className="navbar__brand" aria-label={`${CLUB_INFO.name} Home`}>
          <span className="navbar__logo">
            <Orbit size={20} />
          </span>
          <span>{CLUB_INFO.name}</span>
        </a>

        <nav className="navbar__links" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="navbar__link">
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
  );
}
