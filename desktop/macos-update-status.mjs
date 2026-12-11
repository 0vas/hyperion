import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const STATUS_NAME = 'macos-update-result.json';

export function macUpdateStatusPath(userDataPath) {
  return join(userDataPath, STATUS_NAME);
}

/**
 * Persist only the outcome needed by the next app launch. This file is not a
 * trust boundary: the signed and digest-checked installer is validated before
 * replacement. It lets the relaunched UI state what actually happened instead
 * of claiming an install while the old process was still open.
 */
export function writeMacUpdateResult(userDataPath, result) {
  mkdirSync(userDataPath, { recursive: true, mode: 0o700 });
  const path = macUpdateStatusPath(userDataPath);
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, `${JSON.stringify(result)}\n`, {
      mode: 0o600,
      flag: 'wx',
    });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

export function consumeMacUpdateResult(userDataPath) {
  const path = macUpdateStatusPath(userDataPath);
  if (!existsSync(path)) return undefined;
  try {
    const value = JSON.parse(readFileSync(path, 'utf8'));
    if (
      value?.state === 'launching' &&
      typeof value.version === 'string' &&
      value.version.length <= 80
    )
      return {
        state: 'launching',
        version: value.version,
        cleanupWarning:
          typeof value.cleanupWarning === 'string'
            ? value.cleanupWarning.slice(0, 1200)
            : undefined,
      };
    if (
      value?.state === 'failed' &&
      ['verification', 'replacement', 'relaunch'].includes(value.phase) &&
      typeof value.version === 'string' &&
      typeof value.installerPath === 'string' &&
      typeof value.detail === 'string'
    )
      return {
        state: 'failed',
        phase: value.phase,
        version: value.version.slice(0, 80),
        installerPath: value.installerPath,
        detail: value.detail.slice(0, 1200),
      };
  } catch {
    // An interrupted helper result is not evidence of an installation.
  } finally {
    rmSync(path, { force: true });
  }
  return undefined;
}

/**
 * A helper can prove that a copied bundle is signed, but only the new Electron
 * process can attest to the public CalVer that actually launched. Electron's
 * app.getVersion() is a compatibility encoding, not this CalVer. VERSION is
 * compiled from release.json into the signed app bundle, so it is the canonical
 * identity to compare after strict bundle verification. Keep this pure so
 * startup never refreshes connections or claims success from release metadata.
 */
export function confirmMacUpdateResult(result, bundledCalVer) {
  if (result?.state !== 'launching') return result;
  if (bundledCalVer === result.version)
    return {
      state: 'installed',
      version: bundledCalVer,
      cleanupWarning: result.cleanupWarning,
    };
  return {
    state: 'failed',
    phase: 'version',
    version: result.version,
    detail: `La app relanzada contiene el CalVer ${String(bundledCalVer || 'desconocido').slice(0, 80)}, no el CalVer esperado ${result.version}.`,
  };
}
