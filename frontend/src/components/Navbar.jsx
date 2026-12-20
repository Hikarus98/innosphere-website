import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, Compass, LayoutDashboard, LogIn, LogOut, Menu, UserCheck, X } from 'lucide-react';
import { CLUB_INFO } from '../data/siteData';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';

export function Navbar({
  viewMode,
  onChangeViewMode,
  onNavigateSection,
  studentSession,
  onOpenStudentAuth,
  onSignOutStudent,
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

  const handleLinkClick = (e, sectionId) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateSection?.(sectionId);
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
            onClick={(e) => handleLinkClick(e, 'home')}
          >
            <img src={innoLogo} alt="UICSA InnoSphere Logo" className="brand-logo-img" />
            <span>RESEARCHVERSE</span>
            <img
              src={gnuEmblem}
              alt="Guru Nanak University Emblem"
              className="university-emblem"
              style={{ width: '30px', height: '30px' }}
            />
          </a>

          <nav className="navbar__links" aria-label="Primary Navigation">
            <a
              href="#home"
              onClick={(e) => handleLinkClick(e, 'home')}
              className={`navbar__link ${viewMode === 'universe' && activeNav === 'universe' ? 'navbar__link--active' : ''}`}
            >
              <Compass size={14} style={{ marginRight: '0.35rem', verticalAlign: '-2px' }} />
              Universe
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
            <a
              href="#research-papers"
              onClick={(e) => handleLinkClick(e, 'research-papers')}
              className={`navbar__link ${viewMode === 'universe' && activeNav === 'papers' ? 'navbar__link--active' : ''}`}
            >
              Research Papers
            </a>
          </nav>

          <div className="navbar__actions">
            {studentSession ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span
                  className="badge"
                  title={studentSession.user.email}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <UserCheck size={13} />
                  {studentSession.user.email.split('@')[0]}
                </span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={onSignOutStudent}
                  aria-label="Sign out student account"
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onOpenStudentAuth}
              >
                <LogIn size={14} /> Student Sign-In
              </button>
            )}

            <a
              href="#join"
              className="btn btn--primary btn--sm"
              onClick={(e) => handleLinkClick(e, 'join')}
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
            <a href="#home" className="mobile-menu__link" onClick={(e) => handleLinkClick(e, 'home')}>
              Universe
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
            <a
              href="#research-papers"
              className="mobile-menu__link"
              onClick={(e) => handleLinkClick(e, 'research-papers')}
            >
              Research Papers
            </a>
            <a href="#join" className="mobile-menu__link" onClick={(e) => handleLinkClick(e, 'join')}>
              Join {CLUB_INFO.name}
            </a>
            {studentSession ? (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOutStudent?.();
                }}
              >
                Sign Out ({studentSession.user.email})
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenStudentAuth?.();
                }}
              >
                <LogIn size={14} /> Student Sign-In (@gnuindia.org)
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
