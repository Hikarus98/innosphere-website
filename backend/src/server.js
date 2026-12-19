import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { toPlatformPath } from './db.js';
import {
  closeStore,
  createAdminSession,
  createDiscussion,
  createEvent,
  createMembership,
  createSubmission,
  createTeamMember,
  createTopic,
  deleteAdminSession,
  deleteDiscussion,
  deleteTeamMember,
  findMembershipByEmail,
  getState,
  getTeamMemberById,
  initStore,
  isValidAdminSession,
  listTeamMembers,
  membershipReferenceExists,
  reviewSubmission,
  submissionIdExists,
  updateTeamMember,
} from './store.js';
import {
  TEAM_UPLOADS_DIR,
  UPLOADS_ROOT,
  deleteUploadedPhoto,
  ensureTeamUploadsDir,
  uploadTeamPhoto,
} from './upload.js';
import {
  validateDiscussionPayload,
  validateEventPayload,
  validateMembershipPayload,
  validateReviewPayload,
  validateSubmissionPayload,
  validateTeamMemberPayload,
  validateTopicPayload,
} from './validators.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: toPlatformPath(path.resolve(__dirname, '../.env')) });

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const ADMIN_TOKEN = (process.env.ADMIN_TOKEN || '').trim();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

if (!ADMIN_TOKEN) {
  console.warn('Warning: ADMIN_TOKEN is not set in backend/.env. Admin login will remain locked.');
}

initStore();
ensureTeamUploadsDir();

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(toPlatformPath(UPLOADS_ROOT)));

function generateUniqueId(prefix, existsFn) {
  let candidate = `${prefix}-${Date.now().toString().slice(-6)}`;
  while (existsFn(candidate)) {
    candidate = `${prefix}-${crypto.randomInt(100000, 999999)}`;
  }
  return candidate;
}

function verifyAdminPasscode(candidate) {
  if (!ADMIN_TOKEN || typeof candidate !== 'string' || !candidate) return false;
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const configuredDigest = crypto.createHash('sha256').update(ADMIN_TOKEN).digest();
  return crypto.timingSafeEqual(candidateDigest, configuredDigest);
}

function extractAdminToken(req) {
  const headerToken = req.headers['x-admin-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function isAdminAuthorized(req) {
  const token = extractAdminToken(req);
  if (!token) return false;
  return isValidAdminSession(token) || verifyAdminPasscode(token);
}

/**
 * Server-side RBAC middleware for administrative endpoints.
 */
function requireAdmin(req, res, next) {
  if (isAdminAuthorized(req)) {
    return next();
  }
  return res.status(401).json({ ok: false, error: 'Administrator authentication required.' });
}

function handlePhotoUpload(req, res, next) {
  uploadTeamPhoto.single('photo')(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ ok: false, error: 'Photo size must be 2 MB or smaller.' });
      }
      return res.status(400).json({ ok: false, error: err.message });
    }
    return res.status(err.statusCode || 400).json({ ok: false, error: err.message });
  });
}

function cleanupUploadedFile(file) {
  if (!file?.filename) return;
  const filePath = toPlatformPath(path.join(TEAM_UPLOADS_DIR, path.basename(file.filename)));
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Ignore cleanup errors
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'researchverse-backend', timestamp: new Date().toISOString() });
});

