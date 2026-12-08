'use strict';

const $ = (id) => document.getElementById(id);
const SnaglyMode = window.SnaglyMode;
const { safeLocalName } = window.SnaglyNames;

const ui = {
  urls: $('urls'),
  download: $('downloadButton'),
  savePath: $('savePath'),
  saveRow: $('saveRow'),
  browse: $('browseButton'),
  saveState: $('destinationState'),
  destinationIcon: $('destinationIcon'),
  destinationLabel: $('destinationLabel'),
  heroCopy: $('heroCopy'),
  footerNote: $('footerNote'),
  connectionButton: $('connectionButton'),
  connectionLabel: $('connectionLabel'),
  connectionDot: $('connectionDot'),
  stageRail: $('stageRail'),
  accessNotice: $('accessNotice'),
  accessNoticeText: $('accessNoticeText'),
  accessNoticeButton: $('accessNoticeButton'),
  emptyTitle: $('emptyTitle'),
  emptyText: $('emptyText'),
  emptyAction: $('emptyAction'),
  settingsButton: $('settingsButton'),
  footerSettingsButton: $('footerSettingsButton'),

  formatSelect: $('formatSelect'),
  modeAudio: $('modeAudio'),
  modeVideo: $('modeVideo'),
  audioQualitySection: $('audioQualitySection'),
  videoQualitySection: $('videoQualitySection'),
  videoFormatSelect: $('videoFormatSelect'),
  videoQualityHint: $('videoQualityHint'),
  audioQualityHint: $('audioQualityHint'),
  activity: $('activity'),
  activityTitle: $('activityTitle'),
  activityCount: $('activityCount'),
  activityTotal: $('activityTotal'),
  activityTrack: $('activityTrack'),
  activityMeta: $('activityMeta'),
  activityNote: $('activityNote'),
  activityLibrary: $('activityLibraryButton'),
  pause: $('pauseButton'),
  wave: $('wave'),
  filmstrip: $('filmstrip'),
  emptyState: $('emptyState'),
  librarySummary: $('librarySummary'),
  toasts: $('toasts'),
  libraryMenuButton: $('libraryMenuButton'),
  libraryMenu: $('libraryMenu'),
  theme: $('themeButton'),
  hint: $('composerHint'),
  publicVideosNote: $('publicVideosNote'),
  choose: $('chooseButton'),
  selectionPanel: $('selectionPanel'),
  selectionSources: $('selectionSources'),
  selectionSummary: $('selectionSummary'),
  activityPercent: $('activityPercent'),
  activeTracks: $('activeTracks'),
  librarySearch: $('librarySearch'),
  libraryFilter: $('libraryFilter'),
  librarySort: $('librarySort'),
  exportButton: $('exportButton'),
  clearLibraryButton: $('clearLibraryButton'),
  deleteAllButton: $('deleteAllButton'),
  clearCacheButton: $('clearCacheButton'),
  selectDownloadsButton: $('selectDownloadsButton'),
  librarySelection: $('librarySelection'),
  selectionCount: $('selectionCount'),
  selectionAllButton: $('selectionAllButton'),
  selectionClearButton: $('selectionClearButton'),
  selectionDeleteFilesButton: $('selectionDeleteFilesButton'),
  selectionRemoveButton: $('selectionRemoveButton'),
  selectionDoneButton: $('selectionDoneButton'),
  trackModal: $('trackModal'),
  modalClose: $('modalClose'),
  modalTitle: $('modalTitle'),
  modalArt: $('modalArt'),
  modalMeta: $('modalMeta'),
  modalBody: $('modalBody'),
  modalOpenFolder: $('modalOpenFolder'),
  modalZip: $('modalZip'),
  modalYouTube: $('modalYouTube'),
  modalRetryAll: $('modalRetryAll'),
  modalCancel: $('modalCancel'),
  modalDeleteFiles: $('modalDeleteFiles'),
  modalRemove: $('modalRemove'),
  confirmModal: $('confirmModal'),
  confirmTitle: $('confirmTitle'),
  confirmMessage: $('confirmMessage'),
  confirmAccept: $('confirmAcceptButton'),
  confirmCancel: $('confirmCancelButton'),
  cancelButton: $('cancelButton'),
  trackFilter: $('trackFilter'),
  rangeInput: $('rangeInput'),
  applyRange: $('applyRangeButton'),
  selectionDownload: $('selectionDownloadButton'),
  settingsModal: $('settingsModal'),
  settingsClose: $('settingsClose'),
  settingsDone: $('settingsDone'),
  settingsMode: $('settingsMode'),
  settingsFootNote: $('settingsFootNote'),
  settingsAudioDestination: $('settingsAudioDestination'),
  settingsAudioChoose: $('settingsAudioChoose'),
  settingsAudioReconnect: $('settingsAudioReconnect'),
  settingsAudioForget: $('settingsAudioForget'),
  settingsVideoDestination: $('settingsVideoDestination'),
  settingsVideoChoose: $('settingsVideoChoose'),
  settingsVideoReconnect: $('settingsVideoReconnect'),
  settingsVideoForget: $('settingsVideoForget'),
  settingsLocalRoot: $('settingsLocalRoot'),
  settingsLocalBrowse: $('settingsLocalBrowse'),
  settingsLocalSave: $('settingsLocalSave'),
  autoSaveToggle: $('autoSaveToggle'),
  retentionRow: $('retentionRow'),
  settingsRetention: $('settingsRetention'),
  settingsRetentionValue: $('settingsRetentionValue'),
  cloudStorageSection: $('cloudStorageSection'),
  localStorageSection: $('localStorageSection'),
  notifyToggle: $('notifyToggle'),
  youtubeStatus: $('youtubeStatus'),
  youtubeHelp: $('youtubeHelp'),
  youtubeNote: $('youtubeNote'),
  connectionsTab: $('tab-connections'),
  checkTools: $('checkTools'),
  connectionsToolsSection: $('connectionsToolsSection'),
  toolYtdlp: $('toolYtdlp'),
  toolFfmpeg: $('toolFfmpeg'),
  toolFfprobe: $('toolFfprobe'),
  toolsNote: $('toolsNote'),
  sessionRetentionRow: $('sessionRetentionRow'),
  sessionRetention: $('sessionRetention'),
  sessionWhere: $('sessionWhere'),
  duplicatePolicy: $('duplicatePolicy'),
  sessionMode: $('sessionMode'),
  sessionUserRow: $('sessionUserRow'),
  privacyMode: $('privacyMode'),
  privacyRetentionRow: $('privacyRetentionRow'),
  privacyRetention: $('privacyRetention'),
  privacyCookies: $('privacyCookies'),
  resetSaved: $('resetSaved')
};

let status = { workers: 5, paused: false, root: '', isVideo: false, tools: {} };
// Once the user toggles MP3/Video in this tab, that choice wins over the
// server's copy. Otherwise the 3s refresh can flip the folder row back.
let modeLocalOverride = false;
let jobs = [];
let previewData = null;
let previewSeq = 0;
let audioFormatList = null;
let videoFormatList = null;
let selected = [];
let rowAnchors = new Map();
let lastFilmstripSig = '';
let renderQueued = false;
let selectionMode = false;
const selectedJobs = new Set();
let openModalJobId = null;
let modalReturnFocus = null;
let confirmResolve = null;
let confirmReturnFocus = null;
let confirmPreviousOverflow = '';
let settingsReturnFocus = null;
let activeSettingsTab = 'general';
let localRootDirty = false;

const DEFAULT_CAPABILITIES = {
  localFolderPicker: true,
  fileSystemAccess: false,
  serverTagEditing: true
};

// Runtime identity comes only from /api/session. "unknown" means the server has
// not identified itself yet, so the UI must not borrow local-only copy or
// controls while it waits.
const cloud = {
  mode: 'unknown',
  connection: 'checking',
  error: '',
  capabilities: { ...DEFAULT_CAPABILITIES },
  csrfToken: '',
  retentionHours: null,
  limits: null
};

const saveState = {
  // Music and video can go to different folders on this device.
  targets: {
    audio: { handle: null, name: '', needsPermission: false },
    video: { handle: null, name: '', needsPermission: false }
  },
  // Per-download folders picked from the library. These override the Music/Video
  // defaults so one item can go somewhere else without changing the others.
  jobTargets: new Map(),
  saved: new Set(),
  saving: new Set()
};

function saveTarget(kind) {
  return saveState.targets[kind === 'video' ? 'video' : 'audio'];
}

function kindForJob(job) {
  return job?.isVideo ? 'video' : 'audio';
}

function targetForJob(job) {
  return (job && saveState.jobTargets.get(job.id)) || saveTarget(kindForJob(job));
}

function folderLabel(kind) {
  return kind === 'video' ? 'Video' : 'Music';
}

async function rememberJobTargets() {
  const stored = {};
  for (const [id, target] of saveState.jobTargets) {
    if (target?.handle) stored[id] = target.handle;
  }
  return idbSet('save-dir-jobs', stored);
}

async function chooseJobSaveDir(job) {
  if (!supportsDirectoryPicker) {
    toast('This browser cannot write to folders.', 'error');
    return false;
  }
  try {
    const handle = await window.showDirectoryPicker({
      id: `snagly-saves-${kindForJob(job)}`,
      mode: 'readwrite'
    });
    if (!(await directoryPermission(handle, true))) {
      toast('Folder permission was not granted.', 'error');
      return false;
    }
    saveState.jobTargets.set(job.id, {
      handle,
      name: handle.name || 'Selected folder',
      needsPermission: false
    });
    const stored = await rememberJobTargets();
    const name = handle.name || 'the chosen folder';
    lastFilmstripSig = '';
    renderLibrary();
    toast(
      stored
        ? `${job.title || 'This download'} will save to ${name}.`
        : `${job.title || 'This download'} will save to ${name} for now, but this browser blocked remembering it.`,
      stored ? 'info' : 'error'
    );
    return true;
  } catch (err) {
    if (err?.name !== 'AbortError') toast(`Could not use that folder: ${err.message}`, 'error');
    return false;
  }
}

async function chooseLocationForJob(job) {
  if (cloud.mode !== 'cloud') return;
  if (!supportsDirectoryPicker) {
    toast('This browser cannot write to folders. Use the download button instead.', 'error');
    return;
  }
  if (jobExpired(job)) {
    toast('This download has expired. Start it again to make a new copy.', 'error');
    return;
  }
  if (!job.tracks?.some((t) => t.status === 'done')) {
    toast('Nothing has finished downloading yet.', 'error');
    return;
  }
  if (await chooseJobSaveDir(job)) {
    await saveJob(job, { force: true, interactive: true });
  }
}

// The visible toggle is the safest source for the composer destination; server
// state can lag a click by a refresh cycle.
function currentKind() {
  return ui.modeVideo?.classList.contains('active') ? 'video' : 'audio';
}

const supportsDirectoryPicker =
  typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';

let reconnectTimer = null;
let reconnectAttempt = 0;

const bootstrapped = bootstrap().then((result) => {
  if (result.mode === 'unknown') scheduleReconnect();
  return result;
});

function applySession(result) {
  if (result.mode === 'cloud') {
    cloud.mode = 'cloud';
    cloud.connection = 'connected';
    cloud.error = '';
    cloud.capabilities = { ...DEFAULT_CAPABILITIES, ...(result.data?.capabilities || {}) };
    cloud.csrfToken = result.data?.csrfToken || '';
    cloud.retentionHours = result.data?.retentionHours || null;
    cloud.limits = result.data?.limits || null;
    reconnectAttempt = 0;
    return;
  }
  if (result.mode === 'local') {
    cloud.mode = 'local';
    cloud.connection = 'connected';
    cloud.error = '';
    cloud.capabilities = { ...DEFAULT_CAPABILITIES, ...(result.data?.capabilities || {}) };
    cloud.csrfToken = '';
    cloud.retentionHours = null;
    cloud.limits = null;
    reconnectAttempt = 0;
    return;
  }
  cloud.mode = 'unknown';
  cloud.connection = 'disconnected';
  cloud.error = result.error || 'The server could not be reached.';
  cloud.capabilities = { ...DEFAULT_CAPABILITIES };
  cloud.csrfToken = '';
  cloud.retentionHours = null;
  cloud.limits = null;
}

async function bootstrap() {
  cloud.connection = 'checking';
  cloud.error = '';
  const result = await SnaglyMode.probeSession({ timeoutMs: SnaglyMode.SESSION_TIMEOUT_MS });
  applySession(result);
  return result;
}

function scheduleReconnect() {
  if (reconnectTimer) return;
  const delay = Math.min(30000, 1500 * 2 ** reconnectAttempt);
  reconnectAttempt = Math.min(reconnectAttempt + 1, 5);
  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null;
    const result = await bootstrap();
    if (result.mode === 'unknown') {
      scheduleReconnect();
      return;
    }
    afterConnected();
  }, delay);
}

function afterConnected() {
  reconnectAttempt = 0;
  renderSettings();
  renderLibrary();
  applyMode();
  loadFormats();
  loadVideoFormats();
  refresh();
  connectEvents();
  if (cloud.mode === 'cloud') loadSaveHandle();
}

function markDisconnected(message) {
  cloud.mode = 'unknown';
  cloud.connection = 'disconnected';
  cloud.error = message || 'The server could not be reached.';
  cloud.capabilities = { ...DEFAULT_CAPABILITIES };
  renderSettings();
  renderLibrary();
  updateDownloadButton();
  scheduleReconnect();
}

const WAVE_HEIGHTS = [
  7, 13, 9, 18, 24, 15, 30, 21, 12, 26, 34, 19, 11, 28, 36, 22, 14, 31, 25, 16, 33, 20, 10, 27, 35, 17, 8, 23,
  29, 13, 19, 32, 12, 24, 9, 16
];

// Cover art is fetched by /api/thumb. If one fails to load, hide it and reveal
// the letter placeholder where there is one. No inline handlers, so the CSP can
// stay strict.
document.addEventListener(
  'error',
  (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.classList.contains('thumb-img')) return;
    img.hidden = true;
    const fallback = img.nextElementSibling;
    if (fallback && fallback.classList.contains('placeholder')) fallback.hidden = false;
  },
  true
);

function applyTheme(choice = 'system') {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const resolved = choice === 'system' ? (systemDark ? 'dark' : 'light') : choice;
  document.documentElement.setAttribute('data-theme', resolved);
  document.documentElement.dataset.themeChoice = choice;
  writeLocal('reel-theme', choice);
  document
    .querySelector('meta[name="theme-color"]')
    .setAttribute('content', resolved === 'dark' ? '#1C1C1E' : '#F5F5F7');
  renderThemeChoices();
}

function renderThemeChoices() {
  const choice = document.documentElement.dataset.themeChoice || readLocal('reel-theme') || 'system';
  for (const button of document.querySelectorAll('[data-theme-choice]')) {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === choice));
  }
}

function initTheme() {
  const saved = readLocal('reel-theme');
  applyTheme(saved || 'system');
  const query = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if ((readLocal('reel-theme') || 'system') === 'system') applyTheme('system');
  };
  if (query.addEventListener) query.addEventListener('change', onChange);
  else if (query.addListener) query.addListener(onChange);
}

function buildWave() {
  ui.wave.innerHTML = '';
  for (const h of WAVE_HEIGHTS) {
    const bar = document.createElement('i');
    bar.style.height = `${h}px`;
    ui.wave.appendChild(bar);
  }
}

