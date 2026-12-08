'use strict';

/**
 * Browser smoke test. Boots the real cloud server with the mock download
 * engine, then drives the actual UI in headless Chromium: connect, submit a
 * download, watch the library update, check mobile overflow and the settings
 * dialog. It fails on any uncaught page error, which is exactly the class of
 * regression that splitting app.js could introduce.
 *
 * Run with `npm run test:browser`. Skipped (not failed) when no browser is
 * installed, so environments without Playwright browsers stay green.
 */

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const process = require('node:process');
const test = require('node:test');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  chromium = null;
}

const ROOT = path.join(__dirname, '..', '..');
const PORT = 4400 + Math.floor(Math.random() * 400);

function startServer(dataDir) {
  const child = spawn(process.execPath, ['apps/server/src/main.js'], {
    cwd: ROOT,
    env: {
      ...process.env,
      SNAGLY_MODE: 'cloud',
      SNAGLY_MEDIA_ENGINE: 'mock',
      SNAGLY_HOST: '127.0.0.1',
      SNAGLY_PORT: String(PORT),
      SNAGLY_DATA_DIR: dataDir,
      SNAGLY_WEB_DIR: path.join(ROOT, 'apps', 'web', 'public'),
      SNAGLY_GLOBAL_CONCURRENCY: '2',
      SNAGLY_USER_CONCURRENCY: '2',
      SNAGLY_LOG_LEVEL: 'warn'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  child.stderr.on('data', (chunk) => process.stderr.write(chunk));
  return child;
}

async function waitForHealth() {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/healthz`);
      if (res.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('server did not become healthy');
}

function waitForExit(child, timeoutMs = 5_000) {
  if (child.exitCode !== null || child.signalCode) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, timeoutMs);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

// Windows can keep SQLite/WAL handles open for a moment after the child exits.
async function removeDir(dir, attempts = 20) {
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      return;
    } catch (err) {
      if (attempt === attempts - 1) throw err;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}

test('browser smoke: connect, download, mobile layout, settings', { timeout: 120_000 }, async (t) => {
  if (!chromium) {
    t.skip('playwright browsers are not installed');
    return;
  }

  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'snagly-smoke-'));
  const server = startServer(dataDir);
  let browser;
  const pageErrors = [];

  t.after(async () => {
    if (browser) await browser.close().catch(() => {});
    if (server.exitCode === null && !server.signalCode) {
      server.kill('SIGTERM');
      await waitForExit(server);
    }
    await removeDir(dataDir);
  });

  await waitForHealth();

  browser = await chromium.launch({ args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.on('pageerror', (err) => pageErrors.push(`desktop: ${err.message}`));

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');

  // The composer and the server-driven connection state must both be live. The
  // empty-state copy switches from "Connecting…" to the cloud promise only once
  // /api/session answered, so this doubles as the "actually connected" assertion.
  await page.waitForSelector('#downloadButton:not([disabled])', { timeout: 15_000 });
  const helpersLoaded = await page.evaluate(
    () =>
      typeof window.ensureFolderAccess === 'function' &&
      typeof window.loadSaveHandle === 'function' &&
      typeof window.isSaved === 'function' &&
      typeof window.markSaved === 'function' &&
      typeof window.SnaglyPrefs?.readLocal === 'function' &&
      typeof window.SnaglyUtils?.escapeHtml === 'function' &&
      typeof window.exportHistory === 'function' &&
      typeof window.initSelectMenus === 'function' &&
      typeof window.initLibraryMenu === 'function' &&
      typeof window.api === 'function' &&
      typeof window.applySourceFormats === 'function' &&
      typeof window.setSelectionMode === 'function'
  );
  if (!helpersLoaded) pageErrors.push('extracted helpers did not load before app.js');

  const menusEnhanced = await page.evaluate(
    () =>
      [...document.querySelectorAll('select')].length > 0 &&
      [...document.querySelectorAll('select')].every((select) => select.dataset.enhanced === 'true')
  );
  if (!menusEnhanced) pageErrors.push('custom select menus were not initialised');

  // Exercise the saved-file registry with a throwaway track to prove the
  // cross-file state actually works in a browser, not just in source text.
  const markerWorks = await page.evaluate(() => {
    const id = 'smoke-track';
    window.markSaved(id, true, 'Music');
    const ok =
      window.isSaved(id) && window.savedFolderNames({ tracks: [{ id, status: 'done' }] })[0] === 'Music';
    window.markSaved(id, false);
    return ok && !window.isSaved(id);
  });
  if (!markerWorks) pageErrors.push('saved-file registry did not round-trip');

  const prefsWork = await page.evaluate(() => {
    const key = 'smoke-preference';
    window.SnaglyPrefs.writeLocal(key, '1');
    const ok = window.SnaglyPrefs.readLocal(key) === '1';
    localStorage.removeItem(key);
    return ok;
  });
  if (!prefsWork) pageErrors.push('preferences did not round-trip');
  await page.waitForFunction(
    () => {
      const note = document.querySelector('#emptyText')?.textContent || '';
      return /ready to save/i.test(note) && !/connecting/i.test(note);
    },
    { timeout: 15_000 }
  );

  // Drive a real download through the composer. The mock engine finishes in
  // well under a second once the scheduler picks the job up.
  await page.fill('#urls', 'https://www.youtube.com/watch?v=smoke-test-1');
  await page.click('#downloadButton');
  // The debounced preview must not fire a "paste a link" error after the
  // composer clears itself, and the progress card must actually be on screen.
  await page.waitForTimeout(700);
  const started = await page.evaluate(() => {
    const stray = [...document.querySelectorAll('#toasts .toast')].some((el) =>
      /paste at least one link/i.test(el.textContent || '')
    );
    const card = document.querySelector('#activity');
    const rect = card.getBoundingClientRect();
    const visible = !card.hidden && rect.top < window.innerHeight && rect.bottom > 0;
    return { stray, visible };
  });
  if (started.stray) pageErrors.push('spurious empty-link toast after starting a download');
  if (!started.visible) pageErrors.push('download activity card was not revealed after start');
  await page.waitForFunction(
    () => /ready to save|saved/i.test(document.querySelector('#filmstrip .tile-badge')?.textContent || ''),
    { timeout: 30_000 }
  );

  // The activity card should finish on a calm, explicit result instead of
  // vanishing the instant the job completes.
  await page.waitForFunction(() => document.querySelector('#activity')?.classList.contains('is-complete'), {
    timeout: 10_000
  });
  const feedback = await page.evaluate(() => ({
    stages: [...document.querySelectorAll('#stageRail .stage-label')].map((el) => el.textContent.trim()),
    marks: document.querySelectorAll('#stageRail .stage-mark').length,
    percent: document.querySelector('#activityPercent')?.textContent,
    note: document.querySelector('#activityNote')?.textContent || '',
    libraryAction: document.querySelector('#activityLibraryButton')?.hidden === false
  }));
  const expectedStages = ['Queued', 'Fetching info', 'Downloading', 'Converting & tagging', 'Ready'];
  if (feedback.stages.join('|') !== expectedStages.join('|') || feedback.marks !== 5) {
    pageErrors.push('download stage rail is incomplete');
  }
  if (feedback.percent !== '100%' || !/ready|save/i.test(feedback.note)) {
    pageErrors.push('download completion feedback is unclear');
  }
  if (!feedback.libraryAction) pageErrors.push('completion state has no library action');

  // Nothing may overflow horizontally at a phone width — the Safari regression
  // this app shipped with once looked exactly like this.
  const mobile = await context.newPage();
  await mobile.setViewportSize({ width: 390, height: 844 });
  mobile.on('pageerror', (err) => pageErrors.push(`mobile: ${err.message}`));
  await mobile.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await mobile.waitForLoadState('networkidle');
  const overflow = await mobile.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  if (overflow > 1) pageErrors.push(`mobile horizontal overflow: ${overflow}px`);

  // Settings must open and close cleanly.
  await mobile.click('#settingsButton');
  await mobile.waitForFunction(() => document.querySelector('#settingsModal')?.hidden === false, {
    timeout: 5_000
  });
  await mobile.click('#settingsClose');
  await mobile.waitForFunction(() => document.querySelector('#settingsModal')?.hidden === true, {
    timeout: 5_000
  });

  if (pageErrors.length) {
    throw new Error(`uncaught page errors:\n${pageErrors.join('\n')}`);
  }
});