app.post('/api/admin/login', (req, res) => {
  if (!ADMIN_TOKEN) {
    return res.status(503).json({
      ok: false,
      error: 'Admin authentication is not configured on the server.',
    });
  }

  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (!passcode) {
    return res.status(400).json({ ok: false, error: 'Admin passcode is required.' });
  }

  if (!verifyAdminPasscode(passcode)) {
    return res.status(401).json({ ok: false, error: 'Invalid admin passcode.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  createAdminSession(token, expiresAt);

  return res.json({ ok: true, token, expiresAt });
});

app.get('/api/admin/session', (req, res) => {
  res.json({ ok: true, authenticated: isAdminAuthorized(req) });
});

app.post('/api/admin/logout', (req, res) => {
  const token = extractAdminToken(req);
  if (token) {
    deleteAdminSession(token);
  }
  res.json({ ok: true });
});

app.get('/api/team', (_req, res) => {
  const team = listTeamMembers();
  res.json({ ok: true, ...team });
});

app.post('/api/admin/team', requireAdmin, handlePhotoUpload, (req, res) => {
  const validation = validateTeamMemberPayload(req.body);
  if (!validation.ok) {
    cleanupUploadedFile(req.file);
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  const now = new Date().toISOString();
  const prefix = clean.groupType === 'faculty' ? 'FAC' : 'LEAD';
  const id = generateUniqueId(prefix, (candidate) => Boolean(getTeamMemberById(candidate)));
  const imageUrl = req.file ? `/uploads/team/${req.file.filename}` : '';

  const member = createTeamMember({
    id,
    groupType: clean.groupType,
    role: clean.role,
    name: clean.name,
    department: clean.department,
    note: clean.note || '',
    imageUrl,
    displayOrder: clean.displayOrder ?? 0,
    createdAt: now,
    updatedAt: now,
  });

  return res.status(201).json({ ok: true, member });
});

app.patch('/api/admin/team/:id', requireAdmin, handlePhotoUpload, (req, res) => {
  const { id } = req.params;
  const existing = getTeamMemberById(id);
  if (!existing) {
    cleanupUploadedFile(req.file);
    return res.status(404).json({ ok: false, error: 'Team member not found.' });
  }

  const validation = validateTeamMemberPayload(req.body, { partial: true });
  if (!validation.ok) {
    cleanupUploadedFile(req.file);
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  let nextImageUrl = existing.imageUrl;
  let oldImageToDelete = '';

  if (req.file) {
    nextImageUrl = `/uploads/team/${req.file.filename}`;
    oldImageToDelete = existing.imageUrl;
  } else if (clean.removePhoto) {
    nextImageUrl = '';
    oldImageToDelete = existing.imageUrl;
  }

  const updated = updateTeamMember(id, {
    groupType: clean.groupType,
    role: clean.role,
    name: clean.name,
    department: clean.department,
    note: clean.note,
    displayOrder: clean.displayOrder,
    imageUrl: nextImageUrl,
    updatedAt: new Date().toISOString(),
  });

  if (oldImageToDelete) {
    deleteUploadedPhoto(oldImageToDelete);
  }

  return res.json({ ok: true, member: updated });
});

app.delete('/api/admin/team/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const deleted = deleteTeamMember(id);
  if (!deleted) {
    return res.status(404).json({ ok: false, error: 'Team member not found.' });
  }
  deleteUploadedPhoto(deleted.imageUrl);
  return res.json({ ok: true });
});

app.post('/api/join', (req, res) => {
  const validation = validateMembershipPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;

  if (findMembershipByEmail(clean.email)) {
    return res.status(409).json({
      ok: false,
      error: 'An application with this email address is already registered.',
    });
  }

  const referenceId = generateUniqueId('INNO', membershipReferenceExists);
  const submittedAt = new Date().toISOString();

  const record = {
    referenceId,
    fullName: clean.fullName,
    email: clean.email,
    department: clean.department,
    yearOfStudy: clean.yearOfStudy,
    preferredDomain: clean.preferredDomain,
    skills: clean.skills,
    motivation: clean.motivation,
    submittedAt,
  };

  try {
    createMembership(record);
  } catch (err) {
    if (String(err?.message || '').includes('UNIQUE constraint failed: memberships.email')) {
      return res.status(409).json({
        ok: false,
        error: 'An application with this email address is already registered.',
      });
    }
    throw err;
  }

  return res.status(201).json({
    ok: true,
    referenceId,
    submittedAt,
    data: record,
  });
});

app.get('/api/state', (_req, res) => {
  const state = getState();
  res.json({
    ok: true,
    ...state,
  });
});

app.post('/api/submissions', (req, res) => {
  const validation = validateSubmissionPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  const submission = createSubmission({
    id: generateUniqueId('SUB', submissionIdExists),
    type: clean.type,
    era: clean.era,
    domain: clean.domain,
    title: clean.title,
    summary: clean.summary,
    link: clean.link,
    author: clean.author,
    status: 'Pending Review',
    feedback: '',
    submittedAt: new Date().toISOString(),
  });

  return res.status(201).json({ ok: true, submission });
});

app.patch('/api/submissions/:id/review', requireAdmin, (req, res) => {
  const { id } = req.params;
  const validation = validateReviewPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const updated = reviewSubmission(id, {
    decision: validation.data.decision,
    feedback: validation.data.feedback,
    reviewedAt: new Date().toISOString(),
  });

  if (!updated) {
    return res.status(404).json({ ok: false, error: 'Submission not found.' });
  }

  return res.json({ ok: true, submission: updated });
});

app.post('/api/topics', requireAdmin, (req, res) => {
  const validation = validateTopicPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  const topic = createTopic({
    id: `topic-${Date.now()}-${crypto.randomInt(100, 999)}`,
    title: clean.title,
    era: clean.era,
    domain: clean.domain,
    description: clean.description,
    background: clean.description,
    tags: [clean.era || 'Present', clean.domain || 'Research'],
    popularity: 1,
    createdAt: new Date().toISOString().slice(0, 10),
    publications: [],
    relatedProjects: [],
    contributors: [clean.author],
  });

  return res.status(201).json({ ok: true, topic });
});

app.post('/api/events', requireAdmin, (req, res) => {
  const validation = validateEventPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  const event = createEvent({
    id: `evt-${Date.now()}-${crypto.randomInt(100, 999)}`,
    title: clean.title,
    date: clean.date,
    venue: clean.venue,
    details: 'Scheduled via ResearchVerse Admin.',
  });

  return res.status(201).json({ ok: true, event });
});

app.post('/api/discussions', (req, res) => {
  const validation = validateDiscussionPayload(req.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, error: validation.error });
  }

  const clean = validation.data;
  const thread = createDiscussion({
    id: `disc-${Date.now()}-${crypto.randomInt(100, 999)}`,
    title: clean.title,
    domain: clean.domain,
    category: clean.category,
    body: clean.body,
    author: clean.author,
    createdAt: new Date().toISOString().slice(0, 10),
    replies: [],
  });

  return res.status(201).json({ ok: true, thread });
});

app.delete('/api/discussions/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  deleteDiscussion(id);
  return res.json({ ok: true });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
  }
  console.error(err);
  return res.status(500).json({ ok: false, error: 'Internal server error.' });
});

const server = app.listen(PORT, () => {
  console.log(`ResearchVerse backend listening on http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    closeStore();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
