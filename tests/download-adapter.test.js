'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { artistFor } = require('../packages/download-engine/adapters');

test('artist uses metadata when YouTube supplies it', () => {
  assert.equal(artistFor({ artist: 'Strings', title: 'Stay for a while' }), 'Strings');
  assert.equal(artistFor({ uploader: 'Channel Name', title: 'Song' }), 'Channel Name');
  assert.equal(artistFor({ channel: 'Channel Name', title: 'Song' }), 'Channel Name');
});

test('artist falls back to the Artist - Title shape in flat playlists', () => {
  assert.equal(artistFor({ title: 'Strings & Heart - stay for a while' }), 'Strings & Heart');
  assert.equal(artistFor({ title: 'Artist – Song' }), 'Artist');
  assert.equal(artistFor({ title: 'Artist — Song' }), 'Artist');
});

test('artist stays empty when there is no usable source', () => {
  assert.equal(artistFor({ title: 'Just a song title' }), '');
  assert.equal(artistFor({}), '');
});