function jobExpired(job) {
  if (!job) return false;
  if (job.expired) return true;
  return Boolean(job.expiresAt && new Date(job.expiresAt).getTime() <= Date.now());
}

function expiryText(job) {
  return job?.expiresAt ? SnaglyMode.expiryText(job.expiresAt) : '';
}

function savedTrackCount(job) {
  return (job?.tracks || []).filter((t) => t.status === 'done' && isSaved(t.id)).length;
}

// Cloud browsers get a ZIP for multi-track jobs. A single track is delivered
// as the real file instead — no ZIP wrapper, no folder picker step.
function singleTrackDownload(job) {
  if (!job || job.trackCount > 1 || job.tracks?.length !== 1) return null;
  const track = job.tracks[0];
  return track?.status === 'done' && track.downloadUrl ? track : null;
}

function jobDownloadUrl(job) {
  return singleTrackDownload(job)?.downloadUrl || job?.archiveUrl || null;
}

// window.location.assign() to a file URL can fail or show an error on iOS
// Safari and Chrome (both WebKit-based) because the browser intercepts the
// page navigation. A temporary anchor click triggers the download directly
// without navigating away, which is the reliable pattern for iOS. The server
// already sends Content-Disposition: attachment, so the file name comes from
// the response when download is left empty.
function triggerDownload(url) {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = '';
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function pendingSaveCount(kind = '') {
  let count = 0;
  for (const job of jobs) {
    if (kind && kindForJob(job) !== kind) continue;
    if (jobExpired(job)) continue;
    count += job.tracks.filter((t) => t.status === 'done' && !isSaved(t.id)).length;
  }
  return count;
}

async function chooseSaveDir(kind = 'audio') {
  if (!supportsDirectoryPicker) {
    toast('This browser cannot write to folders. Use the download buttons in the library.', 'error');
    return;
  }
  const target = saveTarget(kind);
  try {
    const handle = await window.showDirectoryPicker({ id: `snagly-saves-${kind}`, mode: 'readwrite' });
    if (!(await directoryPermission(handle, true))) {
      target.needsPermission = true;
      renderCloudSave();
      toast('Folder permission was not granted.', 'error');
      return;
    }
    target.handle = handle;
    target.name = handle.name || 'Selected folder';
    target.needsPermission = false;
    const stored = await idbSet(`save-dir-${kind}`, handle);
    renderCloudSave();
    if (stored) {
      toast(`${folderLabel(kind)} will save to ${target.name}.`);
    } else {
      toast(
        `${folderLabel(kind)} will save to ${target.name} for now, but this browser blocked remembering it.`,
        'error'
      );
    }
    autoSave();
  } catch (err) {
    if (err?.name !== 'AbortError') toast(`Could not use that folder: ${err.message}`, 'error');
  }
}

async function saveTrack(job, track, { force = false, batch = false, interactive = false } = {}) {
  if (!track?.downloadUrl && !track?.id) return false;
  const kind = kindForJob(job);
  let target = targetForJob(job);
  if (jobExpired(job)) {
    if (!batch) {
      toast('This download has expired. Start it again to make a new copy.', 'error');
    }
    return false;
  }
  if (!isSaved(track.id) || force) {
    if (saveState.saving.has(track.id)) return false;
    if (!target.handle) {
      if (!interactive) return false;
      if (saveState.jobTargets.has(job.id)) await chooseJobSaveDir(job);
      else await chooseSaveDir(kind);
      target = targetForJob(job);
      if (!target.handle) return false;
    }
    if (!(await ensureFolderAccess(kind, { interactive, target }))) {
      if (!batch) toast(`Reconnect ${target.name || 'the folder'} to save downloads.`, 'error');
      return false;
    }
    saveState.saving.add(track.id);
    let writable = null;
    try {
      let folder = target.handle;
      if (job.trackCount > 1) {
        const folderName = safeLocalName(job.folderName || job.title || 'Playlist', 'Playlist', 120);
        try {
          folder = await folder.getDirectoryHandle(folderName, { create: true });
        } catch (err) {
          // Some filesystems and browser builds reject otherwise valid names.
          // Saving into the chosen folder is better than losing the download.
          if (err?.name !== 'NotAllowedError' && err?.name !== 'TypeError') throw err;
          folder = target.handle;
        }
      }
      const filename = safeLocalName(
        track.filename || `${String(track.index).padStart(2, '0')} - ${track.title}`,
        'track'
      );
      const fileHandle = await folder.getFileHandle(filename, { create: true });
      const res = await fetch(track.downloadUrl || `/api/jobs/${job.id}/files/${track.id}`, {
        credentials: 'same-origin',
        cache: 'no-store'
      });
      if (!res.ok) {
        throw Object.assign(
          new Error(
            res.status === 404 || res.status === 410
              ? 'This download expired.'
              : `Download failed (${res.status}).`
          ),
          { status: res.status }
        );
      }
      writable = await fileHandle.createWritable();
      if (res.body?.pipeTo) {
        // pipeTo closes the destination on success.
        await res.body.pipeTo(writable);
      } else {
        await writable.write(await res.arrayBuffer());
        await writable.close();
      }
      writable = null;
      markSaved(track.id, true, target.name);
      target.needsPermission = false;
      return true;
    } catch (err) {
      if (writable) {
        try {
          await writable.abort();
        } catch {}
      }
      if (err?.name === 'NotAllowedError') {
        target.needsPermission = true;
        renderCloudSave();
        if (!batch) {
          toast(
            `Folder access expired for ${target.name || 'the selected folder'}. Use Reconnect and try again.`,
            'error'
          );
        }
      } else if (err?.name === 'NotFoundError') {
        target.handle = null;
        target.name = '';
        target.needsPermission = false;
        if (saveState.jobTargets.get(job.id) === target) {
          saveState.jobTargets.delete(job.id);
          await rememberJobTargets();
        } else {
          await idbDelete(`save-dir-${kind}`);
        }
        lastFilmstripSig = '';
        renderCloudSave();
        if (!batch) toast('That folder is no longer available. Choose a folder again.', 'error');
      } else if (!batch) {
        const reason =
          err?.name === 'TypeError' ? `${target.name || 'That folder'} rejected the file name.` : err.message;
        toast(`Could not save ${track.title}: ${reason}`, 'error');
      }
      return false;
    } finally {
      saveState.saving.delete(track.id);
    }
  }
  return true;
}

async function saveJob(job, { force = false, interactive = false } = {}) {
  if (!job) return;
  if (jobExpired(job)) {
    toast('This download has expired. Start it again to make a new copy.', 'error');
    return;
  }
  const done = job.tracks.filter((t) => t.status === 'done');
  if (!done.length) {
    toast('Nothing has finished downloading yet.');
    return;
  }
  let target = targetForJob(job);
  if (!target.handle) {
    if (saveState.jobTargets.has(job.id)) await chooseJobSaveDir(job);
    else await chooseSaveDir(kindForJob(job));
    target = targetForJob(job);
    if (!target.handle) {
      const url = jobDownloadUrl(job);
      if (url) triggerDownload(url);
      return;
    }
  }
  let saved = 0;
  let failed = 0;
  for (const track of done) {
    const wasSaved = isSaved(track.id);
    if (await saveTrack(job, track, { force, batch: true, interactive })) {
      if (force || !wasSaved) saved++;
    } else {
      failed++;
    }
  }
  if (saved) toast(`Saved ${saved} file${saved === 1 ? '' : 's'} to ${target.name}.`);
  else if (failed) {
    toast(
      target.needsPermission
        ? `Reconnect ${target.name || 'the folder'} to save downloads.`
        : `Could not save those files to ${target.name}. Check the folder and try again.`,
      'error'
    );
  } else if (done.length) {
    toast(`Those files are already saved to ${target.name}.`);
  }
  lastFilmstripSig = '';
  renderLibrary();
  renderCloudSave();
}

// Cloud browsers save every finished job to its matching folder. A single
// track still lands as the real file, not a ZIP; if no folder is chosen (or the
// picker is cancelled), fall back to the normal download manager.
function downloadOrSaveJob(job, { force = false } = {}) {
  if (!job) return;
  if (jobExpired(job)) {
    toast('This download has expired. Start it again to make a new copy.', 'error');
    return;
  }
  if (supportsDirectoryPicker) return saveJob(job, { force, interactive: true });
  const url = jobDownloadUrl(job);
  if (url) triggerDownload(url);
  else toast('Nothing is ready to download yet.', 'error');
}

// An expired job cannot be saved or zipped. Re-submitting its original link is
// the only recovery path, so make that a first-class action instead of a dead
// end. The replacement reuses the same track selection and output format, and
// the expired entry is removed once the new copy exists.
async function renewExpiredJob(job) {
  const url = job?.sourceUrl || job?.url;
  if (!job || !url) {
    toast('Could not find the original link for that item.', 'error');
    return;
  }
  const indexes = (job.tracks || []).map((track) => track.index).filter(Number.isInteger);
  const payload = {
    items: [{ url, selected: indexes.length ? indexes : null }],
    format: job.format,
    isVideo: Boolean(job.isVideo)
  };
  if (cloud.mode !== 'cloud') payload.root = ui.savePath.value.trim();
  setDownloadBusy(true);
  setDownloadLabel('Starting a new copy…');
  try {
    const result = await submitJobs(payload);
    if (!result.created?.length) {
      const reason = result.errors?.[0]?.error;
      toast(reason || 'Could not start a new copy of that download.', 'error');
      return;
    }
    closeTrackModal();
    try {
      await api(`/api/jobs/${job.id}`, { method: 'DELETE' });
    } catch {}
    await refresh();
    toast(`Started a new copy of “${job.title}”. The expired entry was removed.`);
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setDownloadBusy(false);
    updateDownloadButton();
  }
}

async function downloadOrSaveTrack(job, track) {
  if (!job || !track) return;
  if (jobExpired(job)) {
    toast('This download has expired. Start it again to make a new copy.', 'error');
    return;
  }
  if (supportsDirectoryPicker) {
    const saved = await saveTrack(job, track, { force: true, interactive: true });
    if (!saved && track.downloadUrl) triggerDownload(track.downloadUrl);
    return;
  }
  if (track.downloadUrl) triggerDownload(track.downloadUrl);
  else toast('That file is not available.', 'error');
}

let autoSaveTimer = null;
let autoSaveRunning = false;
function autoSave() {
  if (cloud.mode !== 'cloud' || !autoSaveEnabled) return;
  if (autoSaveTimer || autoSaveRunning) return;
  const ready = ['audio', 'video'].some((kind) => {
    const target = saveTarget(kind);
    return target.handle && !target.needsPermission;
  });
  if (!ready) return;
  autoSaveTimer = setTimeout(async () => {
    autoSaveTimer = null;
    autoSaveRunning = true;
    try {
      let budget = 6;
      for (const kind of ['audio', 'video']) {
        const target = saveTarget(kind);
        if (!target.handle || target.needsPermission) continue;
        if (!(await directoryPermission(target.handle, false))) {
          target.needsPermission = true;
          renderCloudSave();
          continue;
        }
        for (const job of jobs) {
          if (budget <= 0) break;
          if (kindForJob(job) !== kind) continue;
          if (job.status !== 'done' && job.status !== 'partial') continue;
          if (jobExpired(job)) continue;
          for (const track of job.tracks) {
            if (track.status !== 'done' || isSaved(track.id)) continue;
            if (budget-- <= 0) break;
            await saveTrack(job, track, { interactive: false });
          }
        }
      }
    } finally {
      autoSaveRunning = false;
      if (cloud.mode === 'cloud') {
        lastFilmstripSig = '';
        renderLibrary();
        renderCloudSave();
      }
    }
  }, 600);
}

function renderCloudSave() {
  if (cloud.mode !== 'cloud') return;
  const hours = SnaglyMode.retentionHours(cloud);
  const canPick = SnaglyMode.showFolderPicker({
    mode: cloud.mode,
    fileSystemAccess: cloud.capabilities.fileSystemAccess,
    directoryPicker: supportsDirectoryPicker
  });
  // Without the File System Access API there is no folder to choose, so hide
  // the control entirely and let the library's ZIP/file downloads take over.
  ui.saveRow.hidden = !canPick;
  if (ui.publicVideosNote) {
    ui.publicVideosNote.textContent = SnaglyMode.publicVideosNote(cloud.mode);
    ui.publicVideosNote.hidden = false;
  }
  if (ui.connectionButton) ui.connectionButton.hidden = true;
  if (ui.connectionsTab) ui.connectionsTab.hidden = true;
  if (ui.heroCopy)
    ui.heroCopy.textContent =
      'Paste a playlist or a video. Snagly fetches it, tags it, and has it ready to save. Several tracks can run at once.';
  if (ui.footerNote) ui.footerNote.textContent = SnaglyMode.footerCopy('cloud', hours);
  ui.hint.textContent = 'Only download media you have the rights to.';
  ui.hint.classList.remove('is-warning');
  ui.savePath.readOnly = true;
  ui.savePath.placeholder = 'Choose a folder';
  ui.browse.hidden = !supportsDirectoryPicker;
  renderDestination();
}

function destinationState(kind) {
  const target = saveTarget(kind);
  const pending = pendingSaveCount(kind);
  const pendingText = pending
    ? `${pending} finished ${kind === 'video' ? 'video' : 'track'}${pending === 1 ? '' : 's'} ready to save.`
    : '';
  if (!supportsDirectoryPicker) {
    return {
      value: 'Downloads folder',
      text: "This browser can't write to folders. Use the download buttons in the library.",
      kind: 'is-warning'
    };
  }
  if (!target.handle) {
    return {
      value: target.name || '',
      text:
        pendingText ||
        `Finished ${kind === 'video' ? 'videos' : 'tracks'} stay here until you choose a folder.`,
      kind: pending ? 'is-ok' : ''
    };
  }
  if (target.needsPermission) {
    return {
      value: target.name,
      text: `Folder access expired for “${target.name}”. Reconnect to keep saving.`,
      kind: 'is-warning'
    };
  }
  if (!autoSaveEnabled) {
    return {
      value: target.name,
      text:
        pendingText ||
        `All finished ${kind === 'video' ? 'videos' : 'tracks'} are saved to “${target.name}”.`,
      kind: pending ? '' : 'is-ok'
    };
  }
  return {
    value: target.name,
    text:
      pendingText || `Auto-save is on. New ${kind === 'video' ? 'videos' : 'tracks'} go to “${target.name}”.`,
    kind: 'is-ok'
  };
}

function renderDestination() {
  if (cloud.mode !== 'cloud') return;
  // The composer shows one destination: the one matching the current mode.
  const kind = currentKind();
  const target = saveTarget(kind);
  const state = destinationState(kind);
  ui.saveRow.dataset.kind = kind;
  ui.destinationIcon.hidden = false;
  ui.destinationIcon.textContent = kind === 'video' ? '▶' : '♪';
  ui.destinationLabel.textContent = kind === 'video' ? 'Video folder' : 'Music folder';
  ui.savePath.value = state.value;
  ui.saveState.textContent = state.text;
  ui.saveState.className = `save-state ${state.kind}`.trim();
  ui.browse.hidden = !supportsDirectoryPicker;
  ui.browse.textContent = target.needsPermission ? 'Reconnect' : target.name ? 'Change' : 'Choose';
  ui.browse.classList.toggle('is-set', Boolean(target.handle));
  ui.browse.classList.toggle('is-warning', Boolean(target.needsPermission));

  for (const settingsKind of ['audio', 'video']) {
    const settingsTarget = saveTarget(settingsKind);
    const settingsState = destinationState(settingsKind);
    const settingsText = settingsKind === 'audio' ? ui.settingsAudioDestination : ui.settingsVideoDestination;
    const settingsChoose = settingsKind === 'audio' ? ui.settingsAudioChoose : ui.settingsVideoChoose;
    const settingsReconnect =
      settingsKind === 'audio' ? ui.settingsAudioReconnect : ui.settingsVideoReconnect;
    const settingsForget = settingsKind === 'audio' ? ui.settingsAudioForget : ui.settingsVideoForget;
    const settingsRow = settingsChoose.closest('.settings-row');
    if (settingsRow) settingsRow.hidden = !supportsDirectoryPicker;
    settingsText.textContent = supportsDirectoryPicker
      ? settingsState.text
      : "This browser can't write to folders. Use the library's file and ZIP downloads.";
    settingsChoose.textContent = settingsTarget.name ? 'Change folder' : 'Choose folder';
    settingsChoose.disabled = !supportsDirectoryPicker;
    settingsReconnect.hidden = !settingsTarget.needsPermission;
    settingsReconnect.disabled = !supportsDirectoryPicker;
    settingsForget.hidden = !settingsTarget.handle;
  }
  const autoSaveRow = ui.autoSaveToggle.closest('.settings-row');
  if (autoSaveRow) autoSaveRow.hidden = !supportsDirectoryPicker;
  ui.autoSaveToggle.checked = autoSaveEnabled;
  ui.autoSaveToggle.disabled = !supportsDirectoryPicker;
}

function renderConnection() {
  const issue = findAuthProblem();
  ui.connectionLabel.textContent = 'YouTube access';
  ui.connectionButton.className = `connection-pill ${issue ? 'is-attention' : 'is-off'}`;
  ui.connectionButton.title = 'Open YouTube access details.';
}

const AUTH_ERROR_RE =
  /(sign in|signed in|log in|logged in|login|age[- ]restricted|private video|members[- ]only|confirm you.?re not a bot|bot check|captcha)/i;

function isAuthError(message) {
  return Boolean(message && AUTH_ERROR_RE.test(String(message)));
}

function findAuthProblem() {
  for (const job of jobs) {
    for (const track of job.tracks) {
      if (track.error && isAuthError(track.error)) return track.error;
    }
  }
  return null;
}

function renderAccessNotice() {
  const problem = findAuthProblem();
  if (!problem) {
    ui.accessNotice.hidden = true;
    return;
  }
  ui.accessNoticeText.textContent =
    'YouTube blocked this request. Private, age-restricted, members-only, or bot-checked videos may not be available. Try another public link.';
  ui.accessNotice.hidden = false;
}

function renderSettings() {
  if (cloud.mode === 'cloud') {
    renderCloudSave();
  } else if (cloud.mode === 'local') {
    ui.saveRow.hidden = false;
    ui.browse.hidden = false;
    if (ui.publicVideosNote) ui.publicVideosNote.hidden = true;
    if (ui.connectionButton) ui.connectionButton.hidden = false;
    if (ui.connectionsTab) ui.connectionsTab.hidden = false;
    if (ui.footerNote) ui.footerNote.textContent = SnaglyMode.footerCopy('local');
    ui.destinationIcon.hidden = true;
    ui.destinationLabel.textContent = 'Save to';
    if (!ui.savePath.value) ui.savePath.value = status.root || '';
    if (status.format && !ui.formatSelect.value) {
      ui.formatSelect.value = status.format;
      ui.formatSelect._syncMenu?.();
    }
    const toolsMissing = !(status.tools?.yt && status.tools?.ffmpeg);
    ui.hint.textContent = toolsMissing
      ? 'Downloader tools were not found. Run setup-local.bat in the Snagly folder, then reload.'
      : 'Runs on this computer — nothing is uploaded. Only download audio you have rights to.';
    ui.hint.classList.toggle('is-warning', toolsMissing);
  } else {
    // Unknown runtime: hide every local-only control and claim until the
    // server has identified itself.
    const checking = cloud.connection === 'checking';
    ui.saveRow.hidden = true;
    ui.browse.hidden = true;
    if (ui.publicVideosNote) ui.publicVideosNote.hidden = true;
    if (ui.connectionButton) ui.connectionButton.hidden = true;
    if (ui.connectionsTab) ui.connectionsTab.hidden = true;
    if (ui.footerNote) {
      ui.footerNote.textContent = checking ? 'Connecting…' : 'Snagly is not connected. Retrying…';
    }
    ui.hint.textContent = checking ? 'Connecting…' : SnaglyMode.connectionMessage(cloud);
    ui.hint.classList.remove('is-warning');
  }
  renderConnection();
  renderSettingsDialog();
}

function renderSettingsDialog() {
  const runtime = SnaglyMode.runtimeOf(cloud);
  const isCloud = runtime === 'cloud';
  const isLocal = runtime === 'local';
  const hours = SnaglyMode.retentionHours(cloud);
  const hoursText = SnaglyMode.hoursLabel(hours);
  const showConnections = SnaglyMode.showConnectionsTab(cloud);
  if (ui.connectionsTab) ui.connectionsTab.hidden = !showConnections;
  const nav = ui.settingsModal.querySelector('.settings-nav');
  if (nav) nav.classList.toggle('is-cloud', !showConnections);
  if (!showConnections && activeSettingsTab === 'connections') setSettingsTab('general');
  ui.settingsMode.textContent = isCloud
    ? 'Online · no account'
    : isLocal
      ? 'Local app · this computer'
      : 'Checking connection…';
  ui.settingsFootNote.textContent = isCloud
    ? `Downloads are deleted after ${hoursText}.`
    : isLocal
      ? 'Local files stay on this computer.'
      : 'Connecting…';
  ui.cloudStorageSection.hidden = !isCloud;
  ui.localStorageSection.hidden = !isLocal;
  ui.retentionRow.hidden = !isCloud;
  ui.settingsRetentionValue.textContent = hoursText;
  if (isLocal && ui.settingsLocalRoot) {
    const focused = document.activeElement === ui.settingsLocalRoot;
    if (!localRootDirty && !focused) ui.settingsLocalRoot.value = status.root || '';
    syncLocalRootButtons();
  }
  ui.privacyRetentionRow.hidden = !isCloud;
  ui.privacyRetention.textContent = `Deleted after ${hoursText}`;
  ui.privacyMode.textContent = isCloud ? 'Online' : isLocal ? 'On this computer' : 'Not connected';
  ui.privacyCookies.textContent = 'Not in this browser';
  ui.sessionMode.textContent = isCloud
    ? 'Online · no account'
    : isLocal
      ? 'Local app'
      : 'Checking connection…';
  ui.sessionUserRow.hidden = !isCloud;
  ui.sessionRetentionRow.hidden = !isCloud;
  ui.sessionRetention.textContent = hoursText;
  ui.sessionWhere.textContent = isCloud ? 'Online' : isLocal ? 'On this computer' : '';
  ui.connectionsToolsSection.hidden = !isLocal;
  ui.deleteAllButton.hidden = !isLocal;
  ui.duplicatePolicy.value = duplicatePolicy;
  ui.duplicatePolicy._syncMenu?.();

  ui.youtubeStatus.textContent = isCloud ? 'Automatic' : isLocal ? 'Guest' : 'Checking';
  ui.youtubeStatus.className = 'status-badge guest';
  ui.youtubeHelp.textContent = isCloud
    ? 'Snagly fetches videos for you. Your browser never shares your Google account or cookies.'
    : isLocal
      ? 'Guest access uses this computer’s own requests. No Google account is connected.'
      : 'Connecting…';
  ui.youtubeNote.textContent =
    'Snagly never asks for your Google password or OAuth access. Your browser’s cookies are never used. Private, age-restricted, or bot-checked videos may still be unavailable.';

  for (const button of document.querySelectorAll('[data-format-choice]')) {
    button.setAttribute(
      'aria-pressed',
      String((button.dataset.formatChoice === 'video') === Boolean(status.isVideo))
    );
  }
  for (const option of ui.libraryFilter.options) {
    if (['server', 'saved', 'expired'].includes(option.value)) option.hidden = !isCloud;
  }
  ui.libraryFilter._syncMenu?.();
  renderThemeChoices();
  renderNotifyToggle();
  renderDestination();
}

let connectionsSeq = 0;

function setToolValue(el, info) {
  if (!el) return;
  if (info?.found) {
    el.textContent = info.version || 'Ready';
    el.className = 'settings-value is-ok';
  } else {
    el.textContent = 'Not found';
    el.className = 'settings-value is-warn';
  }
}

async function loadConnections({ refresh = false } = {}) {
  if (SnaglyMode.runtimeOf(cloud) !== 'local') return;
  const seq = ++connectionsSeq;
  for (const el of [ui.toolYtdlp, ui.toolFfmpeg, ui.toolFfprobe]) {
    if (!el) continue;
    el.textContent = 'Checking…';
    el.className = 'settings-value';
  }
  if (ui.toolsNote) ui.toolsNote.textContent = 'Checking the local download tools…';
  try {
    const data = await api(`/api/connections${refresh ? '?refresh=1' : ''}`);
    if (seq !== connectionsSeq) return;
    setToolValue(ui.toolYtdlp, data.tools?.ytdlp);
    setToolValue(ui.toolFfmpeg, data.tools?.ffmpeg);
    setToolValue(ui.toolFfprobe, data.tools?.ffprobe);
    if (ui.toolsNote) {
      const missing = [
        ['yt-dlp', data.tools?.ytdlp],
        ['FFmpeg', data.tools?.ffmpeg],
        ['FFprobe', data.tools?.ffprobe]
      ]
        .filter(([, info]) => !info?.found)
        .map(([name]) => name);
      ui.toolsNote.textContent = missing.length
        ? `${missing.join(', ')} not found. Run setup-local.bat in the Snagly folder, then check again.`
        : 'Ready. yt-dlp fetches media and FFmpeg converts it.';
    }
  } catch (err) {
    if (seq !== connectionsSeq) return;
    for (const el of [ui.toolYtdlp, ui.toolFfmpeg, ui.toolFfprobe]) {
      if (!el) continue;
      el.textContent = 'Unavailable';
      el.className = 'settings-value is-warn';
    }
    if (ui.toolsNote) ui.toolsNote.textContent = err.message;
  }
}

function renderNotifyToggle() {
  if (!ui.notifyToggle) return;
  const supported = 'Notification' in window;
  ui.notifyToggle.disabled = !supported;
  ui.notifyToggle.checked = supported && notifyEnabled && Notification.permission === 'granted';
}

const ACTIVITY_STAGES = ['queued', 'fetching', 'downloading', 'processing', 'ready'];
const ACTIVITY_COMPLETE_HOLD_MS = 9000;
let activitySnapshot = null;
let activityCompleteUntil = 0;

function phaseLabel(track) {
  return SnaglyMode.phaseText(track?.phase);
}

function renderStages(stage) {
  const index = Math.max(0, ACTIVITY_STAGES.indexOf(stage));
  ui.stageRail.style.setProperty('--stage-progress', `${(index / (ACTIVITY_STAGES.length - 1)) * 100}%`);
  for (const item of ui.stageRail.children) {
    const i = ACTIVITY_STAGES.indexOf(item.dataset.stage);
    item.classList.toggle('done', i < index);
    item.classList.toggle('current', i === index);
    if (i === index) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  }
}

function activityNoteFor(track) {
  if (status.paused) return 'Paused. Finished tracks are already in your library.';
  if (!track) return 'Queued. The next track starts automatically.';
  if (track.phase === 'processing') return 'Finishing tags and cover art. Almost ready.';
  if (track.phase === 'preparing') return 'Checking the link and collecting track details.';
  return 'You can leave this tab open. The download keeps going.';
}

function fillWave(filled) {
  const bars = ui.wave.children;
  const count = Math.round((filled / 100) * bars.length);
  for (let i = 0; i < bars.length; i++) {
    bars[i].classList.toggle('filled', i < count);
    bars[i].classList.toggle('leading', !status.paused && i === count && count < bars.length);
  }
}

function renderActivityComplete(snapshot) {
  const issues = (snapshot.failed || 0) + (snapshot.cancelled || 0);
  const hasIssues = issues > 0;
  const finished = hasIssues ? Math.min(snapshot.done, snapshot.total) : snapshot.total;
  const percent = hasIssues ? Math.min(100, Math.round((finished / Math.max(1, snapshot.total)) * 100)) : 100;
  ui.activity.hidden = false;
  ui.activity.classList.add('is-complete');
  ui.activity.classList.toggle('has-issues', hasIssues);
  ui.activity.setAttribute('aria-busy', 'false');
  ui.activityTitle.textContent = hasIssues ? 'Finished with a few issues' : 'Ready when you are';
  ui.activityTrack.textContent = hasIssues
    ? `${finished} of ${snapshot.total} finished. Open the library to review them.`
    : `${snapshot.total} ${snapshot.total === 1 ? 'track is' : 'tracks are'} ready in your library.`;
  ui.activityPercent.textContent = `${percent}%`;
  ui.activityTotal.textContent = `(${finished} of ${snapshot.total})`;
  renderStages('ready');
  ui.activityMeta.innerHTML = hasIssues
    ? `<span class="warn">${issues} ${issues === 1 ? 'track needs' : 'tracks need'} attention</span>`
    : 'Finished just now';
  ui.activityNote.textContent = hasIssues
    ? 'Open the library to retry or see what happened.'
    : 'Open the library to save them to this device.';
  ui.activeTracks.innerHTML = '';
  fillWave(100);
  ui.pause.hidden = true;
  ui.cancelButton.hidden = true;
  ui.activityLibrary.hidden = false;
}

function renderActivity() {
  const active = jobs.filter((j) => j.status === 'running' || j.status === 'queued');
  if (!active.length) {
    if (activitySnapshot && !activityCompleteUntil) {
      activityCompleteUntil = Date.now() + ACTIVITY_COMPLETE_HOLD_MS;
    }
    if (activitySnapshot && Date.now() < activityCompleteUntil) {
      renderActivityComplete(activitySnapshot);
      return;
    }
    activitySnapshot = null;
    activityCompleteUntil = 0;
    ui.activity.hidden = true;
    ui.activity.classList.remove('is-complete', 'has-issues');
    ui.activity.setAttribute('aria-busy', 'false');
    ui.pause.hidden = false;
    ui.activityLibrary.hidden = true;
    return;
  }

  activityCompleteUntil = 0;
  ui.activity.hidden = false;
  ui.activity.classList.remove('is-complete', 'has-issues');
  ui.activity.setAttribute('aria-busy', 'true');

  const total = active.reduce((n, j) => n + j.trackCount, 0);
  const done = active.reduce((n, j) => n + j.done, 0);
  const failed = active.reduce((n, j) => n + j.failed, 0);
  const cancelled = active.reduce((n, j) => n + (j.cancelled || 0), 0);
  const runningTrack = active.flatMap((j) => j.tracks).find((t) => t.status === 'running');
  const allTracks = active.flatMap((j) => j.tracks);

  activitySnapshot = {
    title: active.length === 1 ? active[0].title : `${active.length} downloads`,
    total,
    done,
    failed,
    cancelled
  };

  ui.activityTitle.textContent = activitySnapshot.title;
  ui.activityTrack.textContent = status.paused
    ? 'Paused. Finished tracks are still available.'
    : runningTrack
      ? `#${String(runningTrack.index).padStart(2, '0')} ${runningTrack.title} · ${phaseLabel(runningTrack)}`
      : done && done === total
        ? 'Ready to save to your device'
        : 'Waiting for the next track';
  ui.activityNote.textContent = activityNoteFor(runningTrack);

  const partial = allTracks.reduce((n, t) => n + (t.status === 'done' ? 1 : (t.progress || 0) / 100), 0);
  const overall = total ? Math.min(100, Math.round((partial / total) * 100)) : 0;
  ui.activityPercent.textContent = `${overall}%`;
  ui.activityTotal.textContent = `(${done} of ${total})`;

  let stage = 'queued';
  if (done === total && total > 0) stage = 'ready';
  else if (runningTrack?.phase === 'processing') stage = 'processing';
  else if (runningTrack?.phase === 'preparing') stage = 'fetching';
  else if (runningTrack) stage = 'downloading';
  renderStages(stage);

  const bits = [];
  if (status.active) bits.push(`${status.active} downloading now`);
  if (failed) bits.push(`<span class="warn">${failed} failed</span>`);
  if (status.penaltyMs) bits.push('Slowed to avoid throttling');
  if (status.paused) bits.push('Paused');
  ui.activityMeta.innerHTML = bits.join(' · ');

  fillWave(overall);

  const activeTracks = allTracks.filter((t) => t.status === 'running').slice(0, 6);
  ui.activeTracks.innerHTML = activeTracks
    .map((t) => {
      const stats = [
        `${t.progress || 0}%`,
        t.speed && t.phase !== 'processing' ? t.speed : '',
        t.eta != null && t.phase !== 'processing' ? `${t.eta}s left` : ''
      ]
        .filter(Boolean)
        .join(', ');
      return `<div class="active-row">
      <span class="active-name">#${escapeHtml(String(t.index).padStart(2, '0'))} ${escapeHtml(t.title)}</span>
      <span class="active-stats">${escapeHtml(phaseLabel(t))}${stats ? `, ${escapeHtml(stats)}` : ''}</span>
    </div>`;
    })
    .join('');

  ui.pause.hidden = false;
  ui.pause.textContent = status.paused ? 'Resume' : 'Pause';
  const hasActive = jobs.some((j) => j.status === 'running' || j.status === 'queued');
  ui.cancelButton.hidden = !hasActive;
  ui.activityLibrary.hidden = true;
}

// A download starts below the composer, so bring the progress card into view
// once the first state arrives. "nearest" keeps the movement small on desktop
// and scrolls just enough on a phone.
function revealActivitySoon() {
  requestAnimationFrame(() => {
    renderActivity();
    if (ui.activity.hidden) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    ui.activity.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  });
}

function deliveryState(job) {
  const doneTracks = job.tracks.filter((t) => t.status === 'done');
  const saved = doneTracks.filter((t) => isSaved(t.id)).length;
  const state = SnaglyMode.downloadBadge({
    mode: cloud.mode,
    status: job.status,
    expired: jobExpired(job),
    doneCount: doneTracks.length,
    savedCount: saved,
    failed: job.failed || 0,
    cancelled: job.cancelled || 0,
    missing: job.missing || 0,
    folders: savedFolderNames(job)
  });
  return { ...state, saved, doneTracks };
}

function tileMetaText(job) {
  if (jobExpired(job)) {
    return SnaglyMode.expiredText(SnaglyMode.retentionHours(cloud));
  }
  const partial = job.tracks.reduce(
    (n, t) => n + (t.status === 'done' ? 1 : t.status === 'running' ? (t.progress || 0) / 100 : 0),
    0
  );
  const pct = job.trackCount ? Math.min(100, Math.round((partial / job.trackCount) * 100)) : 0;
  return SnaglyMode.downloadSummary({
    mode: cloud.mode,
    status: job.status,
    trackCount: job.trackCount,
    done: job.done,
    failed: job.failed || 0,
    cancelled: job.cancelled || 0,
    missing: job.missing || 0,
    saved: savedTrackCount(job),
    percent: pct,
    expiresText: cloud.mode === 'cloud' ? expiryText(job) : '',
    folders: savedFolderNames(job)
  });
}

function renderLibrary() {
  // Drop selections for jobs that no longer exist, and leave selection mode when
  // the library empties out.
  if (selectedJobs.size) {
    const live = new Set(jobs.map((j) => j.id));
    for (const id of selectedJobs) if (!live.has(id)) selectedJobs.delete(id);
  }
  if (selectionMode && !jobs.length) {
    selectionMode = false;
    selectedJobs.clear();
  }
  ui.filmstrip.classList.toggle('is-selecting', selectionMode);

  const list = filteredJobs();
  const savedSig = list.map((j) => savedTrackCount(j)).join(',');
  const sig =
    list
      .map((j) =>
        [
          j.id,
          j.title,
          j.thumb,
          j.trackCount,
          j.status,
          j.done,
          j.folder || '',
          j.expiresAt,
          jobExpired(j)
        ].join('~')
      )
      .join(';') +
    '|' +
    ui.librarySearch.value +
    '|' +
    ui.libraryFilter.value +
    '|' +
    ui.librarySort.value +
    '|' +
    savedSig +
    '|' +
    cloud.mode;
  if (sig !== lastFilmstripSig) {
    lastFilmstripSig = sig;
    ui.filmstrip.querySelectorAll('.tile').forEach((el) => el.remove());
    ui.emptyState.hidden = list.length > 0;
    ui.filmstrip.insertAdjacentElement('beforeend', ui.emptyState);

    for (const job of list) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.job = job.id;
      tile.innerHTML = `
        <button class="tile-open" type="button">
          <span class="tile-art" aria-hidden="true">
            ${job.thumb ? `<img class="thumb-img" src="${escapeAttr(thumbSrc(job.thumb))}" alt="" loading="lazy">` : ''}
            <span class="placeholder" ${job.thumb ? 'hidden' : ''}>${escapeHtml((job.title || '?').charAt(0))}</span>
            <span class="tile-badge" data-badge hidden></span>
            <span class="tile-progress"><span style="width:0%"></span></span>
            <span class="tile-check" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.5 3 3 6-7"/></svg></span>
          </span>
          <span class="tile-title" title="${escapeAttr(job.title)}">${escapeHtml(job.title)}</span>
        </button>
        <div class="tile-info">
          <div class="tile-meta"><span class="status-dot"></span><span class="tile-count"></span></div>
          <div class="tile-tags">
            <span class="tile-type" hidden></span>
            <span class="tile-saved-folder" hidden></span>
            <span class="tile-folder" hidden></span>
          </div>
          <div class="tile-actions">
            <button type="button" class="tile-primary" data-action="open">Open folder</button>
            <details class="tile-more">
              <summary class="tile-more-button" aria-label="More actions" title="More actions">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <circle cx="5" cy="12" r="1.7"></circle>
                  <circle cx="12" cy="12" r="1.7"></circle>
                  <circle cx="19" cy="12" r="1.7"></circle>
                </svg>
              </summary>
              <div class="tile-more-menu" role="menu">
                <button type="button" role="menuitem" data-action="location" hidden>Save location</button>
                <button type="button" role="menuitem" data-action="zip" hidden>Download ZIP</button>
                <button type="button" role="menuitem" data-action="retry" hidden>Retry failed</button>
                <button
                  type="button"
                  role="menuitem"
                  data-action="remove"
                  class="tile-remove"
                  title="Remove from library"
                >
                  Remove from library
                </button>
              </div>
            </details>
          </div>
        </div>`;
      ui.filmstrip.insertBefore(tile, ui.emptyState);
    }
  }

  const allDone = jobs.reduce((n, j) => n + j.done, 0);
  const allTracks = jobs.reduce((n, j) => n + j.trackCount, 0);
  const allSaved = jobs.reduce((n, j) => n + savedTrackCount(j), 0);
  ui.librarySummary.textContent = jobs.length
    ? `${jobs.length} download${jobs.length === 1 ? '' : 's'}, ${allDone} of ${allTracks} tracks${
        cloud.mode === 'cloud' && allSaved ? `, ${allSaved} saved to this device` : ''
      }`
    : '';

  if (!list.length) {
    const filter = ui.libraryFilter.value;
    const searching = Boolean(ui.librarySearch.value.trim());
    const filtering = searching || filter !== 'all';
    if (filtering) {
      const copy = {
        mp3: ['No MP3 downloads', 'Downloads saved as MP3 appear here.'],
        video: ['No video downloads', 'Downloads saved as video appear here.'],
        saved: [
          'Nothing saved yet',
          'Choose a folder in the composer, then use Save on a finished download. Saved files stay on your device.'
        ],
        expired: [
          'No expired copies',
          `Server copies are removed after ${SnaglyMode.hoursLabel(
            SnaglyMode.retentionHours(cloud)
          )}. Save the files you want to keep.`
        ],
        server: ['Nothing ready to save', 'Start a download, then save the finished tracks to this device.'],
        running: ['Nothing is downloading', 'Queued and active downloads appear here as they run.'],
        failed: ['No failed downloads', 'Failed tracks appear here with a retry action.'],
        cancelled: ['No cancelled downloads', 'Cancelled jobs appear here if you need to retry them.']
      };
      const entry = searching && filter === 'all' ? null : copy[filter];
      ui.emptyTitle.textContent = entry?.[0] || 'No matching downloads';
      ui.emptyText.textContent =
        entry?.[1] || 'Try a different search, or clear the filter to see everything in this session.';
      ui.emptyAction.textContent = 'Clear filters';
    } else {
      ui.emptyTitle.textContent = 'Nothing here yet';
      ui.emptyText.textContent = SnaglyMode.emptyCopy(cloud.mode, SnaglyMode.retentionHours(cloud));
      ui.emptyAction.textContent = 'Paste a link';
    }
  }
  for (const job of jobs) {
    const tile = ui.filmstrip.querySelector(`[data-job="${job.id}"]`);
    if (!tile) continue;
    const isSelected = selectedJobs.has(job.id);
    tile.classList.toggle('is-selected', isSelected);
    const tileOpen = tile.querySelector('.tile-open');
    if (selectionMode) tileOpen.setAttribute('aria-pressed', String(isSelected));
    else tileOpen.removeAttribute('aria-pressed');
    const partial = job.tracks.reduce(
      (n, t) => n + (t.status === 'done' ? 1 : t.status === 'running' ? (t.progress || 0) / 100 : 0),
      0
    );
    const pct = job.trackCount ? Math.min(100, Math.round((partial / job.trackCount) * 100)) : 0;
    tile.querySelector('.tile-progress span').style.width = `${pct}%`;
    const state = deliveryState(job);
    const expired = jobExpired(job);
    const dot = tile.querySelector('.status-dot');
    dot.className = `status-dot ${expired ? 'expired' : job.status}`;
    tile.querySelector('.tile-count').textContent = tileMetaText(job);
    const badge = tile.querySelector('[data-badge]');
    badge.textContent = state.badge;
    badge.className = `tile-badge ${state.badgeClass}`.trim();
    badge.hidden = false;

    const typeChip = tile.querySelector('.tile-type');
    typeChip.textContent = job.isVideo ? 'Video' : 'MP3';
    typeChip.hidden = false;

    const folderChip = tile.querySelector('.tile-saved-folder');
    const folders = savedFolderNames(job);
    if (cloud.mode === 'cloud' && folders.length) {
      folderChip.textContent =
        folders.length === 1 ? `Saved to ${folders[0]}` : `Saved to ${folders.length} folders`;
      folderChip.hidden = false;
    } else {
      folderChip.hidden = true;
    }

    const localFolder = tile.querySelector('.tile-folder');
    const folder = SnaglyMode.folderDisplay(cloud.mode, job);
    if (cloud.mode === 'local' && folder.name) {
      localFolder.textContent = `In ${folder.name}`;
      localFolder.title = folder.path;
      localFolder.hidden = false;
    } else {
      localFolder.hidden = true;
    }

    const locationButton = tile.querySelector('[data-action="location"]');
    locationButton.hidden =
      cloud.mode !== 'cloud' || !supportsDirectoryPicker || state.doneTracks.length === 0;
    locationButton.textContent = folders.length ? 'Change location' : 'Save location';

    const retryButton = tile.querySelector('[data-action="retry"]');
    const retryable = (job.failed || 0) + (job.cancelled || 0) + (job.missing || 0);
    retryButton.hidden = retryable === 0 || expired;
    retryButton.textContent = job.failed || job.cancelled ? 'Retry failed' : 'Re-download missing';

    const removeButton = tile.querySelector('[data-action="remove"]');
    removeButton.hidden = job.status === 'running' || job.status === 'queued';

    const openButton = tile.querySelector('[data-action="open"]');
    const zipButton = tile.querySelector('[data-action="zip"]');
    if (cloud.mode === 'cloud') {
      const doneTracks = state.doneTracks;
      const saved = state.saved;
      if (expired) {
        openButton.textContent = 'Download again';
        openButton.disabled = false;
      } else if (singleTrackDownload(job)) {
        openButton.textContent = 'Download file';
        openButton.disabled = false;
      } else if (supportsDirectoryPicker) {
        const allSaved = doneTracks.length > 0 && saved === doneTracks.length;
        openButton.textContent = allSaved
          ? 'Save again'
          : saved
            ? `Save ${doneTracks.length - saved} more`
            : `Save ${doneTracks.length || ''} file${doneTracks.length === 1 ? '' : 's'}`.trim();
        openButton.disabled = doneTracks.length === 0;
      } else {
        openButton.textContent = 'Download ZIP';
        openButton.disabled = !jobDownloadUrl(job);
      }
      zipButton.hidden = job.trackCount <= 1 || !supportsDirectoryPicker || !job.archiveUrl || expired;
      zipButton.disabled = !job.archiveUrl || expired;
    } else if (cloud.mode === 'local') {
      openButton.textContent = 'Open folder';
      openButton.disabled = false;
      zipButton.hidden = true;
    } else {
      openButton.textContent = 'Waiting for connection';
      openButton.disabled = true;
      zipButton.hidden = true;
    }

    // Keep the overflow menu out of the way when it has nothing to offer.
    const more = tile.querySelector('.tile-more');
    if (more) {
      more.hidden = locationButton.hidden && zipButton.hidden && retryButton.hidden && removeButton.hidden;
      if (more.hidden) more.open = false;
    }
  }
  syncSelectionBar();
}

