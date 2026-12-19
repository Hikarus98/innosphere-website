import { closeDb, getDb } from './db.js';

function parseJsonArray(raw) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapSubmissionRow(row) {
  const submission = {
    id: row.id,
    type: row.type,
    era: row.era,
    domain: row.domain,
    title: row.title,
    summary: row.summary,
    link: row.link,
    author: row.author,
    status: row.status,
    feedback: row.feedback,
    submittedAt: row.submitted_at,
  };
  if (row.reviewed_at) {
    submission.reviewedAt = row.reviewed_at;
  }
  return submission;
}

function mapTopicRow(row) {
  return {
    id: row.id,
    title: row.title,
    era: row.era,
    domain: row.domain,
    description: row.description,
    background: row.background,
    tags: parseJsonArray(row.tags_json),
    popularity: row.popularity,
    createdAt: row.created_at,
    publications: parseJsonArray(row.publications_json),
    relatedProjects: parseJsonArray(row.related_projects_json),
    contributors: parseJsonArray(row.contributors_json),
  };
}

function mapEventRow(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    venue: row.venue,
    details: row.details,
  };
}

function mapDiscussionRow(row) {
  return {
    id: row.id,
    title: row.title,
    domain: row.domain,
    category: row.category,
    body: row.body,
    author: row.author,
    createdAt: row.created_at,
    replies: parseJsonArray(row.replies_json),
  };
}

function mapMembershipRow(row) {
  return {
    referenceId: row.reference_id,
    fullName: row.full_name,
    email: row.email,
    department: row.department,
    yearOfStudy: row.year_of_study,
    preferredDomain: row.preferred_domain,
    skills: row.skills,
    motivation: row.motivation,
    submittedAt: row.submitted_at,
  };
}

