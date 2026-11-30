'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { cacheControlFor } = require('../apps/server/src/http/static');

test('fingerprinted assets are cached immutably', () => {
  assert.equal(cacheControlFor('/web/app.35b754fc6719.js'), 'public, max-age=31536000, immutable');
  assert.equal(cacheControlFor('/web/styles.b9ee8e8c673a.css'), 'public, max-age=31536000, immutable');
  assert.equal(cacheControlFor('/web/save-folders.0a1b2c3d4e5f.js'), 'public, max-age=31536000, immutable');
});

test('unhashed assets and HTML keep a short or revalidated cache', () => {
  assert.equal(cacheControlFor('/web/index.html'), 'no-cache');
  assert.equal(cacheControlFor('/web/ui-mode.js'), 'public, max-age=3600');
  assert.equal(cacheControlFor('/web/favicon.ico'), 'public, max-age=3600');
});
