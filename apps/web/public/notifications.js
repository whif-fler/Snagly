'use strict';

// Toasts, completion notifications and the one API wrapper every request uses.
// Session renewal is kept here so a 401 can transparently restart the anonymous
// cloud session. It must load before app.js.

let hadActiveJobs = false;
function maybeNotifyFinished() {
  const active = jobs.some((j) => j.status === 'running' || j.status === 'queued');
  if (
    hadActiveJobs &&
    !active &&
    document.hidden &&
    notifyEnabled &&
    'Notification' in window &&
    Notification.permission === 'granted'
  ) {
    const done = jobs.reduce((n, j) => n + j.done, 0);
    new Notification('Snagly finished', {
      body: `${done} track${done === 1 ? '' : 's'} in your library.`,
      silent: true
    });
  }
  hadActiveJobs = active;
}

function toast(message, kind = 'info', duration = 4200) {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = message;
  ui.toasts.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

let sessionRenewal = null;
let sessionExpiredNoticeShown = false;

function renewSession() {
  if (!sessionRenewal) {
    sessionRenewal = bootstrap()
      .then((result) => {
        if (result.mode === 'unknown') {
          scheduleReconnect();
          return;
        }
        if (sessionExpiredNoticeShown) return;
        sessionExpiredNoticeShown = true;
        toast(
          'Your session expired. Snagly started a new anonymous session. Files saved to your device are still there.',
          'error',
          9000
        );
      })
      .finally(() => {
        sessionRenewal = null;
      });
  }
  return sessionRenewal;
}

function api(path, options = {}, retried = false) {
  const method = String(options.method || 'GET').toUpperCase();
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (cloud.mode === 'cloud' && method !== 'GET' && method !== 'HEAD' && cloud.csrfToken) {
    headers['X-CSRF-Token'] = cloud.csrfToken;
  }
  return fetch(path, {
    ...options,
    credentials: 'same-origin',
    headers
  }).then(async (res) => {
    if (res.status === 401 && cloud.mode === 'cloud' && !retried) {
      await renewSession();
      return api(path, options, true);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  });
}

window.api = api;
window.toast = toast;
window.maybeNotifyFinished = maybeNotifyFinished;
window.renewSession = renewSession;
