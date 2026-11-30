'use strict';

// History CSV export. It reads the shared job list at click time, so it only
// needs to load before app.js wires up the button.

function exportHistory() {
  const history = [];
  for (const job of jobs) {
    for (const t of job.tracks) {
      if (t.status === 'done' && (t.file || t.filename)) {
        history.push({
          title: t.title,
          artist: t.artist,
          album: job.albumTag || job.title,
          file: t.file || t.filename,
          job: job.id,
          completedAt: t.completedAt || job.finishedAt
        });
      }
    }
  }
  history.sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0));
  const csv = ['title,artist,album,file,job,completedAt\n']
    .concat(
      history.map((h) => [h.title, h.artist, h.album, h.file, h.job, h.completedAt].map(csvCell).join(','))
    )
    .join('');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `snagly-history-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast(
    cloud.mode === 'cloud'
      ? `Exported ${history.length} tracks. The CSV lists filenames and job IDs.`
      : `Exported ${history.length} tracks. The CSV includes full file paths.`
  );
}

window.exportHistory = exportHistory;
