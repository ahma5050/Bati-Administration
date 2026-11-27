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
  const rawExt = path.extname(file.originalname || '').toLowerCase();
  if (/^\.[a-z0-9]{1,8}$/.test(rawExt)) {
    return rawExt;
  }
  return mimeToExt[file.mimetype?.toLowerCase()] || '';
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

const allowedPrefixes = ['image/', 'video/', 'audio/'];

const fileFilter = (_req, file, cb) => {
  const mimetype = String(file.mimetype || '').toLowerCase();
  const isAllowed = allowedPrefixes.some((prefix) => mimetype.startsWith(prefix));
  if (isAllowed) {
    cb(null, true);
  } else {
    cb(new Error('Only image, video, and audio files are allowed.'), false);
  }
};

export const chatMediaUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB
  },
});