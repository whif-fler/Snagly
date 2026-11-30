'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { artistFor, ytDlpBaseArgs } = require('../packages/download-engine/adapters');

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

test('base yt-dlp args pass cookies and the JS runtime', () => {
  const args = ytDlpBaseArgs({ cookiesFile: '/run/secrets/cookies.txt', jsRuntimePath: '/usr/bin/node' });
  assert.ok(args.includes('/run/secrets/cookies.txt'));
  assert.ok(args.includes('node:/usr/bin/node'));
  // The yt-dlp-ejs package installed in the image covers JS challenges, so no
  // component is fetched from GitHub while a download is running.
  assert.ok(!args.some((arg) => arg.includes('remote-components')));
  assert.deepEqual(ytDlpBaseArgs(), [
    '--ignore-config',
    '--no-warnings',
    '--no-cache-dir',
    '--socket-timeout',
    '20',
    '--retries',
    '3'
  ]);
});
