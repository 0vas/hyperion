import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createUpdateController } from '../desktop/update-dialog.mjs';

const userData = mkdtempSync(join(tmpdir(), 'hyperion-update-ui-'));
const app = {
  getVersion: () => '2026.10.12.2204',
  getPath: (name) =>
    name === 'userData'
      ? userData
      : name === 'downloads'
        ? join(userData, 'downloads')
        : '',
};
test.after(() => rmSync(userData, { recursive: true, force: true }));
const update = {
  version: '2026.10.15.1916',
  tag: 'v2026.10.15.1916',
  asset: { name: 'Hyperion-2026.10.15.1916-mac-arm64.dmg' },
};

test('Actualizar y reiniciar requires consent, downloads under userData/updates, then applies without a save dialog', async () => {
  const calls = [];
  const progress = [];
  const boxes = [];
  const controller = createUpdateController({
    platform: 'darwin',
    channel: 'preview',
    app: {
      ...app,
      relaunch: () => calls.push(['relaunch']),
      quit: () => calls.push(['quit']),
    },
    markRefresh: () => calls.push(['mark-refresh']),
    getWindow: () => ({
      isDestroyed: () => false,
      setProgressBar: (p) => progress.push(p),
    }),
    check: async () => update,
    dialog: {
      showMessageBox: async (_window, options) => {
        boxes.push(options);
        return { response: 0 };
      },
      showSaveDialog: async () => {
        throw new Error('save dialog must not open for update-and-restart');
      },
    },
    download: async (info, file, { onProgress }) => {
      calls.push(['download', info.version, file]);
      onProgress(0.5);
      onProgress(1);
    },
    apply: async (file) => {
      calls.push(['apply', file]);
    },
    shell: { showItemInFolder: (path) => calls.push(['show', path]) },
  });
  await controller.check();
  assert.equal(boxes[0].type, 'warning');
  assert.equal(boxes[0].message, 'Conviene actualizar Hyperion');
  assert.match(
    boxes[0].detail,
    /Tienes 2026\.10\.12\.2204 \(Preview\)\. Hay 2026\.10\.15\.1916 \(Preview\) disponible/,
  );
  assert.match(
    boxes[0].detail,
    /Conviene actualizar: se descarga desde GitHub, se verifica el digest y Hyperion se reinicia/,
  );
  assert.equal(boxes[0].buttons[0], 'Actualizar y reiniciar');
  assert.equal(boxes[0].buttons[1], 'Ahora no');
  assert.equal(boxes[0].buttons[2], 'Descargar instalador…');
  const installer = join(
    userData,
    'updates',
    'Hyperion-2026.10.15.1916-mac-arm64.dmg',
  );
  assert.deepEqual(calls, [
    ['download', '2026.10.15.1916', installer],
    ['mark-refresh'],
    ['apply', installer],
    ['relaunch'],
    ['quit'],
  ]);
  assert.deepEqual(progress, [0.5, 1, 0, -1]);
});

test('Windows Actualizar y reiniciar applies then quits without app.relaunch', async () => {
  const calls = [];
  const controller = createUpdateController({
    platform: 'win32',
    app: {
      ...app,
      relaunch: () => calls.push(['relaunch']),
      quit: () => calls.push(['quit']),
    },
    markRefresh: () => calls.push(['mark-refresh']),
    getWindow: () => undefined,
    check: async () => ({
      ...update,
      asset: { name: 'Hyperion-2026.10.15.1916-win-x64.exe' },
    }),
    dialog: {
      showMessageBox: async () => ({ response: 0 }),
      showSaveDialog: async () => {
        throw new Error('save dialog must not open');
      },
    },
    download: async (info, file) => calls.push(['download', file]),
    apply: async (file) => calls.push(['apply', file]),
    shell: { showItemInFolder: () => {} },
  });
  await controller.check();
  assert.deepEqual(
    calls.map((c) => c[0]),
    ['download', 'mark-refresh', 'apply', 'quit'],
  );
});

test('macOS names the indeterminate signature-and-integrity phase without permitting an early apply', async () => {
  const calls = [];
  const progress = [];
  const titles = [];
  let finishApply;
  let applied;
  const applying = new Promise((resolve) => {
    applied = resolve;
  });
  const window = {
    isDestroyed: () => false,
    getTitle: () => 'Hyperion — Your work, step by step',
    setTitle: (title) => titles.push(title),
    setProgressBar: (...args) => progress.push(args),
  };
  const controller = createUpdateController({
    platform: 'darwin',
    app: {
      ...app,
      relaunch: () => calls.push(['relaunch']),
      quit: () => calls.push(['quit']),
    },
    markRefresh: () => calls.push(['mark-refresh']),
    getWindow: () => window,
    check: async () => update,
    dialog: { showMessageBox: async () => ({ response: 0 }) },
    download: async () => calls.push(['download']),
    apply: async () =>
      new Promise((resolve) => {
        finishApply = resolve;
        applied();
      }),
    shell: { showItemInFolder: () => {} },
  });

  const checking = controller.check();
  await applying;
  assert.deepEqual(titles, ['Hyperion — Verificando firma e integridad…']);
  assert.deepEqual(progress, [[0, { mode: 'indeterminate' }]]);
  assert.deepEqual(calls, [['download'], ['mark-refresh']]);

  finishApply();
  await checking;
  assert.deepEqual(titles, [
    'Hyperion — Verificando firma e integridad…',
    'Hyperion — Your work, step by step',
  ]);
  assert.deepEqual(progress, [[0, { mode: 'indeterminate' }], [-1]]);
  assert.deepEqual(calls, [
    ['download'],
    ['mark-refresh'],
    ['relaunch'],
    ['quit'],
  ]);
});

