import { createHmac, randomUUID } from 'node:crypto';
import {
  getStudentEmailError,
  validateGnuIndiaEmail,
  validateMembershipPayload,
} from '../server/validators.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const fail = (status, error) => res.status(status).json({ ok: false, error });

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405, 'Method not allowed.');
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    return fail(415, 'JSON is required.');
  }

  let input = req.body;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      return fail(400, 'Invalid application.');
    }
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return fail(400, 'Invalid application.');
  }
  if (['website', 'companyWebsite', 'honeypot', '_gotcha', '_hp'].some((k) => input[k])) {
    return fail(400, 'Invalid application.');
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return fail(503, 'Sign-ups are temporarily unavailable.');
  }

  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!bearer) {
    return fail(401, getStudentEmailError());
  }

  const sbHeaders = { apikey: key, Authorization: 'Bearer ' + key };
  const request = (path, { method = 'POST', body, extra = {} } = {}) =>
    fetch(new URL(path, url), {
      method,
      headers: {
        ...sbHeaders,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...extra,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(9000),
    });

  try {
    // 1. Verify student identity via Supabase Auth
    const userRes = await fetch(new URL('/auth/v1/user', url), {
      headers: { apikey: key, Authorization: 'Bearer ' + bearer },
      signal: AbortSignal.timeout(7000),
    });
    if (!userRes.ok) {
      return fail(401, 'Invalid or expired university session.');
    }
    const sbUser = await userRes.json();
    const emailCheck = validateGnuIndiaEmail(sbUser?.email || '');
    if (!sbUser?.id || !emailCheck.valid) {
      return fail(403, getStudentEmailError());
    }

    // 2. Validate form fields (UICSA + BCA/MCA/BSc + Roll Number + Mobile)
    const memberCheck = validateMembershipPayload({ ...input, email: emailCheck.email });
    if (!memberCheck.ok) {
      return fail(400, memberCheck.error);
    }
    if (!memberCheck.data.rollNumber) {
      return fail(400, 'University roll number is required.');
    }
    if (!memberCheck.data.mobileNumber) {
      return fail(400, 'Mobile number is required.');
    }

    // 3. Rate limiting
    const client = String(
      req.headers['x-vercel-forwarded-for'] ||
        req.headers['x-forwarded-for'] ||
        req.socket?.remoteAddress ||
        'unknown'
    )
      .split(',')[0]
      .trim();
    for (const [scope, value, max] of [
      ['ip', client, 10],
      ['email', emailCheck.email, 5],
    ]) {
      const hash = createHmac('sha256', key).update(value).digest('hex');
      const limit = await request('/rest/v1/rpc/check_rate_limit', {
        body: { p_key: 'join:' + scope + ':' + hash, p_window_ms: 600000, p_max: max },
      });
      if (!limit.ok) return fail(503, 'Sign-ups are temporarily unavailable.');
      if ((await limit.json()) !== true) return fail(429, 'Too many attempts. Please try again later.');
    }

    // 4. Prevent duplicate active membership by normalized email OR roll number
    const dupQuery = `/rest/v1/memberships?or=(email.eq.${encodeURIComponent(emailCheck.email)},roll_number.eq.${encodeURIComponent(memberCheck.data.rollNumber)})&select=reference_id,allow_resubmit&order=submitted_at.desc&limit=1`;
    const existingRes = await request(dupQuery, { method: 'GET' });
    if (existingRes.ok) {
      const existingRows = await existingRes.json();
      if (existingRows?.[0] && !existingRows[0].allow_resubmit) {
        return fail(409, 'An active membership application already exists for this email or roll number.');
      }
    }

    const referenceId = 'INNO-' + randomUUID().toUpperCase();
    const submittedAt = new Date().toISOString();

    await request('/rest/v1/student_profiles', {
      body: {
        id: sbUser.id,
        email: emailCheck.email,
        full_name: memberCheck.data.fullName,
        department: memberCheck.data.program,
        academic_year: memberCheck.data.yearOfStudy,
        updated_at: submittedAt,
      },
      extra: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    });

    const saved = await request('/rest/v1/memberships', {
      body: {
        reference_id: referenceId,
        user_id: sbUser.id,
        full_name: memberCheck.data.fullName,
        roll_number: memberCheck.data.rollNumber,
        email: emailCheck.email,
        mobile_number: memberCheck.data.mobileNumber,
        department: memberCheck.data.department,
        program: memberCheck.data.program,
        year_of_study: memberCheck.data.yearOfStudy,
        preferred_domain: memberCheck.data.preferredDomain,
        skills: memberCheck.data.skills,
        motivation: memberCheck.data.motivation,
        status: 'New',
        consent_to_publish: memberCheck.data.consentToPublish,
        submitted_at: submittedAt,
        updated_at: submittedAt,
      },
      extra: { Prefer: 'return=minimal' },
    });
    if (!saved.ok) {
      return fail(503, 'Your application could not be saved. Please try again.');
    }

    return res.status(201).json({
      ok: true,
      referenceId,
      submittedAt,
      data: {
        referenceId,
        fullName: memberCheck.data.fullName,
        rollNumber: memberCheck.data.rollNumber,
        email: emailCheck.email,
        department: memberCheck.data.department,
        program: memberCheck.data.program,
        status: 'New',
      },
    });
  } catch {
    return fail(503, 'Your application could not be saved. Please try again.');
  }
}
