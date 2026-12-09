import { createHmac, randomUUID } from 'node:crypto';
const fields = {
  fullName: ['full_name', 2, 120],
  email: ['email', 3, 180],
  department: ['department', 1, 120],
  yearOfStudy: ['year_of_study', 1, 80],
  preferredDomain: ['preferred_domain', 1, 120],
  skills: ['skills', 1, 400],
  motivation: ['motivation', 15, 2000],
};
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ ok: false, error });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return fail(405, 'Method not allowed.'); }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return fail(415, 'JSON is required.');
  let input = req.body;
  if (typeof input === 'string') { try { input = JSON.parse(input); } catch { return fail(400, 'Invalid application.'); } }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return fail(400, 'Invalid application.');
  if (['website', 'companyWebsite', 'honeypot', '_gotcha'].some(k => input[k])) return fail(400, 'Invalid application.');
  const record = {};
  for (const [key, [column, min, max]] of Object.entries(fields)) {
    const value = typeof input[key] === 'string' ? input[key].trim() : '';
    if (value.length < min || value.length > max) return fail(400, 'Check the ' + key + ' field.');
    record[column] = value;
  }
  record.email = record.email.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) return fail(400, 'Enter a valid email.');
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return fail(503, 'Sign-ups are temporarily unavailable.');
  const headers = { 'Content-Type': 'application/json', apikey: key, Authorization: 'Bearer ' + key };
  const request = (path, body, extra) => fetch(new URL('/rest/v1/' + path, url), { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify(body), signal: AbortSignal.timeout(7000) });
  try {
    const client = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    for (const [scope, value, max] of [['ip', client, 10], ['email', record.email, 3]]) {
      const hash = createHmac('sha256', key).update(value).digest('hex');
      const limit = await request('rpc/check_rate_limit', { p_key: 'join:' + scope + ':' + hash, p_window_ms: 600000, p_max: max });
      if (!limit.ok) return fail(503, 'Sign-ups are temporarily unavailable.');
      if ((await limit.json()) !== true) return fail(429, 'Too many attempts. Please try again later.');
    }
    record.reference_id = 'INNO-' + randomUUID().toUpperCase();
    record.submitted_at = new Date().toISOString();
    const saved = await request('memberships', record, { Prefer: 'return=minimal' });
    if (!saved.ok) return fail(503, 'Your application could not be saved. Please try again.');
    return res.status(201).json({ ok: true, referenceId: record.reference_id, submittedAt: record.submitted_at });
  } catch {
    return fail(503, 'Your application could not be saved. Please try again.');
  }
}