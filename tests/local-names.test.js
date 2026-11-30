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

test('app loads the shared name helper before using it', () => {
  const index = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const names = index.indexOf('/local-names.js');
  const app = index.indexOf('/app.js');
  assert.ok(names >= 0 && app > names, 'local-names.js should load before app.js');
});

test('app loads the folder helpers before the save flow uses them', () => {
  const index = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const folders = index.indexOf('/save-folders.js');
  const app = index.indexOf('/app.js');
  assert.ok(folders >= 0 && app > folders, 'save-folders.js should load before app.js');
});

test('app loads the saved-file registry before the library reads it', () => {
  const index = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const registry = index.indexOf('/saved-files.js');
  const app = index.indexOf('/app.js');
  assert.ok(registry >= 0 && app > registry, 'saved-files.js should load before app.js');
});
