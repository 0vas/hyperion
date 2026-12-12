import {
  execFile as execFileCallback,
  spawn as spawnChild,
} from 'node:child_process';
import { promisify } from 'node:util';
import {
  access,
  constants,
  mkdir,
  mkdtemp,
  readdir,
  rename,
  rm,
  stat,
} from 'node:fs/promises';
import { basename, dirname, join, win32 as windowsPath } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const defaultExecFile = promisify(execFileCallback);

// A notarized Electron bundle can contain enough nested frameworks that
// `codesign --deep --strict` takes longer than five minutes on a busy Mac.
// Keep a finite upper bound: signature verification must finish before either
// bundle is accepted or replaced. The public 2026.12.08.0308 DMG exceeded five
// minutes during a direct read-only-mount verification on an Apple Silicon Mac.
export const MAC_APP_SIGNATURE_TIMEOUT_MS = 15 * 60_000;

/** Resolve Hyperion.app from this process's Electron executable. */
export function resolveAppBundle(executablePath = process.execPath) {
  const macos = dirname(executablePath);
  const contents = dirname(macos);
  const appBundle = dirname(contents);
  if (
    basename(macos) !== 'MacOS' ||
    basename(contents) !== 'Contents' ||
    basename(appBundle) !== 'Hyperion.app'
  )
    throw new Error(
      'La instalación actual no es un Hyperion.app reconocible. No se reemplazó nada.',
    );
  return appBundle;
}

function assertWritableParent(directory) {
  return access(directory, constants.W_OK);
}

function updateError(message, updatePhase, cause) {
  const error = new Error(message, cause === undefined ? undefined : { cause });
  error.updatePhase = updatePhase;
  return error;
}

async function confirmDetachedSpawn(child) {
  // child_process reports an invalid executable asynchronously. Do not tell the
  // user that quitting will update their app until the helper really started.
  if (typeof child?.once !== 'function') return;
  await new Promise((resolve, reject) => {
    child.once('spawn', resolve);
    child.once('error', reject);
  });
}

async function findMountedApp(mountPoint) {
  const entries = await readdir(mountPoint);
  const name = entries.find((entry) => entry === 'Hyperion.app');
  if (!name)
    throw new Error(
      'El DMG no contiene Hyperion.app. No se reemplazó la instalación.',
    );
  const appPath = join(mountPoint, name);
  const info = await stat(appPath);
  if (!info.isDirectory())
    throw new Error('Hyperion.app en el DMG no es un directorio válido.');
  return appPath;
}

async function verifyMacAppSignature(appPath, execFile) {
  try {
    await execFile('codesign', ['--verify', '--deep', '--strict', appPath], {
      timeout: MAC_APP_SIGNATURE_TIMEOUT_MS,
    });
  } catch (error) {
    if (error?.code === 'ETIMEDOUT')
      throw updateError(
        'La verificación estricta de firma de Hyperion.app agotó el límite de quince minutos.',
        'verification',
        error,
      );
    const status = Number.isInteger(error?.code)
      ? ` (código ${error.code})`
      : '';
    const diagnostic = String(error?.stderr || error?.message || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 1200);
    throw updateError(
      `La verificación estricta de firma de Hyperion.app falló${status}.${diagnostic ? ` Diagnóstico de codesign: ${diagnostic}` : ''}`,
      'verification',
      error,
    );
  }
}

/**
 * Mount a verified DMG read-only, codesign-check Hyperion.app, then replace
 * and re-verify this process's bundle. Does not relaunch: the caller must quit first so
 * requestSingleInstanceLock is released, then start the new binary (e.g.
 * app.relaunch()). Attempts restoration and reports incomplete recovery. Never
 * kills foreign processes.
 */
