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

test('a signed copied payload with the wrong bundled CalVer is not reported as installed', () => {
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
        'La app relanzada contiene el CalVer 2026.12.11.1604, no el CalVer esperado 2026.12.11.1605.',
    },
  );
});

test('the signed bundled CalVer, not Electron compatibility app.getVersion, confirms install', () => {
  const electronCompatibilityVersion = '2026.12.11-build.1225';
  const bundledCalVer = '2026.12.11.1605';
  assert.notEqual(electronCompatibilityVersion, bundledCalVer);
  assert.deepEqual(
    confirmMacUpdateResult(
      {
        state: 'launching',
        version: '2026.12.11.1605',
        cleanupWarning: 'Backup will be reconciled later',
      },
      bundledCalVer,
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