function filteredJobs() {
  let list = jobs.slice();
  const q = ui.librarySearch.value.trim().toLowerCase();
  const f = ui.libraryFilter.value;
  if (q) list = list.filter((j) => j.title.toLowerCase().includes(q));
  if (f === 'mp3') list = list.filter((j) => !j.isVideo);
  else if (f === 'video') list = list.filter((j) => j.isVideo);
  else if (f === 'server') list = list.filter((j) => !jobExpired(j) && j.done > 0);
  else if (f === 'saved') list = list.filter((j) => savedTrackCount(j) > 0);
  else if (f === 'expired') list = list.filter((j) => jobExpired(j));
  else if (f === 'running') list = list.filter((j) => j.status === 'running' || j.status === 'queued');
  else if (f !== 'all') list = list.filter((j) => j.status === f);
  const s = ui.librarySort.value;
  list.sort((a, b) => {
    if (s === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (s === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (s === 'name') return a.title.localeCompare(b.title);
    if (s === 'tracks') return b.trackCount - a.trackCount;
    return 0;
  });
  return list;
}

function openTrackModal(jobId) {
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return;
  openModalJobId = jobId;
  ui.modalTitle.textContent = job.title;
  const thumb = job.thumb
    ? `<span class="modal-art-fallback" aria-hidden="true">${escapeHtml((job.title || '?').charAt(0))}</span><img class="thumb-img" src="${escapeAttr(thumbSrc(job.thumb))}" alt="" loading="lazy">`
    : `<span class="modal-art-fallback" aria-hidden="true">${escapeHtml((job.title || '?').charAt(0))}</span>`;
  ui.modalArt.innerHTML = thumb;
  const artImage = ui.modalArt.querySelector('img');
  if (artImage) {
    artImage.addEventListener('error', () => artImage.remove(), { once: true });
  }
  const done = job.tracks.filter((t) => t.status === 'done').length;
  const failed = job.tracks.filter((t) => t.status === 'failed').length;
  const cancelled = job.tracks.filter((t) => t.status === 'cancelled').length;
  const missing = job.tracks.filter((t) => t.status === 'missing').length;
  const saved = job.tracks.filter((t) => t.status === 'done' && isSaved(t.id)).length;
  const expired = jobExpired(job);
  const modalFolders = savedFolderNames(job);
  const modalFolderText =
    modalFolders.length === 1
      ? `Saved to ${escapeHtml(modalFolders[0])}`
      : modalFolders.length > 1
        ? `Saved to ${modalFolders.length} folders`
        : `${saved} on this device`;
  ui.modalMeta.innerHTML = `
    <span class="type-tag">${job.isVideo ? 'Video' : 'MP3'}</span>
    <span>${job.trackCount} ${job.isVideo ? 'video' : 'track'}${job.trackCount === 1 ? '' : 's'}</span>
    <span style="color:var(--success)">${done} ready</span>
    ${cloud.mode === 'cloud' && saved ? `<span style="color:var(--success)">${modalFolderText}</span>` : ''}
    ${failed ? `<span style="color:var(--danger)">${failed} failed</span>` : ''}
    ${cancelled ? `<span style="color:var(--muted)">${cancelled} cancelled</span>` : ''}
    ${missing ? `<span style="color:var(--danger)">${missing} missing</span>` : ''}
    ${expired ? `<span style="color:var(--danger)">Server copy expired</span>` : cloud.mode === 'cloud' && expiryText(job) ? `<span>${escapeHtml(expiryText(job))}</span>` : ''}
    ${cloud.mode === 'local' && job.folder ? `<span title="${escapeAttr(job.folder)}">In ${escapeHtml(SnaglyMode.folderName(job.folder))}</span>` : ''}
    <span>${job.single ? 'Single video' : 'Playlist'}</span>
  `;
  const notice = expired
    ? `<div class="modal-notice" role="note">
         <strong>Removed after ${SnaglyMode.retentionHours(cloud)}h.</strong>
         <span>Paste the link again to re-download.${
           saved ? ' Files you saved stay on your device.' : ''
         }</span>
       </div>`
    : '';
  ui.modalBody.innerHTML =
    notice +
    job.tracks
      .map((t) => {
        const pct = t.status === 'done' ? 100 : t.progress || 0;
        const trackSaved = isSaved(t.id);
        const statusLabel =
          t.status === 'done'
            ? cloud.mode === 'cloud' && trackSaved
              ? 'Saved'
              : 'Ready'
            : t.status === 'failed'
              ? 'Failed'
              : t.status === 'cancelled'
                ? 'Cancelled'
                : t.status === 'missing'
                  ? 'Missing'
                  : t.status === 'running'
                    ? phaseLabel(t)
                    : 'Queued';
        const baseActions =
          t.status === 'done' && !expired
            ? `<button class="text-button" data-action="open-file" data-track="${escapeAttr(t.id)}">${cloud.mode === 'cloud' ? (trackSaved ? 'Save again' : 'Save file') : 'Open file'}</button>`
            : t.status === 'failed' || t.status === 'cancelled' || t.status === 'missing'
              ? `<button class="text-button" data-action="retry-track" data-track="${escapeAttr(t.id)}">Retry</button>`
              : '';
        const delivery =
          cloud.mode === 'cloud' && t.status === 'done'
            ? `<span class="track-delivery ${trackSaved ? 'is-saved' : ''}">${trackSaved ? `Saved to ${escapeHtml(savedFolder(t.id)) || 'this device'}` : 'Ready to save'}</span>`
            : '';
        const authHint =
          t.error && isAuthError(t.error)
            ? `<div class="track-warning">This video needs a YouTube sign-in. Snagly only downloads media it can access without your account.</div>`
            : '';
        return `<div class="track-detail" data-track="${escapeAttr(t.id)}">
      <div class="track-name" style="flex:1; min-width:0; position:relative;">
        <div style="font-weight:600" data-field="title">${escapeHtml(t.title)}</div>
        <div style="font-size:11px;color:var(--faint)" data-field="artist">${escapeHtml(t.artist)}, #${String(t.index).padStart(2, '0')}</div>
        ${delivery}
      </div>
      <div class="track-status">${statusLabel}${t.status === 'running' ? ` ${pct}%` : ''}</div>
      <div class="track-bar"><span style="width:${pct}%"></span></div>
      ${t.error ? `<div class="track-error">${escapeHtml(t.error)}</div>` : ''}
      ${authHint}
      ${t.warning ? `<div class="track-warning">${escapeHtml(t.warning)}</div>` : ''}
      <div class="track-actions">${baseActions}</div>
    </div>`;
      })
      .join('');
  ui.modalOpenFolder.dataset.job = jobId;
  ui.modalZip.dataset.job = jobId;
  ui.modalZip.hidden = true;
  if (cloud.mode === 'cloud') {
    if (expired) {
      ui.modalOpenFolder.textContent = 'Download again';
      ui.modalOpenFolder.hidden = false;
    } else if (singleTrackDownload(job)) {
      ui.modalOpenFolder.textContent = 'Download file';
      ui.modalOpenFolder.hidden = false;
    } else if (supportsDirectoryPicker) {
      ui.modalOpenFolder.textContent =
        saved && saved === done ? 'Save again to folder' : 'Save all to folder';
      ui.modalOpenFolder.hidden = done === 0;
      ui.modalZip.hidden = !job.archiveUrl;
    } else {
      ui.modalOpenFolder.textContent = 'Download ZIP';
      ui.modalOpenFolder.hidden = !jobDownloadUrl(job);
    }
  } else if (cloud.mode === 'local') {
    ui.modalOpenFolder.textContent = 'Open folder';
    ui.modalOpenFolder.hidden = false;
  } else {
    ui.modalOpenFolder.textContent = 'Waiting for connection';
    ui.modalOpenFolder.hidden = true;
  }
  ui.modalRetryAll.dataset.job = jobId;
  ui.modalRetryAll.hidden = failed + cancelled + missing === 0;
  ui.modalRemove.dataset.job = jobId;
  const isActive = job.status === 'running' || job.status === 'queued';
  ui.modalCancel.hidden = !isActive;
  ui.modalCancel.dataset.job = jobId;
  ui.modalRemove.hidden = isActive;
  ui.modalDeleteFiles.hidden = isActive || cloud.mode !== 'local';
  modalReturnFocus = document.activeElement;
  ui.trackModal.hidden = false;
  ui.trackModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  ui.modalClose.focus();
}

function closeTrackModal() {
  ui.trackModal.hidden = true;
  ui.trackModal.setAttribute('aria-hidden', 'true');
  openModalJobId = null;
  document.body.style.overflow = '';
  if (modalReturnFocus && document.contains(modalReturnFocus)) modalReturnFocus.focus();
  modalReturnFocus = null;
}

function askConfirm({ title, message, confirmLabel = 'Continue', cancelLabel = 'Cancel', danger = false }) {
  if (confirmResolve) settleConfirm(false);
  return new Promise((resolve) => {
    confirmResolve = resolve;
    confirmReturnFocus = document.activeElement;
    confirmPreviousOverflow = document.body.style.overflow;
    ui.confirmTitle.textContent = title;
    ui.confirmMessage.textContent = message;
    ui.confirmAccept.querySelector('.button-label').textContent = confirmLabel;
    ui.confirmCancel.textContent = cancelLabel;
    ui.confirmAccept.classList.toggle('danger', danger);
    ui.confirmModal.hidden = false;
    ui.confirmModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    ui.confirmCancel.focus();
  });
}

function settleConfirm(value) {
  if (!confirmResolve) return;
  const resolve = confirmResolve;
  confirmResolve = null;
  ui.confirmModal.hidden = true;
  ui.confirmModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = confirmPreviousOverflow;
  const returnTarget = confirmReturnFocus;
  confirmReturnFocus = null;
  if (returnTarget && document.contains(returnTarget)) returnTarget.focus();
  resolve(value);
}

ui.confirmAccept.addEventListener('click', () => settleConfirm(true));
ui.confirmCancel.addEventListener('click', () => settleConfirm(false));
ui.confirmModal.addEventListener('click', (event) => {
  if (event.target === ui.confirmModal) settleConfirm(false);
});

/* ---- Settings and connection controls ---- */
for (const button of [ui.settingsButton, ui.footerSettingsButton]) {
  button?.addEventListener('click', () => openSettings('general'));
}
ui.connectionButton.addEventListener('click', () => openSettings('connections'));
ui.accessNoticeButton.addEventListener('click', () => openSettings('connections'));
ui.checkTools?.addEventListener('click', () => loadConnections({ refresh: true }));
ui.settingsClose.addEventListener('click', closeSettings);
ui.settingsDone.addEventListener('click', closeSettings);
ui.settingsModal.addEventListener('click', (event) => {
  if (event.target === ui.settingsModal) closeSettings();
});

for (const tab of settingsTabs()) {
  tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
  tab.addEventListener('click', () => setSettingsTab(tab.dataset.tab));
}
ui.settingsModal.querySelector('.settings-nav').addEventListener('keydown', (event) => {
  const tabs = settingsTabs();
  const index = tabs.indexOf(document.activeElement);
  if (index < 0) return;
  let next = null;
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
    next = (index - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = tabs.length - 1;
  if (next === null) return;
  event.preventDefault();
  setSettingsTab(tabs[next].dataset.tab, { focus: true });
});

for (const button of document.querySelectorAll('[data-theme-choice]')) {
  button.addEventListener('click', () => applyTheme(button.dataset.themeChoice));
}
for (const button of document.querySelectorAll('[data-format-choice]')) {
  button.addEventListener('click', () => {
    setMode(button.dataset.formatChoice === 'video');
    renderSettingsDialog();
  });
}

ui.notifyToggle?.addEventListener('change', async () => {
  if (!('Notification' in window)) return;
  if (ui.notifyToggle.checked) {
    const permission = await Notification.requestPermission().catch(() => 'denied');
    notifyEnabled = permission === 'granted';
    writeLocal(NOTIFY_KEY, notifyEnabled ? '1' : '0');
    if (!notifyEnabled)
      toast('Notifications are blocked in this browser. Allow them in site settings.', 'error');
  } else {
    notifyEnabled = false;
    writeLocal(NOTIFY_KEY, '0');
  }
  renderNotifyToggle();
});

ui.autoSaveToggle.addEventListener('change', () => {
  autoSaveEnabled = ui.autoSaveToggle.checked;
  writeLocal(AUTO_SAVE_KEY, autoSaveEnabled ? '1' : '0');
  renderCloudSave();
  if (autoSaveEnabled) autoSave();
});

ui.duplicatePolicy.addEventListener('change', () => {
  duplicatePolicy = ui.duplicatePolicy.value === 'skip' ? 'skip' : 'ask';
  writeLocal(DUPLICATE_KEY, duplicatePolicy);
});

for (const kind of ['audio', 'video']) {
  const choose = kind === 'audio' ? ui.settingsAudioChoose : ui.settingsVideoChoose;
  const reconnect = kind === 'audio' ? ui.settingsAudioReconnect : ui.settingsVideoReconnect;
  const forget = kind === 'audio' ? ui.settingsAudioForget : ui.settingsVideoForget;
  choose.addEventListener('click', async () => {
    await chooseSaveDir(kind);
    renderSettingsDialog();
  });
  reconnect.addEventListener('click', async () => {
    await reconnectSaveDir(kind);
    renderSettingsDialog();
  });
  forget.addEventListener('click', async () => {
    const label = folderLabel(kind).toLowerCase();
    const confirmed = await askConfirm({
      title: `Forget the ${label} folder?`,
      message: `Snagly will stop saving ${label} there. Files already saved to your device are not affected. Finished tracks stay here until you choose a folder again.`,
      confirmLabel: 'Forget folder',
      cancelLabel: 'Keep',
      danger: true
    });
    if (!confirmed) return;
    const target = saveTarget(kind);
    target.handle = null;
    target.name = '';
    target.needsPermission = false;
    await idbDelete(`save-dir-${kind}`);
    renderCloudSave();
    renderSettingsDialog();
    toast(`${folderLabel(kind)} folder forgotten. Choose one whenever you want to save again.`);
  });
}

ui.settingsLocalRoot.addEventListener('input', () => {
  localRootDirty = true;
  syncLocalRootButtons();
});

ui.settingsLocalRoot.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    saveLocalRoot();
  }
});