export async function applyMacDmg(
  installerPath,
  {
    executablePath = process.execPath,
    execFile = defaultExecFile,
    mountPoint = join(tmpdir(), `hyperion-update-${randomUUID()}`),
    ensureWritable = assertWritableParent,
    remove = rm,
    move = rename,
  } = {},
) {
  if (!installerPath.endsWith('.dmg'))
    throw new Error('El instalador de macOS debe ser un DMG verificado.');
  const currentApp = resolveAppBundle(executablePath);
  const parent = dirname(currentApp);
  try {
    await ensureWritable(parent);
  } catch {
    const error = updateError(
      'No hay permiso de escritura para reemplazar Hyperion.app. No se modificó la instalación.',
      'replacement',
    );
    error.recoveryState = 'unchanged';
    throw error;
  }
  await mkdir(mountPoint, { recursive: true, mode: 0o700 });
  let attached = false;
  // Never reuse a stale backup name. A cleanup failure after a verified copy
  // must not make the next update impossible or turn success into rollback.
  const backup = `${currentApp}.updating-backup-${randomUUID()}`;
  let stagingDirectory;
  let previousMoved = false;
  try {
    let incoming;
    try {
      await execFile(
        'hdiutil',
        [
          'attach',
          '-readonly',
          '-nobrowse',
          '-mountpoint',
          mountPoint,
          installerPath,
        ],
        { timeout: 120000 },
      );
      attached = true;
      incoming = await findMountedApp(mountPoint);
      await verifyMacAppSignature(incoming, execFile);
    } catch (error) {
      if (error?.updatePhase) throw error;
      throw updateError(
        `No se pudo montar o verificar el DMG de Hyperion. La instalación actual no se modificó. ${String(error?.message || error)}`,
        'verification',
        error,
      );
    }
    // Never expose a partly copied bundle at its launchable installation path.
    // Stage on the destination volume so committing the complete directory is
    // a rename, not another copy. The old app remains intact during this work.
    let stagedApp;
    try {
      stagingDirectory = await mkdtemp(join(parent, '.hyperion-update-'));
      stagedApp = join(stagingDirectory, 'Hyperion.app');
      await execFile('ditto', [incoming, stagedApp], { timeout: 120000 });
      await verifyMacAppSignature(stagedApp, execFile);
    } catch (error) {
      if (error?.updatePhase) throw error;
      throw updateError(
        `No se pudo preparar la copia de Hyperion.app. La instalación actual se conserva. ${String(error?.message || error)}`,
        'replacement',
        error,
      );
    }
    try {
      await move(currentApp, backup);
    } catch (error) {
      throw updateError(
        `macOS no permitió preparar el reemplazo de Hyperion.app. La instalación actual se conserva. ${String(error?.message || error)}`,
        'replacement',
        error,
      );
    }
    previousMoved = true;
    try {
      await move(stagedApp, currentApp);
      await verifyMacAppSignature(currentApp, execFile);
    } catch (error) {
      // A failed commit or final verification must restore the previous bundle;
      // never open the destination unless moving the backup back succeeded.
      let restoreError;
      try {
        await remove(currentApp, { recursive: true, force: true });
        await move(backup, currentApp);
      } catch (failure) {
        restoreError = failure;
      }
      const failure = updateError(
        restoreError
          ? `No se confirmó la restauración de Hyperion.app. Respaldo conservado en: ${backup}. ${String(error?.message || error)} Restauración: ${String(restoreError?.message || restoreError)}`
          : `La instalación anterior se restauró. ${String(error?.message || error)}`,
        restoreError ? 'recovery' : error?.updatePhase || 'replacement',
        error,
      );
      failure.recoveryState = restoreError ? 'incomplete' : 'restored';
      failure.backupPath = backup;
      throw failure;
    }
    let cleanupWarning;
    try {
      await remove(backup, { recursive: true, force: true });
    } catch (error) {
      // The new bundle has already passed strict verification. Preserve it and
      // leave an isolated backup for safe later reconciliation instead of
      // falsely saying the old app was restored.
      cleanupWarning =
        `No se pudo eliminar la copia de respaldo de la actualización: ${String(error?.message || error)}`.slice(
          0,
          1200,
        );
    }
    return { cleanupWarning };
  } catch (error) {
    // Errors before the first successful move cannot have replaced the app.
    // After that point only the explicit rollback result establishes safety.
    if (!previousMoved) error.recoveryState = 'unchanged';
    throw error;
  } finally {
    if (attached) {
      try {
        await execFile('hdiutil', ['detach', mountPoint, '-force'], {
          timeout: 60000,
        });
      } catch {
        /* Detach best-effort after a failed apply. */
      }
    }
    if (stagingDirectory)
      await rm(stagingDirectory, { recursive: true, force: true }).catch(
        () => {},
      );
    await rm(mountPoint, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Verify the incoming signed bundle while the UI is still alive, then launch a
 * detached helper. That helper waits for this process to quit before it moves
 * /Applications/Hyperion.app, avoiding a ditto copy over a live executable.
 */
export async function scheduleMacDmgUpdate(
  installerPath,
  {
    executablePath = process.execPath,
    execFile = defaultExecFile,
    spawn = spawnChild,
    mountPoint = join(tmpdir(), `hyperion-update-preflight-${randomUUID()}`),
    ensureWritable = assertWritableParent,
    userDataPath,
    version,
    asset,
    parentPid = process.pid,
    helperPath = fileURLToPath(
      new URL('./macos-update-helper.mjs', import.meta.url),
    ),
  } = {},
) {
  if (!installerPath.endsWith('.dmg'))
    throw updateError(
      'El instalador de macOS debe ser un DMG verificado.',
      'verification',
    );
  if (typeof userDataPath !== 'string' || !userDataPath)
    throw updateError(
      'No se encontró el almacenamiento local para completar la actualización.',
      'replacement',
    );
  if (typeof version !== 'string' || !version)
    throw updateError(
      'La versión de actualización no es válida.',
      'verification',
    );
  if (
    !asset ||
    !Number.isSafeInteger(asset.size) ||
    asset.size <= 0 ||
    !/^sha256:[a-f0-9]{64}$/.test(asset.digest || '')
  )
    throw updateError(
      'La integridad esperada del instalador no es válida.',
      'verification',
    );
  const currentApp = resolveAppBundle(executablePath);
  try {
    await ensureWritable(dirname(currentApp));
  } catch (error) {
    throw updateError(
      'macOS no permite escribir en la carpeta de Hyperion. La instalación actual no se modificó.',
      'replacement',
      error,
    );
  }
  await mkdir(mountPoint, { recursive: true, mode: 0o700 });
  let attached = false;
  try {
    try {
      await execFile(
        'hdiutil',
        [
          'attach',
          '-readonly',
          '-nobrowse',
          '-mountpoint',
          mountPoint,
          installerPath,
        ],
        { timeout: 120000 },
      );
      attached = true;
      await verifyMacAppSignature(await findMountedApp(mountPoint), execFile);
    } catch (error) {
      if (error?.updatePhase) throw error;
      throw updateError(
        `No se pudo montar o verificar el DMG de Hyperion. La instalación actual no se modificó. ${String(error?.message || error)}`,
        'verification',
        error,
      );
    }
  } finally {
    if (attached)
      await execFile('hdiutil', ['detach', mountPoint, '-force'], {
        timeout: 60000,
      }).catch(() => {});
    await rm(mountPoint, { recursive: true, force: true }).catch(() => {});
  }
  let child;
  try {
    child = spawn(
      executablePath,
      [
        helperPath,
        JSON.stringify({
          installerPath,
          currentApp,
          userDataPath,
          version,
          asset: { size: asset.size, digest: asset.digest },
          parentPid,
        }),
      ],
      {
        detached: true,
        stdio: 'ignore',
        shell: false,
        env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      },
    );
  } catch (error) {
    throw updateError(
      `No se pudo preparar el reemplazo de Hyperion.app. La instalación actual se conserva. ${String(error?.message || error)}`,
      'replacement',
      error,
    );
  }
  try {
    await confirmDetachedSpawn(child);
  } catch (error) {
    throw updateError(
      `No se pudo iniciar el reemplazo de Hyperion.app. La instalación actual se conserva. ${String(error?.message || error)}`,
      'replacement',
      error,
    );
  }
  child.unref();
  return { scheduled: true, currentApp };
}

/** Spawn a verified NSIS installer silently for update; caller quits Electron. */
export async function applyWindowsInstaller(
  installerPath,
  { execFile = execFileCallback } = {},
) {
  // This is deliberately a full-path allowlist, not just a basename check.
  // The updater downloads only into Electron's local user-data area, but it
  // still receives a string after an untrusted network transfer. `execFile`
  // does not invoke a shell; the allowlist also keeps command metacharacters,
  // path traversal and alternate Windows syntaxes out of the executable slot.
  const normalizedPath = windowsPath.normalize(String(installerPath));
  if (
    !/^[A-Za-z]:\\[\p{L}\p{N}\p{M}\p{Pc}\p{Zs}_.\\-]+\.exe$/u.test(
      normalizedPath,
    ) ||
    /(?:^|\\)\.\.?(?:\\|$)/.test(normalizedPath)
  )
    throw new Error(
      'La ruta del instalador Hyperion no es segura. No se inició ningún proceso.',
    );
  const name = windowsPath.basename(normalizedPath);
  if (!/^Hyperion-[\da-zA-Z.-]+-win-x64\.exe$/i.test(name))
    throw new Error(
      'Solo se ejecuta un instalador Hyperion verificado. No se inició ningún proceso.',
    );
  // execFile keeps the filename and arguments separate from a command shell.
  // The path has already been accepted only after digest verification upstream
  // and the narrow Hyperion installer-name check above.
  const child = execFile(
    normalizedPath,
    ['/S', '--updated'],
    {
      detached: true,
      stdio: 'ignore',
      shell: false,
      windowsHide: true,
    },
    () => {},
  );
  child.unref();
}

export async function applyVerifiedInstaller(
  installerPath,
  platform = process.platform,
  options = {},
) {
  if (platform === 'darwin')
    return scheduleMacDmgUpdate(installerPath, options);
  if (platform === 'win32') return applyWindowsInstaller(installerPath);
  throw new Error('Actualización automática no disponible en esta plataforma.');
}
