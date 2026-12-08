import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, Compass, LayoutDashboard, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { CLUB_INFO, NAV_LINKS } from '../data/siteData';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';

const UNIVERSE_LINKS = [
  { label: 'Universe', href: '#home' },
  { label: 'Past', href: '#past' },
  { label: 'Present', href: '#present' },
  { label: 'Future', href: '#future' },
  { label: 'Special', href: '#special-research' },
  ...NAV_LINKS.filter((l) => l.href !== '#home'),
];

export function Navbar({
  viewMode,
  onChangeViewMode,
  onNavigateSection,
  soundEnabled = true,
  onToggleSound,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('#home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const sectionIds = UNIVERSE_LINKS.map((link) => link.href.slice(1));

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
  }, [viewMode]);

  const handleLinkClick = (e, href) => {
    setMobileOpen(false);
    if (viewMode !== 'universe') {
      e.preventDefault();
      onNavigateSection?.(href.slice(1));
    }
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
          <a
            href="#home"
            className="navbar__brand"
            aria-label="ResearchVerse Home"
            onClick={(e) => handleLinkClick(e, '#home')}
          >
            <img
              src={innoLogo}
              alt="UICSA InnoSphere Logo"
              className="brand-logo-img"
            />
            <span>RESEARCHVERSE</span>
            <img
              src={gnuEmblem}
              alt="Guru Nanak University Emblem"
              className="university-emblem"
              style={{ width: '30px', height: '30px' }}
            />
          </a>

          <nav className="navbar__links" aria-label="Primary Navigation">
            {UNIVERSE_LINKS.slice(0, 7).map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`navbar__link ${
                  viewMode === 'universe' && activeSection === item.href
                    ? 'navbar__link--active'
                    : ''
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="navbar__actions">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound Effects On' : 'Sound Effects Muted'}
              onClick={onToggleSound}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              type="button"
              className={`btn btn--sm ${viewMode === 'platform' ? 'btn--primary' : 'btn--secondary'}`}
              onClick={() =>
                onChangeViewMode?.(viewMode === 'platform' ? 'universe' : 'platform')
              }
            >
              {viewMode === 'platform' ? (
                <>
                  <Compass size={15} /> 2.5D Universe
                </>
              ) : (
                <>
                  <LayoutDashboard size={15} /> Dashboard
                </>
              )}
            </button>
            <a
              href="#join"
              className="btn btn--primary btn--sm"
              onClick={(e) => handleLinkClick(e, '#join')}
            >
              Join {CLUB_INFO.name} <ArrowRight size={15} />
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
            <button
              type="button"
              className="btn btn--primary"
              style={{ marginBottom: '0.5rem' }}
              onClick={() => {
                setMobileOpen(false);
                onChangeViewMode?.(viewMode === 'platform' ? 'universe' : 'platform');
              }}
            >
              {viewMode === 'platform' ? 'Switch to 2.5D Universe' : 'Open ResearchVerse Dashboard'}
            </button>
            {UNIVERSE_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-menu__link"
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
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
