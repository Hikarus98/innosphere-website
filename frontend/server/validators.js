const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BASIC_EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

export const DEPARTMENT = 'UICSA';
export const PROGRAMS = ['BCA', 'MCA', 'BSc'];

export function getAllowedEmailDomain() {
  return (process.env.ALLOWED_EMAIL_DOMAIN || 'gnuindia.org').trim().toLowerCase();
}

export function getStudentEmailError() {
  return `Use your official @${getAllowedEmailDomain()} email address.`;
}

export const STUDENT_EMAIL_ERROR = 'Use your official @gnuindia.org email address.';
export const PASSWORD_POLICY_ERROR =
  'Password must be 8–128 characters and include at least one letter and one number.';

export function validateStudentPassword(password, confirmPassword) {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return { valid: false, error: PASSWORD_POLICY_ERROR };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return { valid: false, error: PASSWORD_POLICY_ERROR };
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }
  return { valid: true, error: '' };
}
export const VALID_DEPARTMENTS = PROGRAMS; // Alias for backward compatibility in tests
export const VALID_CATEGORIES = ['Past', 'Present', 'Future'];
export const VALID_MEMBERSHIP_STATUSES = ['New', 'Reviewing', 'Accepted', 'Rejected'];
export const VALID_PAPER_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Revision Requested',
  'Approved',
  'Rejected',
  'Published',
  'Archived',
];
export const CONTACT_CATEGORIES = [
  'Membership',
  'Research Paper',
  'Technical Support',
  'Events',
  'Collaboration',
  'Other',
];
export const MAX_PDF_BYTES = Number(process.env.MAX_PDF_SIZE_BYTES || 25 * 1024 * 1024);

export function validateGnuIndiaEmail(raw) {
  const allowedDomain = getAllowedEmailDomain();
  const errorMsg = `Use your official @${allowedDomain} email address.`;
  const email = getTrimmedString(raw).toLowerCase();
  if (!email || email.length > 180) {
    return { valid: false, email, error: errorMsg };
  }
  const parts = email.split('@');
  if (parts.length !== 2) {
    return { valid: false, email, error: errorMsg };
  }
  const [localPart, domain] = parts;
  if (!localPart || !BASIC_EMAIL_RE.test(email) || domain !== allowedDomain) {
    return { valid: false, email, error: errorMsg };
  }
  return { valid: true, email, error: '' };
}

function getTrimmedString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

function isPlainObject(body) {
  return Boolean(body) && typeof body === 'object' && !Array.isArray(body);
}

