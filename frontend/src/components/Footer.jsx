import { Orbit } from 'lucide-react';
import { CLUB_INFO, CONTACT_INFO, NAV_LINKS } from '../data/siteData';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <a href="#home" className="navbar__brand">
              <span className="navbar__logo">
                <Orbit size={19} />
              </span>
              <span>{CLUB_INFO.name}</span>
            </a>
            <p className="footer__desc">
              {CLUB_INFO.tagline} {CLUB_INFO.supportingText} An interdisciplinary college club
              welcoming students from all departments.
            </p>
          </div>

          <div>
            <h3 className="footer__heading">Navigation</h3>
            <ul className="footer__list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="footer__link">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#join" className="footer__link">
                  Join InnoSphere
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Club Channels</h3>
            <ul className="footer__list">
              <li className="footer__link">{CONTACT_INFO.email}</li>
              <li className="footer__link">{CONTACT_INFO.location}</li>
              {CONTACT_INFO.socials.map((social) => (
                <li key={social.label}>
                  <a href={social.href} className="footer__link">
                    {social.label}: {social.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>
            &copy; {CURRENT_YEAR} {CLUB_INFO.copyrightHolder}. Official Campus Organization Website.
          </span>
          <span>Built with React &amp; Vite — Ready for backend integration.</span>
        </div>
      </div>
    </footer>
  );
}
