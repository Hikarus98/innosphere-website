import { createHmac, randomUUID } from 'node:crypto';
import {
  STUDENT_EMAIL_ERROR,
  validateGnuIndiaEmail,
  validateMembershipPayload,
  validatePdfPayload,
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
    return fail(401, 'Sign in with your official @gnuindia.org email before applying.');
  }

  const sbHeaders = { apikey: key, Authorization: 'Bearer ' + key };
  const request = (path, { method = 'POST', body, raw, extra = {} } = {}) =>
    fetch(new URL(path, url), {
      method,
      headers: {
        ...sbHeaders,
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...extra,
      },
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
      signal: AbortSignal.timeout(9000),
    });

  try {
    // 1. Verify student identity via Supabase Auth
    const userRes = await fetch(new URL('/auth/v1/user', url), {
      headers: { apikey: key, Authorization: 'Bearer ' + bearer },
      signal: AbortSignal.timeout(7000),
    });
    if (!userRes.ok) {
      return fail(401, 'Invalid or expired student session.');
    }
    const sbUser = await userRes.json();
    const emailCheck = validateGnuIndiaEmail(sbUser?.email || '');
    if (!sbUser?.id || !emailCheck.valid) {
      return fail(403, STUDENT_EMAIL_ERROR);
    }

    // 2. Validate form fields & PDF
    const memberCheck = validateMembershipPayload({ ...input, email: emailCheck.email });
    if (!memberCheck.ok) {
      return fail(400, memberCheck.error);
    }
    const pdfCheck = validatePdfPayload(input.pdf);
    if (!pdfCheck.ok) {
      return fail(400, pdfCheck.error);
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

    // 4. Prevent duplicate active membership unless allow_resubmit = true
    const existingRes = await request(
      `/rest/v1/memberships?user_id=eq.${encodeURIComponent(sbUser.id)}&select=reference_id,allow_resubmit&order=submitted_at.desc&limit=1`,
      { method: 'GET' }
    );
    if (existingRes.ok) {
      const existingRows = await existingRes.json();
      if (existingRows?.[0] && !existingRows[0].allow_resubmit) {
        return fail(409, 'An active membership application already exists for your account.');
      }
    }

    // 5. Upload PDF to private research-papers bucket
    const fileId = randomUUID();
    const storagePath = `papers/${sbUser.id}/${fileId}.pdf`;
    const uploadRes = await request(`/storage/v1/object/research-papers/${storagePath}`, {
      method: 'POST',
      raw: pdfCheck.buffer,
      extra: { 'Content-Type': 'application/pdf', 'x-upsert': 'false' },
    });
    if (!uploadRes.ok) {
      return fail(503, 'Unable to store PDF upload. Please try again.');
    }

    const referenceId = 'INNO-' + randomUUID().toUpperCase();
    const submittedAt = new Date().toISOString();

    try {
      // 6. Save paper_files metadata
      const fileMetaRes = await request('/rest/v1/paper_files', {
        body: {
          id: fileId,
          bucket: 'research-papers',
          storage_path: storagePath,
          original_filename: pdfCheck.filename,
          mime_type: 'application/pdf',
          file_size: pdfCheck.size,
          uploaded_at: submittedAt,
          owner_id: sbUser.id,
          approval_status: 'Pending',
        },
        extra: { Prefer: 'return=minimal' },
      });
      if (!fileMetaRes.ok) throw new Error('paper_files insert failed');

      // 7. Upsert student_profiles
      await request('/rest/v1/student_profiles', {
        body: {
          id: sbUser.id,
          email: emailCheck.email,
          full_name: memberCheck.data.fullName,
          department: memberCheck.data.department,
          academic_year: memberCheck.data.yearOfStudy,
          updated_at: submittedAt,
        },
        extra: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      });

      // 8. Save memberships record
      const saved = await request('/rest/v1/memberships', {
        body: {
          reference_id: referenceId,
          user_id: sbUser.id,
          full_name: memberCheck.data.fullName,
          email: emailCheck.email,
          department: memberCheck.data.department,
          year_of_study: memberCheck.data.yearOfStudy,
          preferred_domain: memberCheck.data.preferredDomain,
          skills: memberCheck.data.skills,
          motivation: memberCheck.data.motivation,
          status: 'New',
          consent_to_publish: memberCheck.data.consentToPublish,
          paper_file_id: fileId,
          submitted_at: submittedAt,
          updated_at: submittedAt,
        },
        extra: { Prefer: 'return=minimal' },
      });
      if (!saved.ok) throw new Error('memberships insert failed');

      // 9. Link membership_id on paper_files
      await request(`/rest/v1/paper_files?id=eq.${encodeURIComponent(fileId)}`, {
        method: 'PATCH',
        body: { membership_id: referenceId },
        extra: { Prefer: 'return=minimal' },
      });

      return res.status(201).json({
        ok: true,
        referenceId,
        submittedAt,
        data: {
          referenceId,
          fullName: memberCheck.data.fullName,
          email: emailCheck.email,
          department: memberCheck.data.department,
          preferredDomain: memberCheck.data.preferredDomain,
          paperFileId: fileId,
        },
      });
    } catch {
      // Rollback orphaned storage object on DB failure
      await request(`/storage/v1/object/research-papers/${storagePath}`, { method: 'DELETE' }).catch(() => {});
      return fail(503, 'Your application could not be saved. Please try again.');
    }
  } catch {
    return fail(503, 'Your application could not be saved. Please try again.');
  }
}
