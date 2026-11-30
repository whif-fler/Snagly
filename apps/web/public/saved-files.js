'use strict';

// Which files have already been saved to this device, and which folder each
// one went to. Every save, library and settings path reads these markers, so
// they live apart from app.js. This file must load before app.js.

const SAVED_PREFIX = 'snagly-saved:';
const SAVED_FOLDER_PREFIX = 'snagly-saved-folder:';

function savedKey(trackId) {
  return `${SAVED_PREFIX}${trackId}`;
}

function savedFolderKey(trackId) {
  return `${SAVED_FOLDER_PREFIX}${trackId}`;
}

function isSaved(trackId) {
  if (saveState.saved.has(trackId)) return true;
  try {
    return localStorage.getItem(savedKey(trackId)) === '1';
  } catch {
    return false;
  }
}

// Remember which device folder a file went to so the library can say where it
// landed. Older saved markers have no folder name and simply say "device".
function savedFolder(trackId) {
  try {
    return localStorage.getItem(savedFolderKey(trackId)) || '';
  } catch {
    return '';
  }
}

function savedFolderNames(job) {
  const names = new Set();
  for (const track of job?.tracks || []) {
    if (track.status !== 'done' || !isSaved(track.id)) continue;
    const name = savedFolder(track.id);
    if (name) names.add(name);
  }
  return [...names];
}

function markSaved(trackId, value = true, folderName = '') {
  if (value) {
    saveState.saved.add(trackId);
    try {
      localStorage.setItem(savedKey(trackId), '1');
      if (folderName) localStorage.setItem(savedFolderKey(trackId), folderName);
    } catch {}
  } else {
    saveState.saved.delete(trackId);
    try {
      localStorage.removeItem(savedKey(trackId));
      localStorage.removeItem(savedFolderKey(trackId));
    } catch {}
  }
}

// Called from app.js. Classic scripts already share the global scope; these
// assignments make the cross-file contract explicit.
window.isSaved = isSaved;
window.savedFolder = savedFolder;
window.savedFolderNames = savedFolderNames;
window.markSaved = markSaved;
