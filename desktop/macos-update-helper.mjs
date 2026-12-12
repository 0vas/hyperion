import { execFile as execFileCallback } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { applyMacDmg } from './apply-update.mjs';
import { writeMacUpdateResult } from './macos-update-status.mjs';
import { verifyDownloadedInstaller } from './updates.mjs';

const execFile = promisify(execFileCallback);
const WAIT_FOR_PARENT_EXIT_MS = 60_000;

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

/** Wait without signalling the old app; only its normal quit releases files. */
export async function waitForProcessExit(
  pid,
  { timeoutMs = WAIT_FOR_PARENT_EXIT_MS, isAlive = process.kill } = {},
) {
  if (!Number.isSafeInteger(pid) || pid <= 1)
    throw new Error('El proceso de Hyperion que debía cerrarse no es válido.');
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      isAlive(pid, 0);
    } catch (error) {
      if (error?.code === 'ESRCH') return;
      // EPERM means another owner: do not infer that it exited or signal it.
      throw new Error(
        'macOS no permitió comprobar que Hyperion se cerró. La instalación actual se conserva.',
        { cause: error },
      );
    }
    await delay(200);
  }
  throw new Error(
    'Hyperion no terminó de cerrarse a tiempo. La instalación actual se conserva.',
  );
}

export async function relaunchMacApp(appPath, run = execFile) {
  await run('open', [appPath], { timeout: 60_000 });
}

/**
 * Runs outside the Electron UI process. The original app has already quit, so
 * macOS can replace a normal /Applications bundle without copying over a live
 * executable. applyMacDmg still verifies the mounted and copied bundles and
 * attempts restoration on replacement failure and reports incomplete recovery.
 */
export async function runMacUpdateHelper(
  config,
  {
    waitForExit = waitForProcessExit,
    apply = applyMacDmg,
    verifyInstaller = verifyDownloadedInstaller,
    relaunch = relaunchMacApp,
    writeResult = writeMacUpdateResult,
  } = {},
) {
  const { installerPath, currentApp, userDataPath, version, asset, parentPid } =
    config || {};
  if (
    typeof installerPath !== 'string' ||
    typeof currentApp !== 'string' ||
    typeof userDataPath !== 'string' ||
    typeof version !== 'string' ||
    !asset
  )
    throw new Error('La solicitud de actualización de macOS no es válida.');
  let applying = false;
  try {
    await waitForExit(parentPid);
    try {
      await verifyInstaller(installerPath, asset);
    } catch (error) {
      error.updatePhase = 'verification';
      throw error;
    }
    applying = true;
    const applied = await apply(installerPath, {
      executablePath: join(currentApp, 'Contents', 'MacOS', 'Hyperion'),
    });
    // This is deliberately not "installed": only the new process can attest
    // to the CalVer compiled into its signed bundle after it launches.
    writeResult(userDataPath, {
      state: 'launching',
      version,
      cleanupWarning: applied?.cleanupWarning,
    });
  } catch (error) {
    const recoveryState = !applying
      ? 'unchanged'
      : error?.recoveryState || 'incomplete';
    const phase =
      recoveryState === 'incomplete'
        ? 'recovery'
        : error?.updatePhase === 'verification'
          ? 'verification'
          : 'replacement';
    writeResult(userDataPath, {
      state: 'failed',
      phase,
      version,
      installerPath,
      recoveryState,
      backupPath: error?.backupPath,
      detail: String(error?.message || error).slice(0, 1200),
    });
    // Missing/unknown rollback evidence must fail closed: do not open either
    // the rejected destination or a backup based only on its existence.
    if (recoveryState === 'unchanged' || recoveryState === 'restored')
      await relaunch(currentApp).catch(() => {});
    throw error;
  }
  // Only a fully copied and re-verified bundle reaches this relaunch. A failed
  // open must replace the provisional state with an honest recovery result.
  try {
    await relaunch(currentApp);
  } catch (error) {
    writeResult(userDataPath, {
      state: 'failed',
      phase: 'relaunch',
      version,
      installerPath,
      detail: String(error?.message || error).slice(0, 1200),
    });
    throw error;
  }
}

async function main() {
  const encoded = process.argv[2];
  let config;
  try {
    config = JSON.parse(encoded);
  } catch {
    throw new Error('La solicitud de actualización de macOS no se pudo leer.');
  }
  await runMacUpdateHelper(config);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    // Parent is already gone. The durable recovery notice is written above.
    process.stderr.write(`${String(error?.message || error)}\n`);
    process.exitCode = 1;
  });
}
