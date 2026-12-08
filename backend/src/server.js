import cors from 'cors';
import express from 'express';
import { pathToFileURL } from 'node:url';
import { readStore, writeStore } from './store.js';

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'researchverse-admin-dev';

export function createApp(options = {}) {
  const storePath = options.storePath;
  const adminToken = options.adminToken || ADMIN_TOKEN;

  const app = express();
  app.use(cors({ origin: CORS_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));

  /**
   * Server-side RBAC middleware for administrative endpoints.
   * Requires a valid `x-admin-token` header matching the server's ADMIN_TOKEN.
   */
  function requireAdmin(req, res, next) {
    const token = req.headers['x-admin-token'];
    if (token && token === adminToken) {
      return next();
    }
    return res.status(403).json({ ok: false, error: 'Administrator token required.' });
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'researchverse-backend', timestamp: new Date().toISOString() });
  });

  app.post('/api/auth/admin-verify', (req, res) => {
    const { token } = req.body || {};
    if (token && token === adminToken) {
      return res.json({ ok: true, role: 'admin' });
    }
    return res.status(401).json({ ok: false, error: 'Invalid administrator token.' });
  });

  app.post('/api/join', (req, res) => {
    const { fullName, email, department, yearOfStudy, preferredDomain, skills, motivation } =
      req.body || {};

    if (!fullName || !email || !department || !yearOfStudy || !preferredDomain || !skills || !motivation) {
      return res.status(400).json({ ok: false, error: 'All membership fields are required.' });
    }

    const store = readStore(storePath);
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
    writeStore(store, storePath);

    return res.status(201).json({
      ok: true,
      referenceId,
      submittedAt,
      data: record,
    });
  });

  app.get('/api/memberships', requireAdmin, (_req, res) => {
    const store = readStore(storePath);
    res.json({ ok: true, memberships: store.memberships });
  });

  app.get('/api/state', (_req, res) => {
    const store = readStore(storePath);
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
        questionCount: store.questions.length,
        feedCount: store.feedItems.length,
        discussionCount: store.discussions.length,
        eventCount: store.events.length,
      },
    });
  });

  // Submissions
  app.post('/api/submissions', (req, res) => {
    const { type, era, domain, title, summary, link, author } = req.body || {};
    if (!title || !summary) {
      return res.status(400).json({ ok: false, error: 'Title and summary are required.' });
    }

    const store = readStore(storePath);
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
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, submission });
  });

  app.patch('/api/submissions/:id/review', requireAdmin, (req, res) => {
    const { id } = req.params;
    const { decision, feedback } = req.body || {};
    if (!['Approved', 'Rejected'].includes(decision)) {
      return res.status(400).json({ ok: false, error: 'Decision must be Approved or Rejected.' });
    }

    const store = readStore(storePath);
    const target = store.submissions.find((s) => s.id === id);
    if (!target) {
      return res.status(404).json({ ok: false, error: 'Submission not found.' });
    }

    target.status = decision;
    target.feedback = feedback ? String(feedback).trim() : '';
    target.reviewedAt = new Date().toISOString();
    writeStore(store, storePath);
    return res.json({ ok: true, submission: target });
  });

  // Topics & Questions
  app.post('/api/topics', requireAdmin, (req, res) => {
    const { title, era, domain, description, author } = req.body || {};
    if (!title || !description) {
      return res.status(400).json({ ok: false, error: 'Topic title and description are required.' });
    }

    const store = readStore(storePath);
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
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, topic });
  });

  app.delete('/api/topics/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const store = readStore(storePath);
    store.topics = store.topics.filter((t) => t.id !== id);
    writeStore(store, storePath);
    return res.json({ ok: true });
  });

  app.post('/api/questions/:id/contributions', (req, res) => {
    const { id } = req.params;
    const { author, text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ ok: false, error: 'Contribution text is required.' });
    }

    const store = readStore(storePath);
    const question = store.questions.find((q) => q.id === id);
    if (!question) {
      return res.status(404).json({ ok: false, error: 'Question not found.' });
    }

    const entry = {
      author: author || 'Student Researcher',
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    };
    question.contributions.push(entry);
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, question });
  });

  // Feed Interactions
  app.post('/api/feed/:id/like', (req, res) => {
    const { id } = req.params;
    const store = readStore(storePath);
    const item = store.feedItems.find((f) => f.id === id);
    if (!item) {
      return res.status(404).json({ ok: false, error: 'Feed item not found.' });
    }
    item.likes += 1;
    writeStore(store, storePath);
    return res.json({ ok: true, item });
  });

  app.post('/api/feed/:id/bookmark', (req, res) => {
    const { id } = req.params;
    const store = readStore(storePath);
    const item = store.feedItems.find((f) => f.id === id);
    if (!item) {
      return res.status(404).json({ ok: false, error: 'Feed item not found.' });
    }
    item.bookmarks += 1;
    writeStore(store, storePath);
    return res.json({ ok: true, item });
  });

  app.post('/api/feed/:id/comments', (req, res) => {
    const { id } = req.params;
    const { author, text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ ok: false, error: 'Comment text is required.' });
    }
    const store = readStore(storePath);
    const item = store.feedItems.find((f) => f.id === id);
    if (!item) {
      return res.status(404).json({ ok: false, error: 'Feed item not found.' });
    }
    item.comments.push({
      author: author || 'Student Researcher',
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    });
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, item });
  });

  // Discussions & Replies
  app.post('/api/discussions', (req, res) => {
    const { title, domain, category, body, author } = req.body || {};
    if (!title || !body) {
      return res.status(400).json({ ok: false, error: 'Title and body are required.' });
    }

    const store = readStore(storePath);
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
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, thread });
  });

  app.post('/api/discussions/:id/replies', (req, res) => {
    const { id } = req.params;
    const { author, text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ ok: false, error: 'Reply text is required.' });
    }

    const store = readStore(storePath);
    const thread = store.discussions.find((d) => d.id === id);
    if (!thread) {
      return res.status(404).json({ ok: false, error: 'Discussion thread not found.' });
    }

    thread.replies.push({
      author: author || 'Student Researcher',
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    });
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, thread });
  });

  app.delete('/api/discussions/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const store = readStore(storePath);
    store.discussions = store.discussions.filter((d) => d.id !== id);
    writeStore(store, storePath);
    return res.json({ ok: true });
  });

  // Events
  app.post('/api/events', requireAdmin, (req, res) => {
    const { title, date, venue } = req.body || {};
    if (!title) {
      return res.status(400).json({ ok: false, error: 'Event title is required.' });
    }

    const store = readStore(storePath);
    const event = {
      id: `evt-${Date.now()}`,
      title: String(title).trim(),
      date: date ? String(date).trim() : 'TBA',
      venue: venue ? String(venue).trim() : 'Campus Innovation Center',
      details: 'Scheduled via ResearchVerse Admin.',
    };

    store.events.unshift(event);
    writeStore(store, storePath);
    return res.status(201).json({ ok: true, event });
  });

  app.delete('/api/events/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const store = readStore(storePath);
    store.events = store.events.filter((e) => e.id !== id);
    writeStore(store, storePath);
    return res.json({ ok: true });
  });

  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`ResearchVerse backend listening on http://localhost:${PORT}`);
  });
}
