'use strict';

// Folder access for cloud saving: the IndexedDB handle store, the File System
// Access permission checks, and the reconnect flow. app.js owns the save state
// and the rendering; this file only decides whether a chosen folder is usable
// and keeps the stored handles honest. It must load before app.js.

/* ---- Cloud saving: File System Access API + IndexedDB ------------------- */

function openHandleDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('snagly', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('handles')) db.createObjectStore('handles');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbGet(key) {
  let db;
  try {
    db = await openHandleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('handles', 'readonly');
      const req = tx.objectStore('handles').get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  } finally {
    db?.close();
  }
}

// Returns true so callers can warn when a browser blocks persistence; without
// that, a chosen folder looks permanent but disappears on the next reload.
async function idbSet(key, value) {
  let db;
  try {
    db = await openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('handles', 'readwrite');
      tx.objectStore('handles').put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  } finally {
    db?.close();
  }
}

async function idbDelete(key) {
  let db;
  try {
    db = await openHandleDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction('handles', 'readwrite');
      tx.objectStore('handles').delete(key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch {
  } finally {
    db?.close();
  }
}

async function directoryPermission(handle, request = false) {
  if (!handle) return false;
  try {
    const options = { mode: 'readwrite' };
    if ((await handle.queryPermission(options)) === 'granted') return true;
    if (!request) return false;
    return (await handle.requestPermission(options)) === 'granted';
  } catch {
    return false;
  }
}

// Background work must never call requestPermission(): browsers only allow it
// during a user gesture. Interactive saves and the Reconnect button may.
async function ensureFolderAccess(kind, { interactive = false, target = null } = {}) {
  const chosen = target || saveTarget(kind);
  if (!chosen.handle) return false;
  if (await directoryPermission(chosen.handle, false)) {
    if (chosen.needsPermission) {
      chosen.needsPermission = false;
      renderCloudSave();
    }
    return true;
  }
  chosen.needsPermission = true;
  renderCloudSave();
  if (interactive && (await directoryPermission(chosen.handle, true))) {
    chosen.needsPermission = false;
    renderCloudSave();
    return true;
  }
  return false;
}

async function reconnectSaveDir(kind = 'audio') {
  if (!supportsDirectoryPicker) {
    toast('This browser cannot write to folders. Use the download buttons in the library.', 'error');
    return;
  }
  const target = saveTarget(kind);
  if (!target.handle) return chooseSaveDir(kind);
  try {
    if (await directoryPermission(target.handle, true)) {
      target.needsPermission = false;
      renderCloudSave();
      toast(`${folderLabel(kind)} folder reconnected.`);
      autoSave();
    } else {
      target.needsPermission = true;
      renderCloudSave();
      toast(`Could not reconnect the ${folderLabel(kind).toLowerCase()} folder.`, 'error');
    }
  } catch (err) {
    target.needsPermission = true;
    renderCloudSave();
    toast(`Could not reconnect that folder: ${err.message}`, 'error');
  }
}

// Keep the UI honest if permission is changed in the browser's site settings.
async function refreshFolderPermissions() {
  if (!supportsDirectoryPicker || cloud.mode !== 'cloud') return;
  let changed = false;
  for (const kind of ['audio', 'video']) {
    const target = saveTarget(kind);
    if (!target.handle) continue;
    const granted = await directoryPermission(target.handle, false);
    if (target.needsPermission === granted) {
      target.needsPermission = !granted;
      changed = true;
    }
  }
  if (changed) renderCloudSave();
}

async function loadSaveHandle() {
  if (!supportsDirectoryPicker) return;
  let migrated = false;
  for (const kind of ['audio', 'video']) {
    let handle = await idbGet(`save-dir-${kind}`);
    if (!handle) {
      // Existing installs had one folder. Give both kinds that folder so
      // behaviour stays the same until the user picks separate ones.
      handle = await idbGet('save-dir');
      if (handle) {
        await idbSet(`save-dir-${kind}`, handle);
        migrated = true;
      }
    }
    if (!handle) continue;
    const target = saveTarget(kind);
    target.handle = handle;
    target.name = handle.name || 'Selected folder';
    target.needsPermission = !(await directoryPermission(handle, false));
  }
  if (migrated) await idbDelete('save-dir');
  const jobHandles = await idbGet('save-dir-jobs');
  if (jobHandles && typeof jobHandles === 'object') {
    for (const [id, handle] of Object.entries(jobHandles)) {
      if (typeof handle?.getDirectoryHandle !== 'function') continue;
      saveState.jobTargets.set(id, {
        handle,
        name: handle.name || 'Selected folder',
        needsPermission: !(await directoryPermission(handle, false))
      });
    }
  }
  renderCloudSave();
  if (['audio', 'video'].some((kind) => saveTarget(kind).handle && !saveTarget(kind).needsPermission)) {
    autoSave();
  }
}

// Called from app.js. Classic scripts already share the global scope; these
// assignments make the cross-file contract explicit.
window.ensureFolderAccess = ensureFolderAccess;
window.reconnectSaveDir = reconnectSaveDir;
window.refreshFolderPermissions = refreshFolderPermissions;
window.loadSaveHandle = loadSaveHandle;
