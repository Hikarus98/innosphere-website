import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { UniverseCorridor } from './components/UniverseCorridor';
import { ResearchDashboard } from './components/ResearchDashboard';
import { TopicsExplorer } from './components/TopicsExplorer';
import { ResearchFeed } from './components/ResearchFeed';
import { CommunityHub } from './components/CommunityHub';
import { ProfileView, SubmissionsView } from './components/ProfileAndSubmissions';
import { AdminPanel } from './components/AdminPanel';
import { StudentAuthModal } from './components/StudentAuthModal';
import { ResearchPapersSection } from './sections/ResearchPapersSection';
import { JoinSection } from './sections/JoinSection';
import { TeamSection } from './sections/TeamSection';
import { ActivitiesSection } from './sections/ActivitiesSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { AboutSection } from './sections/AboutSection';
import { ContactSection } from './sections/ContactSection';
import {
  INITIAL_DISCUSSIONS,
  INITIAL_EVENTS,
  INITIAL_FEED_ITEMS,
  INITIAL_QUESTIONS,
  INITIAL_TOPICS,
} from './data/researchData';
import {
  addDiscussionReplyOnServer,
  addFeedCommentOnServer,
  addQuestionContributionOnServer,
  createDiscussionOnServer,
  fetchBackendState,
  fetchResearchPapers,
  getAdminSession,
  loadPersistedState,
  loginAdmin,
  logoutAdmin,
  savePersistedState,
  toggleFeedBookmarkOnServer,
  toggleFeedLikeOnServer,
} from './services/researchService';
import {
  fetchStudentRecords,
  getStudentSession,
  onStudentAuthChange,
  signOutStudent,
} from './services/studentAuthService';

const UniverseCanvas = lazy(() =>
  import('./universe/UniverseCanvas').then((m) => ({ default: m.UniverseCanvas }))
);

const DEFAULT_USER = {
  name: 'Student Researcher',
  department: 'BSc IDF',
  interests: 'AI & Emerging Technologies, Research & Publications',
  skills: 'Python, React, Literature Review',
  role: 'member',
};

