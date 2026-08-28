import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

defineConfig = () => ({
  port: parseInt(process.env.PORT || '5000', 10),
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/yt_clone',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || path.resolve(__dirname, '../media'),
    maxMb: parseInt(process.env.MAX_UPLOAD_MB || '1024', 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    max: parseInt(process.env.RATE_LIMIT_MAX || '300', 10),
  },
  lockout: {
    threshold: parseInt(process.env.LOCKOUT_THRESHOLD || '5', 10),
    windowMs: parseInt(process.env.LOCKOUT_WINDOW_MS || '900000', 10),
  },
});

export type AppConfig = ReturnType<typeof defineConfig>;
export const config = defineConfig();
