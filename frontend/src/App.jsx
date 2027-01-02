import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ResearchDashboard } from './components/ResearchDashboard';
import { ResearchDomains } from './components/ResearchDomains';
import { TopicsExplorer } from './components/TopicsExplorer';
import { ResearchFeed } from './components/ResearchFeed';
import { CommunityHub } from './components/CommunityHub';
import { ProfileView, SubmissionsView } from './components/ProfileAndSubmissions';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { UniverseHero } from './sections/UniverseHero';
import { JoinSection } from './sections/JoinSection';
import { TeamSection } from './sections/TeamSection';
import { ResearchPapersSection } from './sections/ResearchPapersSection';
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
  syncStudentProfile,
} from './services/studentAuthService';

const DEFAULT_USER = {
  name: 'UICSA Researcher',
  department: 'BCA',
  interests: 'AI & Emerging Technologies, Research & Publications',
  skills: 'Python, React, Literature Review',
  role: 'member',
};

export default function App() {
  const persisted = loadPersistedState();

  const [viewMode, setViewMode] = useState('universe'); // 'universe' | 'platform'
  const [platformTab, setPlatformTab] = useState('dashboard');
  const [domainId, setDomainId] = useState(null);
  const [topicDomain, setTopicDomain] = useState('All');
  const [communityDomain, setCommunityDomain] = useState('All');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const [studentSession, setStudentSession] = useState(null);
  const [studentRecords, setStudentRecords] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState('login');

  const [currentUser, setCurrentUser] = useState(DEFAULT_USER);
  const [studentDataError, setStudentDataError] = useState('');
  const sessionRef = useRef(null);
  const refreshSeq = useRef(0);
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
  const [siteSettings, setSiteSettings] = useState({});
  const [backendConnected, setBackendConnected] = useState(false);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 3000);
  }, []);

  const refreshState = useCallback(async (token = '') => {
    const seq = ++refreshSeq.current;
    const [data, papers] = await Promise.all([
      fetchBackendState(token),
      fetchResearchPapers(token).catch((err) => {
        setPapersError(err.message || 'Failed to load research papers.');
        return null;
      }),
    ]);

    if (seq !== refreshSeq.current) return;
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

  const loadStudentData = useCallback(async (session) => {
    if (!session?.accessToken) return;
    const uid = session.user.id;
    try {
      let res = await fetchStudentRecords(session.accessToken);
      if (!res.profile) {
        await syncStudentProfile(session.accessToken, {});
        res = await fetchStudentRecords(session.accessToken);
      }
      if (sessionRef.current?.user.id !== uid) return;
      const profile = res.profile;
      setStudentRecords({ ...res.records, profile });
      setStudentDataError('');
      setStudentSession(prev => prev?.user.id === uid
        ? { ...prev, user: { ...prev.user, emailVerified: Boolean(res.student?.emailVerified) } }
        : prev);
      setCurrentUser(prev => ({
        name: profile.full_name || session.user.fullName || session.user.email.split('@')[0],
        email: session.user.email,
        department: profile.department || '',
        academicYear: profile.academic_year || '',
        interests: profile.research_interests || '',
        skills: profile.skills || '',
        role: prev.role === 'admin' ? 'admin' : res.student?.role === 'faculty' && res.student?.emailVerified ? 'faculty' : 'member',
      }));
    } catch (err) {
      if (sessionRef.current?.user.id === uid) setStudentDataError(err.message || 'Unable to load your profile and papers. Please retry.');
    }
  }, []);

  const acceptStudentSession = useCallback((session) => {
    const uid = session?.user.id;
    const changed = sessionRef.current?.user.id !== uid;
    sessionRef.current = session;
    setStudentSession(session);
    if (changed || !session) {
      setStudentRecords(null);
      setStudentDataError('');
      setResearchPapers([]);
      setSubmissions([]);
      setCurrentUser(prev => prev.role === 'admin' ? prev : session
        ? { name: session.user.fullName || session.user.email.split('@')[0], email: session.user.email,
            department: '', academicYear: '', interests: '', skills: '', role: 'member' }
        : DEFAULT_USER);
    }
    if (session?.accessToken) loadStudentData(session);
    refreshState(session?.accessToken || '');
  }, [loadStudentData, refreshState]);

  const saveStudentProfile = async (draft) => {
    const session = sessionRef.current;
    if (!session?.accessToken) throw new Error('Sign in to save your profile.');
    await syncStudentProfile(session.accessToken, {
      fullName: draft.name, program: draft.department, academicYear: draft.academicYear,
      interests: draft.interests, skills: draft.skills,
    });
    await loadStudentData(session);
    showToast('Profile saved');
  };

  useEffect(() => {
    let active = true;
    const unsubscribe = onStudentAuthChange((session, event) => {
      if (!active) return;
      acceptStudentSession(session);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModalView('recovery');
        setAuthModalOpen(true);
      }
    });
    getStudentSession().then(session => {
      if (active && !sessionRef.current) acceptStudentSession(session);
    }).catch(() => {});
    getAdminSession().then(session => {
      if (active && session?.authenticated) {
        setCurrentUser(prev => ({ ...prev, role: 'admin' }));
        refreshState();
      }
    }).catch(() => {});
    return () => { active = false; unsubscribe(); };
  }, [acceptStudentSession, refreshState]);

  useEffect(() => {
    // Do not persist personal profile data or private submission records to shared browsers.
    savePersistedState({ currentUser: DEFAULT_USER, topics, questions, feedItems, discussions, events, submissions: [] });
  }, [topics, questions, feedItems, discussions, events]);

  const navigateToSection = (sectionId) => {
    setViewMode('universe');
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleStudentLogout = async () => {
    await signOutStudent();
    acceptStudentSession(null);
    showToast('Signed out of university account');
    refreshState('');
  };

  const handleToggleRole = async () => {
    if (currentUser.role === 'admin') {
      await logoutAdmin();
      setCurrentUser((prev) => ({ ...prev, role: 'member' }));
      if (platformTab === 'admin') setPlatformTab('dashboard');
      showToast('Signed out of administrator session');
    } else {
      setAuthModalView('login');
      setAuthModalOpen(true);
    }
  };

  const authSessionBadge =
    currentUser.role === 'admin'
      ? { label: 'Admin' }
      : studentSession
        ? { label: studentSession.user.email.split('@')[0] }
        : null;

  return (
    <div className="universe-shell">
      <Navbar
        viewMode={viewMode}
        authSession={authSessionBadge}
        onOpenAuthModal={() => {
          setAuthModalView('login');
          setAuthModalOpen(true);
        }}
        onLogout={currentUser.role === 'admin' ? handleToggleRole : studentSession ? handleStudentLogout : undefined}
        onOpenProfile={() => {
          setPlatformTab(currentUser.role === 'admin' ? 'admin' : 'profile');
          setViewMode('platform');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onChangeViewMode={(mode) => {
          setViewMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateSection={navigateToSection}
      />

      <AuthModal
        key={authModalOpen ? `open-${authModalView}` : 'closed'}
        open={authModalOpen}
        initialView={authModalView}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthModalView('login');
        }}
        onStudentAuthenticated={(session) => {
          acceptStudentSession(session);
          setViewMode('platform');
          setPlatformTab('profile');
          showToast('Signed in to your university account');
        }}
        onAdminAuthenticated={async () => {
          setCurrentUser((prev) => ({ ...prev, role: 'admin' }));
          setPlatformTab('admin');
          setViewMode('platform');
          showToast('Administrator session verified');
          await refreshState(studentSession?.accessToken || '');
        }}
      />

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
            background: 'rgba(8, 13, 27, 0.95)',
            border: '1px solid #67E8F9',
            color: '#F8FAFC',
            fontSize: '0.88rem',
            boxShadow: 'var(--shadow-glow)',
          }}
        >
          {toastMessage}
        </div>
      )}

      {viewMode === 'universe' ? (
        <main>
          {/* 01. Hero / Universe */}
          <UniverseHero
            onJoinClick={() => navigateToSection('join')}
            onExploreResearchClick={() => navigateToSection('research-papers')}
          />

          {/* 02. Join InnoSphere */}
          <JoinSection
            studentSession={studentSession}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onMembershipSubmitted={() => {
              if (studentSession?.accessToken) {
                loadStudentData(studentSession);
              }
            }}
          />

          {/* 03. Our Team */}
          <TeamSection team={team} />

          {/* 04. Research Papers */}
          <ResearchPapersSection
            papers={researchPapers}
            studentToken={studentSession?.accessToken || ''}
            loading={papersLoading}
            error={papersError}
            onPaperStatsUpdated={() => refreshState(studentSession?.accessToken || '')}
          />

          {/* 05. Activities and Events */}
          <ActivitiesSection events={events} />

          {/* 06. Projects and Research */}
          <ProjectsSection projects={projects} />

          {/* 07. About Us */}
          <AboutSection aboutSettings={siteSettings?.about} />

          {/* 08. Contact Us & Support */}
          <ContactSection contactSettings={siteSettings?.contact} />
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
              onSelectTab={(tab) => {
                if (tab === 'domains') setDomainId(null);
                if (tab === 'topics') setTopicDomain('All');
                if (tab === 'community') setCommunityDomain('All');
                setPlatformTab(tab);
              }}
              onOpenDomain={(id) => { setGlobalSearch(''); setDomainId(id); setPlatformTab('domains'); }}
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
              onJumpToEra={navigateToSection}
              onToggleLike={async (id) => {
                setFeedItems((prev) => prev.map((item) => (item.id === id ? { ...item, likes: item.likes + 1 } : item)));
                await toggleFeedLikeOnServer(id);
              }}
              onToggleBookmark={async (id) => {
                setFeedItems((prev) => prev.map((item) => (item.id === id ? { ...item, bookmarks: item.bookmarks + 1 } : item)));
                showToast('Saved to bookmarks');
                await toggleFeedBookmarkOnServer(id);
              }}
              onShareItem={async (item) => {
                try {
                  if (navigator.share) await navigator.share({ title: item.title, url: window.location.href });
                  else if (navigator.clipboard) {
                    await navigator.clipboard.writeText(`${item.title} (${window.location.href})`);
                    showToast('Link copied');
                  }
                } catch {}
              }}
              onOpenSubmitModal={() => setPlatformTab('submissions')}
            >
              {platformTab === 'domains' && (
                <ResearchDomains domainId={domainId} onOpenDomain={setDomainId} onSelectTab={setPlatformTab}
                  onOpenTopics={(id) => { setGlobalSearch(''); setTopicDomain(id); setPlatformTab('topics'); }}
                  onOpenCommunity={(id) => { setGlobalSearch(''); setCommunityDomain(id); setPlatformTab('community'); }}
                  papers={researchPapers} projects={projects} events={events}
                  studentToken={studentSession?.accessToken || ''} loading={papersLoading} error={papersError}
                  onPaperStatsUpdated={() => refreshState(studentSession?.accessToken || '')}
                />
              )}

              {platformTab === 'topics' && (
                <TopicsExplorer
                  topics={topics}
                  questions={questions}
                  key={topicDomain}
                  initialDomain={topicDomain}
                  searchQuery={globalSearch}
                  onAddQuestionContribution={async (questionId, text) => {
                    setQuestions((prev) =>
                      prev.map((q) =>
                        q.id === questionId
                          ? { ...q, contributions: [...q.contributions, { author: currentUser.name, text }] }
                          : q
                      )
                    );
                    await addQuestionContributionOnServer({ questionId, author: currentUser.name, text });
                  }}
                />
              )}

              {platformTab === 'feed' && (
                <ResearchFeed
                  feedItems={feedItems}
                  searchQuery={globalSearch}
                  onToggleLike={async (id) => toggleFeedLikeOnServer(id)}
                  onToggleBookmark={async (id) => toggleFeedBookmarkOnServer(id)}
                  onAddComment={async (id, text) => addFeedCommentOnServer({ id, author: currentUser.name, text })}
                  onShareItem={() => {}}
                />
              )}

              {platformTab === 'community' && (
                <CommunityHub
                  discussions={discussions}
                  key={communityDomain}
                  initialDomain={communityDomain}
                  searchQuery={globalSearch}
                  onCreateDiscussion={async (payload) => {
                    const serverThread = await createDiscussionOnServer({ ...payload, author: currentUser.name });
                    if (serverThread) setDiscussions((prev) => [serverThread, ...prev]);
                    return Boolean(serverThread);
                  }}
                  onAddReply={async (threadId, text) => addDiscussionReplyOnServer({ threadId, author: currentUser.name, text })}
                />
              )}

              {platformTab === 'submissions' && (
                <SubmissionsView
                  submissions={studentSession ? studentRecords?.researchPapers || [] : []}
                  userRole={currentUser.role}
                  studentSession={studentSession}
                  onOpenStudentAuth={() => setAuthModalOpen(true)}
                  key={studentSession?.user.id || 'guest'}
                  dataError={studentDataError}
                  onPaperSubmitted={async () => {
                    if (studentSession?.accessToken) await loadStudentData(studentSession);
                    await refreshState(studentSession?.accessToken || '');
                  }}
                />
              )}

              {platformTab === 'profile' && (
                <ProfileView
                  user={currentUser}
                  studentSession={studentSession}
                  studentRecords={studentRecords}
                  onOpenStudentAuth={() => {
                    setAuthModalView('login');
                    setAuthModalOpen(true);
                  }}
                  onStudentLogout={handleStudentLogout}
                  key={studentSession?.user.id || 'guest'}
                  onUpdateProfile={saveStudentProfile}
                  onOpenSubmissions={() => setPlatformTab('submissions')}
                  dataError={studentDataError}
                  submissions={studentRecords?.researchPapers || []}
                />
              )}

              {platformTab === 'events' && <ActivitiesSection events={events} />}

              {platformTab === 'analytics' && (
                <div>
                  <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Platform Analytics</h1>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Live metrics from the UICSA InnoSphere database.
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
                      <div className="rv-stat-card__label">Projects</div>
                      <div className="rv-stat-card__value">{projects.length}</div>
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
                  announcements={[]}
                  siteSettings={siteSettings}
                  onRefreshState={() => refreshState(studentSession?.accessToken || '')}
                  onToast={showToast}
                />
              )}
            </ResearchDashboard>
          </Suspense>
        </main>
      )}

      {/* 09. Minimal Footer */}
      <Footer />
    </div>
  );
}