ui.settingsLocalSave.addEventListener('click', saveLocalRoot);

ui.settingsLocalBrowse.addEventListener('click', async () => {
  const button = ui.settingsLocalBrowse;
  button.disabled = true;
  try {
    const result = await api('/api/browse', {
      method: 'POST',
      body: JSON.stringify({ path: ui.settingsLocalRoot.value.trim() })
    });
    if (result.path) {
      ui.settingsLocalRoot.value = result.path;
      localRootDirty = true;
      syncLocalRootButtons();
      ui.settingsLocalRoot.focus();
    } else if (result.error) {
      toast(result.error, 'error');
    }
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    button.disabled = false;
  }
});

ui.resetSaved.addEventListener('click', async () => {
  const confirmed = await askConfirm({
    title: 'Forget saved-file markers?',
    message:
      'This only clears the “saved to device” labels in this browser. Files already on your device are not deleted.',
    confirmLabel: 'Forget markers',
    cancelLabel: 'Cancel'
  });
  if (!confirmed) return;
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(SAVED_PREFIX) || key.startsWith(SAVED_FOLDER_PREFIX)) {
        localStorage.removeItem(key);
      }
    }
  } catch {}
  saveState.saved.clear();
  lastFilmstripSig = '';
  renderLibrary();
  renderCloudSave();
  toast('Saved-file markers cleared. Your files are unchanged.');
});

