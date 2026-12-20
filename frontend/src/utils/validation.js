export const ALLOWED_STUDENT_DOMAIN = 'gnuindia.org';
export const STUDENT_EMAIL_ERROR = 'Use your official @gnuindia.org email address.';
export const DEPARTMENTS = ['BSc IDF', 'BSc', 'BCA', 'MCA'];
export const PAPER_CATEGORIES = ['Past', 'Present', 'Future'];
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

const BASIC_EMAIL_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;

export function normalizeEmail(raw) {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

export function validateGnuIndiaEmail(raw) {
  const email = normalizeEmail(raw);
  if (!email || email.length > 180) {
    return { valid: false, email, error: STUDENT_EMAIL_ERROR };
  }
  const parts = email.split('@');
  if (parts.length !== 2) {
    return { valid: false, email, error: STUDENT_EMAIL_ERROR };
  }
  const [localPart, domain] = parts;
  if (!localPart || !BASIC_EMAIL_RE.test(email) || domain !== ALLOWED_STUDENT_DOMAIN) {
    return { valid: false, email, error: STUDENT_EMAIL_ERROR };
  }
  return { valid: true, email, error: '' };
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
  if (event?.classification) return event.classification;
  const startRaw = event?.startAt;
  const endRaw = event?.endAt;
  if (!startRaw) return 'Upcoming';
  const start = new Date(startRaw);
  if (Number.isNaN(start.getTime())) return 'Upcoming';
  const end = endRaw ? new Date(endRaw) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const nowMs = now.getTime();
  if (nowMs < start.getTime()) return 'Upcoming';
  if (nowMs <= end.getTime()) return 'Ongoing';
  return 'Past';
}
