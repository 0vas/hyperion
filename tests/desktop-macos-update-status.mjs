import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  confirmMacUpdateResult,
  consumeMacUpdateResult,
  writeMacUpdateResult,
  macUpdateStatusPath,
  macUpdateFailureNotice,
} from '../desktop/macos-update-status.mjs';

test('incomplete recovery preserves its durable result and exact backup path without confirming installation', () => {
  const root = mkdtempSync(join(tmpdir(), 'hyperion-recovery-result-'));
  const result = {
    state: 'failed',
    phase: 'recovery',
    recoveryState: 'incomplete',
    backupPath: '/Applications/Hyperion.app.updating-backup-exact',
    version: '2026.12.12.0005',
    installerPath: '/tmp/Hyperion.dmg',
    detail: 'EACCES',
  };
  try {
    writeMacUpdateResult(root, result);
    assert.deepEqual(consumeMacUpdateResult(root), result);
    assert.ok(existsSync(macUpdateStatusPath(root)));
    assert.deepEqual(consumeMacUpdateResult(root), result);
    assert.deepEqual(confirmMacUpdateResult(result, result.version), result);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('recovery notices distinguish restored, untouched, unknown and incomplete outcomes in ES/EN', () => {
  const en = JSON.parse(
    readFileSync(new URL('../src/i18n/en.json', import.meta.url), 'utf8'),
  );
  for (const locale of ['es', 'en']) {
    const t = (key, values = {}) => {
      if (locale === 'en') assert.ok(en[key], `missing translation: ${key}`);
      return (locale === 'en' ? en[key] : key).replace(
        /\{(\d+)\}/g,
        (_, key) => values[key],
      );
    };
    const base = { phase: 'verification', detail: 'codesign diagnostic' };
    const restored = macUpdateFailureNotice(
      { ...base, recoveryState: 'restored' },
      t,
    );
    const unchanged = macUpdateFailureNotice(
      { ...base, recoveryState: 'unchanged' },
      t,
    );
    const unknown = macUpdateFailureNotice(base, t);
    const incomplete = macUpdateFailureNotice(
      {
        ...base,
        phase: 'recovery',
        recoveryState: 'incomplete',
        backupPath: '/Applications/Hyperion.app.backup-exact',
      },
      t,
    );
    assert.match(
      restored.detail,
      locale === 'es'
        ? /Se confirmó la restauración/
        : /Restoration.*was confirmed/,
    );
    assert.match(
      unchanged.detail,
      locale === 'es' ? /no se modificó/ : /not modified/,
    );
    assert.match(
      unknown.detail,
      locale === 'es' ? /No hay confirmación/ : /not confirmed/,
    );
    assert.match(
      incomplete.detail,
      locale === 'es'
        ? /No se abrirá automáticamente/
        : /will not open automatically/,
    );
    assert.ok(
      incomplete.detail.includes('/Applications/Hyperion.app.backup-exact'),
    );
    assert.ok(incomplete.detail.endsWith('codesign diagnostic'));
  }
});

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
