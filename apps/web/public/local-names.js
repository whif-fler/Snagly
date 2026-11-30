'use strict';

// Wrapped so the helper stays out of the page's global scope. Only
// window.SnaglyNames is shared with app.js and the Node tests.
(function () {
  /**
   * Turn a title into a name the File System Access API accepts on every
   * platform. Chrome rejects names containing path separators or reserved
   * characters with "TypeError: Name is not allowed", so this runs before
   * every getDirectoryHandle()/getFileHandle() call.
   */
  function safeLocalName(value, fallback = 'track', maxBytes = 180) {
    let cleaned = String(value || '')
      .normalize('NFC')
      .replace(
        /[<>:"/\\|?*\x00-\x1f\x7f-\x9f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff\u2044\u2215\uff0f\uff3c]/g,
        ''
      )
      .replace(/\s+/g, ' ')
      .replace(/^[. ]+|[. ]+$/g, '');
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(cleaned)) cleaned = `_${cleaned}`;
    if (!cleaned || cleaned === '.' || cleaned === '..') return fallback;
    const encoder = new TextEncoder();
    // Truncate by code point, not UTF-16 unit, so an emoji is never split into
    // a lone surrogate that the browser rejects as an invalid name.
    const chars = Array.from(cleaned);
    while (chars.length && encoder.encode(chars.join('')).length > maxBytes) chars.pop();
    cleaned = chars.join('');
    return cleaned.replace(/[. ]+$/g, '') || fallback;
  }

  window.SnaglyNames = { safeLocalName };
})();
