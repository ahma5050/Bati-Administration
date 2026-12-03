import multer from 'multer';
import path from 'path';
import fs from 'fs';

const uploadDir = path.join(process.cwd(), 'uploads', 'messages');
fs.mkdirSync(uploadDir, { recursive: true });

const mimeToExt = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'audio/mpeg': '.mp3',
  'audio/mp4': '.m4a',
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/wav': '.wav',
};

const resolveExtension = (file) => {
  const mime = String(file.mimetype || '').toLowerCase();
  if (Object.prototype.hasOwnProperty.call(mimeToExt, mime)) {
    return mimeToExt[mime];
  }
  return '';
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = resolveExtension(file);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const blockedExts = new Set(['.svg', '.svgz', '.html', '.htm', '.js', '.mjs', '.php', '.xml']);

const fileFilter = (_req, file, cb) => {
  const mimetype = String(file.mimetype || '').toLowerCase();
  const rawExt = path.extname(file.originalname || '').toLowerCase();
  const isAllowed =
    !blockedExts.has(rawExt) &&
    Object.prototype.hasOwnProperty.call(mimeToExt, mimetype);
  if (isAllowed) {
    cb(null, true);
  } else {
    cb(new Error('Only safe raster image, video, and audio files are allowed.'), false);
  }
};

export const chatMediaUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
  },
});