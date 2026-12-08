/**
 * ResearchVerse Service Layer
 * Connects to `/api/*` backend endpoints with local-storage fallback when offline.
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
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function assertAdminRole(user) {
  if (!user || user.role !== 'admin') {
    throw new Error('Unauthorized: Administrator privileges are required on the server.');
  }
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
    // Fallback when backend is offline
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
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': user.role,
      },
      body: JSON.stringify({ decision, feedback }),
    });
    if (res.ok) {
      const json = await res.json();
      return json.submission;
    }
  } catch {
    // Fallback when backend is offline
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
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': user.role,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.topic;
    }
  } catch {
    // Fallback when backend is offline
  }
  return null;
}

export async function createEventOnServer({ user, payload }) {
  assertAdminRole(user);
  try {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-role': user.role,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const json = await res.json();
      return json.event;
    }
  } catch {
    // Fallback when backend is offline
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
    // Fallback when backend is offline
  }
  return null;
}

export async function deleteDiscussionOnServer({ user, id }) {
  assertAdminRole(user);
  try {
    await fetch(`/api/discussions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { 'x-user-role': user.role },
    });
  } catch {
    // Fallback when backend is offline
  }
}
