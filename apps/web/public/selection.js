'use strict';

// Shared selection helpers for the library and the composer. The state they
// read (selectionMode, selectedJobs, previewData) still lives in app.js; these
// functions only keep the two selection UIs in sync.

function syncSelectionBar() {
  const count = selectedJobs.size;
  ui.librarySelection.hidden = !selectionMode;
  ui.selectDownloadsButton.textContent = selectionMode ? 'Exit selection' : 'Select downloads';
  if (!selectionMode) return;
  ui.selectionCount.textContent =
    count === 0 ? 'Select downloads to remove' : `${count} download${count === 1 ? '' : 's'} selected`;
  const visible = filteredJobs();
  ui.selectionAllButton.disabled = visible.length === 0;
  ui.selectionAllButton.textContent = 'Select all';
  ui.selectionClearButton.disabled = count === 0;
  ui.selectionRemoveButton.disabled = count === 0;
  ui.selectionDeleteFilesButton.hidden = cloud.mode !== 'local';
  ui.selectionDeleteFilesButton.disabled = count === 0;
}

function setSelectionMode(on) {
  selectionMode = on;
  if (!on) selectedJobs.clear();
  renderLibrary();
}

function toggleJobSelection(id) {
  if (!id) return;
  if (selectedJobs.has(id)) selectedJobs.delete(id);
  else selectedJobs.add(id);
  renderLibrary();
}

function updateSelectionSummary() {
  const total = previewData?.sources.reduce((n, s) => n + s.entries.length, 0) || 0;
  const chosen = selected.reduce((n, set) => n + set.size, 0);
  ui.selectionSummary.textContent = `${chosen} of ${total} selected`;
  updateDownloadButton();
}

function selectedJobList() {
  return jobs.filter((job) => selectedJobs.has(job.id));
}

// Tracks become videos when the mode switch flips. Rewriting the two words
// in place keeps the list scroll position.
function updateSelectionNouns() {
  const noun = status.isVideo ? 'video' : 'track';
  ui.selectionSources.querySelectorAll('.source-meta').forEach((meta) => {
    const count = Number(meta.dataset.count) || 0;
    const cached = meta.dataset.cached === '1' ? ' (cached)' : '';
    meta.textContent =
      meta.dataset.single === '1'
        ? `Single video${cached}`
        : `${count} ${noun}${count === 1 ? '' : 's'}${cached}`;
  });
  ui.selectionSources.querySelectorAll('.source-group').forEach((group) => {
    updateGroupBadges(Number(group.dataset.source));
  });
}

window.syncSelectionBar = syncSelectionBar;
window.setSelectionMode = setSelectionMode;
window.toggleJobSelection = toggleJobSelection;
window.updateSelectionSummary = updateSelectionSummary;
window.selectedJobList = selectedJobList;
window.updateSelectionNouns = updateSelectionNouns;
