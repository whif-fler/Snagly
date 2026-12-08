'use strict';

// Wrapped so the helper names stay out of the page's global scope. Only
// window.SnaglyMode is shared with app.js, privacy.js and the Node tests.
(function () {
  /**
   * Mode-dependent copy and visibility. Kept in one small script so the browser
   * and the tests agree on what each mode promises, and so retention hours always
   * come from the server's capability payload instead of a hardcoded 24.
   */
  /**
   * The runtime is only known once the server has identified itself. Anything
   * else (a missing payload, a network failure, an unexpected value) stays
   * "unknown" so the UI never quietly pretends to be the local app.
   */
  function runtimeOf(value) {
    if (value === 'cloud' || value === 'local' || value === 'unknown') return value;
    // An explicit top-level mode wins over cached capabilities. The app keeps
    // capabilities from the last successful probe, but still marks itself
    // unknown when that server stops answering.
    const explicit = value?.mode;
    if (explicit === 'cloud' || explicit === 'local' || explicit === 'unknown') return explicit;
    const mode = value?.capabilities?.mode;
    return mode === 'cloud' || mode === 'local' ? mode : 'unknown';
  }

  function modeOf(value) {
    // Copy helpers only have two voices. Callers must check runtimeOf() first
    // when the difference between local and disconnected matters.
    return runtimeOf(value) === 'cloud' ? 'cloud' : 'local';
  }

  const SESSION_TIMEOUT_MS = 8000;

  function sessionStatusError(status) {
    if (status === 401 || status === 403) return 'This server did not accept the session.';
    if (status === 429) return 'The server is busy right now.';
    if (status >= 500) return 'The server had a problem.';
    return `The server responded with ${status}.`;
  }

  /**
   * Ask the server which runtime is serving this page. Never throws: callers
   * get an explicit unknown mode plus a reason they can show to the user.
   */
  async function probeSession({ fetchImpl, timeoutMs = SESSION_TIMEOUT_MS } = {}) {
    const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!doFetch) {
      return { mode: 'unknown', error: 'This browser cannot contact the server.' };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await doFetch('/api/session', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!res.ok) {
        return { mode: 'unknown', status: res.status, error: sessionStatusError(res.status) };
      }
      const data = await res.json().catch(() => null);
      const mode = runtimeOf(data);
      if (mode === 'unknown') {
        return {
          mode: 'unknown',
          status: res.status,
          error: 'The server sent an unexpected session response.'
        };
      }
      return { mode, data, status: res.status };
    } catch (err) {
      const timedOut = err?.name === 'AbortError';
      return {
        mode: 'unknown',
        error: timedOut ? 'The server did not respond in time.' : 'The server could not be reached.'
      };
    } finally {
      clearTimeout(timer);
    }
  }

  function connectionMessage({ mode, connection, error } = {}) {
    if (runtimeOf(mode) !== 'unknown') return '';
    if (connection === 'checking') return 'Checking which Snagly runtime is serving this page.';
    return `${error || 'The server could not be reached.'} Retrying automatically…`;
  }

  function phaseText(phase) {
    const raw = String(phase || '').trim();
    if (!raw) return 'Downloading';
    const key = raw.toLowerCase();
    if (key === 'processing') return 'Converting & tagging';
    if (key === 'preparing') return 'Fetching info';
    if (key === 'downloading') return 'Downloading';
    if (key === 'done') return 'Ready';
    if (key === 'failed') return 'Failed';
    if (key === 'cancelled') return 'Cancelled';
    if (key === 'missing') return 'Missing file';
    // Retry and fallback phases are real engine state. Show them instead of
    // flattening every non-standard phase into "Downloading".
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }

  function issueText(failed = 0, cancelled = 0, missing = 0) {
    const parts = [];
    if (failed) parts.push(`${failed} failed`);
    if (cancelled) parts.push(`${cancelled} cancelled`);
    if (missing) parts.push(`${missing} missing`);
    return parts.join(', ');
  }

  function savedWhere(folders = []) {
    const names = [...new Set(folders.filter(Boolean))];
    if (names.length === 1) return `Saved to ${names[0]}`;
    if (names.length > 1) return `Saved to ${names.length} folders`;
    return 'Saved to device';
  }

  function downloadBadge({
    mode,
    status,
    expired = false,
    doneCount = 0,
    savedCount = 0,
    failed = 0,
    cancelled = 0,
    missing = 0,
    folders = []
  } = {}) {
    const runtime = runtimeOf(mode);
    const issues = issueText(failed, cancelled, missing);
    if (status === 'running' || status === 'queued') {
      return { badge: 'Downloading', badgeClass: 'running' };
    }
    if (expired) return { badge: 'Expired', badgeClass: 'expired' };
    if (runtime === 'cloud') {
      if (doneCount && savedCount >= doneCount) {
        return {
          badge: issues ? `${savedWhere(folders)} · ${issues}` : savedWhere(folders),
          badgeClass: 'saved'
        };
      }
      if (savedCount) {
        return {
          badge: `Saved ${savedCount}/${doneCount}${issues ? ` · ${issues}` : ''}`,
          badgeClass: 'saved'
        };
      }
      if (doneCount) {
        return {
          badge: issues ? `Ready to save · ${issues}` : 'Ready to save',
          badgeClass: issues ? 'partial' : ''
        };
      }
      if (failed) return { badge: 'Failed', badgeClass: 'expired' };
      if (cancelled) return { badge: 'Cancelled', badgeClass: '' };
      if (missing) return { badge: 'Missing files', badgeClass: 'expired' };
      return { badge: 'Queued', badgeClass: '' };
    }
    if (runtime === 'local') {
      if (status === 'done') {
        return { badge: issues ? `Downloaded · ${issues}` : 'Downloaded', badgeClass: 'saved' };
      }
      if (issues) return { badge: `Partial · ${issues}`, badgeClass: 'expired' };
      if (status === 'failed') return { badge: 'Failed', badgeClass: 'expired' };
      if (status === 'cancelled') return { badge: 'Cancelled', badgeClass: '' };
      return { badge: 'Partial', badgeClass: '' };
    }
    return { badge: 'Unavailable', badgeClass: '' };
  }

  function downloadSummary({
    mode,
    status,
    trackCount = 0,
    done = 0,
    failed = 0,
    cancelled = 0,
    missing = 0,
    saved = 0,
    percent = 0,
    expiresText = '',
    folders = []
  } = {}) {
    const runtime = runtimeOf(mode);
    const count = Number(trackCount) || 0;
    const noun = `${count} track${count === 1 ? '' : 's'}`;
    const issues = issueText(failed, cancelled, missing);
    if (status === 'running' || status === 'queued') {
      const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
      return `${pct}% downloaded, ${done} of ${count} ready`;
    }
    if (runtime === 'cloud') {
      if (saved) {
        const where = savedWhere(folders).replace(/^Saved to /, '');
        return `${noun}, ${saved} saved to ${where}${issues ? `, ${issues}` : ''}`;
      }
      if (!done && !issues) return `${noun}, waiting to save${expiresText ? `, ${expiresText}` : ''}`;
      return `${noun}, ready to save${issues ? `, ${issues}` : ''}${expiresText ? `, ${expiresText}` : ''}`;
    }
    if (runtime === 'local') {
      if (count && done === count) {
        return `${noun} downloaded${issues ? `, ${issues}` : ''}`;
      }
      if (issues) return `${done} of ${count} tracks ready, ${issues}`;
      return `${noun} downloaded`;
    }
    return 'Waiting for the server.';
  }

  function folderName(value) {
    const cleaned = String(value || '').replace(/[\\/]+$/, '');
    if (!cleaned) return '';
    const parts = cleaned.split(/[\\/]/);
    return parts[parts.length - 1] || '';
  }

  function folderDisplay(mode, job) {
    if (runtimeOf(mode) !== 'local') return { name: '', path: '' };
    const full = String(job?.folder || '');
    return { name: folderName(full), path: full };
  }

  function retentionHours(value) {
    const hours = Number(value?.retentionHours ?? value);
    return Number.isFinite(hours) && hours > 0 ? Math.round(hours) : 24;
  }

  function hoursLabel(hours) {
    const value = retentionHours(hours);
    return `${value} hour${value === 1 ? '' : 's'}`;
  }

  function cloudRetentionNotice(hours) {
    return `Files are processed on our server and deleted after ${hoursLabel(
      hours
    )}. Save them to your device before they expire.`;
  }

  function footerCopy(mode, hours) {
    const runtime = runtimeOf(mode);
    if (runtime === 'cloud') return cloudRetentionNotice(hours);
    if (runtime === 'local') return 'Snagly runs on this computer. Nothing is uploaded.';
    return 'Checking this Snagly server…';
  }

  function emptyCopy(mode, hours) {
    const runtime = runtimeOf(mode);
    if (runtime === 'cloud') return cloudRetentionNotice(hours);
    if (runtime === 'local') {
      return 'Paste a playlist or video above. Finished downloads appear here with their folder location.';
    }
    return 'Checking this Snagly server…';
  }

  function expiryText(expiresAt, now = Date.now()) {
    if (!expiresAt) return '';
    const ms = new Date(expiresAt).getTime() - now;
    if (!Number.isFinite(ms)) return '';
    if (ms <= 0) return 'expired';
    const minutes = Math.max(1, Math.ceil(ms / 60000));
    if (minutes < 60) return `expires in ${minutes}m`;
    return `expires in ${Math.ceil(minutes / 60)}h`;
  }

  function expiredText(hours) {
    return `Removed after ${retentionHours(hours)}h. Paste the link again to re-download.`;
  }

  // The composer folder row only makes sense in local mode or when the browser
  // can actually write to a folder. The contract flag says the server supports
  // it; directoryPicker says this browser does.
  function showFolderPicker({ mode, fileSystemAccess, directoryPicker } = {}) {
    const runtime = runtimeOf(mode);
    if (runtime === 'local') return true;
    if (runtime !== 'cloud') return false;
    return Boolean(fileSystemAccess && directoryPicker);
  }

  function showGuestChip(mode) {
    return runtimeOf(mode) === 'local';
  }

  function showConnectionsTab(mode) {
    return runtimeOf(mode) === 'local';
  }

  function publicVideosNote(mode) {
    return modeOf(mode) === 'cloud'
      ? 'Public videos work by default. Private, age-restricted and members-only videos may stay unavailable on this instance.'
      : '';
  }

  const SnaglyMode = Object.freeze({
    SESSION_TIMEOUT_MS,
    runtimeOf,
    modeOf,
    probeSession,
    connectionMessage,
    retentionHours,
    hoursLabel,
    cloudRetentionNotice,
    footerCopy,
    emptyCopy,
    expiryText,
    expiredText,
    phaseText,
    issueText,
    downloadBadge,
    downloadSummary,
    folderName,
    folderDisplay,
    showFolderPicker,
    showGuestChip,
    showConnectionsTab,
    publicVideosNote
  });

  // Exposed on window so the page scripts and the Node tests can share it.
  if (typeof window !== 'undefined') window.SnaglyMode = SnaglyMode;
})();