export function validatePdfPayload(pdf, maxBytes = MAX_PDF_BYTES) {
  if (!isPlainObject(pdf)) {
    return { ok: false, error: 'A PDF file upload is required.' };
  }
  const filename = getTrimmedString(pdf.filename).replace(/[/\\]/g, '_');
  if (!filename || !filename.toLowerCase().endsWith('.pdf')) {
    return { ok: false, error: 'Only .pdf files are allowed.' };
  }
  if (getTrimmedString(pdf.mimeType).toLowerCase() !== 'application/pdf') {
    return { ok: false, error: 'Invalid MIME type. Only application/pdf is allowed.' };
  }
  const rawBase64 = getTrimmedString(pdf.contentBase64).replace(/^data:application\/pdf;base64,/, '');
  if (!rawBase64 || rawBase64.length > Math.ceil(maxBytes / 3) * 4 + 16) {
    return { ok: false, error: `PDF exceeds maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  const buffer = Buffer.from(rawBase64, 'base64');
  if (buffer.length === 0 || buffer.length > maxBytes) {
    return { ok: false, error: `PDF must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    return { ok: false, error: 'Invalid PDF file signature.' };
  }
  return { ok: true, filename, buffer, size: buffer.length };
}

export function validatePaperPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const title = getTrimmedString(body.title);
  const abstract = getTrimmedString(body.abstract);
  const program = getTrimmedString(body.program || body.department);
  const publicationYear = getTrimmedString(body.publicationYear || body.academicYear).slice(0, 20);
  const facultyMentor = getTrimmedString(body.facultyMentor).slice(0, 120);
  const doi = getTrimmedString(body.doi).slice(0, 120);
  const externalUrl = getTrimmedString(body.externalUrl).slice(0, 300);
  const publicationStatus = body.publicationStatus === 'Draft' ? 'Draft' : 'Submitted';

  if (title.length < 3 || title.length > 220) {
    return { ok: false, error: 'Title must be 3–220 characters.' };
  }
  if (abstract.length < 20 || abstract.length > 5000) {
    return { ok: false, error: 'Abstract must be 20–5000 characters.' };
  }
  if (!PROGRAMS.includes(program)) {
    return { ok: false, error: `Program must be one of: ${PROGRAMS.join(', ')}.` };
  }

  const toList = (val) =>
    Array.isArray(val)
      ? val.map((x) => getTrimmedString(x)).filter(Boolean)
      : getTrimmedString(val).split(',').map((x) => x.trim()).filter(Boolean);

  return {
    ok: true,
    data: {
      title,
      abstract,
      studentAuthors: toList(body.studentAuthors ?? body.authors),
      facultyAuthors: toList(body.facultyAuthors),
      facultyMentor,
      program,
      publicationYear,
      keywords: toList(body.keywords),
      doi,
      externalUrl,
      publicationStatus,
      consentToPublish: Boolean(body.consentToPublish),
    },
  };
}

export function classifyEventStatus(event, now = new Date()) {
  const startRaw = event?.startAt || event?.start_at;
  const endRaw = event?.endAt || event?.end_at;
  if (!startRaw) return 'Upcoming';
  const start = new Date(startRaw);
  if (Number.isNaN(start.getTime())) return 'Upcoming';
  const end = endRaw ? new Date(endRaw) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const nowMs = now.getTime();
  if (nowMs < start.getTime()) return 'Upcoming';
  if (nowMs <= end.getTime()) return 'Ongoing';
  return 'Completed';
}