test('Ahora no and cancelled save-as never download or apply', async () => {
  for (const { response, save } of [
    { response: 1, save: null },
    { response: 2, save: { canceled: true } },
  ]) {
    let downloads = 0;
    let applies = 0;
    const controller = createUpdateController({
      app,
      getWindow: () => undefined,
      check: async () => update,
      dialog: {
        showMessageBox: async () => ({ response }),
        showSaveDialog: async () => save || { canceled: true },
      },
      download: async () => downloads++,
      apply: async () => applies++,
      relaunch: async () => {},
    });
    await controller.check();
    assert.equal(downloads, 0);
    assert.equal(applies, 0);
  }
});

test('Descargar instalador… still uses save-as and never applies', async () => {
  const calls = [];
  const controller = createUpdateController({
    app,
    getWindow: () => undefined,
    check: async () => update,
    dialog: {
      showMessageBox: async (_w, options) => {
        calls.push(['box', options.buttons?.[0]]);
        return {
          response: calls.filter((c) => c[0] === 'box').length === 1 ? 2 : 0,
        };
      },
      showSaveDialog: async () => ({
        filePath: '/downloads/Hyperion.dmg',
        canceled: false,
      }),
    },
    download: async (_info, file) => calls.push(['download', file]),
    apply: async () => calls.push(['apply']),
    relaunch: async () => calls.push(['relaunch']),
    shell: { showItemInFolder: (path) => calls.push(['show', path]) },
  });
  await controller.check();
  assert.deepEqual(calls, [
    ['box', 'Actualizar y reiniciar'],
    ['download', '/downloads/Hyperion.dmg'],
    ['box', 'Mostrar instalador'],
    ['show', '/downloads/Hyperion.dmg'],
  ]);
});

test('apply failure offers Mostrar instalador and does not quit', async () => {
  const calls = [];
  let quit = false;
  const controller = createUpdateController({
    app: {
      ...app,
      quit: () => {
        quit = true;
      },
    },
    getWindow: () => undefined,
    check: async () => update,
    dialog: {
      showMessageBox: async (_w, options) => {
        calls.push(options);
        if (
          options.message ===
          'No se pudo aplicar la actualización. La instalación actual no se modificó.'
        )
          return { response: 0 };
        return { response: 0 };
      },
    },
    download: async () => {},
    apply: async () => {
      throw new Error('codesign failed');
    },
    shell: { showItemInFolder: (path) => calls.push(['show', path]) },
  });
  await controller.check();
  assert.ok(
    calls.some(
      (m) =>
        m &&
        typeof m === 'object' &&
        m.message ===
          'No se pudo aplicar la actualización. La instalación actual no se modificó.',
    ),
  );
  assert.ok(calls.some((c) => Array.isArray(c) && c[0] === 'show'));
  assert.equal(quit, false);
});

test('background network failures stay quiet and manual failures report an error', async () => {
  const messages = [];
  const controller = createUpdateController({
    app,
    getWindow: () => undefined,
    check: async () => {
      throw new Error('offline');
    },
    dialog: { showMessageBox: async (_w, m) => messages.push(m) },
  });
  await controller.check(false);
  assert.equal(messages.length, 0);
  await controller.check(true);
  assert.equal(messages.length, 1);
});

test('automatic check with no update stays quiet; manual names CalVer and channel', async () => {
  const messages = [];
  const controller = createUpdateController({
    app,
    channel: 'preview',
    getWindow: () => undefined,
    check: async () => null,
    dialog: { showMessageBox: async (_w, m) => messages.push(m) },
  });
  await controller.check(false);
  assert.equal(messages.length, 0);
  await controller.check(true);
  assert.equal(messages.length, 1);
  assert.match(messages[0].detail, /2026\.10\.12\.2204 \(Preview\)/);
});

test('the update dialog identifies a Beta installer as Beta', async () => {
  const messages = [];
  const controller = createUpdateController({
    app,
    channel: 'preview',
    getWindow: () => undefined,
    check: async () => ({ ...update, channel: 'beta' }),
    dialog: {
      showMessageBox: async (_window, message) => {
        messages.push(message);
        return { response: 1 };
      },
    },
  });
  await controller.check();
  assert.match(
    messages[0].detail,
    /Tienes 2026\.10\.12\.2204 \(Preview\).*Beta/,
  );
});

test('update dialog never touches workflow command surfaces', () => {
  const source = readFileSync(
    fileURLToPath(new URL('../desktop/update-dialog.mjs', import.meta.url)),
    'utf8',
  );
  assert.doesNotMatch(source, /\/api\/(runs|commands)|revisePlan|createRun/);
  assert.doesNotMatch(source, /from ['"]\.\.\/src\/domain/);
});
