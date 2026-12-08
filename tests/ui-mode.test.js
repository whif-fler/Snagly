'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('node:vm');
const { startTestServer, newSession, createJob, waitForJob } = require('./helpers');

const publicDir = path.join(__dirname, '..', 'apps', 'web', 'public');
const modeSource = fs.readFileSync(path.join(publicDir, 'ui-mode.js'), 'utf8');
const appSource = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
const indexSource = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');

function loadMode() {
  const context = { window: {}, AbortController, setTimeout, clearTimeout };
  vm.runInNewContext(modeSource, context);
  return context.window.SnaglyMode;
}

function sessionResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    }
  };
}

function cloudSaveSection() {
  const start = appSource.indexOf('function renderCloudSave');
  const end = appSource.indexOf('function renderSettings');
  assert.ok(start >= 0 && end > start, 'renderCloudSave should exist');
  return appSource.slice(start, end);
}

test('cloud copy never claims nothing is uploaded; local copy does', () => {
  const mode = loadMode();
  const cloudFooter = mode.footerCopy('cloud', 24);
  const cloudEmpty = mode.emptyCopy('cloud', 24);

  assert.doesNotMatch(cloudFooter, /nothing is uploaded/i);
  assert.doesNotMatch(cloudEmpty, /nothing is uploaded/i);
  // Copy speaks from the user's side; it never exposes the machine room.
  assert.doesNotMatch(cloudFooter, /our server/i);
  assert.doesNotMatch(cloudEmpty, /our server/i);
  assert.match(cloudFooter, /save the ones you want to keep/i);
  assert.match(cloudFooter, /deleted after 24 hours/i);
  // Retention is stated once, in the footer. The empty state points at the
  // action instead of repeating the same sentence.
  assert.doesNotMatch(cloudEmpty, /deleted after/i);
  assert.match(cloudEmpty, /ready to save/i);

  assert.match(mode.footerCopy('local'), /Nothing is uploaded/);
  assert.match(mode.emptyCopy('local'), /Paste a playlist/);
});

test('retention copy follows the configured retention window', async () => {
  const mode = loadMode();
  const server = await startTestServer({ SNAGLY_RETENTION_HOURS: '6' });
  try {
    const session = await newSession(server.base);
    const { res, data } = await session.json('/api/session');
    assert.equal(res.status, 200);
    assert.equal(data.retentionHours, 6);
    assert.equal(mode.retentionHours(data), 6);
    assert.match(mode.footerCopy('cloud', data.retentionHours), /deleted after 6 hours/);
    assert.doesNotMatch(mode.emptyCopy('cloud', data.retentionHours), /deleted after/i);
  } finally {
    await server.close();
  }
});

test('cloud mode hides the guest chip and Connections tab', () => {
  const mode = loadMode();
  const cloudSession = { capabilities: { mode: 'cloud' } };

  assert.equal(mode.showGuestChip(cloudSession), false);
  assert.equal(mode.showConnectionsTab(cloudSession), false);
  assert.equal(mode.showGuestChip({ capabilities: { mode: 'local' } }), true);
  assert.equal(mode.showConnectionsTab({ capabilities: { mode: 'local' } }), true);

  const cloudSave = cloudSaveSection();
  assert.match(cloudSave, /ui\.connectionButton\.hidden = true/);
  assert.match(cloudSave, /ui\.connectionsTab\.hidden = true/);
});

test('folder picker is hidden in cloud without the File System Access API', () => {
  const mode = loadMode();

  assert.equal(
    mode.showFolderPicker({ mode: 'cloud', fileSystemAccess: false, directoryPicker: true }),
    false
  );
  assert.equal(
    mode.showFolderPicker({ mode: 'cloud', fileSystemAccess: true, directoryPicker: false }),
    false
  );
  assert.equal(mode.showFolderPicker({ mode: 'cloud', fileSystemAccess: true, directoryPicker: true }), true);
  assert.equal(
    mode.showFolderPicker({ mode: 'local', fileSystemAccess: false, directoryPicker: false }),
    true
  );

  assert.match(cloudSaveSection(), /ui\.saveRow\.hidden = !canPick/);
});

test('download settings are visible without a disclosure', () => {
  const formatAt = indexSource.indexOf('id="formatSelect"');
  const folderAt = indexSource.indexOf('id="saveRow"');
  const chooseAt = indexSource.indexOf('id="chooseButton"');

  assert.equal(indexSource.indexOf('<details class="composer-options"'), -1);
  assert.ok(formatAt > 0, 'format select should be in the composer');
  assert.ok(folderAt > formatAt, 'save folder should follow the format');
  assert.ok(chooseAt > folderAt, 'track selection should follow the folder');
  assert.match(indexSource, /class="composer-settings"/);
  assert.doesNotMatch(appSource, /ui\.composerOptions\.open = true/);
});