ui.emptyAction.addEventListener('click', () => {
  const filtering = Boolean(ui.librarySearch.value.trim()) || ui.libraryFilter.value !== 'all';
  if (filtering) {
    ui.librarySearch.value = '';
    ui.libraryFilter.value = 'all';
    ui.libraryFilter._syncMenu?.();
    lastFilmstripSig = '';
    renderLibrary();
    return;
  }
  ui.urls.focus();
  ui.urls.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function focusableElements(container) {
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

function trapFocus(container, event) {
  const items = focusableElements(container);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (!container.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function settingsTabs() {
  return Array.from(document.querySelectorAll('.settings-nav [role="tab"]')).filter((tab) => !tab.hidden);
}

function setSettingsTab(name, { focus = false } = {}) {
  const tabs = settingsTabs();
  const target = tabs.find((tab) => tab.dataset.tab === name) || tabs[0];
  if (!target) return;
  activeSettingsTab = target.dataset.tab;
  for (const tab of tabs) {
    const selected = tab === target;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  for (const panel of document.querySelectorAll('.settings-panel')) {
    panel.hidden = panel.dataset.panel !== activeSettingsTab;
  }
  if (activeSettingsTab === 'connections') loadConnections();
  if (focus) target.focus();
}

function openSettings(tab = 'general') {
  settingsReturnFocus = document.activeElement;
  localRootDirty = false;
  renderSettingsDialog();
  ui.settingsModal.hidden = false;
  ui.settingsModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setSettingsTab(tab, { focus: true });
}

function closeSettings() {
  if (ui.settingsModal.hidden) return;
  localRootDirty = false;
  ui.settingsModal.hidden = true;
  ui.settingsModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  const target = settingsReturnFocus;
  settingsReturnFocus = null;
  if (target && document.contains(target)) target.focus();
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !ui.confirmModal.hidden) {
    event.preventDefault();
    settleConfirm(false);
    return;
  }
  if (event.key === 'Tab' && !ui.confirmModal.hidden) {
    const first = ui.confirmCancel;
    const last = ui.confirmAccept;
    if (!ui.confirmModal.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
    return;
  }
  if (event.key === 'Escape' && !ui.settingsModal.hidden) {
    event.preventDefault();
    closeSettings();
    return;
  }
  if (event.key === 'Tab' && !ui.settingsModal.hidden) {
    trapFocus(ui.settingsModal, event);
    return;
  }
  if (event.key === 'Escape' && !ui.trackModal.hidden) {
    event.preventDefault();
    closeTrackModal();
    return;
  }
  if (event.key === 'Tab' && !ui.trackModal.hidden) {
    trapFocus(ui.trackModal, event);
  }
});

function setChooseLabel(text) {
  const label = ui.choose.querySelector('.disclosure-label');
  if (label) label.textContent = text;
  else ui.choose.textContent = text;
}

function setChooseOpen(open) {
  ui.choose.setAttribute('aria-expanded', String(open));
}

function downloadButtons() {
  return [ui.download, ui.selectionDownload].filter(Boolean);
}

function setDownloadLabel(text) {
  for (const button of downloadButtons()) {
    button.querySelector('.button-label').textContent = text;
  }
}

function setDownloadBusy(busy) {
  for (const button of downloadButtons()) {
    button.disabled = busy;
    button.classList.toggle('loading', busy);
  }
}

// The panel has its own button so the action is reachable while the track
// list is scrolled. Only one of the two buttons is visible at a time.
function updateDownloadButton() {
  const total = previewData?.sources.reduce((n, s) => n + s.entries.length, 0) || 0;
  const chosen = selected.reduce((n, set) => n + set.size, 0);
  const noun = status.isVideo ? 'video' : 'track';
  const unavailable = SnaglyMode.runtimeOf(cloud) === 'unknown';
  setDownloadLabel(
    unavailable
      ? 'Waiting for connection'
      : total > 0
        ? `Download ${chosen} ${noun}${chosen === 1 ? '' : 's'}`
        : 'Download'
  );

  const panelOpen = !ui.selectionPanel.hidden;
  ui.download.hidden = panelOpen;

  const noneSelected = total > 0 && chosen === 0;
  ui.selectionDownload.disabled = noneSelected || unavailable;
  ui.download.disabled = noneSelected || unavailable;
}

function renderSelection() {
  if (!previewData) return;
  updateSelectionSummary();
  ui.selectionSources.innerHTML = previewData.sources
    .map((source, si) => {
      const all = selected[si].size === source.entries.length;
      const multi = source.entries.length > 1;
      const noun = status.isVideo ? 'video' : 'track';
      const metaLabel = source.single
        ? 'Single video'
        : `${source.entries.length} ${noun}${source.entries.length === 1 ? '' : 's'}`;
      const mix = /[?&]list=RD/i.test(source.url || '');
      const large = !mix && source.entries.length > 50;
      const banner = mix
        ? 'This is a YouTube Mix, not a fixed playlist.'
        : large
          ? `Large playlist: ${source.entries.length} tracks.`
          : '';
      return `
    <div class="source-group" data-source="${si}">
      <div class="source-head">
        ${source.thumb ? `<img class="thumb-img" src="${escapeAttr(thumbSrc(source.thumb))}" alt="">` : ''}
        <div>
          <strong title="${escapeAttr(source.title)}">${escapeHtml(source.title)}</strong>
          <span class="source-meta" data-count="${source.entries.length}" data-single="${source.single ? '1' : '0'}" data-cached="${source.cached ? '1' : '0'}">${metaLabel}${source.cached ? ' (cached)' : ''}</span>
        </div>
        ${multi ? `<input class="source-check" type="checkbox" ${all ? 'checked' : ''} aria-label="${all ? 'Deselect' : 'Select'} all ${noun}s">` : ''}
      </div>
      ${
        banner
          ? `<div class="source-banner">
        <span>${banner}</span>
        <button class="quiet-button source-banner-button" type="button" data-select-all="${si}" ${all ? 'hidden' : ''}>Select all ${source.entries.length}</button>
      </div>`
          : ''
      }
      <div class="track-list">
        ${source.entries
          .map(
            (e) => `
          <div class="track-row ${selected[si].has(e.index) ? 'checked' : ''}" role="checkbox" tabindex="0" aria-checked="${selected[si].has(e.index)}" data-index="${e.index}">
            <input type="checkbox" data-index="${e.index}" tabindex="-1" aria-hidden="true" ${selected[si].has(e.index) ? 'checked' : ''}>
            <span class="track-num">${String(e.index).padStart(2, '0')}</span>
            <span class="track-name" title="${escapeAttr(e.title)}">${escapeHtml(e.title)}</span>
          </div>`
          )
          .join('')}
      </div>
    </div>`;
    })
    .join('');
  previewData.sources.forEach((_, si) => updateGroupBadges(si));
  applyTrackFilter();
}

function updateGroupBadges(si) {
  const source = previewData?.sources[si];
  const group = ui.selectionSources.querySelector(`.source-group[data-source="${si}"]`);
  if (!source || !group) return;
  const all = selected[si].size === source.entries.length;
  const bannerButton = group.querySelector('[data-select-all]');
  if (bannerButton) bannerButton.hidden = all;
  const checkbox = group.querySelector('.source-check');
  if (!checkbox) return;
  const some = selected[si].size > 0 && !all;
  checkbox.checked = all;
  checkbox.indeterminate = some;
  checkbox.setAttribute(
    'aria-label',
    `${all ? 'Deselect' : 'Select'} all ${status.isVideo ? 'videos' : 'tracks'}`
  );
}

// Update one source in place. Rebuilding the whole panel on every All/Clear
// reset the scroll position and made large playlists feel stuck.
function syncGroupSelection(si) {
  const source = previewData?.sources[si];
  const group = ui.selectionSources.querySelector(`.source-group[data-source="${si}"]`);
  if (!source || !group) return;
  group.querySelectorAll('.track-row').forEach((row) => {
    const input = row.querySelector('input[type="checkbox"]');
    const on = selected[si].has(Number(input.dataset.index));
    input.checked = on;
    row.classList.toggle('checked', on);
    row.setAttribute('aria-checked', String(on));
  });
  updateGroupBadges(si);
}

function applyTrackFilter() {
  const query = ui.trackFilter.value.trim().toLowerCase();
  ui.selectionSources.querySelectorAll('.source-group').forEach((group) => {
    let visible = 0;
    group.querySelectorAll('.track-row').forEach((row) => {
      const match = !query || row.querySelector('.track-name').textContent.toLowerCase().includes(query);
      row.hidden = !match;
      if (match) visible++;
    });
    group.classList.toggle('filter-empty', Boolean(query) && visible === 0);
  });
}

async function previewLinks() {
  const urls = ui.urls.value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!urls.length) {
    toast('Paste at least one link first.', 'error');
    ui.urls.focus();
    return;
  }
  const seq = ++previewSeq;
  ui.choose.disabled = true;
  setChooseLabel('Reading links…');
  try {
    const result = await api('/api/preview', { method: 'POST', body: JSON.stringify({ urls }) });
    if (seq !== previewSeq) return;

    previewData = result;
    // A Mix is a moving target, and very large playlists are easy to start by
    // accident. Both open with the first 25 items instead of everything.
    selected = result.sources.map((s) => {
      const limited = /[?&]list=RD/i.test(s.url || '') || s.entries.length > 50;
      return new Set((limited ? s.entries.slice(0, 25) : s.entries).map((e) => e.index));
    });
    rowAnchors.clear();
    ui.trackFilter.value = '';
    renderSelection();

    const total = result.sources.reduce((n, s) => n + s.entries.length, 0);
    const compact = result.sources.length > 0 && total <= 1;
    ui.choose.hidden = compact;
    ui.selectionPanel.hidden = compact || result.sources.length === 0;
    setChooseOpen(!ui.selectionPanel.hidden);
    ui.trackFilter.hidden = total <= 8;
    setChooseLabel('Choose tracks');
    updateDownloadButton();

    for (const err of result.errors || []) toast(`Could not read that link: ${err.error}`, 'error');

    if (!result.sources.some((s) => s.formats)) resetSourceFormats();
    else applySourceFormats(result.sources);

    const pending = result.sources.filter((s) => !s.formats);
    if (pending.length) {
      ui.audioQualityHint.textContent = 'Checking source quality…';
      if (!ui.videoQualitySection.hidden) ui.videoQualityHint.textContent = 'Checking source quality…';
      detectFormats(result, seq);
    }
  } catch (err) {
    if (seq !== previewSeq) return;
    toast(err.message, 'error');
    setChooseLabel('Choose tracks');
  } finally {
    if (seq === previewSeq) ui.choose.disabled = false;
  }
}

// The track list is already usable; formats arrive a few seconds later and
// only change the quality menus. Probing spawns yt-dlp, so keep a small cap
// instead of firing one process per pasted link.
async function detectFormats(result, seq) {
  const pending = result.sources.filter((s) => !s.formats);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(3, pending.length) }, async () => {
    while (cursor < pending.length) {
      const source = pending[cursor++];
      let formats = null;
      try {
        const data = await api('/api/probe', { method: 'POST', body: JSON.stringify({ url: source.url }) });
        formats = data.formats || null;
      } catch {
        /* leave the source untouched */
      }
      // Show quality as soon as a probe lands instead of waiting for every
      // pasted link to finish. Failures leave the hint alone.
      if (formats && previewData === result && seq === previewSeq) {
        source.formats = formats;
        applySourceFormats(result.sources);
      }
    }
  });
  await Promise.all(workers);
  if (previewData === result && seq === previewSeq) applySourceFormats(result.sources);
}

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    if (!modeLocalOverride) applyMode();
    renderSettings();
    renderActivity();
    renderLibrary();
    renderAccessNotice();
    maybeNotifyFinished();
    autoSave();
  });
}

