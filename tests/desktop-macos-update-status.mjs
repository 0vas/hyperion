import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  confirmMacUpdateResult,
  consumeMacUpdateResult,
  writeMacUpdateResult,
} from '../desktop/macos-update-status.mjs';

test('a macOS helper result is consumed once and requires the new runtime version', () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-macos-update-result-'));
  try {
    writeMacUpdateResult(root, {
      state: 'launching',
      version: '2026.12.11.1605',
    });
    assert.deepEqual(consumeMacUpdateResult(root), {
      state: 'launching',
      version: '2026.12.11.1605',
      cleanupWarning: undefined,
    });
    assert.equal(consumeMacUpdateResult(root), undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('a signed copied payload with the wrong running version is not reported as installed', () => {
  assert.deepEqual(
    confirmMacUpdateResult(
      { state: 'launching', version: '2026.12.11.1605' },
      '2026.12.11.1604',
    ),
    {
      state: 'failed',
      phase: 'version',
      version: '2026.12.11.1605',
      detail:
        'La app relanzada informó la versión 2026.12.11.1604, no la versión esperada 2026.12.11.1605.',
    },
  );
});

test('only an exact app.getVersion confirmation reports the installed CalVer', () => {
  assert.deepEqual(
    confirmMacUpdateResult(
      {
        state: 'launching',
        version: '2026.12.11.1605',
        cleanupWarning: 'Backup will be reconciled later',
      },
      '2026.12.11.1605',
    ),
    {
      state: 'installed',
      version: '2026.12.11.1605',
      cleanupWarning: 'Backup will be reconciled later',
    },
  );
});

test('a macOS replacement failure retains the verified installer recovery detail once', () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-macos-update-failure-'));
  try {
    writeMacUpdateResult(root, {
      state: 'failed',
      phase: 'replacement',
      version: '2026.12.11.1605',
      installerPath: '/tmp/Hyperion.dmg',
      detail: 'Operation not permitted',
    });
    assert.deepEqual(consumeMacUpdateResult(root), {
      state: 'failed',
      phase: 'replacement',
      version: '2026.12.11.1605',
      installerPath: '/tmp/Hyperion.dmg',
      detail: 'Operation not permitted',
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
