'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { id3CompatibilityArgs } = require('../packages/media/tags');

test('MP3 tag rewrites stay on ID3v2.3 for cover-art compatibility', () => {
  assert.deepEqual(id3CompatibilityArgs('.mp3'), [
    '-id3v2_version',
    '3',
    '-write_id3v1',
    '1'
  ]);
  assert.deepEqual(id3CompatibilityArgs('.MP3'), [
    '-id3v2_version',
    '3',
    '-write_id3v1',
    '1'
  ]);
});

test('other audio containers keep their native metadata format', () => {
  assert.deepEqual(id3CompatibilityArgs('.m4a'), []);
  assert.deepEqual(id3CompatibilityArgs('.flac'), []);
  assert.deepEqual(id3CompatibilityArgs(''), []);
});