function mapTeamMemberRow(row) {
  return {
    id: row.id,
    groupType: row.group_type,
    role: row.role,
    name: row.name,
    department: row.department,
    note: row.note,
    imageUrl: row.image_url,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function initStore() {
  getDb();
}

export function closeStore() {
  closeDb();
}

export function findMembershipByEmail(email) {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT reference_id, full_name, email, department, year_of_study,
              preferred_domain, skills, motivation, submitted_at
       FROM memberships
       WHERE email = ? COLLATE NOCASE`
    )
    .get(email);
  return row ? mapMembershipRow(row) : null;
}

export function membershipReferenceExists(referenceId) {
  const db = getDb();
  const row = db.prepare('SELECT 1 AS found FROM memberships WHERE reference_id = ?').get(referenceId);
  return Boolean(row);
}

export function createMembership(record) {
  const db = getDb();
  db.prepare(`
    INSERT INTO memberships (
      reference_id, full_name, email, department, year_of_study,
      preferred_domain, skills, motivation, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    record.referenceId,
    record.fullName,
    record.email,
    record.department,
    record.yearOfStudy,
    record.preferredDomain,
    record.skills,
    record.motivation,
    record.submittedAt
  );
  return { ...record };
}

export function submissionIdExists(id) {
  const db = getDb();
  const row = db.prepare('SELECT 1 AS found FROM submissions WHERE id = ?').get(id);
  return Boolean(row);
}

export function createSubmission(submission) {
  const db = getDb();
  db.prepare(`
    INSERT INTO submissions (
      id, type, era, domain, title, summary, link, author,
      status, feedback, submitted_at, reviewed_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
  `).run(
    submission.id,
    submission.type,
    submission.era,
    submission.domain,
    submission.title,
    submission.summary,
    submission.link,
    submission.author,
    submission.status,
    submission.feedback,
    submission.submittedAt
  );
  return { ...submission };
}

export function reviewSubmission(id, { decision, feedback, reviewedAt }) {
  const db = getDb();
  const result = db
    .prepare(`
      UPDATE submissions
      SET status = ?, feedback = ?, reviewed_at = ?
      WHERE id = ?
    `)
    .run(decision, feedback, reviewedAt, id);

  if (result.changes === 0) return null;

  const updated = db.prepare('SELECT * FROM submissions WHERE id = ?').get(id);
  return updated ? mapSubmissionRow(updated) : null;
}

export function createTopic(topic) {
  const db = getDb();
  db.prepare(`
    INSERT INTO topics (
      id, title, era, domain, description, background, tags_json,
      popularity, created_at, publications_json, related_projects_json, contributors_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    topic.id,
    topic.title,
    topic.era,
    topic.domain,
    topic.description,
    topic.background,
    JSON.stringify(topic.tags),
    topic.popularity,
    topic.createdAt,
    JSON.stringify(topic.publications),
    JSON.stringify(topic.relatedProjects),
    JSON.stringify(topic.contributors)
  );
  return { ...topic };
}

export function createEvent(event) {
  const db = getDb();
  db.prepare(`
    INSERT INTO events (id, title, date, venue, details)
    VALUES (?, ?, ?, ?, ?)
  `).run(event.id, event.title, event.date, event.venue, event.details);
  return { ...event };
}

export function createDiscussion(thread) {
  const db = getDb();
  db.prepare(`
    INSERT INTO discussions (
      id, title, domain, category, body, author, created_at, replies_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    thread.id,
    thread.title,
    thread.domain,
    thread.category,
    thread.body,
    thread.author,
    thread.createdAt,
    JSON.stringify(thread.replies)
  );
  return { ...thread };
}

export function deleteDiscussion(id) {
  const db = getDb();
  db.prepare('DELETE FROM discussions WHERE id = ?').run(id);
}

export function listTeamMembers() {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM team_members ORDER BY display_order ASC, seq ASC')
    .all()
    .map(mapTeamMemberRow);

  return {
    faculty: rows.filter((m) => m.groupType === 'faculty'),
    studentLeadership: rows.filter((m) => m.groupType === 'student_leadership'),
  };
}

export function getTeamMemberById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM team_members WHERE id = ?').get(id);
  return row ? mapTeamMemberRow(row) : null;
}

export function createTeamMember(member) {
  const db = getDb();
  db.prepare(`
    INSERT INTO team_members (
      id, group_type, role, name, department, note,
      image_url, display_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    member.id,
    member.groupType,
    member.role,
    member.name,
    member.department,
    member.note,
    member.imageUrl,
    member.displayOrder,
    member.createdAt,
    member.updatedAt
  );
  return { ...member };
}

export function updateTeamMember(id, updates) {
  const db = getDb();
  const existing = getTeamMemberById(id);
  if (!existing) return null;

  const next = {
    groupType: updates.groupType ?? existing.groupType,
    role: updates.role ?? existing.role,
    name: updates.name ?? existing.name,
    department: updates.department ?? existing.department,
    note: updates.note ?? existing.note,
    imageUrl: updates.imageUrl ?? existing.imageUrl,
    displayOrder: updates.displayOrder ?? existing.displayOrder,
    updatedAt: updates.updatedAt || new Date().toISOString(),
  };

  db.prepare(`
    UPDATE team_members
    SET group_type = ?, role = ?, name = ?, department = ?, note = ?,
        image_url = ?, display_order = ?, updated_at = ?
    WHERE id = ?
  `).run(
    next.groupType,
    next.role,
    next.name,
    next.department,
    next.note,
    next.imageUrl,
    next.displayOrder,
    next.updatedAt,
    id
  );

  return getTeamMemberById(id);
}

export function deleteTeamMember(id) {
  const db = getDb();
  const existing = getTeamMemberById(id);
  if (!existing) return null;
  db.prepare('DELETE FROM team_members WHERE id = ?').run(id);
  return existing;
}

export function createAdminSession(token, expiresAt) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  db.prepare('INSERT INTO admin_sessions (token, created_at, expires_at) VALUES (?, ?, ?)').run(
    token,
    now,
    expiresAt
  );
}

export function isValidAdminSession(token) {
  if (!token) return false;
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  const row = db
    .prepare('SELECT 1 AS valid FROM admin_sessions WHERE token = ? AND expires_at > ?')
    .get(token, now);
  return Boolean(row);
}

export function deleteAdminSession(token) {
  if (!token) return;
  const db = getDb();
  db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token);
}

export function getState() {
  const db = getDb();

  const submissions = db.prepare('SELECT * FROM submissions ORDER BY seq DESC').all().map(mapSubmissionRow);
  const topics = db.prepare('SELECT * FROM topics ORDER BY seq DESC').all().map(mapTopicRow);
  const events = db.prepare('SELECT * FROM events ORDER BY seq DESC').all().map(mapEventRow);
  const discussions = db.prepare('SELECT * FROM discussions ORDER BY seq DESC').all().map(mapDiscussionRow);
  const questions = db
    .prepare('SELECT payload_json FROM questions ORDER BY seq DESC')
    .all()
    .map((r) => JSON.parse(r.payload_json));
  const feedItems = db
    .prepare('SELECT payload_json FROM feed_items ORDER BY seq DESC')
    .all()
    .map((r) => JSON.parse(r.payload_json));

  const membershipCount = db.prepare('SELECT COUNT(*) AS count FROM memberships').get().count;
  const team = listTeamMembers();

  return {
    submissions,
    topics,
    questions,
    feedItems,
    discussions,
    events,
    team,
    analytics: {
      membershipCount,
      submissionCount: submissions.length,
      topicCount: topics.length,
      discussionCount: discussions.length,
      eventCount: events.length,
    },
  };
}
