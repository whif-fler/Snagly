'use strict';

// Small, state-free helpers used by rendering, thumbnail URLs, CSV export and
// range selection. They have no dependencies on the app state, so they are safe
// to load before app.js.

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
const escapeAttr = escapeHtml;

// Thumbnails are proxied through the local server so the browser never makes a
// request to YouTube. The server caches the image under data/cache/thumbs.
function thumbSrc(url) {
  if (!url) return '';
  const absolute = String(url).startsWith('//') ? `https:${url}` : String(url);
  return `/api/thumb?u=${encodeURIComponent(absolute)}`;
}

function csvCell(value) {
  let text = String(value ?? '');
  // Stop spreadsheet formula injection in exported titles and paths.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function parseRange(text, max) {
  const result = new Set();
  for (const part of String(text || '').split(',')) {
    const token = part.trim();
    if (!token) continue;
    const range = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (range) {
      const a = Number(range[1]);
      const b = Number(range[2]);
      for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= max) result.add(i);
    } else {
      const n = Number(token);
      if (Number.isInteger(n) && n >= 1 && n <= max) result.add(n);
    }
  }
  return result;
}

window.SnaglyUtils = { escapeHtml, escapeAttr, thumbSrc, csvCell, parseRange };