let consecutiveRefreshFailures = 0;
let eventsSource = null;

async function refresh() {
  if (SnaglyMode.runtimeOf(cloud) === 'unknown') return;
  try {
    const data = await api('/api/jobs');
    consecutiveRefreshFailures = 0;
    jobs = data.jobs || [];
    const nextStatus = data.status || status;
    status = modeLocalOverride ? { ...nextStatus, isVideo: status.isVideo } : nextStatus;
    scheduleRender();
  } catch (err) {
    consecutiveRefreshFailures += 1;
    if (consecutiveRefreshFailures === 1) {
      toast(`Could not reach Snagly: ${err.message}`, 'error');
    }
    // One failed poll can be a blip. Two in a row means the runtime is no
    // longer trustworthy, so fall back to the neutral disconnected state.
    if (consecutiveRefreshFailures >= 2 && SnaglyMode.runtimeOf(cloud) !== 'unknown') {
      markDisconnected('The server stopped responding.');
    }
  }
}

function connectEvents() {
  if (SnaglyMode.runtimeOf(cloud) === 'unknown') return;
  if (eventsSource) {
    try {
      eventsSource.close();
    } catch {}
  }
  const source = new EventSource('/api/events');
  eventsSource = source;
  source.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      if (payload.type === 'notice') {
        toast(payload.message);
        return;
      }
      if (payload.type !== 'state') return;
      jobs = payload.jobs || jobs;
      status = {
        ...status,
        paused: payload.paused,
        workers: payload.workers,
        active: payload.active,
        penaltyMs: payload.penaltyMs,
        isVideo: modeLocalOverride ? status.isVideo : payload.isVideo
      };
      scheduleRender();
      if (payload.libraryRemoved) {
        toast(
          `${payload.libraryRemoved} librar${payload.libraryRemoved === 1 ? 'y entry' : 'y entries'} removed. The folder was deleted on disk.`
        );
      }
    } catch {}
  };
  source.onerror = () => {
    source.close();
    if (eventsSource === source) eventsSource = null;
    if (SnaglyMode.runtimeOf(cloud) !== 'unknown') {
      setTimeout(connectEvents, 1500);
    }
  };
}

async function submitJobs(payload) {
  let result = await api('/api/jobs', { method: 'POST', body: JSON.stringify(payload) });
  const duplicates = (result.errors || []).filter((error) => error.duplicate);
  if (duplicates.length && !payload.allowDuplicate) {
    const confirmed =
      duplicatePolicy === 'ask'
        ? await askConfirm({
            title: 'Already in library',
            message: `${duplicates.length} link${duplicates.length === 1 ? ' is' : 's are'} already in your library. Add ${duplicates.length === 1 ? 'it' : 'them'} again?`,
            confirmLabel: 'Add anyway',
            cancelLabel: 'Skip'
          })
        : false;
    if (confirmed) {
      result = await api('/api/jobs', {
        method: 'POST',
        body: JSON.stringify({ ...payload, allowDuplicate: true })
      });
    } else {
      // The duplicate warning already explained what happened; do not let the
      // same errors surface again as "could not read that link".
      result.errors = (result.errors || []).filter((error) => !error.duplicate);
      toast(
        `Skipped ${duplicates.length} link${duplicates.length === 1 ? '' : 's'} already in your library.`
      );
    }
  }
  return result;
}

function youtubeKey(url) {
  try {
    const parsed = new URL(url, location.origin);
    const list = parsed.searchParams.get('list');
    if (list) return `pl:${list}`;
    const video = parsed.searchParams.get('v');
    if (video) return `vid:${video}`;
    if (parsed.hostname === 'youtu.be') {
      return `vid:${parsed.pathname.replace(/^\/+/, '').slice(0, 11)}`;
    }
    const pathMatch = parsed.pathname.match(/\/(?:shorts|embed)\/([\w-]{11})/);
    if (pathMatch) return `vid:${pathMatch[1]}`;
    return `url:${parsed.href}`;
  } catch {
    return `url:${String(url)}`;
  }
}

function jobLinkKey(job) {
  if (job.playlistId) return `pl:${job.playlistId}`;
  return youtubeKey(job.url || '');
}

function activeDuplicateKeys(urls, isVideo) {
  // An MP3 and a Video copy of the same link are different downloads, so only
  // compare against jobs made in the same mode.
  const existing = new Set(
    jobs
      .filter((job) => !jobExpired(job) && Boolean(job.isVideo) === Boolean(isVideo))
      .map((job) => jobLinkKey(job))
  );
  return [...new Set(urls.map((url) => youtubeKey(url)).filter((key) => existing.has(key)))];
}

