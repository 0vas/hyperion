const { execFile: execFileCallback } = require('node:child_process');
const { mkdir, readdir, rm, stat } = require('node:fs/promises');
const { randomUUID } = require('node:crypto');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { promisify } = require('node:util');

const defaultExecFile = promisify(execFileCallback);

async function mountedApp(mountPoint) {
  const app = join(mountPoint, 'Hyperion.app');
  const entries = await readdir(mountPoint);
  if (!entries.includes('Hyperion.app') || !(await stat(app)).isDirectory())
    throw new Error(
      'The final DMG does not contain a valid Hyperion.app bundle.',
    );
  return app;
}

/**
 * Verify the app exactly as shipped in a read-only mounted DMG. This detects
 * bundle corruption after electron-builder has produced the final artifact.
 */
async function verifyMacDmg(
  dmgPath,
  {
    execFile = defaultExecFile,
    mountPoint = join(tmpdir(), `hyperion-dmg-verify-${randomUUID()}`),
    requireNotarization = false,
  } = {},
) {
  await mkdir(mountPoint, { recursive: true, mode: 0o700 });
  let attached = false;
  try {
    await execFile(
      'hdiutil',
      ['attach', '-readonly', '-nobrowse', '-mountpoint', mountPoint, dmgPath],
      { timeout: 120000 },
    );
    attached = true;
    const app = await mountedApp(mountPoint);
    await execFile('codesign', ['--verify', '--deep', '--strict', app], {
      timeout: 60000,
    });
    if (requireNotarization)
      await execFile(
        'spctl',
        ['--assess', '--type', 'execute', '--verbose=4', app],
        {
          timeout: 60000,
        },
      );
    if (requireNotarization)
      await execFile('xcrun', ['stapler', 'validate', app], {
        timeout: 60000,
      });
  } finally {
    if (attached)
      await execFile('hdiutil', ['detach', mountPoint, '-force'], {
        timeout: 60000,
      }).catch(() => {});
    await rm(mountPoint, { recursive: true, force: true }).catch(() => {});
  }
}

async function verifyMacDmgArtifacts(artifactPaths, options = {}) {
  for (const artifact of artifactPaths.filter((path) => path.endsWith('.dmg')))
    await verifyMacDmg(artifact, options);
  return [];
}

module.exports = { verifyMacDmg, verifyMacDmgArtifacts };