export function validateMembershipPayload(body) {
  if (!isPlainObject(body)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  const fullName = getTrimmedString(body.fullName);
  const rollNumber = getTrimmedString(body.rollNumber).toUpperCase();
  const email = getTrimmedString(body.email).toLowerCase();
  const mobileNumber = getTrimmedString(body.mobileNumber);
  const program = getTrimmedString(body.program || body.department);
  const yearOfStudy = getTrimmedString(body.yearOfStudy);
  const preferredDomain = getTrimmedString(body.preferredDomain);
  const skills = getTrimmedString(body.skills);
  const motivation = getTrimmedString(body.motivation);

  if (!fullName || !program || !yearOfStudy || !preferredDomain || !skills || !motivation) {
    return { ok: false, error: 'All membership fields are required.' };
  }
  if (fullName.length < 2 || fullName.length > 100) {
    return { ok: false, error: 'Full name must be between 2 and 100 characters.' };
  }
  if (rollNumber && (rollNumber.length < 4 || rollNumber.length > 40)) {
    return { ok: false, error: 'Roll number must be 4–40 characters.' };
  }
  if (email && (!EMAIL_PATTERN.test(email) || email.length > 254)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (mobileNumber && !/^[0-9+\-\s]{10,15}$/.test(mobileNumber)) {
    return { ok: false, error: 'Please provide a valid 10–15 digit mobile number.' };
  }
  if (!PROGRAMS.includes(program)) {
    return { ok: false, error: `Program must be one of: ${PROGRAMS.join(', ')}.` };
  }
  if (yearOfStudy.length > 80 || preferredDomain.length > 120) {
    return { ok: false, error: 'Field exceeds allowed length.' };
  }
  if (skills.length < 3 || skills.length > 500) {
    return { ok: false, error: 'Skills must be between 3 and 500 characters.' };
  }
  if (motivation.length < 15 || motivation.length > 2000) {
    return { ok: false, error: 'Reason for joining must be between 15 and 2000 characters.' };
  }
  return {
    ok: true,
    data: {
      fullName,
      rollNumber,
      email,
      mobileNumber,
      department: DEPARTMENT,
      program,
      yearOfStudy,
      preferredDomain,
      skills,
      motivation,
      consentToPublish: Boolean(body.consentToPublish),
    },
  };
}

export function validateContactPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Invalid request.' };
  const fullName = getTrimmedString(body.fullName);
  const email = getTrimmedString(body.email).toLowerCase();
  const subject = getTrimmedString(body.subject);
  const category = getTrimmedString(body.category);
  const message = getTrimmedString(body.message);
  if (fullName.length < 2 || fullName.length > 120) return { ok: false, error: 'Full name is required.' };
  if (!EMAIL_PATTERN.test(email) || email.length > 180) return { ok: false, error: 'Valid email is required.' };
  if (subject.length < 3 || subject.length > 160) return { ok: false, error: 'Subject must be 3–160 characters.' };
  if (!CONTACT_CATEGORIES.includes(category)) return { ok: false, error: 'Invalid inquiry category.' };
  if (message.length < 10 || message.length > 3000) return { ok: false, error: 'Message must be 10–3000 characters.' };
  return { ok: true, data: { fullName, email, subject, category, message } };
}

export function validateSubmissionPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a JSON object.' };
  const title = getTrimmedString(body.title);
  const summary = getTrimmedString(body.summary);
  const type = getTrimmedString(body.type) || 'Research Paper';
  const era = getTrimmedString(body.era) || 'Present';
  const domain = getTrimmedString(body.domain) || 'Research & Publications';
  const link = getTrimmedString(body.link);
  const author = getTrimmedString(body.author) || 'Student Researcher';
  if (!title || !summary) return { ok: false, error: 'Title and summary are required.' };
  if (!VALID_CATEGORIES.includes(era)) return { ok: false, error: 'Category must be Past, Present, or Future.' };
  if (title.length > 200 || summary.length > 5000 || link.length > 500) {
    return { ok: false, error: 'Submission fields exceed allowed length.' };
  }
  return { ok: true, data: { type, era, domain, title, summary, link, author } };
}

export function validateReviewPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a JSON object.' };
  const decision = getTrimmedString(body.decision);
  const feedback = getTrimmedString(body.feedback);
  if (!['Approved', 'Rejected'].includes(decision)) return { ok: false, error: 'Decision must be Approved or Rejected.' };
  if (feedback.length > 2000) return { ok: false, error: 'Feedback must be 2000 characters or fewer.' };
  return { ok: true, data: { decision, feedback } };
}

export function validateTopicPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a JSON object.' };
  const title = getTrimmedString(body.title);
  const description = getTrimmedString(body.description);
  const era = getTrimmedString(body.era) || 'Present';
  const domain = getTrimmedString(body.domain) || 'Research & Publications';
  const author = getTrimmedString(body.author) || 'Admin';
  if (!title || !description) return { ok: false, error: 'Topic title and description are required.' };
  if (!VALID_CATEGORIES.includes(era)) return { ok: false, error: 'Era must be Past, Present, or Future.' };
  if (title.length > 200 || description.length > 3000) {
    return { ok: false, error: 'Topic title or description exceeds allowed length.' };
  }
  return { ok: true, data: { title, era, domain, description, author } };
}

