export const DEPARTMENT = 'UICSA';
export const DEPARTMENT_FULL_NAME = 'University Institute of Computer Science and Applications';
export const PROGRAMS = ['BCA', 'MCA', 'BSc'];

export const ALLOWED_EMAIL_DOMAIN = (import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN || 'gnuindia.org')
  .trim()
  .toLowerCase();
export const UNIVERSITY_EMAIL_ERROR = `Use your official @${ALLOWED_EMAIL_DOMAIN} email address.`;

export const MAX_PDF_BYTES = Number(import.meta.env.VITE_MAX_PDF_BYTES || 25 * 1024 * 1024);

export const PAPER_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Revision Requested',
  'Approved',
  'Rejected',
  'Published',
];

export const PROJECT_STATUSES = ['Proposed', 'In Progress', 'Completed'];

export const CONTACT_CATEGORIES = [
  'Membership',
  'Research Paper',
  'Technical Support',
  'Events',
  'Collaboration',
  'Other',
];

const BASIC_EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

export function normalizeEmail(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

export function validateUniversityEmail(raw) {
  const email = normalizeEmail(raw);
  if (!email || email.length > 180) {
    return { valid: false, email, error: UNIVERSITY_EMAIL_ERROR };
  }
  const parts = email.split('@');
  if (parts.length !== 2) {
    return { valid: false, email, error: UNIVERSITY_EMAIL_ERROR };
  }
  const [localPart, domain] = parts;
  if (!localPart || !BASIC_EMAIL_RE.test(email) || domain !== ALLOWED_EMAIL_DOMAIN) {
    return { valid: false, email, error: UNIVERSITY_EMAIL_ERROR };
  }
  return { valid: true, email, error: '' };
}

// Backward-compatible alias
export const validateGnuIndiaEmail = validateUniversityEmail;
export const STUDENT_EMAIL_ERROR = UNIVERSITY_EMAIL_ERROR;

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

export function normalizeProgram(value) {
  const v = String(value || '').trim();
  if (PROGRAMS.includes(v)) return v;
  if (/^bsc\b/i.test(v)) return 'BSc';
  if (/^bca\b/i.test(v)) return 'BCA';
  if (/^mca\b/i.test(v)) return 'MCA';
  return '';
}

export async function validatePdfFile(file, maxBytes = MAX_PDF_BYTES) {
  if (!file) {
    return { valid: false, error: 'Please select a PDF file.' };
  }
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return { valid: false, error: 'Only .pdf files are allowed.' };
  }
  if (file.type && file.type.toLowerCase() !== 'application/pdf') {
    return { valid: false, error: 'Invalid file type. Only PDF documents are allowed.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'The selected PDF file is empty.' };
  }
  if (file.size > maxBytes) {
    return { valid: false, error: `PDF exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }
  try {
    const headerBuf = await file.slice(0, 5).arrayBuffer();
    const header = new TextDecoder('ascii').decode(headerBuf);
    if (header !== '%PDF-') {
      return { valid: false, error: 'Invalid PDF file signature. Please upload a valid PDF.' };
    }
  } catch {
    return { valid: false, error: 'Unable to read PDF file header.' };
  }
  return { valid: true, error: '' };
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read PDF file.'));
    reader.readAsDataURL(file);
  });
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

export function formatIST(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return String(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d) + ' IST';
}
