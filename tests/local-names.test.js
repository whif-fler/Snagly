'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('node:vm');

const publicDir = path.join(__dirname, '..', 'apps', 'web', 'public');
const source = fs.readFileSync(path.join(publicDir, 'local-names.js'), 'utf8');

function loadNames() {
  const context = { window: {}, TextEncoder };
  vm.runInNewContext(source, context);
  return context.window.SnaglyNames;
}

test('safeLocalName removes characters the File System Access API rejects', () => {
  const { safeLocalName } = loadNames();
  assert.equal(safeLocalName('AC/DC - Back in Black'), 'ACDC - Back in Black');
  assert.equal(safeLocalName('A:B*C?D"E<F>G|H\\I'), 'ABCDEFGHI');
  assert.equal(safeLocalName('Song\u2044Title'), 'SongTitle');
  assert.equal(safeLocalName('Song\uFF0FTitle'), 'SongTitle');
  assert.equal(safeLocalName('zero\u200bwidth'), 'zerowidth');
});

test('safeLocalName keeps names usable on Windows', () => {
  const { safeLocalName } = loadNames();
  assert.equal(safeLocalName('CON'), '_CON');
  assert.equal(safeLocalName('con.mp3'), '_con.mp3');
  assert.equal(safeLocalName('  trailing dots...  '), 'trailing dots');
  assert.equal(safeLocalName('...'), 'track');
  assert.equal(safeLocalName(''), 'track');
  assert.equal(safeLocalName('', 'Playlist'), 'Playlist');
});

test('safeLocalName caps names by UTF-8 bytes without splitting characters', () => {
  const { safeLocalName } = loadNames();
  const long = 'ひまわりの約束'.repeat(40);
  const name = safeLocalName(long, 'track', 60);
  assert.ok(new TextEncoder().encode(name).length <= 60);
  assert.ok(name.length > 0);
  assert.ok(!name.includes('\uFFFD'));
});

test('safeLocalName never leaves half an emoji when truncating', () => {
  const { safeLocalName } = loadNames();
  const name = safeLocalName('a😀'.repeat(30), 'track', 10);
  assert.ok(new TextEncoder().encode(name).length <= 10);
  const roundTrip = new TextDecoder().decode(new TextEncoder().encode(name));
  assert.equal(roundTrip, name);
});

test('app loads every shared helper before using it', () => {
  const index = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const app = index.indexOf('/app.js');
  const helpers = [
    'local-names.js',
    'saved-files.js',
    'save-folders.js',
    'preferences.js',
    'ui-utils.js',
    'export-history.js',
    'select-menus.js',
    'library-menu.js',
    'notifications.js',
    'format-options.js',
    'selection.js'
  ];
  for (const helper of helpers) {
    const at = index.indexOf(`/${helper}`);
    assert.ok(at >= 0 && app > at, `${helper} should load before app.js`);
  }
});

test('shared UI helpers escape HTML, proxy thumbnails and parse ranges', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(publicDir, 'ui-utils.js'), 'utf8'), context);
  const { escapeHtml, thumbSrc, csvCell, parseRange } = context.window.SnaglyUtils;
  assert.equal(escapeHtml('<a href="x">'), '&lt;a href=&quot;x&quot;&gt;');
  assert.equal(thumbSrc('//i.ytimg.com/a.jpg'), '/api/thumb?u=https%3A%2F%2Fi.ytimg.com%2Fa.jpg');
  assert.equal(csvCell('=SUM(1)'), '"\'=SUM(1)"');
  assert.deepEqual([...parseRange('1,3-5,99', 6)], [1, 3, 4, 5]);
});
