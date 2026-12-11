import { execFile as execFileCallback } from 'node:child_process';
import { promisify } from 'node:util';
import {
  access,
  constants,
  mkdir,
  readdir,
  rename,
  rm,
  stat,
} from 'node:fs/promises';
import { basename, dirname, join, win32 as windowsPath } from 'node:path';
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
      throw new Error(
        'La verificación estricta de firma de Hyperion.app agotó el límite de quince minutos. La actualización se canceló y no se reemplazó la instalación actual.',
        { cause: error },
      );
    const status = Number.isInteger(error?.code)
      ? ` (código ${error.code})`
      : '';
    const diagnostic = String(error?.stderr || error?.message || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 1200);
    throw new Error(
      `La verificación estricta de firma de Hyperion.app falló${status}. La actualización se canceló y no se reemplazó la instalación actual.${diagnostic ? ` Diagnóstico de codesign: ${diagnostic}` : ''}`,
      { cause: error },
    );
  }
}

/**
 * Mount a verified DMG read-only, codesign-check Hyperion.app, then replace
 * and re-verify this process's bundle. Does not relaunch: the caller must quit first so
 * requestSingleInstanceLock is released, then start the new binary (e.g.
 * app.relaunch()). Restores the previous bundle if replacement fails. Never
 * kills foreign processes.
 */
export async function applyMacDmg(
  installerPath,
  {
    executablePath = process.execPath,
    execFile = defaultExecFile,
    mountPoint = join(tmpdir(), `hyperion-update-${randomUUID()}`),
    ensureWritable = assertWritableParent,
  } = {},
) {
  if (!installerPath.endsWith('.dmg'))
    throw new Error('El instalador de macOS debe ser un DMG verificado.');
  const currentApp = resolveAppBundle(executablePath);
  const parent = dirname(currentApp);
  try {
    await ensureWritable(parent);
  } catch {
    throw new Error(
      'No hay permiso de escritura para reemplazar Hyperion.app. No se modificó la instalación.',
    );
  }
  await mkdir(mountPoint, { recursive: true, mode: 0o700 });
  let attached = false;
  const backup = `${currentApp}.updating-backup`;
  let renamed = false;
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
    const incoming = await findMountedApp(mountPoint);
    await verifyMacAppSignature(incoming, execFile);
    await rename(currentApp, backup);
    renamed = true;
    try {
      // ditto is the native macOS bundle copier: it preserves resource forks,
      // extended attributes, symlinks and modes that a signed app bundle needs.
      await execFile('ditto', [incoming, currentApp], {
        timeout: 120000,
      });
      await verifyMacAppSignature(currentApp, execFile);
    } catch (error) {
      // A failed copy can leave a partial destination; remove it before
      // restoring the known-good bundle rather than masking the original error.
      await rm(currentApp, { recursive: true, force: true }).catch(() => {});
      try {
        await rename(backup, currentApp);
        renamed = false;
      } catch {
        // The finally block makes one best-effort restore attempt as well.
      }
      throw error;
    }
    await rm(backup, { recursive: true, force: true });
    renamed = false;
  } finally {
    if (renamed && !(await exists(currentApp)) && (await exists(backup))) {
      try {
        await rename(backup, currentApp);
      } catch {
        /* Best-effort restore; the thrown error above remains the cause. */
      }
    }
    if (attached) {
      try {
        await execFile('hdiutil', ['detach', mountPoint, '-force'], {
          timeout: 60000,
        });
      } catch {
        /* Detach best-effort after a failed apply. */
      }
    }
    await rm(mountPoint, { recursive: true, force: true }).catch(() => {});
  }
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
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
) {
  if (platform === 'darwin') return applyMacDmg(installerPath);
  if (platform === 'win32') return applyWindowsInstaller(installerPath);
  throw new Error('Actualización automática no disponible en esta plataforma.');
}
