import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { toPlatformPath } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_ROOT = path.resolve(__dirname, '..');
export const UPLOADS_ROOT = path.resolve(BACKEND_ROOT, 'uploads');
export const TEAM_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'team');

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export function ensureTeamUploadsDir() {
  const dir = toPlatformPath(TEAM_UPLOADS_DIR);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      cb(null, ensureTeamUploadsDir());
    } catch (err) {
      cb(err);
    }
  },
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TO_EXT[file.mimetype] || '.jpg';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `team-${unique}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const validExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  const validMime = Boolean(ALLOWED_MIME_TO_EXT[file.mimetype]);

  if (!validMime || !validExt) {
    const err = new Error('Only JPG, PNG, and WEBP image files are allowed.');
    err.statusCode = 400;
    return cb(err);
  }
  return cb(null, true);
}

export const uploadTeamPhoto = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

export function deleteUploadedPhoto(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return;
  if (!imageUrl.startsWith('/uploads/team/')) return;
  const safeFilename = path.basename(imageUrl);
  if (!safeFilename || safeFilename === '.' || safeFilename === '..') return;
  const target = toPlatformPath(path.join(TEAM_UPLOADS_DIR, safeFilename));
  try {
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
    }
  } catch {
    // Ignore file cleanup errors
  }
}
