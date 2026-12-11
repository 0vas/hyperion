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
      value?.state === 'installed' &&
      typeof value.version === 'string' &&
      value.version.length <= 80
    )
      return { state: 'installed', version: value.version };
    if (
      value?.state === 'failed' &&
      ['verification', 'replacement'].includes(value.phase) &&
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