test('expiry labels use the job expiresAt and the retention window', () => {
  const mode = loadMode();
  const now = Date.parse('2026-11-28T12:00:00Z');
  const in23h = new Date(now + 23 * 3600 * 1000).toISOString();

  assert.equal(mode.expiryText(in23h, now), 'expires in 23h');
  assert.equal(mode.expiryText(new Date(now - 1000).toISOString(), now), 'expired');
  assert.equal(mode.expiredText(24), 'Removed after 24h. Paste the link again to re-download.');
  assert.doesNotMatch(indexSource, />On server</);
});

test('finished jobs expose expiresAt for the client countdown', async () => {
  const mode = loadMode();
  const server = await startTestServer();
  try {
    const session = await newSession(server.base);
    const created = await createJob(session);
    const finished = await waitForJob(session, created.created[0].id, (item) => item.status === 'done');
    assert.equal(finished.status, 'done');
    assert.ok(finished.expiresAt, 'job should expose expiresAt');
    assert.equal(finished.expired, false);
    assert.match(mode.expiryText(finished.expiresAt), /^expires in /);
  } finally {
    await server.close();
  }
});

test('runtime identity stays unknown until the server explicitly identifies itself', () => {
  const mode = loadMode();
  assert.equal(mode.runtimeOf(null), 'unknown');
  assert.equal(mode.runtimeOf({}), 'unknown');
  assert.equal(mode.runtimeOf({ capabilities: { mode: 'something-else' } }), 'unknown');
  assert.equal(mode.runtimeOf({ capabilities: { mode: 'local' } }), 'local');
  assert.equal(mode.runtimeOf({ capabilities: { mode: 'cloud' } }), 'cloud');
  // Cached capabilities must not make a disconnected app look local.
  assert.equal(mode.runtimeOf({ mode: 'unknown', capabilities: { mode: 'local' } }), 'unknown');

  assert.equal(mode.showGuestChip('unknown'), false);
  assert.equal(mode.showConnectionsTab('unknown'), false);
  assert.equal(
    mode.showFolderPicker({ mode: 'unknown', fileSystemAccess: true, directoryPicker: true }),
    false
  );
  assert.doesNotMatch(mode.footerCopy('unknown'), /nothing is uploaded/i);
  assert.match(mode.footerCopy('unknown'), /connecting/i);
  assert.doesNotMatch(mode.emptyCopy('unknown'), /folder location/i);
});

test('probeSession reports a network rejection as unknown', async () => {
  const mode = loadMode();
  const result = await mode.probeSession({
    fetchImpl: async () => {
      throw new Error('offline');
    }
  });
  assert.equal(result.mode, 'unknown');
  assert.match(result.error, /could not be reached/i);
});

test('probeSession treats 401, 429 and 500 as unknown', async () => {
  const mode = loadMode();
  for (const status of [401, 429, 500]) {
    const result = await mode.probeSession({ fetchImpl: async () => sessionResponse(status, {}) });
    assert.equal(result.mode, 'unknown', `status ${status} must not become local`);
    assert.equal(result.status, status);
    assert.ok(result.error);
  }
});

test('probeSession treats an invalid session response as unknown', async () => {
  const mode = loadMode();
  const result = await mode.probeSession({
    fetchImpl: async () => sessionResponse(200, { capabilities: { mode: 'mystery' } })
  });
  assert.equal(result.mode, 'unknown');
  assert.match(result.error, /unexpected response/i);
});

test('probeSession times out a hanging request instead of defaulting to local', async () => {
  const mode = loadMode();
  const hanging = (url, options) =>
    new Promise((resolve, reject) => {
      options.signal.addEventListener('abort', () => {
        const err = new Error('aborted');
        err.name = 'AbortError';
        reject(err);
      });
    });
  const result = await mode.probeSession({ fetchImpl: hanging, timeoutMs: 5 });
  assert.equal(result.mode, 'unknown');
  assert.match(result.error, /did not respond in time/i);
});

test('probeSession detects explicit local and cloud runtimes', async () => {
  const mode = loadMode();
  const local = await mode.probeSession({
    fetchImpl: async () => sessionResponse(200, { capabilities: { mode: 'local' } })
  });
  assert.equal(local.mode, 'local');
  assert.equal(local.data.capabilities.mode, 'local');

  const cloudBody = {
    capabilities: { mode: 'cloud' },
    csrfToken: 'csrf',
    retentionHours: 12
  };
  const cloud = await mode.probeSession({ fetchImpl: async () => sessionResponse(200, cloudBody) });
  assert.equal(cloud.mode, 'cloud');
  assert.equal(cloud.data.csrfToken, 'csrf');
  assert.equal(cloud.data.retentionHours, 12);
});

