'use strict';

const { spawn } = require('child_process');

const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Launch Explorer and resolve only once the child process has actually
 * spawned. A failed launch rejects instead of reporting a false success.
 * `spawnImpl` is injectable so this can be tested without opening windows.
 */
function launchExplorer(target, { reveal = false, spawnImpl = spawn, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const args = reveal ? ['/select,', target] : [target];
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) reject(err);
      else resolve();
    };
    const timer = setTimeout(() => finish(new Error('Explorer did not start in time')), timeoutMs);
    timer.unref?.();

    let child;
    try {
      child = spawnImpl('explorer.exe', args, { detached: true, stdio: 'ignore' });
    } catch (err) {
      finish(err);
      return;
    }
    if (!child || typeof child.once !== 'function') {
      finish(new Error('Explorer could not be started'));
      return;
    }
    child.once('spawn', () => {
      child.unref?.();
      finish();
    });
    child.once('error', (err) => finish(err));
  });
}

module.exports = { launchExplorer, DEFAULT_TIMEOUT_MS };
