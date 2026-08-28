import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import { config } from './config/env';
import { globalLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';
import { authRequired } from './middleware/auth';
import multer from 'multer';
import { uploadVideo } from './services/video';
import { validate } from './middleware/validate';
import { videoUploadSchema } from './utils/validation';

const app = express();

// Security & parsing
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(globalLimiter);

// Static media
app.use('/media', express.static(config.upload.dir, { maxAge: '7d' }));

// API routes
app.use('/api', routes);

// Video upload endpoint
const upload = multer({
  dest: path.join(config.upload.dir, 'tmp'),
  limits: { fileSize: config.upload.maxMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /video\/|audio\//;
    if (allowed.test(file.mimetype)) cb(null, true);
    else cb(new Error('Only video files allowed'));
  },
});

app.post('/api/videos/upload', authRequired, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: { code: 'NO_FILE', message: 'No file uploaded' } });

    const originalPath = `uploads/${req.user!.id}/${Date.now()}_${req.file.originalname}`;
    const fs = await import('fs');
    const targetPath = path.join(config.upload.dir, originalPath);
    const targetDir = path.dirname(targetPath);
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
    fs.renameSync(req.file.path, targetPath);

    const body = JSON.parse(req.body.data || '{}');
    const video = await uploadVideo(req.user!.id, body, originalPath);
    res.status(201).json({ video });
  } catch (err) {
    next(err);
  }
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
