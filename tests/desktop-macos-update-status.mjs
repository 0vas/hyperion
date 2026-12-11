import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  consumeMacUpdateResult,
  writeMacUpdateResult,
} from '../desktop/macos-update-status.mjs';

test('a macOS helper result is consumed once and reports only a completed CalVer', () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-macos-update-result-'));
  try {
    writeMacUpdateResult(root, {
      state: 'installed',
      version: '2026.12.11.1605',
    });
    assert.deepEqual(consumeMacUpdateResult(root), {
      state: 'installed',
      version: '2026.12.11.1605',
    });
    assert.equal(consumeMacUpdateResult(root), undefined);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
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