async function startDownload() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
  const urls = ui.urls.value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!urls.length) {
    toast('Paste at least one playlist link first.', 'error');
    ui.urls.focus();
    return;
  }

  const hasPreview = Boolean(previewData?.sources.length);
  const isVideo = ui.modeVideo.classList.contains('active');

  // Cloud jobs expire, so the server permits the same link again. Within one
  // session a second copy is rarely wanted, so ask before making one.
  if (cloud.mode === 'cloud') {
    const attemptUrls = hasPreview
      ? previewData.sources.filter((source, index) => selected[index]?.size).map((source) => source.url)
      : urls;
    const duplicates = activeDuplicateKeys(attemptUrls, isVideo);
    if (duplicates.length) {
      if (duplicatePolicy === 'skip') {
        toast(
          `Skipped ${duplicates.length} link${duplicates.length === 1 ? '' : 's'} already in this session.`
        );
        return;
      }
      const confirmed = await askConfirm({
        title: 'Already in this session',
        message: `${duplicates.length === 1 ? 'That link is' : `${duplicates.length} links are`} still in your library. Starting again creates a second copy and saves the files again.`,
        confirmLabel: 'Download again',
        cancelLabel: 'Skip'
      });
      if (!confirmed) {
        toast(
          `Skipped ${duplicates.length} link${duplicates.length === 1 ? '' : 's'} already in this session.`
        );
        return;
      }
    }
  }

  // A preview means the user has seen the track list. Download the tracks
  // they kept selected, whether the list is open or not.
  if (hasPreview) {
    const items = previewData.sources
      .map((source, si) => ({ url: source.url, selected: [...selected[si]] }))
      .filter((item) => item.selected.length);
    if (!items.length) {
      toast('Select at least one track.', 'error');
      return;
    }
    const chosen = items.reduce((n, item) => n + item.selected.length, 0);
    if (chosen > 100) {
      const noun = isVideo ? 'videos' : 'tracks';
      const confirmed = await askConfirm({
        title: `Download ${chosen} ${noun}?`,
        message: 'This will start a large batch.',
        confirmLabel: 'Download',
        cancelLabel: 'Cancel'
      });
      if (!confirmed) return;
    }
    setDownloadBusy(true);
    setDownloadLabel('Preparing…');
    try {
      const fmt = isVideo ? ui.videoFormatSelect.value : ui.formatSelect.value;
      const result = await submitJobs({
        items,
        ...(cloud.mode === 'cloud' ? {} : { root: ui.savePath.value.trim() }),
        format: fmt,
        isVideo
      });
      if (result.created?.length) {
        clearTimeout(previewDebounce);
        previewDebounce = null;
        ui.urls.value = '';
        ui.selectionPanel.hidden = true;
        setChooseOpen(false);
        previewData = null;
        selected = [];
        rowAnchors.clear();
        setChooseLabel('Choose tracks');
        ui.choose.hidden = false;
        ui.trackFilter.hidden = true;
        updateDownloadButton();
        // The activity card is revealed below, so a second "Downloading…"
        // toast would just repeat it and cover the composer.
      }
      for (const err of result.errors || []) toast(`Could not start that link: ${err.error}`, 'error');
      await refresh();
      if (result.created?.length) revealActivitySoon();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDownloadBusy(false);
      updateDownloadButton();
    }
    return;
  }

  // Otherwise: download all URLs
  setDownloadBusy(true);
  setDownloadLabel('Preparing…');
  try {
    const fmt = isVideo ? ui.videoFormatSelect.value : ui.formatSelect.value;
    const result = await submitJobs({
      urls,
      ...(cloud.mode === 'cloud' ? {} : { root: ui.savePath.value.trim() }),
      format: fmt,
      isVideo
    });
    if (result.created?.length) {
      clearTimeout(previewDebounce);
      previewDebounce = null;
      ui.urls.value = '';
      // The activity card is revealed below, so a second "Downloading…" toast
      // would only repeat it.
    }
    for (const err of result.errors || []) {
      toast(`Could not read that link: ${err.error}`, 'error');
    }
    await refresh();
    if (result.created?.length) revealActivitySoon();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    setDownloadBusy(false);
    updateDownloadButton();
  }
}

async function postSettings(patch) {
  try {
    status = await api('/api/settings', { method: 'POST', body: JSON.stringify(patch) });
    scheduleRender();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function syncLocalRootButtons() {
  if (!ui.settingsLocalRoot) return;
  const value = ui.settingsLocalRoot.value.trim();
  const current = String(status.root || '').trim();
  ui.settingsLocalSave.disabled = !value || value === current;
}

async function saveLocalRoot() {
  const value = ui.settingsLocalRoot.value.trim();
  if (!value) {
    toast('Enter a save folder first.', 'error');
    return;
  }
  if (value === String(status.root || '').trim()) return;
  syncLocalRootButtons();
  try {
    status = await api('/api/settings', { method: 'POST', body: JSON.stringify({ root: value }) });
    localRootDirty = false;
    ui.savePath.value = status.root;
    renderSettingsDialog();
    toast(`New downloads will be saved to ${status.root}.`);
  } catch (err) {
    toast(err.message, 'error');
    syncLocalRootButtons();
  }
}

ui.download.addEventListener('click', startDownload);
ui.selectionDownload.addEventListener('click', startDownload);
ui.urls.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') startDownload();
});
let previewDebounce = null;
// Avoid firing yt-dlp for half-typed links. Only a complete video, playlist,
// or shorts URL is worth a round trip.
function hasCompleteYouTubeLink(text) {
  return /(?:youtu\.be\/[\w-]{11})|(?:youtube\.com\/shorts\/[\w-]{11})|(?:youtube\.com\/(?:watch|playlist)\?(?:[^\s]*[?&])?(?:v|list)=[\w-]{11})/i.test(
    text
  );
}
ui.urls.addEventListener('input', () => {
  previewSeq++;
  previewData = null;
  selected = [];
  rowAnchors.clear();
  ui.selectionPanel.hidden = true;
  setChooseOpen(false);
  ui.choose.disabled = false;
  setChooseLabel('Choose tracks');
  ui.choose.hidden = false;
  ui.trackFilter.hidden = true;
  updateDownloadButton();
  clearTimeout(previewDebounce);
  const urls = ui.urls.value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!urls.length) {
    resetSourceFormats();
    return;
  }
  if (!hasCompleteYouTubeLink(ui.urls.value)) return;
  previewDebounce = setTimeout(() => {
    previewDebounce = null;
    // The field can be cleared by a successful download before this fires.
    // Reading it here avoids flashing a "paste a link" error at that moment.
    if (ui.urls.value.trim()) previewLinks();
  }, 300);
});

// Drop a link (or selected text) anywhere on the composer to add it.
function addDroppedLinks(event) {
  event.preventDefault();
  ui.urls.classList.remove('drag');
  const data = event.dataTransfer;
  if (!data) return;
  const text = (data.getData('text/uri-list') || data.getData('text/plain') || '').trim();
  if (!text) return;
  const existing = ui.urls.value.trim();
  ui.urls.value = existing ? `${existing}\n${text}` : text;
  ui.urls.dispatchEvent(new Event('input'));
  ui.urls.focus();
}
ui.urls.addEventListener('dragover', (event) => {
  event.preventDefault();
  ui.urls.classList.add('drag');
});
ui.urls.addEventListener('dragleave', () => ui.urls.classList.remove('drag'));
ui.urls.addEventListener('drop', addDroppedLinks);

ui.browse.addEventListener('click', async () => {
  if (cloud.mode === 'cloud') {
    const kind = currentKind();
    ui.browse.disabled = true;
    try {
      if (saveTarget(kind).needsPermission) await reconnectSaveDir(kind);
      else await chooseSaveDir(kind);
    } finally {
      ui.browse.disabled = false;
      renderDestination();
    }
    return;
  }
  ui.browse.disabled = true;
  try {
    // The browser's showDirectoryPicker() only exposes a folder *name*, not an
    // absolute path, and the server is what writes the files. Use the native
    // Windows picker on the server instead.
    const result = await api('/api/browse', {
      method: 'POST',
      body: JSON.stringify({ path: ui.savePath.value.trim() })
    });
    if (result.path) {
      ui.savePath.value = result.path;
      toast(`Saving to ${result.path}`);
    } else if (result.error) {
      toast(result.error, 'error');
    }
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    ui.browse.disabled = false;
  }
});

ui.choose.addEventListener('click', () => {
  if (!ui.selectionPanel.hidden) {
    ui.selectionPanel.hidden = true;
    setChooseOpen(false);
    updateDownloadButton();
    return;
  }
  if (previewData?.sources.length) {
    ui.selectionPanel.hidden = false;
    setChooseOpen(true);
    updateDownloadButton();
    return;
  }
  previewLinks();
});

function setSourceSelection(si, indexes) {
  const source = previewData?.sources[si];
  if (!source) return;
  selected[si] = new Set(indexes);
  syncGroupSelection(si);
  updateSelectionSummary();
}

ui.selectionSources.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.classList.contains('source-check')) return;
  const group = input.closest('.source-group');
  const si = Number(group?.dataset.source);
  const source = previewData?.sources[si];
  if (!source) return;
  setSourceSelection(si, input.checked ? source.entries.map((e) => e.index) : []);
});

function toggleRow(si, source, index, shiftKey) {
  const positions = source.entries.map((entry) => entry.index);
  const target = !selected[si].has(index);
  if (shiftKey && rowAnchors.has(si)) {
    const clicked = positions.indexOf(index);
    const anchor = positions.indexOf(rowAnchors.get(si));
    if (anchor >= 0 && clicked >= 0) {
      const from = Math.min(anchor, clicked);
      const to = Math.max(anchor, clicked);
      for (let p = from; p <= to; p++) {
        if (target) selected[si].add(positions[p]);
        else selected[si].delete(positions[p]);
      }
    } else if (target) selected[si].add(index);
    else selected[si].delete(index);
  } else if (target) selected[si].add(index);
  else selected[si].delete(index);
  rowAnchors.set(si, index);
  syncGroupSelection(si);
  updateSelectionSummary();
}

ui.selectionSources.addEventListener('click', (event) => {
  const selectAll = event.target.closest('[data-select-all]');
  if (selectAll) {
    const si = Number(selectAll.dataset.selectAll);
    const source = previewData?.sources[si];
    if (source)
      setSourceSelection(
        si,
        source.entries.map((e) => e.index)
      );
    return;
  }

  const row = event.target.closest('.track-row');
  if (!row) return;
  event.preventDefault();
  const si = Number(row.closest('.source-group')?.dataset.source);
  const source = previewData?.sources[si];
  if (!source) return;
  const index = Number(row.dataset.index);
  if (event.detail !== 0) row.focus({ preventScroll: true });
  toggleRow(si, source, index, event.shiftKey);
});

ui.selectionSources.addEventListener('keydown', (event) => {
  const row = event.target.closest?.('.track-row');
  if (!row || event.target !== row) return;
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  const si = Number(row.closest('.source-group')?.dataset.source);
  const source = previewData?.sources[si];
  if (!source) return;
  toggleRow(si, source, Number(row.dataset.index), false);
});

function applyRangeSelection() {
  if (!previewData?.sources.length) return;
  const text = ui.rangeInput.value;
  selected = previewData.sources.map((source) => parseRange(text, source.entries.length));
  rowAnchors.clear();
  previewData.sources.forEach((_, si) => syncGroupSelection(si));
  updateSelectionSummary();
}

ui.applyRange.addEventListener('click', applyRangeSelection);
ui.rangeInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    applyRangeSelection();
  }
});

ui.trackFilter.addEventListener('input', applyTrackFilter);
ui.formatSelect.addEventListener('change', updateAudioHint);

ui.theme.addEventListener('click', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

ui.pause.addEventListener('click', async () => {
  try {
    await api('/api/pause', { method: 'POST', body: JSON.stringify({ paused: !status.paused }) });
    await refresh();
  } catch (err) {
    toast(err.message, 'error');
  }
});

ui.activityLibrary.addEventListener('click', () => {
  ui.librarySearch.scrollIntoView({ behavior: 'smooth', block: 'center' });
  ui.librarySearch.focus({ preventScroll: true });
});

ui.filmstrip.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.closest('.tile')?.dataset.job;
  const job = jobs.find((j) => j.id === id);
  if (!job) return;
  const openMenu = button.closest('.tile-more');
  if (openMenu) openMenu.open = false;
  if (selectionMode) {
    toggleJobSelection(id);
    return;
  }
  if (button.dataset.action === 'remove') {
    await removeOneJob(job);
    return;
  }
  if (button.dataset.action === 'location') {
    await chooseLocationForJob(job);
    return;
  }
  if (button.dataset.action === 'zip') {
    if (jobExpired(job)) {
      toast('This download has expired. Start it again to make a new copy.', 'error');
    } else if (job.archiveUrl) {
      triggerDownload(job.archiveUrl);
    } else {
      toast('The ZIP is not ready yet.', 'error');
    }
    return;
  }
  if (button.dataset.action === 'open') {
    if (cloud.mode === 'cloud') {
      if (jobExpired(job)) {
        await renewExpiredJob(job);
        return;
      }
      downloadOrSaveJob(job, {
        force: job.done > 0 && savedTrackCount(job) === job.done
      });
    } else if (cloud.mode === 'local') {
      try {
        await api('/api/open', { method: 'POST', body: JSON.stringify({ path: job.folder }) });
      } catch (err) {
        toast(err.message, 'error');
      }
    } else {
      toast('Still connecting. Try again in a moment.', 'error');
    }
  }
  if (button.dataset.action === 'retry') {
    try {
      const result = await api(`/api/jobs/${id}/retry`, { method: 'POST', body: '{}' });
      toast(`Retrying ${result.retried} track${result.retried === 1 ? '' : 's'}.`);
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
});

ui.filmstrip.addEventListener('click', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile) return;
  if (event.target.closest('button[data-action]')) return;
  // The tile's action row owns its own clicks, including the overflow menu.
  if (event.target.closest('.tile-actions')) return;
  if (selectionMode) {
    toggleJobSelection(tile.dataset.job);
    return;
  }
  openTrackModal(tile.dataset.job);
});

// A tile menu closed by tapping anywhere outside it.
document.addEventListener(
  'pointerdown',
  (event) => {
    for (const more of document.querySelectorAll('.tile-more[open]')) {
      if (!more.contains(event.target)) more.open = false;
    }
  },
  true
);

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = document.querySelector('.tile-more[open]');
  if (!open) return;
  open.open = false;
  open.querySelector('summary')?.focus();
});

// Modal
ui.modalClose.addEventListener('click', closeTrackModal);
ui.trackModal.addEventListener('click', (event) => {
  if (event.target === ui.trackModal) closeTrackModal();
});

ui.modalOpenFolder.addEventListener('click', async () => {
  const job = jobs.find((j) => j.id === openModalJobId);
  if (!job) return;
  if (cloud.mode === 'cloud') {
    if (jobExpired(job)) {
      await renewExpiredJob(job);
      return;
    }
    await downloadOrSaveJob(job, {
      force: job.done > 0 && savedTrackCount(job) === job.done
    });
    return;
  }
  if (cloud.mode !== 'local') {
    toast('Still connecting. Try again in a moment.', 'error');
    return;
  }
  try {
    await api('/api/open', { method: 'POST', body: JSON.stringify({ path: job.folder }) });
  } catch (err) {
    toast(err.message, 'error');
  }
});

