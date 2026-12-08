import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { UniverseCorridor } from './components/UniverseCorridor';
import { ResearchDashboard } from './components/ResearchDashboard';
import { TopicsExplorer } from './components/TopicsExplorer';
import { ResearchFeed } from './components/ResearchFeed';
import { CommunityHub } from './components/CommunityHub';
import { ProfileView, SubmissionsView } from './components/ProfileAndSubmissions';
import { AdminPanel } from './components/AdminPanel';
import { AboutSection } from './sections/AboutSection';
import { DomainsSection } from './sections/DomainsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ActivitiesSection } from './sections/ActivitiesSection';
import { TeamSection } from './sections/TeamSection';
import { JoinSection } from './sections/JoinSection';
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
  createEventOnServer,
  createSubmission,
  createTopicOnServer,
  deleteDiscussionOnServer,
  fetchBackendState,
  loadPersistedState,
  reviewSubmissionOnServer,
  savePersistedState,
  toggleFeedBookmarkOnServer,
  toggleFeedLikeOnServer,
} from './services/researchService';

const UniverseCanvas = lazy(() =>
  import('./universe/UniverseCanvas').then((m) => ({ default: m.UniverseCanvas }))
);

const DEFAULT_USER = {
  name: 'Student Researcher',
  department: 'Interdisciplinary Cohort',
  interests: 'AI & Emerging Technologies, Research & Publications',
  skills: 'Python, React, Literature Review',
  role: 'member',
};

