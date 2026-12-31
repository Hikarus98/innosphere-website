import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, BookOpen, Compass, LayoutDashboard, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import innoLogo from '../assets/innosphere-logo.jpg';

export function Navbar({
  viewMode,
  onChangeViewMode,
  onNavigateSection,
  authSession,
  onOpenAuthModal,
  onOpenProfile,
  onLogout,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeNav, setActiveNav] = useState('universe');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0);

      if (viewMode === 'platform') {
        setActiveNav('dashboard');
        return;
      }
      const papersEl = document.getElementById('research-papers');
      if (papersEl && papersEl.getBoundingClientRect().top <= 160) {
        setActiveNav('papers');
      } else {
        setActiveNav('universe');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [viewMode]);

  const handleNav = (e, sectionId) => {
    e?.preventDefault?.();
    setMobileOpen(false);
    onNavigateSection?.(sectionId);
  };

  return (
    <>
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />

      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          <a
            href="#home"
            className="navbar__brand"
            aria-label="InnoSphere Home"
            onClick={(e) => handleNav(e, 'home')}
          >
            <img src={innoLogo} alt="InnoSphere Logo" className="brand-logo-img" />
            <span style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.04em' }}>InnoSphere</span>
          </a>

          <nav className="navbar__links" aria-label="Primary Navigation">
            <a
              href="#home"
              onClick={(e) => handleNav(e, 'home')}
              className={`navbar__link ${viewMode === 'universe' && activeNav === 'universe' ? 'navbar__link--active' : ''}`}
            >
              <Compass size={14} style={{ marginRight: '0.35rem', verticalAlign: '-2px' }} />
              Universe
            </a>
            <a
              href="#research-papers"
              onClick={(e) => handleNav(e, 'research-papers')}
              className={`navbar__link ${viewMode === 'universe' && activeNav === 'papers' ? 'navbar__link--active' : ''}`}
            >
              <BookOpen size={14} style={{ marginRight: '0.35rem', verticalAlign: '-2px' }} />
              Research Papers
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onChangeViewMode?.('platform');
              }}
              className={`navbar__link ${viewMode === 'platform' ? 'navbar__link--active' : ''}`}
              style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
            >
              <LayoutDashboard size={14} style={{ marginRight: '0.35rem', verticalAlign: '-2px' }} />
              Dashboard
            </button>
          </nav>

          <div className="navbar__actions">
            <a
              href="#join"
              className="btn btn--primary btn--sm"
              onClick={(e) => handleNav(e, 'join')}
            >
              Join InnoSphere <ArrowRight size={14} />
            </a>

            {authSession ? (
              <>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenProfile?.();
                  }}
                >
                  <User size={14} /> {authSession.label || 'Profile'}
                </button>
                {onLogout && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    aria-label="Sign out"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuthModal?.();
                }}
              >
                <LogIn size={14} /> Login
              </button>
            )}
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
            <a href="#home" className="mobile-menu__link" onClick={(e) => handleNav(e, 'home')}>
              Universe
            </a>
            <a
              href="#research-papers"
              className="mobile-menu__link"
              onClick={(e) => handleNav(e, 'research-papers')}
            >
              Research Papers
            </a>
            <button
              type="button"
              className="mobile-menu__link"
              style={{ textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
              onClick={() => {
                setMobileOpen(false);
                onChangeViewMode?.('platform');
              }}
            >
              Dashboard
            </button>
            <a href="#join" className="mobile-menu__link" onClick={(e) => handleNav(e, 'join')}>
              Join InnoSphere
            </a>
            {authSession ? (
              <>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenProfile?.();
                  }}
                >
                  <User size={14} /> {authSession.label || 'Profile'}
                </button>
                {onLogout && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuthModal?.();
                }}
              >
                <LogIn size={14} /> Login / Register
              </button>
            )}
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
