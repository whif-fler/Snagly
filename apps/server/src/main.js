'use strict';

const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../../../packages/config');
const { createApp } = require('./app');
const { createHttpServer } = require('./http/server');
const { createLogger } = require('../../../packages/platform/logger');

// A killed yt-dlp process can leave a PyInstaller `_MEI*` directory behind.
// Remove only old ones so a concurrent process (for example during a rolling
// restart) is never disturbed.
function cleanStaleUnpackDirs(dir, maxAgeMs = 60 * 60 * 1000) {
  const cutoff = Date.now() - maxAgeMs;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !entry.name.startsWith('_MEI')) continue;
    const full = path.join(dir, entry.name);
    try {
      if (fs.statSync(full).mtimeMs < cutoff) fs.rmSync(full, { recursive: true, force: true });
    } catch {}
  }
}

async function main() {
  const config = loadConfig();

  // yt-dlp ships as a PyInstaller binary and unpacks itself on every launch.
  // The container's /tmp is a small tmpfs, so parallel downloads exhaust it
  // with "Failed to extract entry". Point child processes at the persistent
  // data volume instead, which has real disk space.
  const unpackDir = path.join(config.dataDir, 'tmp');
  fs.mkdirSync(unpackDir, { recursive: true });
  cleanStaleUnpackDirs(unpackDir);
  process.env.TMPDIR = unpackDir;

  const logger = createLogger({ level: config.logLevel });
  const app = createApp(config);
  const server = createHttpServer(app);

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(config.port, config.host, () => {
      server.off('error', reject);
      resolve();
    });
  });
  app.start();
  logger.info('Listening', {
    url: `http://${config.host}:${config.port}`,
    publicOrigin: config.publicOrigin || null,
    engine: config.engine
  });

  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info('Shutting down', { signal });
    const force = setTimeout(() => process.exit(1), 15_000);
    force.unref?.();
    server.close();
    await app.close();
    clearTimeout(force);
    process.exit(0);
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled rejection', { error: err?.message || String(err) });
  });
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught exception', { error: err?.message || String(err), stack: err?.stack });
    shutdown('uncaughtException');
  });
}

main().catch((err) => {
  const logger = createLogger({ level: 'error' });
  logger.error('Failed to start Snagly', { error: err.message, stack: err.stack });
  process.exit(1);
});
