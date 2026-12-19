import {
  ArrowRight,
  Bell,
  Bookmark,
  Calendar,
  Compass,
  FilePlus2,
  FolderKanban,
  Heart,
  LayoutDashboard,
  Library,
  MessageSquare,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { CLUB_INFO } from '../data/siteData';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'topics', label: 'Research Topics', icon: Compass },
  { id: 'feed', label: 'Research Library', icon: Library },
  { id: 'submissions', label: 'My Submissions', icon: FolderKanban },
  { id: 'community', label: 'Community', icon: MessageSquare },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function ResearchDashboard({
  activeTab,
  onSelectTab,
  currentUser,
  onToggleRole,
  backendConnected,
  topics,
  feedItems,
  events,
  submissions,
  discussions,
  globalSearch,
  onGlobalSearchChange,
  onJumpToEra,
  onToggleLike,
  onToggleBookmark,
  onShareItem,
  onOpenSubmitModal,
  children,
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const visibleSidebar =
    currentUser.role === 'admin'
      ? [...SIDEBAR_ITEMS, { id: 'admin', label: 'Admin Panel', icon: ShieldCheck }]
      : SIDEBAR_ITEMS;

  return (
    <div className="rv-workspace">
      <aside className="rv-sidebar" aria-label="ResearchVerse Workspace Navigation">
        <div className="rv-sidebar__group-label">ResearchVerse</div>
        {visibleSidebar.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`rv-sidebar__item ${activeTab === item.id ? 'rv-sidebar__item--active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="rv-sidebar__group-label">2.5D Museum</div>
        <button
          type="button"
          className="rv-sidebar__item"
          onClick={() => onJumpToEra('home')}
        >
          <Sparkles size={17} />
          <span>Return to 3D Universe</span>
        </button>
      </aside>

      <div className="rv-main">
        {/* Top Navigation */}
        <div className="rv-topbar">
          <div className="search-bar" style={{ maxWidth: '380px', flex: '1 1 260px' }}>
            <Search size={16} className="search-bar__icon" aria-hidden="true" />
            <input
              type="search"
              className="search-bar__input"
              placeholder="Search research, topics or members..."
              aria-label="Search research, topics or members"
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
            />
          </div>

          <div className="rv-topbar__actions">
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={onToggleRole}
              title={currentUser.role === 'admin' ? 'Sign out of administrator session' : 'Sign in as an administrator'}
            >
              {currentUser.role === 'admin' ? 'Admin · Sign out' : 'Admin login'}
            </button>

            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                aria-label="Notifications"
                onClick={() => setShowNotifications((prev) => !prev)}
              >
                <Bell size={16} />
              </button>
              {showNotifications && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 0.5rem)',
                    width: '280px',
                    zIndex: 30,
                    padding: '1rem',
                  }}
                >
                  <strong style={{ fontSize: '0.88rem', display: 'block', marginBottom: '0.4rem' }}>
                    Notifications
                  </strong>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    No live backend notifications yet. Activity updates will appear here once
                    connected to your server.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              className="rv-avatar-btn"
              onClick={() => onSelectTab('profile')}
            >
              <span className="rv-avatar-circle">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </span>
              <span>{currentUser.name}</span>
            </button>
          </div>
        </div>

        {activeTab === 'dashboard' ? (
          <>
            {/* Hero Banner */}
            <div className="rv-hero-banner">
              <div style={{ maxWidth: '620px' }}>
                <span className="badge" style={{ marginBottom: '0.75rem' }}>
                  {CLUB_INFO.name} &bull; ResearchVerse Platform
                </span>
                <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginBottom: '0.55rem' }}>
                  Explore the Past. Understand the Present. Invent the Future.
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
                  Discover interdisciplinary topics, collaborate on student research, and submit
                  publications or prototypes.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onOpenSubmitModal('Research Paper')}
                >
                  <FilePlus2 size={15} /> Submit Research
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => onSelectTab('topics')}
                >
                  Explore Topics
                </button>
              </div>
            </div>

            {/* Three Exploration Environments */}
            <div className="rv-env-grid">
              {[
                {
                  id: 'past',
                  title: '01. The Past',
                  subtitle: 'Discover the Origins',
                  desc: 'Historical discoveries, classical knowledge & foundational research.',
                  accent: '#fbbf24',
                },
                {
                  id: 'present',
                  title: '02. The Present',
                  subtitle: "Understand Today's World",
                  desc: 'Modern AI, engineering labs, contemporary scientific breakthroughs.',
                  accent: '#38bdf8',
                },
                {
                  id: 'future',
                  title: '03. The Future',
                  subtitle: "Imagine What's Next",
                  desc: 'Speculative research, space-inspired systems & frontier prototypes.',
                  accent: '#c084fc',
                },
              ].map((env) => (
                <article key={env.id} className="card card--interactive">
                  <span
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: env.accent,
                      textTransform: 'uppercase',
                    }}
                  >
                    {env.title}
                  </span>
                  <h2 style={{ fontSize: '1.18rem', margin: '0.4rem 0' }}>{env.subtitle}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    {env.desc}
                  </p>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => onJumpToEra(env.id)}
                  >
                    Enter 2.5D Environment <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>

            {/* Platform Analytics (Honest empty/session state — no invented numbers) */}
            <div className="rv-stat-grid" aria-label="Platform Statistics">
              <div className="rv-stat-card">
                <div className="rv-stat-card__label">Cataloged Topics</div>
                <div className="rv-stat-card__value">{topics.length}</div>
              </div>
              <div className="rv-stat-card">
                <div className="rv-stat-card__label">Research Feed Entries</div>
                <div className="rv-stat-card__value">{feedItems.length}</div>
              </div>
              <div className="rv-stat-card">
                <div className="rv-stat-card__label">Your Submissions</div>
                <div className="rv-stat-card__value">{submissions.length}</div>
              </div>
              <div className="rv-stat-card">
                <div className="rv-stat-card__label">Backend Analytics</div>
                <div className="rv-stat-card__value" style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
                  {backendConnected ? 'Connected' : 'Offline'}
                </div>
              </div>
            </div>

            <div className="rv-two-col">
              {/* Trending / Featured Research */}
              <section aria-label="Featured Research">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2 style={{ fontSize: '1.25rem' }}>Featured Research &amp; Slots</h2>
                  <button type="button" className="btn btn--ghost" onClick={() => onSelectTab('feed')}>
                    View All <ArrowRight size={14} />
                  </button>
                </div>

                <div style={{ display: 'grid', gap: '1rem' }}>
                  {feedItems.slice(0, 3).map((item) => (
                    <article key={item.id} className="card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span className="badge">{item.type}</span>
                        <span className="badge badge--placeholder">{item.era}</span>
                      </div>
                      <h3 style={{ fontSize: '1.04rem', marginBottom: '0.45rem' }}>{item.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '0.9rem' }}>
                        {item.abstract}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onToggleLike(item.id)}
                        >
                          <Heart size={14} /> {item.likes}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onSelectTab('feed')}
                        >
                          <MessageSquare size={14} /> {item.comments.length}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onToggleBookmark(item.id)}
                        >
                          <Bookmark size={14} /> {item.bookmarks}
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onShareItem(item)}
                        >
                          <Share2 size={14} /> Share
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Quick Actions & Upcoming Events */}
              <div style={{ display: 'grid', gap: '1.5rem', alignContent: 'start' }}>
                <section className="card">
                  <h2 style={{ fontSize: '1.12rem', marginBottom: '0.9rem' }}>Quick Actions</h2>
                  <div style={{ display: 'grid', gap: '0.6rem' }}>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onOpenSubmitModal('Research Paper')}
                    >
                      Submit Research Paper
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onOpenSubmitModal('Student Project')}
                    >
                      Submit Student Project
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onSelectTab('community')}
                    >
                      Join Discussion
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => onSelectTab('topics')}
                    >
                      Explore Topics
                    </button>
                  </div>
                </section>

                <section className="card">
                  <h2 style={{ fontSize: '1.12rem', marginBottom: '0.9rem' }}>Upcoming Events</h2>
                  {events.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                      No upcoming events scheduled yet.
                    </p>
                  ) : (
                    <div style={{ display: 'grid', gap: '0.85rem' }}>
                      {events.map((evt) => (
                        <div
                          key={evt.id}
                          style={{
                            paddingBottom: '0.75rem',
                            borderBottom: '1px solid var(--border-subtle)',
                          }}
                        >
                          <strong style={{ fontSize: '0.92rem', display: 'block' }}>{evt.title}</strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)' }}>
                            {evt.date} &bull; {evt.venue}
                          </span>
                          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {evt.details}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
