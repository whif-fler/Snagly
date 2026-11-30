'use strict';

// Browser-local preferences. app.js owns the UI state; this file owns the keys
// and the safe localStorage access used by settings and the save flow. It must
// load before app.js.

const AUTO_SAVE_KEY = 'snagly-autosave';
const NOTIFY_KEY = 'snagly-notify';
const DUPLICATE_KEY = 'snagly-duplicate-policy';
let autoSaveEnabled = readLocal(AUTO_SAVE_KEY) !== '0';
let notifyEnabled = readLocal(NOTIFY_KEY) !== '0';
let duplicatePolicy = readLocal(DUPLICATE_KEY) === 'skip' ? 'skip' : 'ask';

function readLocal(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

window.readLocal = readLocal;
window.writeLocal = writeLocal;
window.SnaglyPrefs = {
  readLocal,
  writeLocal,
  get autoSaveEnabled() {
    return autoSaveEnabled;
  },
  get notifyEnabled() {
    return notifyEnabled;
  },
  get duplicatePolicy() {
    return duplicatePolicy;
  }
};
