'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createJobsService } = require('../packages/library/jobs');

const URL = 'https://www.youtube.com/watch?v=AHAs4NZ_snw';

function serviceWith(adapter, config = {}) {
  return createJobsService({
    adapter,
    config: { previewCacheTtlMs: 60_000, previewCacheMax: 10, ...config }
  });
}

test('concurrent probes for one video run yt-dlp once', async () => {
  let calls = 0;
  const service = serviceWith({
    async probe() {
      calls += 1;
      return [{ key: '720p', label: '720p', height: 720 }];
    }
  });

  const [a, b] = await Promise.all([service.probe(URL), service.probe(URL)]);
  assert.equal(calls, 1);
  assert.deepEqual(a, b);
});

test('probe results are cached for the preview TTL', async () => {
  let calls = 0;
  const service = serviceWith({
    async probe() {
      calls += 1;
      return [{ key: '1080p', label: '1080p', height: 1080 }];
    }
  });

  await service.probe(URL);
  await service.probe(URL);
  assert.equal(calls, 1);
});

test('invalid links are rejected before the adapter sees them', async () => {
  const service = serviceWith({
    async probe() {
      throw new Error('should not run');
    }
  });
  await assert.rejects(() => service.probe('https://example.com/video'), /YouTube link/);
});