export default function App() {
  const persisted = loadPersistedState();

  const [selectedDomain, setSelectedDomain] = useState('');
  const [viewMode, setViewMode] = useState('universe'); // 'universe' | 'platform'
  const [platformTab, setPlatformTab] = useState('dashboard');
  const [topicEraFilter, setTopicEraFilter] = useState('All');
  const [submissionDefaultType, setSubmissionDefaultType] = useState('Research Paper');
  const [globalSearch, setGlobalSearch] = useState('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scenePreset, setScenePreset] = useState('observatory');
  const [videoUrl, setVideoUrl] = useState(
    'https://svs.gsfc.nasa.gov/vis/a030000/a030800/a030805/hgast-3840x2160p30.mp4'
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toastMessage, setToastMessage] = useState('');

  const [currentUser, setCurrentUser] = useState(persisted?.currentUser || DEFAULT_USER);
  const [topics, setTopics] = useState(persisted?.topics || INITIAL_TOPICS);
  const [questions, setQuestions] = useState(persisted?.questions || INITIAL_QUESTIONS);
  const [feedItems, setFeedItems] = useState(persisted?.feedItems || INITIAL_FEED_ITEMS);
  const [discussions, setDiscussions] = useState(persisted?.discussions || INITIAL_DISCUSSIONS);
  const [events, setEvents] = useState(persisted?.events || INITIAL_EVENTS);
  const [submissions, setSubmissions] = useState(persisted?.submissions || []);
  const [backendConnected, setBackendConnected] = useState(false);

  const corridorRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchBackendState().then((data) => {
      if (!active || !data?.ok) return;
      setBackendConnected(true);
      if (data.submissions?.length) setSubmissions(data.submissions);
      if (data.topics?.length) setTopics(data.topics);
      if (data.questions?.length) setQuestions(data.questions);
      if (data.feedItems?.length) setFeedItems(data.feedItems);
      if (data.discussions?.length) setDiscussions(data.discussions);
      if (data.events?.length) setEvents(data.events);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    savePersistedState({
      currentUser,
      topics,
      questions,
      feedItems,
      discussions,
      events,
      submissions,
    });
  }, [currentUser, topics, questions, feedItems, discussions, events, submissions]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(''), 2800);
  };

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

  const handleSubmitWork = async (payload) => {
    const created = await createSubmission({ ...payload, author: currentUser.name });
    setSubmissions((prev) => [created, ...prev]);
    showToast(`Submitted (${created.id})`);
  };

  const handleReviewSubmission = async (submissionId, decision, feedback) => {
    try {
      const result = await reviewSubmissionOnServer({
        user: currentUser,
        submissionId,
        decision,
        feedback,
      });
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === submissionId
            ? { ...s, status: result.status, feedback: result.feedback }
            : s
        )
      );
      showToast(`Submission ${decision}`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleAddTopic = async (payload) => {
    const serverTopic = await createTopicOnServer({
      user: currentUser,
      payload: { ...payload, author: currentUser.name },
    });
    const newTopic = serverTopic || {
      id: `topic-${Date.now()}`,
      ...payload,
      background: payload.description,
      tags: [payload.era, payload.domain],
      popularity: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      publications: [],
      relatedProjects: [],
      contributors: [currentUser.name],
    };
    setTopics((prev) => [newTopic, ...prev]);
    showToast('Topic added');
  };

  const handleAddEvent = async (payload) => {
    const serverEvent = await createEventOnServer({ user: currentUser, payload });
    const newEvent = serverEvent || {
      id: `evt-${Date.now()}`,
      ...payload,
      details: 'Scheduled by ResearchVerse Admin.',
    };
    setEvents((prev) => [newEvent, ...prev]);
    showToast('Event added');
  };

  return (
    <>
      {viewMode === 'universe' && (
        <Suspense fallback={<div className="universe-fallback-bg" aria-hidden="true" />}>
          <UniverseCanvas
            corridorRef={corridorRef}
            onProgressChange={setScrollProgress}
            scenePreset={scenePreset}
            videoUrl={videoUrl}
            soundEnabled={soundEnabled}
          />
        </Suspense>
      )}

      <div className="universe-shell">
        <Navbar
          viewMode={viewMode}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onChangeViewMode={(mode) => {
            setViewMode(mode);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNavigateSection={navigateToUniverseSection}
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
              scenePreset={scenePreset}
              videoUrl={videoUrl}
              onChangePreset={setScenePreset}
              onSelectVideoUrl={(url) => {
                setVideoUrl(url);
                showToast(url ? 'Playing 3D space video backdrop' : 'Cleared video backdrop');
              }}
              onSelectVideoFile={(file) => {
                const url = URL.createObjectURL(file);
                setVideoUrl(url);
                showToast(`Loaded video: ${file.name}`);
              }}
              onEnterPlatform={() => {
                setPlatformTab('dashboard');
                setViewMode('platform');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreEra={handleExploreEra}
              onOpenSpecial={() => handleExploreEra('Special Research')}
            />

            {/* Preserved UICSA InnoSphere Club Sections */}
            <div style={{ background: 'rgba(3, 7, 18, 0.88)', backdropFilter: 'blur(12px)' }}>
              <AboutSection />
              <DomainsSection onSelectDomain={setSelectedDomain} />
              <ProjectsSection />
              <ActivitiesSection />
              <TeamSection />
              <JoinSection
                preferredDomain={selectedDomain}
                onPreferredDomainChange={setSelectedDomain}
              />
              <ContactSection />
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
              onToggleRole={() =>
                setCurrentUser((prev) => ({
                  ...prev,
                  role: prev.role === 'admin' ? 'member' : 'admin',
                }))
              }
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
              onOpenSubmitModal={(type) => {
                setSubmissionDefaultType(type);
                setPlatformTab('submissions');
              }}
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
                  submissions={submissions}
                  defaultType={submissionDefaultType}
                  onSubmitWork={handleSubmitWork}
                />
              )}

              {platformTab === 'profile' && (
                <ProfileView
                  user={currentUser}
                  onUpdateProfile={setCurrentUser}
                  submissions={submissions}
                />
              )}

              {platformTab === 'events' && (
                <div>
                  <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
                    Upcoming Events &amp; Research Activities
                  </h1>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Workshops, seminars, hackathons, and interdisciplinary cohort sessions.
                  </p>
                  <div className="grid-2">
                    {events.map((evt) => (
                      <article key={evt.id} className="card">
                        <span className="badge" style={{ marginBottom: '0.5rem' }}>{evt.date}</span>
                        <h2 style={{ fontSize: '1.12rem', marginBottom: '0.35rem' }}>{evt.title}</h2>
                        <p style={{ fontSize: '0.84rem', color: 'var(--accent-cyan)', marginBottom: '0.45rem' }}>
                          {evt.venue}
                        </p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{evt.details}</p>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {platformTab === 'analytics' && (
                <div>
                  <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Platform Analytics</h1>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    Live engagement metrics are displayed only when connected to a backend database.
                  </p>
                  <div className="rv-stat-grid">
                    <div className="rv-stat-card">
                      <div className="rv-stat-card__label">Topics</div>
                      <div className="rv-stat-card__value">{topics.length}</div>
                    </div>
                    <div className="rv-stat-card">
                      <div className="rv-stat-card__label">Questions</div>
                      <div className="rv-stat-card__value">{questions.length}</div>
                    </div>
                    <div className="rv-stat-card">
                      <div className="rv-stat-card__label">Feed Items</div>
                      <div className="rv-stat-card__value">{feedItems.length}</div>
                    </div>
                    <div className="rv-stat-card">
                      <div className="rv-stat-card__label">Backend Status</div>
                      <div className="rv-stat-card__value" style={{ fontSize: '1rem', color: backendConnected ? 'var(--status-success)' : 'var(--text-muted)' }}>
                        {backendConnected ? 'Connected (/api)' : 'Offline (Local Mode)'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {platformTab === 'admin' && (
                <AdminPanel
                  currentUser={currentUser}
                  submissions={submissions}
                  topics={topics}
                  events={events}
                  discussions={discussions}
                  onReviewSubmission={handleReviewSubmission}
                  onAddTopic={handleAddTopic}
                  onAddEvent={handleAddEvent}
                  onRemoveDiscussion={async (id) => {
                    await deleteDiscussionOnServer({ user: currentUser, id });
                    setDiscussions((prev) => prev.filter((d) => d.id !== id));
                  }}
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
