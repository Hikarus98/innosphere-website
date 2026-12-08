export function SectionHeader({ eyebrow, title, subtitle, align = 'left' }) {
  return (
    <div className={`section-header ${align === 'center' ? 'section-header--center' : ''}`}>
      {eyebrow && <span className="section-header__eyebrow">{eyebrow}</span>}
      <h2 className="section-header__title">{title}</h2>
      {subtitle && <p className="section-header__subtitle">{subtitle}</p>}
    </div>
  );
}
