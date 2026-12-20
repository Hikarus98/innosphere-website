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
import { TeamManager } from './components/TeamManager';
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
  createDiscussionOnServer,
  createEventOnServer,
  createSubmission,
  createTopicOnServer,
  deleteDiscussionOnServer,
  fetchBackendState,
  fetchMySubmissions,
  getAdminSession,
  loginAdmin,
  logoutAdmin,
  loadPersistedState,
  reviewSubmissionOnServer,
  savePersistedState,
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

  const [currentUser, setCurrentUser] = useState({...DEFAULT_USER,...persisted?.currentUser,role:'member'});
  const [adminSubmissions,setAdminSubmissions]=useState([]);
  const [team,setTeam]=useState({faculty:[],studentLeadership:[]});
  const [adminLoginOpen,setAdminLoginOpen]=useState(false);
  const [adminEmail,setAdminEmail]=useState('');
  const [passcode,setPasscode]=useState('');
  const [loginBusy,setLoginBusy]=useState(false);
  const [loginError,setLoginError]=useState('');
  const [membershipCount,setMembershipCount]=useState(null);
  const [serverDiscussions,setServerDiscussions]=useState([]);
  const [topics, setTopics] = useState(persisted?.topics || INITIAL_TOPICS);
  const [questions, setQuestions] = useState(persisted?.questions || INITIAL_QUESTIONS);
  const [feedItems, setFeedItems] = useState(persisted?.feedItems || INITIAL_FEED_ITEMS);
  const [discussions, setDiscussions] = useState(persisted?.discussions || INITIAL_DISCUSSIONS);
  const [events, setEvents] = useState(persisted?.events || INITIAL_EVENTS);
  const [submissions, setSubmissions] = useState(persisted?.submissions || []);
  const [backendConnected, setBackendConnected] = useState(false);

  const corridorRef = useRef(null);

  const applyState = (data) => {
    setBackendConnected(true);
    setTeam(data.team||{faculty:[],studentLeadership:[]});
    setTopics([...(data.topics||[]),...INITIAL_TOPICS.filter(p=>!(data.topics||[]).some(t=>t.id===p.id))]);
    setDiscussions([...(data.discussions||[]),...INITIAL_DISCUSSIONS.filter(p=>!(data.discussions||[]).some(t=>t.id===p.id))]);
    setServerDiscussions(data.discussions||[]);
    setEvents([...(data.events||[]),...INITIAL_EVENTS.filter(p=>!(data.events||[]).some(t=>t.id===p.id))]);
    setAdminSubmissions(data.submissions||[]);
    setMembershipCount(data.analytics?.membershipCount??null);
  };
  useEffect(()=>{
    let active=true;
    (async()=>{
      try {
        const session=await getAdminSession();
        if(!active)return;
        setCurrentUser(prev=>({...prev,role:session.authenticated?'admin':'member'}));
      } catch {if(active)setCurrentUser(prev=>({...prev,role:'member'}));}
      try{const data=await fetchBackendState();if(active)applyState(data);}catch{if(active)setBackendConnected(false);}
      try{
        const ids=(persisted?.submissions||[]).map(x=>x.id);
        const fresh=await fetchMySubmissions(ids);
        if(active&&fresh.length)setSubmissions(prev=>prev.map(item=>fresh.find(x=>x.id===item.id)||item));
      }catch{}
    })();
    return()=>{active=false;};
  }, []);

  useEffect(() => {
    savePersistedState({
      currentUser: {...currentUser,role:'member'},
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

  const handleToggleRole=async()=>{
    if(currentUser.role!=='admin'){setAdminLoginOpen(true);setLoginError('');return;}
    try{
      await logoutAdmin();
      setCurrentUser(prev=>({...prev,role:'member'}));
      setAdminSubmissions([]);setMembershipCount(null);setPlatformTab('dashboard');showToast('Signed out');
    }catch(e){showToast(e.message);}
  };
  const handleLogin=async(e)=>{
    e.preventDefault();setLoginBusy(true);setLoginError('');
    try {
      await loginAdmin(adminEmail,passcode);
      const session=await getAdminSession();
      if(!session.authenticated)throw new Error('Login session was not confirmed. Please try again.');
      const data=await fetchBackendState();
      applyState(data);
      setPasscode('');setAdminLoginOpen(false);
      setCurrentUser(prev=>({...prev,role:'admin'}));setPlatformTab('admin');showToast('Admin signed in');
    }catch(err){setLoginError(err.message);}finally{setLoginBusy(false);}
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

  const handleToggleLike = (id) => {
    setFeedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, likes: item.likes + 1 } : item))
    );
  };

  const handleToggleBookmark = (id) => {
    setFeedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, bookmarks: item.bookmarks + 1 } : item))
    );
    showToast('Saved to bookmarks');
  };

  const handleAddFeedComment = (id, text) => {
    setFeedItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, comments: [...item.comments, { author: currentUser.name, text }] }
          : item
      )
    );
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

  const handleAddQuestionContribution = (questionId, text) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? { ...q, contributions: [...q.contributions, { author: currentUser.name, text }] }
          : q
      )
    );
  };

  const handleCreateDiscussion = async (payload) => {
    try {
      const thread=await createDiscussionOnServer({...payload,author:currentUser.name});
      setDiscussions(prev=>[thread,...prev]);setServerDiscussions(prev=>[thread,...prev]);
      showToast('Discussion thread published');return true;
    }catch(err){showToast(err.message);return false;}
  };

  const handleAddDiscussionReply = (threadId, text) => {
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === threadId
          ? { ...d, replies: [...d.replies, { author: currentUser.name, text }] }
          : d
      )
    );
  };

  const handleSubmitWork=async(payload)=>{
    try {
      const created=await createSubmission({...payload,author:currentUser.name});
      setSubmissions(prev=>[created,...prev]);
      if(currentUser.role==='admin')setAdminSubmissions(prev=>[created,...prev]);
      showToast('Submitted ('+created.id+')');return true;
    }catch(err){showToast(err.message);return false;}
  };
  const handleReviewSubmission=async(submissionId,decision,feedback)=>{
    try{
      const result=await reviewSubmissionOnServer({submissionId,decision,feedback});
      setAdminSubmissions(prev=>prev.map(s=>s.id===submissionId?result:s));
      setSubmissions(prev=>prev.map(s=>s.id===submissionId?result:s));
      showToast('Submission '+decision);return true;
    }catch(err){showToast(err.message);return false;}
  };
  const handleAddTopic=async(payload)=>{
    try{const topic=await createTopicOnServer({payload:{...payload,author:currentUser.name}});setTopics(prev=>[topic,...prev]);showToast('Topic added');return true;}
    catch(err){showToast(err.message);return false;}
  };
  const handleAddEvent=async(payload)=>{
    try{const event=await createEventOnServer({payload});setEvents(prev=>[event,...prev]);showToast('Event added');return true;}
    catch(err){showToast(err.message);return false;}
  };
  const handleRemoveDiscussion=async(id)=>{
    try{await deleteDiscussionOnServer({id});setDiscussions(prev=>prev.filter(d=>d.id!==id));setServerDiscussions(prev=>prev.filter(d=>d.id!==id));showToast('Discussion removed');}
    catch(err){showToast(err.message);}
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

        {adminLoginOpen && <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,.72)',display:'grid',placeItems:'center',zIndex:300,padding:'1rem'}}>
          <form role="dialog" aria-modal="true" aria-label="Administrator login" className="card" onSubmit={handleLogin} style={{width:'min(100%,420px)',display:'grid',gap:'1rem'}}>
            <h2>Admin login</h2>
            {!import.meta.env.DEV&&<label className="form-label">Email address<input className="form-input" type="email" autoComplete="username" value={adminEmail} onChange={e=>setAdminEmail(e.target.value)} required autoFocus/></label>}
            <label className="form-label">{import.meta.env.DEV?'Local admin passcode':'Password'}<input className="form-input" type="password" autoComplete="current-password" value={passcode} onChange={e=>setPasscode(e.target.value)} required autoFocus={import.meta.env.DEV}/></label>
            {loginError&&<p role="alert" style={{color:'#f87171'}}>{loginError}</p>}
            <div style={{display:'flex',gap:'.5rem'}}><button className="btn btn--primary" disabled={loginBusy} type="submit">{loginBusy?'Signing in…':'Sign in'}</button><button className="btn btn--secondary" disabled={loginBusy} type="button" onClick={()=>{setAdminLoginOpen(false);setPasscode('');}}>Cancel</button></div>
          </form>
        </div>}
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
              <TeamSection team={team} />
              <JoinSection
                preferredDomain={selectedDomain}
                onPreferredDomainChange={setSelectedDomain}
              />
              <ContactSection />
            </div>
          </main>
        ) : (
          <main>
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
                  onUpdateProfile={(profile)=>setCurrentUser(prev=>({...profile,role:prev.role}))}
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

              {platformTab === 'admin' && currentUser.role==='admin' && (
                <>
                  <div className="rv-stat-card" style={{marginBottom:'1rem'}}><div className="rv-stat-card__label">Membership applications</div><div className="rv-stat-card__value">{membershipCount===null?'Unavailable':membershipCount}</div></div>
                  <AdminPanel currentUser={currentUser} submissions={adminSubmissions} topics={topics} events={events} discussions={serverDiscussions}
                    onReviewSubmission={handleReviewSubmission} onAddTopic={handleAddTopic} onAddEvent={handleAddEvent} onRemoveDiscussion={handleRemoveDiscussion}/>
                  <TeamManager team={team} onChange={setTeam}/>
                </>
              )}
            </ResearchDashboard>
          </main>
        )}

        <Footer />
      </div>
    </>
  );
}