test('connection copy explains checking and disconnected states', () => {
  const mode = loadMode();
  assert.match(mode.connectionMessage({ mode: 'unknown', connection: 'checking' }), /connecting to snagly/i);
  assert.match(
    mode.connectionMessage({
      mode: 'unknown',
      connection: 'disconnected',
      error: 'Snagly had a problem.'
    }),
    /snagly had a problem.*retrying/i
  );
  assert.equal(mode.connectionMessage({ mode: 'local' }), '');
  assert.equal(mode.connectionMessage({ mode: 'cloud' }), '');
});

test('phase labels preserve real retry and fallback state', () => {
  const mode = loadMode();
  assert.equal(mode.phaseText('preparing'), 'Fetching info');
  assert.equal(mode.phaseText('downloading'), 'Downloading');
  assert.equal(mode.phaseText('processing'), 'Converting & tagging');
  assert.equal(mode.phaseText('4K unavailable, retrying 1080p'), '4K unavailable, retrying 1080p');
  assert.equal(mode.phaseText('retrying (2/3)'), 'Retrying (2/3)');
  assert.equal(mode.phaseText(null), 'Downloading');
  assert.equal(mode.phaseText(''), 'Downloading');
  assert.equal(mode.phaseText('unexpected-phase'), 'Unexpected-phase');
});

test('partial cloud jobs show completed and failed tracks together', () => {
  const mode = loadMode();
  const state = mode.downloadBadge({
    mode: 'cloud',
    status: 'partial',
    doneCount: 2,
    savedCount: 0,
    failed: 1
  });
  assert.match(state.badge, /ready to save/i);
  assert.match(state.badge, /1 failed/i);
  assert.equal(state.badgeClass, 'partial');
  assert.notEqual(state.badge, 'Ready to save');

  const summary = mode.downloadSummary({
    mode: 'cloud',
    status: 'partial',
    trackCount: 3,
    done: 2,
    failed: 1,
    expiresText: 'expires in 23h'
  });
  assert.match(summary, /3 tracks/);
  assert.match(summary, /ready to save/);
  assert.match(summary, /1 failed/);
  assert.match(summary, /expires in 23h/);

  const local = mode.downloadBadge({ mode: 'local', status: 'partial', doneCount: 2, failed: 1 });
  assert.match(local.badge, /partial/i);
  assert.match(local.badge, /1 failed/i);
});

test('fully successful jobs keep their existing delivery state', () => {
  const mode = loadMode();
  const cloud = mode.downloadBadge({ mode: 'cloud', status: 'done', doneCount: 2 });
  assert.equal(cloud.badge, 'Ready to save');
  assert.equal(cloud.badgeClass, '');
  const local = mode.downloadBadge({ mode: 'local', status: 'done', doneCount: 2 });
  assert.equal(local.badge, 'Downloaded');
  assert.equal(local.badgeClass, 'saved');
});

test('saved cloud jobs name the folder instead of a generic device', () => {
  const mode = loadMode();
  const badge = mode.downloadBadge({
    mode: 'cloud',
    status: 'done',
    doneCount: 2,
    savedCount: 2,
    folders: ['Music']
  });
  assert.equal(badge.badge, 'Saved to Music');

  const summary = mode.downloadSummary({
    mode: 'cloud',
    status: 'done',
    trackCount: 2,
    done: 2,
    saved: 2,
    folders: ['Music']
  });
  assert.match(summary, /saved to Music/);

  const spread = mode.downloadBadge({
    mode: 'cloud',
    status: 'done',
    doneCount: 2,
    savedCount: 2,
    folders: ['Music', 'Video']
  });
  assert.equal(spread.badge, 'Saved to 2 folders');
});

test('the app ships an explicit unknown runtime state and local-only fallbacks', () => {
  assert.match(appSource, /mode: 'unknown'/);
  assert.match(appSource, /else if \(cloud\.mode === 'local'\)/);
  assert.match(appSource, /ui\.saveRow\.hidden = true/);
  assert.match(appSource, /tile-folder/);
  assert.match(appSource, /SnaglyMode\.phaseText/);
  assert.doesNotMatch(appSource, /connectionBanner/);
  assert.match(appSource, /SnaglyMode\.connectionMessage/);
});

test('local folder names are shown only for local jobs', () => {
  const mode = loadMode();
  assert.equal(mode.folderName('C:\\Music\\Snagly\\Night Mix'), 'Night Mix');
  assert.equal(mode.folderName('/home/user/Music/Night Mix/'), 'Night Mix');
  assert.equal(mode.folderName(''), '');

  const local = mode.folderDisplay('local', { folder: 'C:\\Music\\Snagly\\Night Mix' });
  assert.equal(local.name, 'Night Mix');
  assert.equal(local.path, 'C:\\Music\\Snagly\\Night Mix');
  const cloud = mode.folderDisplay('cloud', { folder: 'C:\\Secret' });
  assert.equal(cloud.name, '');
  assert.equal(cloud.path, '');
  const unknown = mode.folderDisplay('unknown', { folder: 'C:\\Secret' });
  assert.equal(unknown.name, '');
  assert.equal(unknown.path, '');
});
