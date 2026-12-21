/**
 * ResearchVerse Service Layer
 * Production uses Vercel Serverless (`/api/*`) + Supabase with HttpOnly admin cookie auth.
 */

const STORAGE_KEY = 'researchverse_local_state_v1';

export function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePersistedState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function request(action, { body, query = '', read = false, bearerToken = '' } = {}) {
  const isSimpleRead = read && ['state', 'team', 'health'].includes(action) && !query;
  const url = isSimpleRead
    ? `/api/${action}`
    : `/api/research?action=${encodeURIComponent(action)}${query ? `&${query}` : ''}`;
  const method = read ? 'GET' : 'POST';
  const headers = {};
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }
  let payload;
  if (method !== 'GET') {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body || {});
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: payload,
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new Error('Could not connect to the server. Nothing was saved.');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.ok !== true) {
    throw new Error(data?.error || 'Server request failed. Please try again.');
  }
  return data;
}

export async function fetchBackendState(studentToken = '') {
  try {
    return await request('state', { read: true, bearerToken: studentToken });
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  try {
    return await request('session', { read: true });
  } catch {
    return { ok: false, authenticated: false };
  }
}

export async function verifyAdminSession() {
  const res = await getAdminSession();
  return Boolean(res?.authenticated);
}

export async function loginAdmin(email, password) {
  return request('login', { body: { email, password } });
}

export async function logoutAdmin() {
  await request('logout', { body: {} }).catch(() => {});
}

export function assertAdminRole(user) {
  if (!user || user.role !== 'admin') {
    throw new Error('Unauthorized: Administrator authentication is required.');
  }
}

// Research Papers & Private Signed URLs
export async function fetchResearchPapers(studentToken = '') {
  const data = await request('papers-list', { read: true, bearerToken: studentToken });
  return data.papers || [];
}

export async function submitResearchPaper({ payload, studentToken }) {
  if (!studentToken) {
    throw new Error('Sign in with your official @gnuindia.org email to submit a research paper.');
  }
  return request('paper-submit', { body: payload, bearerToken: studentToken });
}

export async function getPaperSignedUrl(paperId, studentToken = '', mode = 'download') {
  return request('paper-download', {
    read: true,
    query: `id=${encodeURIComponent(paperId)}&mode=${encodeURIComponent(mode)}`,
    bearerToken: studentToken,
  });
}

export async function updateResearchPaper({ payload, studentToken }) {
  if (!studentToken) {
    throw new Error('University sign-in required.');
  }
  return request('paper-update', { body: payload, bearerToken: studentToken });
}

export async function submitContactInquiry(payload) {
  return request('contact-submit', { body: payload });
}

export async function fetchContactInquiriesOnServer(user) {
  assertAdminRole(user);
  const data = await request('contact-list', { read: true });
  return data.inquiries || [];
}

export async function fetchAuditLogsOnServer(user) {
  assertAdminRole(user);
  const data = await request('audit-list', { read: true });
  return data.logs || [];
}

export async function getFileSignedUrl(fileId, studentToken = '') {
  return request('file-signed-url', {
    read: true,
    query: `id=${encodeURIComponent(fileId)}`,
    bearerToken: studentToken,
  });
}

export async function reviewPaperOnServer({ user, paperId, publicationStatus, approvalStatus, adminNotes, studentToken = '' }) {
  if (user?.role !== 'admin' && user?.role !== 'faculty') {
    throw new Error('Unauthorized: Administrator or Faculty review permission required.');
  }
  const data = await request('paper-review', {
    body: { id: paperId, publicationStatus, approvalStatus, adminNotes },
    bearerToken: user?.role === 'faculty' ? studentToken : '',
  });
  return data.paper;
}

// Memberships
export async function fetchMembershipsOnServer(user) {
  assertAdminRole(user);
  const data = await request('memberships-list', { read: true });
  return data.memberships || [];
}

export async function reviewMembershipOnServer({ user, referenceId, status, adminNotes, allowResubmit }) {
  assertAdminRole(user);
  const data = await request('membership-review', {
    body: { referenceId, status, adminNotes, allowResubmit },
  });
  return data.membership;
}

// Team Management (Faculty & Student Leadership)
function encodePhoto(file) {
  if (!file) return Promise.resolve(undefined);
  if (file.size > 2 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return Promise.reject(new Error('Use a JPG, PNG or WEBP image of 2 MB or smaller.'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ type: file.type, data: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
}

export async function fetchTeam() {
  return request('team', { read: true });
}

export async function saveTeamMember({ id, fields, photo }) {
  const body = { ...fields, ...(id ? { id } : {}), photo: await encodePhoto(photo) };
  const data = await request(id ? 'team-update' : 'team-add', { body });
  return data.member;
}

export async function deleteTeamMember(id) {
  return request('team-delete', { body: { id } });
}

// Events
export async function upsertEventOnServer({ user, payload }) {
  assertAdminRole(user);
  const action = payload?.id ? 'event-update' : 'event-add';
  const data = await request(action, { body: payload });
  return data.event;
}

export async function createEventOnServer({ user, payload }) {
  return upsertEventOnServer({ user, payload });
}

export async function deleteEventOnServer({ user, id }) {
  assertAdminRole(user);
  return request('event-delete', { body: { id } });
}

// CMS (Projects, Announcements, Site Settings)
export async function saveCmsItemOnServer({ user, kind, id, payload }) {
  assertAdminRole(user);
  const data = await request('cms-save', { body: { kind, id, payload } });
  return data.item;
}

export async function deleteCmsItemOnServer({ user, kind, id }) {
  assertAdminRole(user);
  return request('cms-delete', { body: { kind, id } });
}

// Legacy / Community helpers
export async function createSubmission(payload) {
  const data = await request('submission-add', { body: payload });
  return data.submission;
}

export async function reviewSubmissionOnServer({ user, submissionId, decision, feedback }) {
  assertAdminRole(user);
  const data = await request('submission-review', {
    body: { id: submissionId, decision, feedback },
  });
  return data.submission;
}

export async function createTopicOnServer({ user, payload }) {
  assertAdminRole(user);
  const data = await request('topic-add', { body: payload });
  return data.topic;
}

export async function createDiscussionOnServer(payload) {
  try {
    const data = await request('discussion-add', { body: payload });
    return data.thread;
  } catch {
    return null;
  }
}

export async function deleteDiscussionOnServer({ user, id }) {
  assertAdminRole(user);
  return request('discussion-delete', { body: { id } });
}

export async function addQuestionContributionOnServer() {
  return null;
}

export async function toggleFeedLikeOnServer() {
  return null;
}

export async function toggleFeedBookmarkOnServer() {
  return null;
}

export async function addFeedCommentOnServer() {
  return null;
}

export async function addDiscussionReplyOnServer() {
  return null;
}
