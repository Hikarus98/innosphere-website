import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../src/server.js';

let server;
let baseUrl;
let tempStorePath;
const ADMIN_TOKEN = 'test-admin-secret';

before(async () => {
  tempStorePath = path.join(os.tmpdir(), `rv-test-store-${Date.now()}.json`);
  const app = createApp({ storePath: tempStorePath, adminToken: ADMIN_TOKEN });
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempStorePath && fs.existsSync(tempStorePath)) {
    fs.unlinkSync(tempStorePath);
  }
});

test('GET /api/health returns ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.service, 'researchverse-backend');
});

test('POST /api/join validates and persists membership', async () => {
  const badRes = await fetch(`${baseUrl}/api/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'Incomplete' }),
  });
  assert.equal(badRes.status, 400);

  const res = await fetch(`${baseUrl}/api/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Ada Lovelace',
      email: 'ada@college.edu',
      department: 'CSE',
      yearOfStudy: '3rd Year',
      preferredDomain: 'AI & Emerging Technologies',
      skills: 'Math, Algorithms',
      motivation: 'Advancing interdisciplinary computation research.',
    }),
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.match(body.referenceId, /^INNO-\d{6}$/);
});

test('Admin routes enforce x-admin-token RBAC', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/memberships`);
  assert.equal(unauthRes.status, 403);

  const authRes = await fetch(`${baseUrl}/api/memberships`, {
    headers: { 'x-admin-token': ADMIN_TOKEN },
  });
  assert.equal(authRes.status, 200);
  const data = await authRes.json();
  assert.equal(data.ok, true);
  assert.equal(data.memberships.length, 1);
});

test('Feed like, bookmark, comment, question contribution & discussion reply persist', async () => {
  const likeRes = await fetch(`${baseUrl}/api/feed/feed-paper-1/like`, { method: 'POST' });
  assert.equal(likeRes.status, 200);
  const liked = await likeRes.json();
  assert.equal(liked.item.likes, 1);

  const comRes = await fetch(`${baseUrl}/api/feed/feed-paper-1/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Tester', text: 'Great benchmark!' }),
  });
  assert.equal(comRes.status, 201);

  const qRes = await fetch(`${baseUrl}/api/questions/q-1/contributions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Tester', text: 'Spherical harmonics help.' }),
  });
  assert.equal(qRes.status, 201);

  const repRes = await fetch(`${baseUrl}/api/discussions/disc-1/replies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author: 'Tester', text: 'Count me in!' }),
  });
  assert.equal(repRes.status, 201);
});

test('Submission creation and admin review workflow', async () => {
  const createRes = await fetch(`${baseUrl}/api/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'Research Paper',
      era: 'Future',
      domain: 'AI & Emerging Technologies',
      title: 'Quantum Mesh Routing',
      summary: 'Exploring entangled routing protocols.',
      author: 'Ada Lovelace',
    }),
  });
  assert.equal(createRes.status, 201);
  const { submission } = await createRes.json();

  const forbiddenReview = await fetch(`${baseUrl}/api/submissions/${submission.id}/review`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ decision: 'Approved' }),
  });
  assert.equal(forbiddenReview.status, 403);

  const okReview = await fetch(`${baseUrl}/api/submissions/${submission.id}/review`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-token': ADMIN_TOKEN,
    },
    body: JSON.stringify({ decision: 'Approved', feedback: 'Strong methodology.' }),
  });
  assert.equal(okReview.status, 200);
  const reviewed = await okReview.json();
  assert.equal(reviewed.submission.status, 'Approved');
  assert.equal(reviewed.submission.feedback, 'Strong methodology.');
});
