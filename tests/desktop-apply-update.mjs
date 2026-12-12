import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cpSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  MAC_APP_SIGNATURE_TIMEOUT_MS,
  resolveAppBundle,
  applyMacDmg,
  scheduleMacDmgUpdate,
  applyWindowsInstaller,
} from '../desktop/apply-update.mjs';
import { runMacUpdateHelper } from '../desktop/macos-update-helper.mjs';
import { rename, rm } from 'node:fs/promises';
import dmgVerifier from '../desktop/verify-macos-dmg.cjs';

const { verifyMacDmg } = dmgVerifier;

test('failed verification or commit records confirmed restoration vs incomplete recovery and never opens a rejected bundle', async () => {
  for (const failure of ['remove', 'commit', 'rollback']) {
    const root = mkdtempSync(join(tmpdir(), 'hyperion-recovery-'));
    const current = join(root, 'Hyperion.app');
    const mount = join(root, 'mount');
    const binary = 'Contents/MacOS/Hyperion';
    for (const [app, value] of [
      [current, 'old'],
      [join(mount, 'Hyperion.app'), 'new'],
    ]) {
      mkdirSync(join(app, 'Contents/MacOS'), { recursive: true });
      writeFileSync(join(app, binary), value);
    }
    const events = [];
    let backup;
    try {
      await assert.rejects(
        runMacUpdateHelper(
          {
            installerPath: join(root, 'Hyperion.dmg'),
            currentApp: current,
            userDataPath: root,
            version: '2026.12.12.0005',
            asset: {},
            parentPid: 1234,
          },
          {
            waitForExit: async () => {},
            verifyInstaller: async () => {},
            apply: (path, options) =>
              applyMacDmg(path, {
                ...options,
                mountPoint: mount,
                move: async (from, to) => {
                  if (from === current) backup = to;
                  if (
                    from.includes('.hyperion-update-') &&
                    failure === 'commit'
                  )
                    throw new Error('commit rename denied');
                  if (from === backup && failure === 'rollback')
                    throw new Error('rollback rename denied');
                  return rename(from, to);
                },
                remove: async (path, options) => {
                  if (path === current && failure === 'remove')
                    throw Object.assign(new Error('remove EACCES'), {
                      code: 'EACCES',
                    });
                  return rm(path, options);
                },
                execFile: async (command, args) => {
                  if (command === 'ditto')
                    cpSync(args[0], args[1], { recursive: true });
                  if (command === 'codesign' && args.at(-1) === current)
                    throw new Error('final codesign rejected');
                  return {};
                },
              }),
            relaunch: async (path) => events.push(['open', path]),
            writeResult: (_path, result) => events.push(['result', result]),
          },
        ),
      );
      const result = events[0][1];
      assert.equal(
        result.recoveryState,
        failure === 'commit' ? 'restored' : 'incomplete',
      );
      assert.equal(result.backupPath, backup);
      assert.doesNotMatch(
        result.detail,
        /no se reemplazó la instalación actual/,
      );
      if (failure === 'commit') {
        assert.equal(readFileSync(join(current, binary), 'utf8'), 'old');
        assert.deepEqual(events[1], ['open', current]);
      } else {
        assert.equal(result.phase, 'recovery');
        assert.equal(events.length, 1, 'no open on an unconfirmed recovery');
        assert.equal(readFileSync(join(backup, binary), 'utf8'), 'old');
        assert.match(result.detail, /remove EACCES|rollback rename denied/);
        assert.equal(existsSync(current), failure === 'remove');
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('an apply error without recovery evidence never relaunches a presumed safe app', async () => {
  let result;
  let opened = false;
  await assert.rejects(
    runMacUpdateHelper(
      {
        installerPath: '/tmp/Hyperion.dmg',
        currentApp: '/Applications/Hyperion.app',
        userDataPath: '/tmp/hyperion',
        version: '2026.12.12.0005',
        asset: {},
        parentPid: 1234,
      },
      {
        waitForExit: async () => {},
        verifyInstaller: async () => {},
        apply: async () => {
          throw new Error('unknown apply outcome');
        },
        writeResult: (_path, value) => {
          result = value;
        },
        relaunch: async () => {
          opened = true;
        },
      },
    ),
    /unknown apply outcome/,
  );
  assert.equal(opened, false);
  assert.equal(result.recoveryState, 'incomplete');
  assert.equal(result.phase, 'recovery');
});

test('the installed path stays complete while ditto copies and verifies staging', async () => {
  for (const failure of [undefined, 'copy', 'staging-signature']) {
    const root = mkdtempSync(join(tmpdir(), 'hyperion-staged-update-'));
    const current = join(root, 'Hyperion.app');
    const mount = join(root, 'mount');
    const incoming = join(mount, 'Hyperion.app');
    const binary = 'Contents/MacOS/Hyperion';
    mkdirSync(join(current, 'Contents/MacOS'), { recursive: true });
    mkdirSync(join(incoming, 'Contents/MacOS'), { recursive: true });
    writeFileSync(join(current, binary), 'old');
    writeFileSync(join(incoming, binary), 'new');
    let staging;
    let verifiedStaging = false;
    try {
      const update = applyMacDmg(join(root, 'Hyperion.dmg'), {
        executablePath: join(current, binary),
        mountPoint: mount,
        execFile: async (command, args) => {
          if (command === 'hdiutil') return {};
          if (command === 'ditto') {
            assert.equal(readFileSync(join(current, binary), 'utf8'), 'old');
            assert.notEqual(args[1], current);
            staging = args[1];
            assert.equal(
              dirname(dirname(staging)),
              root,
              'same-volume staging',
            );
            cpSync(args[0], staging, { recursive: true });
            if (failure === 'copy') throw new Error('synthetic copy failure');
            return {};
          }
          assert.equal(command, 'codesign');
          if (args.at(-1) === staging) {
            assert.equal(readFileSync(join(current, binary), 'utf8'), 'old');
            if (failure === 'staging-signature')
              throw new Error('synthetic staging-signature failure');
            verifiedStaging = true;
          } else if (args.at(-1) === current) {
            assert.equal(verifiedStaging, true);
            assert.equal(readFileSync(join(current, binary), 'utf8'), 'new');
          }
          return {};
        },
      });
      if (failure)
        await assert.rejects(
          update,
          new RegExp(`synthetic ${failure} failure`),
        );
      else await update;
      assert.equal(
        readFileSync(join(current, binary), 'utf8'),
        failure ? 'old' : 'new',
      );
      assert.equal(existsSync(staging), false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('resolveAppBundle accepts only Hyperion.app Contents/MacOS layout', () => {
  assert.equal(
    resolveAppBundle('/Applications/Hyperion.app/Contents/MacOS/Hyperion'),
    '/Applications/Hyperion.app',
  );
  assert.throws(
    () => resolveAppBundle('/Applications/Other.app/Contents/MacOS/Hyperion'),
    /Hyperion\.app/,
  );
  assert.throws(() => resolveAppBundle('/tmp/Hyperion'), /Hyperion\.app/);
});

test('verifyMacDmg verifies the app mounted from the final read-only DMG', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-verify-dmg-'));
  const mount = join(root, 'mount');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(mount, 'Hyperion.app', 'Contents'), { recursive: true });
  writeFileSync(dmg, 'dmg');
  const calls = [];
  try {
    await verifyMacDmg(dmg, {
      mountPoint: mount,
      requireNotarization: true,
      execFile: async (command, args) => {
        calls.push([command, ...args]);
        return { stdout: '' };
      },
    });
    assert.ok(
      calls.some((call) => call[0] === 'hdiutil' && call.includes('-readonly')),
    );
    assert.ok(
      calls.some(
        (call) =>
          call[0] === 'codesign' && call.at(-1).endsWith('Hyperion.app'),
      ),
    );
    assert.ok(calls.some((call) => call[0] === 'spctl'));
    assert.ok(
      calls.some(
        (call) =>
          call[0] === 'xcrun' &&
          call[1] === 'stapler' &&
          call[2] === 'validate' &&
          call.at(-1).endsWith('Hyperion.app'),
      ),
      'notarized releases must validate the stapled ticket on the mounted app',
    );
    assert.ok(
      calls.some((call) => call[0] === 'hdiutil' && call[1] === 'detach'),
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('applyMacDmg mounts read-only, verifies signature, replaces bundle and restores on failure', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-mac-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  const calls = [];
  try {
    await applyMacDmg(dmg, {
      executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
      mountPoint: mount,
      execFile: async (command, args) => {
        calls.push([command, ...args]);
        if (command === 'hdiutil' && args[0] === 'attach')
          return { stdout: '' };
        if (command === 'codesign') return { stdout: '' };
        if (command === 'ditto') {
          cpSync(args[0], args[1], { recursive: true });
          return { stdout: '' };
        }
        if (command === 'hdiutil' && args[0] === 'detach')
          return { stdout: '' };
        throw new Error(`unexpected ${command}`);
      },
    });
    assert.equal(
      readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
      'new',
    );
    assert.ok(calls.some((c) => c[0] === 'hdiutil' && c[1] === 'attach'));
    assert.ok(calls.some((c) => c.includes('-readonly')));
    assert.ok(calls.some((c) => c[0] === 'codesign'));
    assert.ok(
      calls.some((c) => c[0] === 'ditto'),
      'updates must use the native macOS app-bundle copier',
    );
    assert.ok(
      !calls.some((c) => c[0] === 'open'),
      'applyMacDmg must not open -n while the old instance still holds the lock',
    );
    assert.ok(!existsSync(join(root, 'Hyperion.app.updating-backup')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('applyMacDmg allows a bounded long signature check before replacing an app', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-signature-timeout-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  const calls = [];
  try {
    await applyMacDmg(dmg, {
      executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
      mountPoint: mount,
      execFile: async (command, args, options) => {
        calls.push({ command, args, options });
        if (command === 'hdiutil') return { stdout: '' };
        if (command === 'codesign') return { stdout: '' };
        if (command === 'ditto') {
          cpSync(args[0], args[1], { recursive: true });
          return { stdout: '' };
        }
        throw new Error(`unexpected ${command}`);
      },
    });
    assert.ok(
      MAC_APP_SIGNATURE_TIMEOUT_MS > 5 * 60_000,
      'the update verifier needs room for the official 0308 notarized DMG on a busy Mac',
    );
    assert.ok(MAC_APP_SIGNATURE_TIMEOUT_MS <= 15 * 60_000);
    const verificationCalls = calls.filter(
      ({ command }) => command === 'codesign',
    );
    assert.equal(verificationCalls.length, 3);
    assert.ok(
      verificationCalls.every(
        ({ args, options }) =>
          args.slice(0, 3).join(' ') === '--verify --deep --strict' &&
          options.timeout === MAC_APP_SIGNATURE_TIMEOUT_MS,
      ),
      'incoming, staged and installed signatures have the same bounded verification window',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('applyMacDmg fails closed when the incoming signature is rejected or times out', async () => {
  for (const signatureError of [
    new Error('codesign rejected the incoming app'),
    Object.assign(new Error('codesign timed out'), { code: 'ETIMEDOUT' }),
  ]) {
    const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-signature-fail-'));
    const mount = join(root, 'mount');
    const current = join(root, 'Hyperion.app');
    const incoming = join(mount, 'Hyperion.app');
    const dmg = join(root, 'Hyperion.dmg');
    mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
    writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
    mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
    writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
    writeFileSync(dmg, 'dmg');
    const calls = [];
    try {
      await assert.rejects(
        applyMacDmg(dmg, {
          executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
          mountPoint: mount,
          execFile: async (command, args) => {
            calls.push([command, ...args]);
            if (command === 'hdiutil') return { stdout: '' };
            if (command === 'codesign') throw signatureError;
            throw new Error(`unexpected ${command}`);
          },
        }),
        signatureError.code === 'ETIMEDOUT'
          ? /firma.*agotó|signature.*timed out/i
          : /codesign rejected the incoming app/,
      );
      assert.equal(
        readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
        'old',
      );
      assert.ok(
        !calls.some(([command]) => command === 'ditto'),
        'a failed incoming signature check must happen before replacement',
      );
      assert.ok(!existsSync(join(root, 'Hyperion.app.updating-backup')));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
});

test('applyMacDmg reports a strict signature rejection without replacing the app', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-signature-detail-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  const rejection = Object.assign(new Error('Command failed: codesign'), {
    code: 1,
    stderr: 'a sealed resource is missing or invalid',
  });
  try {
    await assert.rejects(
      applyMacDmg(dmg, {
        executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
        mountPoint: mount,
        execFile: async (command) => {
          if (command === 'hdiutil') return { stdout: '' };
          if (command === 'codesign') throw rejection;
          throw new Error(`unexpected ${command}`);
        },
      }),
      /verificación estricta.*código 1.*sealed resource/i,
    );
    assert.equal(
      readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
      'old',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('applyMacDmg verifies the copied bundle and restores the previous app if it fails', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-verify-copy-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  const calls = [];
  try {
    await assert.rejects(
      applyMacDmg(dmg, {
        executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
        mountPoint: mount,
        execFile: async (command, args) => {
          calls.push([command, ...args]);
          if (command === 'hdiutil') return { stdout: '' };
          if (command === 'codesign' && args.at(-1) === current)
            throw new Error('copied bundle failed verification');
          if (command === 'codesign') return { stdout: '' };
          if (command === 'ditto') {
            cpSync(args[0], args[1], { recursive: true });
            return { stdout: '' };
          }
          throw new Error(`unexpected ${command}`);
        },
      }),
      /copied bundle failed verification/,
    );
    assert.ok(
      calls.some((call) => call[0] === 'codesign' && call.at(-1) === current),
      'the copied app must be checked before its backup is removed',
    );
    assert.equal(
      readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
      'old',
    );
    assert.ok(!existsSync(join(root, 'Hyperion.app.updating-backup')));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('applyMacDmg refuses unwritable destination and never leaves a half-replaced app', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-refuse-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  let spawned = false;
  try {
    await assert.rejects(
      applyMacDmg(dmg, {
        executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
        mountPoint: mount,
        ensureWritable: async () => {
          throw new Error('EACCES');
        },
        execFile: async () => {
          spawned = true;
          throw new Error('hdiutil must not run when unwritable');
        },
      }),
      /escribible|writable|permiso|permission/i,
    );
    assert.equal(spawned, false);
    assert.equal(
      readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
      'old',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('scheduleMacDmgUpdate verifies the mounted bundle before scheduling a detached post-quit replacement', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-schedule-mac-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  const calls = [];
  const spawned = [];
  try {
    const result = await scheduleMacDmgUpdate(dmg, {
      executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
      mountPoint: mount,
      userDataPath: root,
      version: '2026.12.11.1605',
      asset: { size: 3, digest: `sha256:${'a'.repeat(64)}` },
      parentPid: 1234,
      execFile: async (command, args) => {
        calls.push([command, ...args]);
        if (command === 'hdiutil' || command === 'codesign') return {};
        throw new Error(`unexpected ${command}`);
      },
      spawn: (file, args, options) => {
        spawned.push({ file, args, options });
        return { unref() {} };
      },
    });
    assert.equal(result.scheduled, true);
    assert.ok(calls.some(([command]) => command === 'codesign'));
    assert.equal(spawned.length, 1);
    assert.equal(
      spawned[0].file,
      join(current, 'Contents', 'MacOS', 'Hyperion'),
    );
    assert.equal(spawned[0].options.detached, true);
    assert.equal(spawned[0].options.shell, false);
    assert.equal(spawned[0].options.env.ELECTRON_RUN_AS_NODE, '1');
    const payload = JSON.parse(spawned[0].args.at(-1));
    assert.equal(payload.currentApp, current);
    assert.equal(payload.version, '2026.12.11.1605');
    assert.deepEqual(payload.asset, {
      size: 3,
      digest: `sha256:${'a'.repeat(64)}`,
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('post-quit macOS helper records a provisional launch, never a claimed install', async () => {
  const events = [];
  await runMacUpdateHelper(
    {
      installerPath: '/tmp/Hyperion.dmg',
      currentApp: '/Applications/Hyperion.app',
      userDataPath: '/tmp/hyperion-user-data',
      version: '2026.12.11.1605',
      asset: { size: 3, digest: `sha256:${'a'.repeat(64)}` },
      parentPid: 1234,
    },
    {
      waitForExit: async (pid) => events.push(['wait', pid]),
      verifyInstaller: async (installer, asset) =>
        events.push(['digest', installer, asset.size]),
      apply: async (installer, options) =>
        events.push(['apply', installer, options.executablePath]),
      relaunch: async (appPath) => events.push(['relaunch', appPath]),
      writeResult: (_path, result) => events.push(['result', result]),
    },
  );
  assert.deepEqual(events, [
    ['wait', 1234],
    ['digest', '/tmp/Hyperion.dmg', 3],
    [
      'apply',
      '/tmp/Hyperion.dmg',
      join('/Applications/Hyperion.app', 'Contents', 'MacOS', 'Hyperion'),
    ],
    [
      'result',
      {
        state: 'launching',
        version: '2026.12.11.1605',
        cleanupWarning: undefined,
      },
    ],
    ['relaunch', '/Applications/Hyperion.app'],
  ]);
});

test('post-quit macOS helper records a relaunch failure instead of claiming success', async () => {
  const events = [];
  await assert.rejects(
    runMacUpdateHelper(
      {
        installerPath: '/tmp/Hyperion.dmg',
        currentApp: '/Applications/Hyperion.app',
        userDataPath: '/tmp/hyperion-user-data',
        version: '2026.12.11.1605',
        asset: { size: 3, digest: `sha256:${'a'.repeat(64)}` },
        parentPid: 1234,
      },
      {
        waitForExit: async () => {},
        verifyInstaller: async () => {},
        apply: async () => ({}),
        relaunch: async () => {
          throw new Error('open failed');
        },
        writeResult: (_path, result) => events.push(result),
      },
    ),
    /open failed/,
  );
  assert.deepEqual(events, [
    {
      state: 'launching',
      version: '2026.12.11.1605',
      cleanupWarning: undefined,
    },
    {
      state: 'failed',
      phase: 'relaunch',
      version: '2026.12.11.1605',
      installerPath: '/tmp/Hyperion.dmg',
      detail: 'open failed',
    },
  ]);
});

test('backup cleanup failure keeps the strictly verified new app and does not block a later update', async () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-apply-backup-cleanup-'));
  const mount = join(root, 'mount');
  const current = join(root, 'Hyperion.app');
  const incoming = join(mount, 'Hyperion.app');
  const dmg = join(root, 'Hyperion.dmg');
  mkdirSync(join(current, 'Contents', 'MacOS'), { recursive: true });
  mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
  writeFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'old');
  writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'new');
  writeFileSync(dmg, 'dmg');
  let failFirstCleanup = true;
  const execFile = async (command, args) => {
    if (command === 'hdiutil' || command === 'codesign') return {};
    if (command === 'ditto') {
      cpSync(args[0], args[1], { recursive: true });
      return {};
    }
    throw new Error(`unexpected ${command}`);
  };
  const remove = async (path, options) => {
    if (path.includes('.updating-backup-') && failFirstCleanup) {
      failFirstCleanup = false;
      throw new Error('backup busy');
    }
    const { rm } = await import('node:fs/promises');
    return rm(path, options);
  };
  try {
    const first = await applyMacDmg(dmg, {
      executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
      mountPoint: mount,
      execFile,
      remove,
    });
    assert.match(first.cleanupWarning, /backup busy/);
    assert.equal(
      readFileSync(join(current, 'Contents', 'MacOS', 'Hyperion'), 'utf8'),
      'new',
    );
    mkdirSync(join(incoming, 'Contents', 'MacOS'), { recursive: true });
    writeFileSync(join(incoming, 'Contents', 'MacOS', 'Hyperion'), 'newer');
    const second = await applyMacDmg(dmg, {
      executablePath: join(current, 'Contents', 'MacOS', 'Hyperion'),
      mountPoint: mount,
      execFile,
      remove,
    });
    assert.equal(second.cleanupWarning, undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('post-quit macOS helper keeps the restored app and records a replacement failure', async () => {
  const events = [];
  await assert.rejects(
    runMacUpdateHelper(
      {
        installerPath: '/tmp/Hyperion.dmg',
        currentApp: '/Applications/Hyperion.app',
        userDataPath: '/tmp/hyperion-user-data',
        version: '2026.12.11.1605',
        asset: { size: 3, digest: `sha256:${'a'.repeat(64)}` },
        parentPid: 1234,
      },
      {
        waitForExit: async () => {},
        verifyInstaller: async () => {},
        apply: async () => {
          const error = new Error('Operation not permitted');
          error.updatePhase = 'replacement';
          error.recoveryState = 'restored';
          error.backupPath = '/Applications/Hyperion.app.updating-backup-test';
          throw error;
        },
        relaunch: async (appPath) => events.push(['relaunch', appPath]),
        writeResult: (_path, result) => events.push(['result', result]),
      },
    ),
    /Operation not permitted/,
  );
  assert.deepEqual(events, [
    [
      'result',
      {
        state: 'failed',
        phase: 'replacement',
        version: '2026.12.11.1605',
        installerPath: '/tmp/Hyperion.dmg',
        detail: 'Operation not permitted',
        recoveryState: 'restored',
        backupPath: '/Applications/Hyperion.app.updating-backup-test',
      },
    ],
    ['relaunch', '/Applications/Hyperion.app'],
  ]);
});

test('applyWindowsInstaller invokes only the verified path through execFile with silent update flags', async () => {
  const invoked = [];
  const installer =
    'C:\\Users\\me\\updates\\Hyperion-2026.10.15.1916-win-x64.exe';
  await applyWindowsInstaller(installer, {
    execFile: (file, args, options, callback) => {
      invoked.push({ file, args, options });
      callback(null, '', '');
      return { unref() {} };
    },
    spawn: () => {
      throw new Error('must not use spawn for an installer path');
    },
  });
  assert.equal(invoked.length, 1);
  assert.equal(invoked[0].file, installer);
  assert.deepEqual(invoked[0].args, ['/S', '--updated']);
  assert.equal(invoked[0].options.detached, true);
  assert.equal(invoked[0].options.shell, false);
  await assert.rejects(
    applyWindowsInstaller(
      'C:\\Users\\me & calc\\updates\\Hyperion-2026.10.15.1916-win-x64.exe',
      {
        execFile: () => ({ unref() {} }),
      },
    ),
    /ruta|path|instalador|installer/i,
  );
  await assert.rejects(
    applyWindowsInstaller('C:\\Temp\\evil.exe', {
      execFile: () => {
        throw new Error('should not execute');
      },
    }),
    /instalador|installer|Hyperion/i,
  );
});
