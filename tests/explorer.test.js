'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('node:events');
const { launchExplorer } = require('../lib/explorer');

function fakeChild() {
  const child = new EventEmitter();
  child.unref = () => {
    child.unrefCalled = true;
  };
  return child;
}

test('launchExplorer resolves after the child actually spawns', async () => {
  const child = fakeChild();
  let settled = false;
  const promise = launchExplorer('C:\\Music\\Snagly', {
    spawnImpl: () => child,
    timeoutMs: 1000
  });
  promise.then(() => {
    settled = true;
  });

  await Promise.resolve();
  assert.equal(settled, false, 'must not report success before spawn');
  child.emit('spawn');
  await promise;
  assert.equal(settled, true);
  assert.equal(child.unrefCalled, true);
});

test('launchExplorer reveals a file with the /select argument', async () => {
  const child = fakeChild();
  let captured = null;
  const promise = launchExplorer('C:\\Music\\Snagly\\track.mp3', {
    reveal: true,
    spawnImpl: (command, args, options) => {
      captured = { command, args, options };
      return child;
    },
    timeoutMs: 1000
  });
  child.emit('spawn');
  await promise;
  assert.equal(captured.command, 'explorer.exe');
  assert.deepEqual(captured.args, ['/select,', 'C:\\Music\\Snagly\\track.mp3']);
  assert.equal(captured.options.detached, true);
});

test('launchExplorer rejects when Explorer cannot start', async () => {
  const child = fakeChild();
  const promise = launchExplorer('C:\\Music\\Snagly', {
    spawnImpl: () => child,
    timeoutMs: 1000
  });
  child.emit('error', new Error('spawn ENOENT'));
  await assert.rejects(promise, /ENOENT/);
});

test('launchExplorer rejects when the spawn call throws', async () => {
  await assert.rejects(
    launchExplorer('C:\\Music\\Snagly', {
      spawnImpl: () => {
        throw new Error('explorer unavailable');
      },
      timeoutMs: 1000
    }),
    /explorer unavailable/
  );
});

test('the local server reports Explorer launch failures instead of ok:true', () => {
  const source = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  assert.match(source, /launchExplorer/);
  assert.match(source, /Could not open Explorer/);
  assert.match(source, /sendJson\(res, 500/);
});
