import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';

const uploadDir = path.join(process.cwd(), 'uploads', 'tickets');
fs.mkdirSync(uploadDir, { recursive: true });

const MIME_TO_META = {
  'image/jpeg': { ext: '.jpg', mediaType: 'image' },
  'image/jpg': { ext: '.jpg', mediaType: 'image' },
  'image/png': { ext: '.png', mediaType: 'image' },
  'image/webp': { ext: '.webp', mediaType: 'image' },
  'image/gif': { ext: '.gif', mediaType: 'image' },
  'image/avif': { ext: '.avif', mediaType: 'image' },
  'image/heic': { ext: '.heic', mediaType: 'image' },
  'image/heif': { ext: '.heif', mediaType: 'image' },
  'video/mp4': { ext: '.mp4', mediaType: 'video' },
  'video/webm': { ext: '.webm', mediaType: 'video' },
  'video/quicktime': { ext: '.mov', mediaType: 'video' },
  'video/x-m4v': { ext: '.m4v', mediaType: 'video' },
  'video/ogg': { ext: '.ogv', mediaType: 'video' },
  'video/3gpp': { ext: '.3gp', mediaType: 'video' },
  'video/3gpp2': { ext: '.3g2', mediaType: 'video' },
  'audio/mpeg': { ext: '.mp3', mediaType: 'audio' },
  'audio/mp3': { ext: '.mp3', mediaType: 'audio' },
  'audio/mp4': { ext: '.m4a', mediaType: 'audio' },
  'audio/x-m4a': { ext: '.m4a', mediaType: 'audio' },
  'audio/aac': { ext: '.aac', mediaType: 'audio' },
  'audio/webm': { ext: '.webm', mediaType: 'audio' },
  'audio/ogg': { ext: '.ogg', mediaType: 'audio' },
  'audio/wav': { ext: '.wav', mediaType: 'audio' },
  'audio/x-wav': { ext: '.wav', mediaType: 'audio' },
  'audio/3gpp': { ext: '.3gp', mediaType: 'audio' },
  'audio/amr': { ext: '.amr', mediaType: 'audio' },
  'application/pdf': { ext: '.pdf', mediaType: 'file' },
  'text/plain': { ext: '.txt', mediaType: 'file' },
  'application/msword': { ext: '.doc', mediaType: 'file' },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: '.docx', mediaType: 'file' },
  'application/vnd.ms-excel': { ext: '.xls', mediaType: 'file' },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { ext: '.xlsx', mediaType: 'file' },
};

const EXT_TO_MEDIA_TYPE = {
  '.jpg': 'image',
  '.jpeg': 'image',
  '.png': 'image',
  '.webp': 'image',
  '.gif': 'image',
  '.avif': 'image',
  '.heic': 'image',
  '.heif': 'image',
  '.mp4': 'video',
  '.webm': 'video',
  '.mov': 'video',
  '.m4v': 'video',
  '.ogv': 'video',
  '.3gp': 'video',
  '.3g2': 'video',
  '.mp3': 'audio',
  '.m4a': 'audio',
  '.aac': 'audio',
  '.ogg': 'audio',
  '.wav': 'audio',
  '.amr': 'audio',
  '.pdf': 'file',
  '.txt': 'file',
  '.doc': 'file',
  '.docx': 'file',
  '.xls': 'file',
  '.xlsx': 'file',
};

const BLOCKED_EXTS = new Set(['.svg', '.svgz', '.html', '.htm', '.js', '.mjs', '.php', '.xml', '.exe', '.bat', '.sh']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const cleanMime = String(file.mimetype || '').split(';')[0].trim().toLowerCase();
    const meta = MIME_TO_META[cleanMime];
    const ext = meta?.ext || path.extname(file.originalname || '').toLowerCase() || '';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const cleanMime = String(file.mimetype || '').split(';')[0].trim().toLowerCase();
  const rawExt = path.extname(file.originalname || '').toLowerCase();
  const isMimeAllowed = Object.prototype.hasOwnProperty.call(MIME_TO_META, cleanMime);
  const isFallbackExtAllowed =
    (!cleanMime || cleanMime === 'application/octet-stream') &&
    Object.prototype.hasOwnProperty.call(EXT_TO_MEDIA_TYPE, rawExt);
  if (!BLOCKED_EXTS.has(rawExt) && (isMimeAllowed || isFallbackExtAllowed)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported ticket attachment type. Allowed: images, videos, voice/audio, and PDF/Office documents.'), false);
  }
};

export const getTicketMediaType = (mimetype = '', originalname = '') => {
  const cleanMime = String(mimetype || '').split(';')[0].trim().toLowerCase();
  if (MIME_TO_META[cleanMime]?.mediaType) return MIME_TO_META[cleanMime].mediaType;
  const rawExt = path.extname(originalname || '').toLowerCase();
  return EXT_TO_MEDIA_TYPE[rawExt] || 'file';
};

export const ticketMediaUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB per attachment
    files: 5,
  },
});