export default function App() {
  const persisted = loadPersistedState();

  const [selectedDomain, setSelectedDomain] = useState('');
  const [viewMode, setViewMode] = useState('universe');
  const [platformTab, setPlatformTab] = useState('dashboard');
  const [topicEraFilter, setTopicEraFilter] = useState('All');
  const [globalSearch, setGlobalSearch] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  const [studentSession, setStudentSession] = useState(null);
  const [studentRecords, setStudentRecords] = useState(null);
  const [showStudentAuth, setShowStudentAuth] = useState(false);

  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = persisted?.currentUser;
    return saved ? { ...DEFAULT_USER, ...saved, role: 'member' } : DEFAULT_USER;
  });
  const [topics, setTopics] = useState(persisted?.topics || INITIAL_TOPICS);
  const [questions, setQuestions] = useState(persisted?.questions || INITIAL_QUESTIONS);
  const [feedItems, setFeedItems] = useState(persisted?.feedItems || INITIAL_FEED_ITEMS);
  const [discussions, setDiscussions] = useState(persisted?.discussions || INITIAL_DISCUSSIONS);
  const [events, setEvents] = useState(persisted?.events || INITIAL_EVENTS);
  const [submissions, setSubmissions] = useState(persisted?.submissions || []);
  const [researchPapers, setResearchPapers] = useState([]);
  const [papersLoading, setPapersLoading] = useState(true);
  const [papersError, setPapersError] = useState('');
  const [team, setTeam] = useState({ faculty: [], studentLeadership: [] });
  const [projects, setProjects] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const [backendConnected, setBackendConnected] = useState(false);

  const corridorRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3000);
  }, []);

  const refreshState = useCallback(async (token = '') => {
    const [data, papers] = await Promise.all([
      fetchBackendState(token),
      fetchResearchPapers(token).catch((err) => {
        setPapersError(err.message || 'Failed to load research papers.');
        return null;
      }),
    ]);

    if (data?.ok) {
      setBackendConnected(true);
      if (data.submissions) setSubmissions(data.submissions);
      if (data.topics?.length) setTopics(data.topics);
      if (data.questions?.length) setQuestions(data.questions);
      if (data.feedItems?.length) setFeedItems(data.feedItems);
      if (data.discussions?.length) setDiscussions(data.discussions);
      if (data.events) setEvents(data.events);
      if (data.team) setTeam(data.team);
      if (data.projects) setProjects(data.projects);
      if (data.announcements) setAnnouncements(data.announcements);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
    }
    if (Array.isArray(papers)) {
      setResearchPapers(papers);
      setPapersError('');
    }
    setPapersLoading(false);
  }, []);

  useEffect(() => {
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path.includes('special-research') || hash === '#special-research') {
      window.history.replaceState(null, '', '/#research-papers');
      window.setTimeout(() => {
        document.getElementById('research-papers')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getStudentSession().then((session) => {
      if (!active) return;
      setStudentSession(session);
      if (session?.accessToken) {
        fetchStudentRecords(session.accessToken)
          .then((res) => active && setStudentRecords(res.records))
          .catch(() => {});
      }
      refreshState(session?.accessToken || '');
    });

    const unsubStudent = onStudentAuthChange((session) => {
      setStudentSession(session);
      if (session?.accessToken) {
        setCurrentUser((prev) => ({
          ...prev,
          name: session.user.fullName || session.user.email.split('@')[0],
          email: session.user.email,
        }));
        fetchStudentRecords(session.accessToken)
          .then((res) => setStudentRecords(res.records))
          .catch(() => {});
        refreshState(session.accessToken);
      } else {
        setStudentRecords(null);
      }
    });

    getAdminSession().then((session) => {
      if (active && session?.authenticated) {
        setCurrentUser((prev) => ({ ...prev, role: 'admin' }));
        refreshState();
      }
    });

    return () => {
      active = false;
      unsubStudent();
    };
  }, [refreshState]);

  useEffect(() => {
    savePersistedState({
      currentUser: { ...currentUser, role: 'member' },
      topics,
      questions,
      feedItems,
      discussions,
      events,
      submissions,
    });
  }, [currentUser, topics, questions, feedItems, discussions, events, submissions]);

  const navigateToUniverseSection = (sectionId) => {
    setViewMode('universe');
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleExploreEra = (era) => {
    setTopicEraFilter(era);
    setPlatformTab('topics');
    setViewMode('platform');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleRole = async () => {
    if (currentUser.role === 'admin') {
      await logoutAdmin();
      setCurrentUser((prev) => ({ ...prev, role: 'member' }));
      if (platformTab === 'admin') setPlatformTab('dashboard');
      showToast('Signed out of administrator session');
    } else {
      setLoginError('');
      setAdminLoginOpen(true);
    }
  };

  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      await loginAdmin(adminEmail, adminPassword);
      const session = await getAdminSession();
      if (!session?.authenticated) {
        throw new Error('Login session was not confirmed. Please try again.');
      }
      setCurrentUser((prev) => ({ ...prev, role: 'admin' }));
      setAdminLoginOpen(false);
      setAdminPassword('');
      showToast('Administrator session verified');
      await refreshState(studentSession?.accessToken || '');
    } catch (err) {
      setLoginError(err.message || 'Invalid administrator credentials.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleToggleLike = async (id) => {
    setFeedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, likes: item.likes + 1 } : item))
    );
    await toggleFeedLikeOnServer(id);
  };

  const handleToggleBookmark = async (id) => {
    setFeedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bookmarks: item.bookmarks + 1 } : item))
    );
    showToast('Saved to bookmarks');
    await toggleFeedBookmarkOnServer(id);
  };

  const handleAddFeedComment = async (id, text) => {
    setFeedItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, comments: [...item.comments, { author: currentUser.name, text }] }
          : item
      )
    );
    await addFeedCommentOnServer({ id, author: currentUser.name, text });
  };

  const handleShareItem = async (item) => {
    const shareText = `${item.title} — ResearchVerse`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: shareText, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} (${window.location.href})`);
        showToast('Link copied to clipboard');
      }
    } catch {
      showToast('Ready to share');
    }
  };

  const handleAddQuestionContribution = async (questionId, text) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? { ...q, contributions: [...q.contributions, { author: currentUser.name, text }] }
          : q
      )
    );
    await addQuestionContributionOnServer({ questionId, author: currentUser.name, text });
  };

  const handleCreateDiscussion = async (payload) => {
    const serverThread = await createDiscussionOnServer({
      ...payload,
      author: currentUser.name,
    });
    const newThread = serverThread || {
      id: `disc-${Date.now()}`,
      ...payload,
      author: currentUser.name,
      createdAt: new Date().toISOString().slice(0, 10),
      replies: [],
    };
    setDiscussions((prev) => [newThread, ...prev]);
    showToast('Discussion thread published');
  };

  const handleAddDiscussionReply = async (threadId, text) => {
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === threadId
          ? { ...d, replies: [...d.replies, { author: currentUser.name, text }] }
          : d
      )
    );
    await addDiscussionReplyOnServer({ threadId, author: currentUser.name, text });
  };

  return (
    <>
      {viewMode === 'universe' && (
        <Suspense fallback={<div className="universe-fallback-bg" aria-hidden="true" />}>
          <UniverseCanvas corridorRef={corridorRef} onProgressChange={setScrollProgress} />
        </Suspense>
      )}

      <div className="universe-shell">
        <Navbar
          viewMode={viewMode}
          studentSession={studentSession}
          onOpenStudentAuth={() => setShowStudentAuth(true)}
          onSignOutStudent={async () => {
            await signOutStudent();
            setStudentSession(null);
            setStudentRecords(null);
            showToast('Signed out of student account');
          }}
          onChangeViewMode={(mode) => {
            setViewMode(mode);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateSection={navigateToUniverseSection}
        />

        <StudentAuthModal
          open={showStudentAuth}
          onClose={() => setShowStudentAuth(false)}
          onAuthenticated={(session) => {
            setStudentSession(session);
            showToast(`Signed in as ${session.user.email}`);
            refreshState(session.accessToken);
          }}
        />

        {adminLoginOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.72)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 300,
              padding: '1rem',
            }}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-label="Administrator login"
              className="card"
              onSubmit={handleAdminLoginSubmit}
              style={{ width: 'min(100%, 420px)', display: 'grid', gap: '1rem' }}
            >
              <h2>Admin login</h2>
              <label className="form-label">
                Email address
                <input
                  className="form-input"
                  type="email"
                  autoComplete="username"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  required
                  autoFocus
                />
              </label>
              <label className="form-label">
                Password
                <input
                  className="form-input"
                  type="password"
                  autoComplete="current-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
              </label>
              {loginError && (
                <p role="alert" style={{ color: '#f87171', fontSize: '0.88rem' }}>
                  {loginError}
                </p>
              )}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn--primary" disabled={loginBusy} type="submit">
                  {loginBusy ? 'Signing in…' : 'Sign in'}
                </button>
                <button
                  className="btn btn--secondary"
                  disabled={loginBusy}
                  type="button"
                  onClick={() => {
                    setAdminLoginOpen(false);
                    setAdminPassword('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {toastMessage && (
          <div
            role="status"
            style={{
              position: 'fixed',
              bottom: '1.5rem',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              padding: '0.65rem 1.25rem',
              borderRadius: '999px',
              background: 'rgba(15, 28, 58, 0.95)',
              border: '1px solid var(--accent-cyan)',
              color: 'var(--text-primary)',
              fontSize: '0.88rem',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            {toastMessage}
          </div>
        )}

        {viewMode === 'universe' ? (
          <main>
            <UniverseCorridor
              corridorRef={corridorRef}
              activeProgress={scrollProgress}
              onEnterPlatform={() => {
                setPlatformTab('dashboard');
                setViewMode('platform');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreEra={handleExploreEra}
            />

            <div style={{ background: 'rgba(3, 7, 18, 0.9)', backdropFilter: 'blur(12px)' }}>
              <ResearchPapersSection
                papers={researchPapers}
                studentToken={studentSession?.accessToken || ''}
                loading={papersLoading}
                error={papersError}
              />
              <JoinSection
                preferredDomain={selectedDomain}
                onPreferredDomainChange={setSelectedDomain}
                studentSession={studentSession}
                onOpenStudentAuth={() => setShowStudentAuth(true)}
                onMembershipSubmitted={() => {
                  if (studentSession?.accessToken) {
                    fetchStudentRecords(studentSession.accessToken)
                      .then((res) => setStudentRecords(res.records))
                      .catch(() => {});
                  }
                }}
              />
              <TeamSection team={team} />
              <ActivitiesSection events={events} />
              <ProjectsSection projects={projects} />
              <AboutSection aboutSettings={siteSettings?.about} />
              <ContactSection
                contactSettings={siteSettings?.contact}
                announcements={announcements}
              />
            </div>
          </main>
        ) : (
          <main>
            <Suspense
              fallback={
                <div style={{ padding: '7rem 2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Loading ResearchVerse Dashboard...
                </div>
              }
            >
              <ResearchDashboard
                activeTab={platformTab}
                onSelectTab={setPlatformTab}
                currentUser={currentUser}
                onToggleRole={handleToggleRole}
                backendConnected={backendConnected}
                topics={topics}
                feedItems={feedItems}
                events={events}
                submissions={submissions}
                discussions={discussions}
                globalSearch={globalSearch}
                onGlobalSearchChange={setGlobalSearch}
                onJumpToEra={navigateToUniverseSection}
                onToggleLike={handleToggleLike}
                onToggleBookmark={handleToggleBookmark}
                onShareItem={handleShareItem}
                onOpenSubmitModal={() => setPlatformTab('submissions')}
              >
                {platformTab === 'topics' && (
                  <TopicsExplorer
                    key={topicEraFilter}
                    topics={topics}
                    questions={questions}
                    initialEra={topicEraFilter}
                    searchQuery={globalSearch}
                    onAddQuestionContribution={handleAddQuestionContribution}
                  />
                )}

                {platformTab === 'feed' && (
                  <ResearchFeed
                    feedItems={feedItems}
                    searchQuery={globalSearch}
                    onToggleLike={handleToggleLike}
                    onToggleBookmark={handleToggleBookmark}
                    onAddComment={handleAddFeedComment}
                    onShareItem={handleShareItem}
                  />
                )}

                {platformTab === 'community' && (
                  <CommunityHub
                    discussions={discussions}
                    searchQuery={globalSearch}
                    onCreateDiscussion={handleCreateDiscussion}
                    onAddReply={handleAddDiscussionReply}
                  />
                )}

                {platformTab === 'submissions' && (
                  <SubmissionsView
                    submissions={studentRecords?.researchPapers || researchPapers}
                    studentSession={studentSession}
                    onOpenStudentAuth={() => setShowStudentAuth(true)}
                    onPaperSubmitted={() => refreshState(studentSession?.accessToken || '')}
                  />
                )}

                {platformTab === 'profile' && (
                  <ProfileView
                    user={currentUser}
                    studentSession={studentSession}
                    studentRecords={studentRecords}
                    onOpenStudentAuth={() => setShowStudentAuth(true)}
                    onUpdateProfile={setCurrentUser}
                    submissions={studentRecords?.researchPapers || []}
                  />
                )}

                {platformTab === 'events' && <ActivitiesSection events={events} />}

                {platformTab === 'analytics' && (
                  <div>
                    <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Platform Analytics</h1>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                      Live metrics from the ResearchVerse backend.
                    </p>
                    <div className="rv-stat-grid">
                      <div className="rv-stat-card">
                        <div className="rv-stat-card__label">Published Papers</div>
                        <div className="rv-stat-card__value">{researchPapers.length}</div>
                      </div>
                      <div className="rv-stat-card">
                        <div className="rv-stat-card__label">Events</div>
                        <div className="rv-stat-card__value">{events.length}</div>
                      </div>
                      <div className="rv-stat-card">
                        <div className="rv-stat-card__label">Team Members</div>
                        <div className="rv-stat-card__value">
                          {(team?.faculty?.length || 0) + (team?.studentLeadership?.length || 0)}
                        </div>
                      </div>
                      <div className="rv-stat-card">
                        <div className="rv-stat-card__label">Backend Status</div>
                        <div
                          className="rv-stat-card__value"
                          style={{
                            fontSize: '1rem',
                            color: backendConnected ? 'var(--status-success)' : 'var(--text-muted)',
                          }}
                        >
                          {backendConnected ? 'Connected (/api)' : 'Offline'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {platformTab === 'admin' && (
                  <AdminPanel
                    currentUser={currentUser}
                    researchPapers={researchPapers}
                    team={team}
                    events={events}
                    projects={projects}
                    announcements={announcements}
                    siteSettings={siteSettings}
                    onRefreshState={() => refreshState(studentSession?.accessToken || '')}
                    onToast={showToast}
                  />
                )}
              </ResearchDashboard>
            </Suspense>
          </main>
        )}

        <Footer />
      </div>
    </>
  );
}
