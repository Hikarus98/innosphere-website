import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, '..');
const DEFAULT_DB_PATH = path.resolve(BACKEND_ROOT, 'data/innosphere.db');
const LEGACY_STORE_PATH = path.resolve(BACKEND_ROOT, 'data/store.json');

let dbInstance = null;

export function toPlatformPath(filePath) {
  if (
    process.platform === 'win32' &&
    filePath.length >= 240 &&
    !filePath.startsWith('\\\\?\\')
  ) {
    return `\\\\?\\${filePath}`;
  }
  return filePath;
}

function resolveDbPath() {
  const configured = process.env.DB_PATH?.trim();
  const resolved = !configured
    ? DEFAULT_DB_PATH
    : path.isAbsolute(configured)
      ? configured
      : path.resolve(BACKEND_ROOT, configured);
  return toPlatformPath(resolved);
}

function createSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      department TEXT NOT NULL,
      year_of_study TEXT NOT NULL,
      preferred_domain TEXT NOT NULL,
      skills TEXT NOT NULL,
      motivation TEXT NOT NULL,
      submitted_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      era TEXT NOT NULL,
      domain TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      link TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL,
      status TEXT NOT NULL,
      feedback TEXT NOT NULL DEFAULT '',
      submitted_at TEXT NOT NULL,
      reviewed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS topics (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      era TEXT NOT NULL,
      domain TEXT NOT NULL,
      description TEXT NOT NULL,
      background TEXT NOT NULL,
      tags_json TEXT NOT NULL DEFAULT '[]',
      popularity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      publications_json TEXT NOT NULL DEFAULT '[]',
      related_projects_json TEXT NOT NULL DEFAULT '[]',
      contributors_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS events (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      venue TEXT NOT NULL,
      details TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS discussions (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      domain TEXT NOT NULL,
      category TEXT NOT NULL,
      body TEXT NOT NULL,
      author TEXT NOT NULL,
      created_at TEXT NOT NULL,
      replies_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS questions (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS feed_items (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      payload_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS team_members (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT NOT NULL UNIQUE,
      group_type TEXT NOT NULL CHECK (group_type IN ('faculty', 'student_leadership')),
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);
}

function isDatabaseEmpty(db) {
  const tables = [
    'memberships',
    'submissions',
    'topics',
    'events',
    'discussions',
    'questions',
    'feed_items',
  ];
  for (const table of tables) {
    const row = db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get();
    if (row.count > 0) return false;
  }
  return true;
}

function migrateLegacyJsonStore(db) {
  const legacyPath = toPlatformPath(LEGACY_STORE_PATH);
  if (!fs.existsSync(legacyPath) || !isDatabaseEmpty(db)) {
    return;
  }

  let legacy;
  try {
    legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8'));
  } catch {
    return;
  }

  if (!legacy || typeof legacy !== 'object') return;

  db.exec('BEGIN');
  try {
    const insertMembership = db.prepare(`
      INSERT OR IGNORE INTO memberships (
        reference_id, full_name, email, department, year_of_study,
        preferred_domain, skills, motivation, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of [...(legacy.memberships || [])].reverse()) {
      if (!item?.referenceId || !item?.email) continue;
      insertMembership.run(
        String(item.referenceId),
        String(item.fullName || ''),
        String(item.email).trim().toLowerCase(),
        String(item.department || ''),
        String(item.yearOfStudy || ''),
        String(item.preferredDomain || ''),
        String(item.skills || ''),
        String(item.motivation || ''),
        String(item.submittedAt || new Date().toISOString())
      );
    }

    const insertSubmission = db.prepare(`
      INSERT OR IGNORE INTO submissions (
        id, type, era, domain, title, summary, link, author,
        status, feedback, submitted_at, reviewed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of [...(legacy.submissions || [])].reverse()) {
      if (!item?.id || !item?.title) continue;
      insertSubmission.run(
        String(item.id),
        String(item.type || 'Research Paper'),
        String(item.era || 'Present'),
        String(item.domain || 'Research & Publications'),
        String(item.title),
        String(item.summary || ''),
        String(item.link || ''),
        String(item.author || 'Student Researcher'),
        String(item.status || 'Pending Review'),
        String(item.feedback || ''),
        String(item.submittedAt || new Date().toISOString()),
        item.reviewedAt ? String(item.reviewedAt) : null
      );
    }

    const insertTopic = db.prepare(`
      INSERT OR IGNORE INTO topics (
        id, title, era, domain, description, background, tags_json,
        popularity, created_at, publications_json, related_projects_json, contributors_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of [...(legacy.topics || [])].reverse()) {
      if (!item?.id || !item?.title) continue;
      insertTopic.run(
        String(item.id),
        String(item.title),
        String(item.era || 'Present'),
        String(item.domain || 'Research & Publications'),
        String(item.description || ''),
        String(item.background || item.description || ''),
        JSON.stringify(Array.isArray(item.tags) ? item.tags : []),
        Number.isFinite(item.popularity) ? item.popularity : 1,
        String(item.createdAt || new Date().toISOString().slice(0, 10)),
        JSON.stringify(Array.isArray(item.publications) ? item.publications : []),
        JSON.stringify(Array.isArray(item.relatedProjects) ? item.relatedProjects : []),
        JSON.stringify(Array.isArray(item.contributors) ? item.contributors : [])
      );
    }

    const insertEvent = db.prepare(`
      INSERT OR IGNORE INTO events (id, title, date, venue, details)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const item of [...(legacy.events || [])].reverse()) {
      if (!item?.id || !item?.title) continue;
      insertEvent.run(
        String(item.id),
        String(item.title),
        String(item.date || 'TBA'),
        String(item.venue || 'Campus Innovation Center'),
        String(item.details || 'Scheduled via ResearchVerse Admin.')
      );
    }

    const insertDiscussion = db.prepare(`
      INSERT OR IGNORE INTO discussions (
        id, title, domain, category, body, author, created_at, replies_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of [...(legacy.discussions || [])].reverse()) {
      if (!item?.id || !item?.title) continue;
      insertDiscussion.run(
        String(item.id),
        String(item.title),
        String(item.domain || 'Skills & Collaboration'),
        String(item.category || 'Discussion'),
        String(item.body || ''),
        String(item.author || 'Student Researcher'),
        String(item.createdAt || new Date().toISOString().slice(0, 10)),
        JSON.stringify(Array.isArray(item.replies) ? item.replies : [])
      );
    }

    const insertQuestion = db.prepare(`
      INSERT OR IGNORE INTO questions (id, payload_json) VALUES (?, ?)
    `);
    for (const item of [...(legacy.questions || [])].reverse()) {
      if (!item?.id) continue;
      insertQuestion.run(String(item.id), JSON.stringify(item));
    }

    const insertFeedItem = db.prepare(`
      INSERT OR IGNORE INTO feed_items (id, payload_json) VALUES (?, ?)
    `);
    for (const item of [...(legacy.feedItems || [])].reverse()) {
      if (!item?.id) continue;
      insertFeedItem.run(String(item.id), JSON.stringify(item));
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getDb() {
  if (dbInstance) return dbInstance;

  const dbPath = resolveDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  dbInstance = new DatabaseSync(dbPath);
  createSchema(dbInstance);
  migrateLegacyJsonStore(dbInstance);

  return dbInstance;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