ui.modalZip.addEventListener('click', () => {
  const job = jobs.find((j) => j.id === openModalJobId);
  if (!job) return;
  if (jobExpired(job)) {
    toast('This download has expired. Start it again to make a new copy.', 'error');
    return;
  }
  if (!job.archiveUrl) {
    toast('The ZIP is not ready yet.', 'error');
    return;
  }
  triggerDownload(job.archiveUrl);
});

ui.modalYouTube.addEventListener('click', () => {
  const job = jobs.find((j) => j.id === openModalJobId);
  if (!job) return;
  const url = job.single
    ? job.url
    : `https://www.youtube.com/playlist?list=${encodeURIComponent(job.playlistId || '')}`;
  window.open(url, '_blank', 'noopener');
});

ui.modalRetryAll.addEventListener('click', async () => {
  if (!openModalJobId) return;
  try {
    const result = await api(`/api/jobs/${openModalJobId}/retry`, { method: 'POST', body: '{}' });
    toast(`Retrying ${result.retried} track${result.retried === 1 ? '' : 's'}.`);
    closeTrackModal();
    await refresh();
  } catch (err) {
    toast(err.message, 'error');
  }
});

ui.modalCancel.addEventListener('click', async () => {
  if (!openModalJobId) return;
  const confirmed = await askConfirm({
    title: 'Cancel this download?',
    message:
      cloud.mode === 'cloud'
        ? 'Finished tracks stay available until you remove the job.'
        : 'Finished tracks stay on disk.',
    confirmLabel: 'Cancel download',
    cancelLabel: 'Keep downloading',
    danger: true
  });
  if (!confirmed) return;
  try {
    const result = await api(`/api/jobs/${openModalJobId}/cancel`, { method: 'POST', body: '{}' });
    toast(`Cancelled ${result.cancelled} track${result.cancelled === 1 ? '' : 's'}.`);
    closeTrackModal();
    await refresh();
  } catch (err) {
    toast(err.message, 'error');
  }
});

async function removeOneJob(job, { withFiles = false } = {}) {
  if (!job) return false;
  if (job.status === 'running' || job.status === 'queued') {
    toast('Cancel this download before removing it.', 'error');
    return false;
  }
  if (withFiles && cloud.mode === 'cloud') return false;
  const isCloud = cloud.mode === 'cloud';
  const fileCount = job.tracks.filter((track) => track.file).length;
  const confirmed = await askConfirm({
    title: withFiles ? 'Delete files from this computer?' : 'Remove from library?',
    message: withFiles
      ? `This permanently deletes ${fileCount} downloaded file${fileCount === 1 ? '' : 's'} from “${job.title}” and removes the library entry. Other files in the folder are not touched.`
      : isCloud
        ? 'This removes the download and its files. Files you already saved to this device stay where they are.'
        : 'This removes the library entry. Downloaded files stay on this computer.',
    confirmLabel: withFiles ? 'Delete files' : 'Remove',
    cancelLabel: 'Keep',
    danger: true
  });
  if (!confirmed) return false;
  try {
    const result = await api(`/api/jobs/${job.id}${withFiles ? '?files=1' : ''}`, {
      method: 'DELETE'
    });
    if (openModalJobId === job.id) closeTrackModal();
    selectedJobs.delete(job.id);
    await refresh();
    if (withFiles) {
      const removed = result.removedFiles ?? fileCount;
      toast(`Deleted ${removed} file${removed === 1 ? '' : 's'} and removed the download.`);
    } else {
      toast('Removed from library.');
    }
    return true;
  } catch (err) {
    toast(err.message, 'error');
    return false;
  }
}

ui.modalRemove.addEventListener('click', async () => {
  const job = jobs.find((j) => j.id === openModalJobId);
  if (!job) return;
  await removeOneJob(job);
});

ui.modalDeleteFiles.addEventListener('click', async () => {
  const job = jobs.find((j) => j.id === openModalJobId);
  if (!job) return;
  await removeOneJob(job, { withFiles: true });
});

async function removeSelectedJobs(withFiles) {
  if (cloud.mode === 'cloud' && withFiles) return;
  const targets = selectedJobList();
  if (!targets.length) return;
  const eligible = targets.filter((job) => job.status !== 'running' && job.status !== 'queued');
  const skipped = targets.length - eligible.length;
  if (!eligible.length) {
    toast('Active downloads cannot be removed. Cancel them first.', 'error');
    return;
  }

  const count = eligible.length;
  const isCloud = cloud.mode === 'cloud';
  const fileCount = eligible.reduce((n, job) => n + job.tracks.filter((track) => track.file).length, 0);
  const keepNote = skipped
    ? ` ${skipped} active download${skipped === 1 ? ' is' : 's are'} still running and will be kept.`
    : '';
  const confirmed = await askConfirm({
    title: withFiles
      ? `Delete files from ${count} download${count === 1 ? '' : 's'}?`
      : `Remove ${count} download${count === 1 ? '' : 's'} from the library?`,
    message: withFiles
      ? `This permanently deletes ${fileCount} downloaded file${fileCount === 1 ? '' : 's'} from ${count === 1 ? 'this download' : 'these downloads'} and removes ${count === 1 ? 'it' : 'them'} from the library. Other files in your folders are not touched.${keepNote}`
      : isCloud
        ? `This removes ${count === 1 ? 'this download and its files' : 'these downloads and their files'}. Files you already saved to this device stay where they are.${keepNote}`
        : `This removes ${count === 1 ? 'this download' : 'these downloads'} from the library. Downloaded files stay on this computer.${keepNote}`,
    confirmLabel: withFiles ? 'Delete files' : 'Remove',
    cancelLabel: 'Keep',
    danger: true
  });
  if (!confirmed) return;

  let removed = 0;
  let removedFiles = 0;
  let failed = 0;
  for (const job of eligible) {
    try {
      const result = await api(`/api/jobs/${job.id}${withFiles ? '?files=1' : ''}`, {
        method: 'DELETE'
      });
      removed++;
      removedFiles += result.removedFiles || 0;
      selectedJobs.delete(job.id);
    } catch {
      failed++;
    }
  }
  await refresh();
  if (withFiles) {
    toast(
      `Deleted ${removedFiles} file${removedFiles === 1 ? '' : 's'} from ${removed} download${
        removed === 1 ? '' : 's'
      }.${failed ? ` ${failed} download${failed === 1 ? ' was' : 's were'} kept.` : ''}`,
      failed ? 'error' : undefined
    );
  } else {
    toast(
      `Removed ${removed} download${removed === 1 ? '' : 's'}.${
        failed ? ` ${failed} download${failed === 1 ? ' was' : 's were'} kept.` : ''
      }`,
      failed ? 'error' : undefined
    );
  }
}

ui.selectDownloadsButton.addEventListener('click', () => setSelectionMode(!selectionMode));
ui.selectionDoneButton.addEventListener('click', () => setSelectionMode(false));
ui.selectionAllButton.addEventListener('click', () => {
  for (const job of filteredJobs()) selectedJobs.add(job.id);
  renderLibrary();
});
ui.selectionClearButton.addEventListener('click', () => {
  selectedJobs.clear();
  renderLibrary();
});
ui.selectionRemoveButton.addEventListener('click', () => removeSelectedJobs(false));
ui.selectionDeleteFilesButton.addEventListener('click', () => removeSelectedJobs(true));

ui.clearLibraryButton.addEventListener('click', async () => {
  if (!jobs.length) {
    toast('Library is already empty.');
    return;
  }
  const isCloud = cloud.mode === 'cloud';
  const confirmed = await askConfirm({
    title: 'Clear library?',
    message: isCloud
      ? `This removes ${jobs.length === 1 ? 'your only download' : `all ${jobs.length} downloads`} and their files. Files you already saved to this device stay where they are.`
      : `This removes ${jobs.length === 1 ? 'your only download' : `all ${jobs.length} downloads`} from the library. Downloaded files stay on this computer.`,
    confirmLabel: 'Clear library',
    cancelLabel: 'Keep',
    danger: true
  });
  if (!confirmed) return;

  let removed = 0;
  let failed = 0;
  for (const job of jobs) {
    try {
      await api(`/api/jobs/${job.id}`, { method: 'DELETE' });
      removed++;
    } catch {
      failed++;
    }
  }
  await refresh();
  toast(
    `Cleared ${removed} download${removed === 1 ? '' : 's'}.${
      failed ? ` ${failed} active download${failed === 1 ? ' was' : 's were'} kept.` : ''
    }`,
    failed ? 'error' : undefined
  );
});

ui.deleteAllButton.addEventListener('click', async () => {
  if (cloud.mode === 'cloud' || !jobs.length) return;
  const confirmed = await askConfirm({
    title: 'Delete every downloaded file?',
    message: `This permanently deletes the files Snagly recorded for ${
      jobs.length === 1 ? 'your only download' : `all ${jobs.length} downloads`
    } and clears the library. Files outside these downloads are not touched.`,
    confirmLabel: 'Delete everything',
    cancelLabel: 'Keep',
    danger: true
  });
  if (!confirmed) return;

  let removedJobs = 0;
  let removedFiles = 0;
  let failed = 0;
  for (const job of jobs) {
    try {
      const result = await api(`/api/jobs/${job.id}?files=1`, { method: 'DELETE' });
      removedJobs++;
      removedFiles += result.removedFiles || 0;
    } catch {
      failed++;
    }
  }
  await refresh();
  toast(
    `Deleted ${removedFiles} file${removedFiles === 1 ? '' : 's'} and cleared ${removedJobs} download${
      removedJobs === 1 ? '' : 's'
    }.${failed ? ` ${failed} active download${failed === 1 ? ' was' : 's were'} kept.` : ''}`,
    failed ? 'error' : undefined
  );
});

ui.cancelButton.addEventListener('click', async () => {
  const running = jobs.filter((j) => j.status === 'running' || j.status === 'queued');
  if (!running.length) return;
  const confirmed = await askConfirm({
    title: `Cancel ${running.length} active job${running.length === 1 ? '' : 's'}?`,
    message:
      cloud.mode === 'cloud'
        ? 'Finished tracks stay available until you remove the jobs.'
        : 'Finished tracks stay on disk.',
    confirmLabel: 'Cancel jobs',
    cancelLabel: 'Keep downloading',
    danger: true
  });
  if (!confirmed) return;
  for (const job of running) {
    try {
      await api(`/api/jobs/${job.id}/cancel`, { method: 'POST', body: '{}' });
    } catch (err) {
      toast(err.message, 'error');
    }
  }
  await refresh();
});

ui.modalBody.addEventListener('click', async (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;
  const trackId = btn.dataset.track;
  const job = jobs.find((j) => j.id === openModalJobId);
  const track = job && job.tracks.find((t) => t.id === trackId);
  if (!track) return;
  if (btn.dataset.action === 'open-file') {
    if (cloud.mode === 'cloud') {
      await downloadOrSaveTrack(job, track);
      return;
    }
    try {
      await api('/api/open', { method: 'POST', body: JSON.stringify({ path: track.file, reveal: true }) });
    } catch (err) {
      toast(err.message, 'error');
    }
  }
  if (btn.dataset.action === 'retry-track') {
    try {
      const result = await api(`/api/jobs/${job.id}/retry`, {
        method: 'POST',
        body: JSON.stringify({ trackId: track.id })
      });
      toast(`Retrying ${result.retried} track${result.retried === 1 ? '' : 's'}.`);
      await refresh();
    } catch (err) {
      toast(err.message, 'error');
    }
  }
});

// Toolbar
ui.librarySearch.addEventListener('input', () => {
  lastFilmstripSig = '';
  renderLibrary();
});
ui.libraryFilter.addEventListener('change', () => {
  lastFilmstripSig = '';
  renderLibrary();
});
ui.librarySort.addEventListener('change', () => {
  lastFilmstripSig = '';
  renderLibrary();
});

ui.exportButton.addEventListener('click', exportHistory);
ui.clearCacheButton.addEventListener('click', async () => {
  try {
    const result = await api('/api/cache/clear', { method: 'POST', body: '{}' });
    toast(`Cleared ${result.removed} cached playlist${result.removed === 1 ? '' : 's'}.`);
  } catch (err) {
    toast(err.message, 'error');
  }
});

// Cancel a job from the activity panel
function renderAudioFormatList(list) {
  ui.formatSelect.innerHTML = list
    .map((f) => `<option value="${escapeAttr(f.key)}">${escapeHtml(f.label)}</option>`)
    .join('');
  if (status.format) ui.formatSelect.value = status.format;
  ui.formatSelect._syncMenu?.();
}

function renderVideoFormatList(list) {
  // "Best quality" and the generic source entry stay in the engine for jobs
  // made before the ladder existed. The picker only offers real heights.
  const options = list.filter((f) => f.key !== 'best' && f.key !== 'source');
  ui.videoFormatSelect.innerHTML = options
    .map((f) => `<option value="${escapeAttr(f.key)}">${escapeHtml(f.label)}</option>`)
    .join('');
  // 1080p is the sensible default; 4K stays one click away.
  if (ui.videoFormatSelect.querySelector('option[value="1080p"]')) ui.videoFormatSelect.value = '1080p';
  ui.videoFormatSelect._syncMenu?.();
}

async function loadFormats() {
  try {
    const data = await api('/api/formats');
    audioFormatList = data.formats;
    renderAudioFormatList(audioFormatList);
  } catch {}
}

async function loadVideoFormats() {
  try {
    const data = await api('/api/video-formats');
    videoFormatList = data.formats;
    renderVideoFormatList(videoFormatList);
  } catch {}
}

function applyMode() {
  const isVideo = status.isVideo === true;
  ui.audioQualitySection.hidden = isVideo;
  ui.videoQualitySection.hidden = !isVideo;
  ui.modeAudio.classList.toggle('active', !isVideo);
  ui.modeVideo.classList.toggle('active', isVideo);
  ui.modeAudio.setAttribute('aria-pressed', String(!isVideo));
  ui.modeVideo.setAttribute('aria-pressed', String(isVideo));
  renderDestination();
  updateSelectionNouns();
  updateDownloadButton();
}

function setMode(isVideo) {
  modeLocalOverride = true;
  status.isVideo = isVideo;
  applyMode();
  // Save preference in background; don't block the UI toggle
  postSettings({ isVideo }).catch(() => {});
}

ui.modeAudio.addEventListener('click', () => setMode(false));
ui.modeVideo.addEventListener('click', () => setMode(true));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !selectionMode) return;
  if (!ui.trackModal.hidden || !ui.settingsModal.hidden || !ui.confirmModal.hidden) return;
  setSelectionMode(false);
});

initTheme();
initSelectMenus();
initLibraryMenu();
buildWave();
bootstrapped
  .then((result) => {
    // Render the runtime-dependent copy before the first poll so a failed
    // probe never leaves local-only claims on screen.
    renderSettings();
    renderLibrary();
    if (result.mode === 'unknown') return;
    // /api/formats and /api/video-formats require the session cookie that
    // bootstrap() sets, so they must not race it on a first visit.
    loadFormats();
    loadVideoFormats();
    return refresh();
  })
  .then(async () => {
    const result = await bootstrapped;
    applyMode();
    if (result.mode === 'unknown') return;
    if (cloud.mode === 'cloud') loadSaveHandle();
    connectEvents();
  });
setInterval(() => {
  refresh();
}, 3000);
// Re-check the moment the tab regains focus (e.g. after deleting folders in
// Explorer or changing site permissions).
window.addEventListener('focus', () => {
  refresh();
  refreshFolderPermissions();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    refresh();
    refreshFolderPermissions();
  }
});
