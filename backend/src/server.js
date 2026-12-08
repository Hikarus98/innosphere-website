import cors from 'cors';
import express from 'express';
import { readStore, writeStore } from './store.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'researchverse-admin-dev';

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '1mb' }));

/**
 * Server-side RBAC middleware for administrative endpoints.
 */
function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  const role = req.headers['x-user-role'];
  if (token === ADMIN_TOKEN || role === 'admin') {
    return next();
  }
  return res.status(403).json({ ok: false, error: 'Administrator privileges required.' });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'researchverse-backend', timestamp: new Date().toISOString() });
});

app.post('/api/join', (req, res) => {
  const { fullName, email, department, yearOfStudy, preferredDomain, skills, motivation } =
    req.body || {};

  if (!fullName || !email || !department || !yearOfStudy || !preferredDomain || !skills || !motivation) {
    return res.status(400).json({ ok: false, error: 'All membership fields are required.' });
  }

  const store = readStore();
  const referenceId = `INNO-${Date.now().toString().slice(-6)}`;
  const submittedAt = new Date().toISOString();

  const record = {
    referenceId,
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    department: String(department).trim(),
    yearOfStudy: String(yearOfStudy).trim(),
    preferredDomain: String(preferredDomain).trim(),
    skills: String(skills).trim(),
    motivation: String(motivation).trim(),
    submittedAt,
  };

  store.memberships.unshift(record);
  writeStore(store);

  return res.status(201).json({
    ok: true,
    referenceId,
    submittedAt,
    data: record,
  });
});

app.get('/api/state', (_req, res) => {
  const store = readStore();
  res.json({
    ok: true,
    submissions: store.submissions,
    topics: store.topics,
    questions: store.questions,
    feedItems: store.feedItems,
    discussions: store.discussions,
    events: store.events,
    analytics: {
      membershipCount: store.memberships.length,
      submissionCount: store.submissions.length,
      topicCount: store.topics.length,
      discussionCount: store.discussions.length,
      eventCount: store.events.length,
    },
  });
});

app.post('/api/submissions', (req, res) => {
  const { type, era, domain, title, summary, link, author } = req.body || {};
  if (!title || !summary) {
    return res.status(400).json({ ok: false, error: 'Title and summary are required.' });
  }

  const store = readStore();
  const submission = {
    id: `SUB-${Date.now().toString().slice(-6)}`,
    type: type || 'Research Paper',
    era: era || 'Present',
    domain: domain || 'Research & Publications',
    title: String(title).trim(),
    summary: String(summary).trim(),
    link: link ? String(link).trim() : '',
    author: author || 'Student Researcher',
    status: 'Pending Review',
    feedback: '',
    submittedAt: new Date().toISOString(),
  };

  store.submissions.unshift(submission);
  writeStore(store);
  return res.status(201).json({ ok: true, submission });
});

app.patch('/api/submissions/:id/review', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { decision, feedback } = req.body || {};
  if (!['Approved', 'Rejected'].includes(decision)) {
    return res.status(400).json({ ok: false, error: 'Decision must be Approved or Rejected.' });
  }

  const store = readStore();
  const target = store.submissions.find((s) => s.id === id);
  if (!target) {
    return res.status(404).json({ ok: false, error: 'Submission not found.' });
  }

  target.status = decision;
  target.feedback = feedback ? String(feedback).trim() : '';
  target.reviewedAt = new Date().toISOString();
  writeStore(store);
  return res.json({ ok: true, submission: target });
});

app.post('/api/topics', requireAdmin, (req, res) => {
  const { title, era, domain, description, author } = req.body || {};
  if (!title || !description) {
    return res.status(400).json({ ok: false, error: 'Topic title and description are required.' });
  }

  const store = readStore();
  const topic = {
    id: `topic-${Date.now()}`,
    title: String(title).trim(),
    era: era || 'Present',
    domain: domain || 'Research & Publications',
    description: String(description).trim(),
    background: String(description).trim(),
    tags: [era || 'Present', domain || 'Research'],
    popularity: 1,
    createdAt: new Date().toISOString().slice(0, 10),
    publications: [],
    relatedProjects: [],
    contributors: [author || 'Admin'],
  };

  store.topics.unshift(topic);
  writeStore(store);
  return res.status(201).json({ ok: true, topic });
});

app.post('/api/events', requireAdmin, (req, res) => {
  const { title, date, venue } = req.body || {};
  if (!title) {
    return res.status(400).json({ ok: false, error: 'Event title is required.' });
  }

  const store = readStore();
  const event = {
    id: `evt-${Date.now()}`,
    title: String(title).trim(),
    date: date ? String(date).trim() : 'TBA',
    venue: venue ? String(venue).trim() : 'Campus Innovation Center',
    details: 'Scheduled via ResearchVerse Admin.',
  };

  store.events.unshift(event);
  writeStore(store);
  return res.status(201).json({ ok: true, event });
});

app.post('/api/discussions', (req, res) => {
  const { title, domain, category, body, author } = req.body || {};
  if (!title || !body) {
    return res.status(400).json({ ok: false, error: 'Title and body are required.' });
  }

  const store = readStore();
  const thread = {
    id: `disc-${Date.now()}`,
    title: String(title).trim(),
    domain: domain || 'Skills & Collaboration',
    category: category || 'Discussion',
    body: String(body).trim(),
    author: author || 'Student Researcher',
    createdAt: new Date().toISOString().slice(0, 10),
    replies: [],
  };

  store.discussions.unshift(thread);
  writeStore(store);
  return res.status(201).json({ ok: true, thread });
});

app.delete('/api/discussions/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const store = readStore();
  store.discussions = store.discussions.filter((d) => d.id !== id);
  writeStore(store);
  return res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`ResearchVerse backend listening on http://localhost:${PORT}`);
});
