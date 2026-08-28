import app from './app';
import { config } from './config/env';
import { connectDB } from './config/database';

async function main() {
  await connectDB();
  const server = app.listen(config.port, () => {
    console.log(`[SERVER] Listening on port ${config.port}`);
    console.log(`[SERVER] Media dir: ${config.upload.dir}`);
  });

  const shutdown = () => {
    console.log('[SERVER] Shutting down...');
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(err => {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
});
