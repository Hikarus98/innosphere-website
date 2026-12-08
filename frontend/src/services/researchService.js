/**
 * ResearchVerse Service Layer
 * Connects all frontend actions to `/api/*` backend endpoints with local-storage fallback.
 */

const STORAGE_KEY = 'researchverse_local_state_v1';
const ADMIN_TOKEN_DEFAULT = 'researchverse-admin-dev';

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

export function assertAdminRole(user) {
  if (!user || user.role !== 'admin') {
    throw new Error('Unauthorized: Administrator privileges are required on the server.');
  }
}

function adminHeaders(user) {
  return {
    'Content-Type': 'application/json',
    'x-admin-token': user?.adminToken || ADMIN_TOKEN_DEFAULT,
  };
}

export async function fetchBackendState() {
  try {
    const res = await fetch('/api/state');
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchMembershipsOnServer(user) {
  assertAdminRole(user);
  try {
    const res = await fetch('/api/memberships', {
      headers: { 'x-admin-token': user?.adminToken || ADMIN_TOKEN_DEFAULT },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.memberships || [];
  } catch {
    return null;
  }
}

export async function createSubmission(payload) {
  try {
    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.submission;
    }
  } catch {
    // Offline fallback
  }
  return {
    id: `SUB-${Date.now().toString().slice(-6)}`,
    ...payload,
    status: 'Pending Review',
    feedback: '',
    submittedAt: new Date().toISOString(),
  };
}

export async function reviewSubmissionOnServer({ user, submissionId, decision, feedback }) {
  assertAdminRole(user);
  try {
    const res = await fetch(`/api/submissions/${encodeURIComponent(submissionId)}/review`, {
      method: 'PATCH',
      headers: adminHeaders(user),
      body: JSON.stringify({ decision, feedback }),
    });
    if (res.ok) {
      const json = await res.json();
      return json.submission;
    }
  } catch {
    // Offline fallback
  }
  return {
    id: submissionId,
    status: decision,
    feedback: feedback || '',
    reviewedAt: new Date().toISOString(),
  };
}

export async function createTopicOnServer({ user, payload }) {
  assertAdminRole(user);
  try {
    const res = await fetch('/api/topics', {
      method: 'POST',
      headers: adminHeaders(user),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.topic;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function addQuestionContributionOnServer({ questionId, author, text }) {
  try {
    const res = await fetch(`/api/questions/${encodeURIComponent(questionId)}/contributions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text }),
    });
    if (res.ok) {
      const json = await res.json();
      return json.question;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function toggleFeedLikeOnServer(id) {
  try {
    const res = await fetch(`/api/feed/${encodeURIComponent(id)}/like`, { method: 'POST' });
    if (res.ok) {
      const json = await res.json();
      return json.item;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function toggleFeedBookmarkOnServer(id) {
  try {
    const res = await fetch(`/api/feed/${encodeURIComponent(id)}/bookmark`, { method: 'POST' });
    if (res.ok) {
      const json = await res.json();
      return json.item;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function addFeedCommentOnServer({ id, author, text }) {
  try {
    const res = await fetch(`/api/feed/${encodeURIComponent(id)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text }),
    });
    if (res.ok) {
      const json = await res.json();
      return json.item;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function createDiscussionOnServer(payload) {
  try {
    const res = await fetch('/api/discussions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.thread;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function addDiscussionReplyOnServer({ threadId, author, text }) {
  try {
    const res = await fetch(`/api/discussions/${encodeURIComponent(threadId)}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, text }),
    });
    if (res.ok) {
      const json = await res.json();
      return json.thread;
    }
  } catch {
    // Offline fallback
  }
  return null;
}

export async function deleteDiscussionOnServer({ user, id }) {
  assertAdminRole(user);
  try {
    await fetch(`/api/discussions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': user?.adminToken || ADMIN_TOKEN_DEFAULT },
    });
  } catch {
    // Offline fallback
  }
}

export async function createEventOnServer({ user, payload }) {
  assertAdminRole(user);
  try {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: adminHeaders(user),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.event;
    }
  } catch {
    // Offline fallback
  }
  return null;
}