export function validateEventPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a JSON object.' };
  const title = getTrimmedString(body.title);
  const date = getTrimmedString(body.date) || 'TBA';
  const venue = getTrimmedString(body.venue) || 'UICSA, Guru Nanak University';
  const description = getTrimmedString(body.description || body.details);
  const coordinator = getTrimmedString(body.coordinator).slice(0, 120);
  const startAt = getTrimmedString(body.startAt) || null;
  const endAt = getTrimmedString(body.endAt) || null;
  const registrationDeadline = getTrimmedString(body.registrationDeadline) || null;
  const registrationLink = getTrimmedString(body.registrationLink);
  const coverImageUrl = getTrimmedString(body.coverImageUrl);
  const published = body.published !== false;
  const archived = Boolean(body.archived);

  if (!title) return { ok: false, error: 'Event title is required.' };
  if (title.length > 200 || date.length > 100 || venue.length > 200 || description.length > 2000) {
    return { ok: false, error: 'Event fields exceed allowed length.' };
  }
  return {
    ok: true,
    data: {
      title,
      date,
      venue,
      description,
      coordinator,
      startAt,
      endAt,
      registrationDeadline,
      registrationLink,
      coverImageUrl,
      published,
      archived,
    },
  };
}

export function validateDiscussionPayload(body) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a JSON object.' };
  const title = getTrimmedString(body.title);
  const bodyText = getTrimmedString(body.body);
  const domain = getTrimmedString(body.domain) || 'Skills & Collaboration';
  const category = getTrimmedString(body.category) || 'Discussion';
  const author = getTrimmedString(body.author) || 'Student Researcher';
  if (!title || !bodyText) return { ok: false, error: 'Title and body are required.' };
  if (title.length > 200 || bodyText.length > 5000) {
    return { ok: false, error: 'Discussion title or body exceeds allowed length.' };
  }
  return { ok: true, data: { title, domain, category, body: bodyText, author } };
}

export function validateTeamMemberPayload(body, { partial = false } = {}) {
  if (!isPlainObject(body)) return { ok: false, error: 'Request body must be a valid object.' };
  const out = {};
  if (!partial || body.groupType !== undefined) {
    const groupType = getTrimmedString(body.groupType);
    if (!['faculty', 'student_leadership'].includes(groupType)) {
      return { ok: false, error: 'Group type must be either faculty or student_leadership.' };
    }
    out.groupType = groupType;
  }
  if (!partial || body.role !== undefined) {
    const role = getTrimmedString(body.role);
    if (!role || role.length < 2 || role.length > 100) return { ok: false, error: 'Role must be 2–100 characters.' };
    out.role = role;
  }
  if (!partial || body.name !== undefined) {
    const name = getTrimmedString(body.name);
    if (!name || name.length < 2 || name.length > 100) return { ok: false, error: 'Name must be 2–100 characters.' };
    out.name = name;
  }
  if (!partial || body.department !== undefined) {
    const department = getTrimmedString(body.department);
    if (!department || department.length < 2 || department.length > 120) {
      return { ok: false, error: 'Program/Department must be 2–120 characters.' };
    }
    out.department = department;
  }
  if (body.academicYear !== undefined) out.academicYear = getTrimmedString(body.academicYear).slice(0, 60);
  if (body.linkedinUrl !== undefined) out.linkedinUrl = getTrimmedString(body.linkedinUrl).slice(0, 300);
  if (body.email !== undefined) out.email = getTrimmedString(body.email).toLowerCase().slice(0, 180);
  if (!partial || body.note !== undefined) {
    const note = getTrimmedString(body.note);
    if (note.length > 400) return { ok: false, error: 'Bio/note must be 400 characters or fewer.' };
    out.note = note;
  }
  if (body.displayOrder !== undefined && body.displayOrder !== '') {
    const parsed = Number(body.displayOrder);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 9999) {
      return { ok: false, error: 'Display order must be a whole number between 0 and 9999.' };
    }
    out.displayOrder = parsed;
  } else if (!partial) {
    out.displayOrder = 0;
  }
  if (body.removePhoto !== undefined) out.removePhoto = body.removePhoto === true || body.removePhoto === 'true';
  return { ok: true, data: out };
}
