import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcilePostUpdateStartup } from '../desktop/post-update-startup.mjs';

test('a confirmed macOS relaunch marks and refreshes same-install connections', async () => {
  const calls = [];
  const result = await reconcilePostUpdateStartup({
    userDataPath: '/tmp/hyperion',
    bundledCalVer: '2026.12.11.2200',
    connection: {
      directory: '/tmp/hyperion/data',
      url: 'http://127.0.0.1:4310',
    },
    consumeMacUpdate: () => ({
      state: 'launching',
      version: '2026.12.11.2200',
    }),
    markRefresh: (path) => calls.push(['mark', path]),
    consumeRefresh: () => true,
    refreshConnections: async (options) => {
      calls.push(['refresh', options]);
      return { replaced: ['codex'] };
    },
  });

  assert.deepEqual(result.update, {
    state: 'installed',
    version: '2026.12.11.2200',
    cleanupWarning: undefined,
  });
  assert.deepEqual(result.refresh, { replaced: ['codex'] });
  assert.equal(result.scheduleError, undefined);
  assert.equal(result.refreshError, undefined);
  assert.deepEqual(calls, [
    ['mark', '/tmp/hyperion'],
    [
      'refresh',
      { directory: '/tmp/hyperion/data', url: 'http://127.0.0.1:4310' },
    ],
  ]);
});

test('a post-relaunch refresh failure is recorded without invalidating installation', async () => {
  const recorded = [];
  const result = await reconcilePostUpdateStartup({
    userDataPath: '/tmp/hyperion',
    bundledCalVer: '2026.12.11.2200',
    connection: {
      directory: '/tmp/hyperion/data',
      url: 'http://127.0.0.1:4310',
    },
    consumeMacUpdate: () => ({
      state: 'launching',
      version: '2026.12.11.2200',
    }),
    markRefresh: () => {},
    consumeRefresh: () => true,
    refreshConnections: async () => {
      throw new Error('connection inventory unavailable');
    },
    record: (error) => recorded.push(error.message),
  });

  assert.equal(result.update.state, 'installed');
  assert.equal(result.scheduleError, undefined);
  assert.equal(
    result.refreshError?.message,
    'connection inventory unavailable',
  );
  assert.deepEqual(recorded, ['connection inventory unavailable']);
});

test('a post-relaunch scheduling failure preserves confirmed installation and never refreshes', async () => {
  const recorded = [];
  const result = await reconcilePostUpdateStartup({
    userDataPath: '/tmp/hyperion',
    bundledCalVer: '2026.12.11.2200',
    connection: {
      directory: '/tmp/hyperion/data',
      url: 'http://127.0.0.1:4310',
    },
    consumeMacUpdate: () => ({
      state: 'launching',
      version: '2026.12.11.2200',
    }),
    markRefresh: () => {
      throw new Error('post-update flag unavailable');
    },
    consumeRefresh: () => false,
    refreshConnections: async () => {
      throw new Error('must not refresh without a scheduled flag');
    },
    record: (error) => recorded.push(error.message),
  });

  assert.equal(result.update.state, 'installed');
  assert.equal(result.scheduleError?.message, 'post-update flag unavailable');
  assert.equal(result.refresh, undefined);
  assert.equal(result.refreshError, undefined);
  assert.deepEqual(recorded, ['post-update flag unavailable']);
});
