import { createLanguageStore } from './language.mjs';
import { VERSION, RELEASE_CHANNEL } from '../dist/version.js';
import {
  app,
  ipcMain,
  BrowserWindow,
  dialog,
  session,
  Menu,
  clipboard,
  shell,
} from 'electron';
import { fileURLToPath } from 'node:url';
import { existsSync, writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setupDesktopClient } from '../dist/adapters/desktop-setup.js';
import { connectWithDialog } from './onboarding.mjs';
import { ensureServer } from '../dist/adapters/bootstrap.js';
import {
  desktopTarget,
  desktopWindowUrl,
  rememberDesktop,
  rememberWorkspace,
  resolveWorkspaceService,
} from '../dist/adapters/desktop.js';
import { createUpdateController } from './update-dialog.mjs';
import { scheduleStartupUpdateCheck } from './startup-update-check.mjs';
import { reconcilePostUpdateStartup } from './post-update-startup.mjs';
import { refreshSameInstallConflicts } from '../dist/adapters/post-update-connections.js';
import { recoverStartup } from './startup.mjs';
import {
  assertNoBareReloadRoles,
  desktopViewReloadMenuItems,
  shouldRecoverFailedLoad,
} from './reload.mjs';
import { classifyWindowOpenUrl } from './window-open-policy.mjs';
import {
  syncDesktopOutboundWorker,
  stopDesktopOutboundWorker,
  readResumeConnectorForPreload,
} from './outbound-send.mjs';
import { LiveHarnessChat } from './live-harness-chat.mjs';
import { validateChatRunId } from './hyperion-entry-prompt.mjs';
import { LiveChatPermissionStore } from './live-chat-permission-store.mjs';
const liveChatPermissionStore = new LiveChatPermissionStore(
  app.getPath('userData'),
);
const language = createLanguageStore({
  file: resolve(app.getPath('userData'), 'language.json'),
  systemLanguages: () => app.getPreferredSystemLanguages(),
});
const t = (message, values) => language.t(message, values);
let window;
let liveHarnessChat;
const updater = createUpdateController({
  t,
  app,
  dialog,
  shell,
  getWindow: () => window,
  currentVersion: VERSION,
  channel: RELEASE_CHANNEL,
});
let startupUpdateScheduler = { cancel() {} };
function diagnostics(error) {
  const folder = app.getPath('logs');
  mkdirSync(folder, { recursive: true });
  appendFileSync(
    resolve(folder, 'startup.log'),
    `${new Date().toISOString()} ${String(error.message || error)}\n`,
    { mode: 0o600 },
  );
}
async function startWithRecovery(args) {
  return recoverStartup({
    t,
    start: () => openRun(args),
    dialog,
    record: async (error) => {
      try {
        diagnostics(error);
      } catch {}
    },
    showLogs: async () => {
      await shell.openPath(app.getPath('logs'));
    },
    checkUpdates: () => updater.check(true),
  });
}
let target;
const pending = [];
let connecting = false;
let recoveringLocalService;
/** True while openRun is loading the service URL (did-fail-load defers to its throw). */
let loadingRun = false;
/** Serialize menu remount / failed-load recovery so dialogs do not stack. */
let remountBusy = false;
async function connect() {
  if (connecting) return;
  connecting = true;
  try {
    const connected = await connectWithDialog({
      t,
      window,
      dialog,
      clipboard,
      setup: setupDesktopClient,
      options: { directory: target.directory, url: target.service },
    });
    if (connected)
      writeFileSync(
        resolve(target.directory, 'desktop-onboarding.json'),
        JSON.stringify({ completed: true }),
        { mode: 0o600 },
      );
  } catch (error) {
    report(error);
  } finally {
    connecting = false;
  }
}
const isLocal = (url) => {
  try {
    return new URL(url).origin === target.service;
  } catch {
    return false;
  }
};
async function remountDesktopRun() {
  if (remountBusy) return;
  remountBusy = true;
  try {
    const ok = await startWithRecovery(process.argv);
    if (!ok) app.quit();
  } finally {
    remountBusy = false;
  }
}

/**
 * The renderer may stay alive after the detached loopback service exits. Keep
 * recovery in the main process: it owns the data directory, authenticates the
 * service, and is the only process allowed to start it.
 */
async function recoverLocalService() {
  if (!target)
    throw new Error('Hyperion Desktop is not connected to a local service.');
  if (recoveringLocalService) return recoveringLocalService;
  const requested = target;
  recoveringLocalService = (async () => {
    const startup = await ensureServer({
      directory: requested.directory,
      url: requested.service,
    });
    const service = startup.url || requested.service;
    // A new Desktop target won while the probe was in flight. Do not reload its
    // canvas or claim that this older target recovered.
    if (target !== requested) return { ready: false };
    target = {
      ...requested,
      service,
      url: desktopWindowUrl(requested, service),
    };
    rememberWorkspace(target);
    if (service !== requested.service && window && !window.isDestroyed()) {
      // An alternate port is reachable only after a main-owned authenticated
      // ensureServer result. Rebind the page and live chat to that real origin.
      liveHarnessChat?.dispose();
      liveHarnessChat = undefined;
      loadingRun = true;
      try {
        await window.loadURL(target.url);
      } finally {
        loadingRun = false;
      }
    }
    return { ready: true };
  })();
  try {
    return await recoveringLocalService;
  } finally {
    recoveringLocalService = undefined;
  }
}

function attachLoadHonesty(win) {
  win.webContents.on(
    'did-fail-load',
    (_event, errorCode, errorDescription, _validatedURL, isMainFrame) => {
      if (
        !shouldRecoverFailedLoad({ isMainFrame, errorCode }) ||
        loadingRun ||
        remountBusy
      )
        return;
      try {
        diagnostics(
          new Error(
            `did-fail-load ${errorCode}: ${errorDescription || 'load failed'}`,
          ),
        );
      } catch {}
      void remountDesktopRun();
    },
  );
}

async function openRun(args) {
  const next = desktopTarget(args);
  if (
    target &&
    (target.service !== next.service || target.directory !== next.directory)
  )
    throw new Error(
      t(
        'Cierra Hyperion Desktop antes de conectar otra instancia local. Tu flujo actual está protegido.',
      ),
    );
  loadingRun = true;
  try {
    const preferred = await resolveWorkspaceService(next);
    const startup = await ensureServer({
      directory: next.directory,
      url: preferred,
    });
    const service = startup.url || preferred;
    target = {
      ...next,
      service,
      url: desktopWindowUrl(next, service),
    };
    rememberWorkspace(target);
    if (!window || window.isDestroyed()) {
      window = new BrowserWindow({
        title: 'Hyperion',
        width: 1200,
        height: 820,
        minWidth: 390,
        minHeight: 480,
        backgroundColor: '#171e23',
        show: false,
        webPreferences: {
          preload: fileURLToPath(new URL('./preload.cjs', import.meta.url)),
          nodeIntegration: false,
          contextIsolation: true,
          sandbox: true,
        },
      });
      window.webContents.on('will-navigate', (event, url) => {
        if (!isLocal(url)) event.preventDefault();
      });
      window.webContents.setWindowOpenHandler(({ url }) => {
        // Track I: never replace the primary window with blob/artifact HTML.
        const decision = classifyWindowOpenUrl(url, target?.service);
        if (decision.action === 'load-primary') void window.loadURL(url);
        else if (decision.action === 'open-external')
          void shell.openExternal(url);
        return { action: 'deny' };
      });
      attachLoadHonesty(window);
      window.once('ready-to-show', () => window.show());
    }
    // Load the resolved service from ensureServer — never next.url (stale
    // remembered alternate) which flashes ERR_CONNECTION_REFUSED before Retry.
    await window.loadURL(target.url);
    if (window.isMinimized()) window.restore();
    window.show();
    window.focus();
    try {
      syncDesktopOutboundWorker({
        userData: app.getPath('userData'),
        directory: target.directory,
        url: target.service,
        clipboard,
        shell,
        onError: (error) => {
          try {
            diagnostics(error);
          } catch {}
        },
      });
    } catch (error) {
      try {
        diagnostics(error);
      } catch {}
    }
  } finally {
    loadingRun = false;
  }
}
function report(error) {
  dialog.showErrorBox(
    'Hyperion',
    error instanceof Error ? error.message : String(error),
  );
}
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (!app.isReady()) pending.push(argv);
    else void openRun(argv).catch(report);
  });
  app
    .whenReady()
    .then(async () => {
      session.defaultSession.setPermissionRequestHandler(
        (contents, permission, callback) =>
          callback(
            isLocal(contents.getURL()) &&
              permission === 'clipboard-sanitized-write',
          ),
      );
      session.defaultSession.setPermissionCheckHandler((contents, permission) =>
        Boolean(
          contents &&
          isLocal(contents.getURL()) &&
          permission === 'clipboard-sanitized-write',
        ),
      );
      app.setAboutPanelOptions({
        applicationName: 'Hyperion',
        applicationVersion: `${VERSION} UTC · ${RELEASE_CHANNEL}`,
      });
      ipcMain.handle('hyperion:language:get', (event) => {
        validateDesktopSender(event);
        return language.snapshot();
      });
      ipcMain.handle('hyperion:language:set', (event, value) => {
        validateDesktopSender(event);
        setLanguage(value);
      });
      ipcMain.handle('hyperion:updates:check', async (event) => {
        validateDesktopSender(event);
        await updater.check(true);
      });
      ipcMain.handle('hyperion:local-service:recover', async (event) => {
        validateDesktopSender(event);
        return recoverLocalService();
      });
      const liveChatEvent = (message) => {
        if (window && !window.isDestroyed())
          window.webContents.send('hyperion:live-chat:event', message);
      };
      const getLiveChat = () => {
        if (!target)
          throw new Error(
            'Hyperion Desktop is not connected to a local service.',
          );
        if (!liveHarnessChat)
          liveHarnessChat = new LiveHarnessChat({
            userData: app.getPath('userData'),
            permissionStore: liveChatPermissionStore,
            directory: target.directory,
            url: target.service,
            onEvent: liveChatEvent,
            onError: (error) => {
              try {
                diagnostics(error);
              } catch {}
            },
          });
        return liveHarnessChat;
      };
      const liveRun = validateChatRunId;
      ipcMain.handle('hyperion:live-chat:connect', async (event, runId) => {
        validateDesktopSender(event);
        liveRun(runId);
        return getLiveChat().connect(runId);
      });
      ipcMain.handle('hyperion:live-chat:harnesses', (event) => {
        validateDesktopSender(event);
        return getLiveChat().snapshot();
      });
      ipcMain.handle('hyperion:live-chat:select-harness', (event, id) => {
        validateDesktopSender(event);
        if (typeof id !== 'string')
          throw new Error('A valid local chat harness is required.');
        return getLiveChat().selectHarness(id);
      });
      ipcMain.handle('hyperion:live-chat:send', async (event, runId, text) => {
        validateDesktopSender(event);
        liveRun(runId);
        if (typeof text !== 'string' || !text.trim() || text.length > 16_000)
          throw new Error('Write a message shorter than 16,000 characters.');
        await getLiveChat().send(runId, text);
      });
      ipcMain.handle(
        'hyperion:live-chat:resume-after-decision',
        async (event, runId, revision, coordinator, text) => {
          validateDesktopSender(event);
          liveRun(runId);
          if (!Number.isSafeInteger(revision) || revision < 0)
            throw new Error('A valid workflow revision is required.');
          if (typeof coordinator !== 'string' || coordinator.length > 64)
            throw new Error('A valid workflow coordinator is required.');
          if (typeof text !== 'string' || !text.trim() || text.length > 16_000)
            throw new Error(
              'Write a continuation shorter than 16,000 characters.',
            );
          // Never call getLiveChat here: only an existing idle session may
          // receive a continuation prompt.
          if (!liveHarnessChat)
            return { dispatched: false, reason: 'not-live' };
          return liveHarnessChat.resumeAfterHumanDecision(
            runId,
            revision,
            coordinator,
            text,
          );
        },
      );
      ipcMain.handle(
        'hyperion:live-chat:can-continue-after-decision',
        (event, runId, coordinator) => {
          validateDesktopSender(event);
          liveRun(runId);
          if (typeof coordinator !== 'string' || coordinator.length > 64)
            throw new Error('A valid workflow coordinator is required.');
          return !!liveHarnessChat?.canContinueAfterHumanDecision(
            runId,
            coordinator,
          );
        },
      );
      ipcMain.handle('hyperion:live-chat:stop', async (event, runId) => {
        validateDesktopSender(event);
        liveRun(runId);
        await getLiveChat().stop(runId);
      });
      ipcMain.handle('hyperion:live-chat:permission-mode:get', (event) => {
        validateDesktopSender(event);
        return liveChatPermissionStore.snapshot();
      });
      ipcMain.handle(
        'hyperion:live-chat:permission-mode:set',
        (event, mode) => {
          validateDesktopSender(event);
          if (liveHarnessChat) return liveHarnessChat.setPermissionMode(mode);
          const snapshot = liveChatPermissionStore.set(mode);
          liveChatEvent({ type: 'permission-mode', ...snapshot });
          return snapshot;
        },
      );
      ipcMain.handle(
        'hyperion:live-chat:approve',
        async (event, runId, token, decision) => {
          validateDesktopSender(event);
          liveRun(runId);
          if (
            typeof token !== 'string' ||
            !/^[0-9a-f-]{36}$/i.test(token) ||
            !['allow', 'deny'].includes(decision)
          )
            throw new Error(
              'A valid live Codex approval decision is required.',
            );
          getLiveChat().approve(runId, token, decision);
        },
      );
      ipcMain.handle(
        'hyperion:live-chat:resolve-uncertain',
        async (event, runId) => {
          validateDesktopSender(event);
          liveRun(runId);
          getLiveChat().resolveUncertain(runId);
        },
      );
      ipcMain.handle('hyperion:live-chat:choose-executable', async (event) => {
        validateDesktopSender(event);
        const selection = await dialog.showOpenDialog(window, {
          title: t('Elegir aplicación del harness'),
          properties: ['openFile'],
          filters:
            process.platform === 'win32'
              ? [{ name: 'Aplicación local', extensions: ['exe'] }]
              : [],
        });
        if (selection.canceled || selection.filePaths.length !== 1)
          return { selected: false };
        const saved = getLiveChat().chooseExecutable(selection.filePaths[0]);
        return { selected: saved.saved === true, status: saved.status };
      });
      // Sync preload read: expose ResumeConnector only when outbound-send.json is valid.
      // Preload may run before the frame URL is local — still require our BrowserWindow sender.
      ipcMain.on('hyperion:outbound-send:resume-connector-sync', (event) => {
        try {
          if (!window || event.sender !== window.webContents)
            throw new Error('Invalid desktop request');
          event.returnValue = readResumeConnectorForPreload(
            app.getPath('userData'),
          );
        } catch {
          event.returnValue = undefined;
        }
      });
      rebuildMenu();

      if (!(await startWithRecovery(process.argv))) {
        app.quit();
        return;
      }
      rememberDesktop({
        executable: process.execPath,
        args: app.isPackaged ? [] : [fileURLToPath(import.meta.url)],
      });
      for (const args of pending) await openRun(args);
      if (
        !target.run &&
        !existsSync(resolve(target.directory, 'desktop-onboarding.json'))
      )
        await connect();
      const postUpdate = await reconcilePostUpdateStartup({
        userDataPath: app.getPath('userData'),
        bundledCalVer: VERSION,
        connection: { directory: target.directory, url: target.service },
        refreshConnections: refreshSameInstallConflicts,
        record: diagnostics,
      });
      const macUpdate = postUpdate.update;
      if (macUpdate?.state === 'installed') {
        // The detached helper writes this only after the copied app passed its
        // strict signature check. It is the first point at which this process
        // may truthfully say a new CalVer is installed.
        await dialog.showMessageBox(window, {
          type: 'info',
          message: t('Hyperion se actualizó'),
          detail: `${t('Versión instalada: {0}.', { 0: macUpdate.version })}${macUpdate.cleanupWarning ? `\n\n${macUpdate.cleanupWarning}` : ''}${postUpdate.scheduleError ? `\n\n${t('La actualización se instaló, pero no se pudieron actualizar automáticamente las conexiones. Puedes revisarlas en Conexiones.')}` : ''}`,
          buttons: [t('Listo')],
        });
      } else if (macUpdate?.state === 'failed') {
        const replacementFailed = macUpdate.phase === 'replacement';
        const relaunchFailed = macUpdate.phase === 'relaunch';
        const recovery = await dialog.showMessageBox(window, {
          type: 'error',
          message: replacementFailed
            ? t('macOS no pudo reemplazar Hyperion')
            : t('No se pudo verificar la actualización'),
          detail: relaunchFailed
            ? `La app actualizada se copió y verificó, pero macOS no pudo relanzarla. No se confirmó la versión instalada. ${macUpdate.detail}`
            : replacementFailed
              ? t(
                  'La actualización se verificó, pero macOS no permitió reemplazar la app. La instalación actual se conserva. Muestra el instalador oficial para revisar la recuperación; no se confirmó ninguna copia manual. {0}',
                  { 0: macUpdate.detail },
                )
              : macUpdate.phase === 'version'
                ? t(
                    'La app relanzada no confirmó la versión esperada. La instalación actual se conserva. {0}',
                    { 0: macUpdate.detail },
                  )
                : t(
                    'La firma del paquete no pudo confirmarse después del reinicio. La instalación actual se conserva. {0}',
                    { 0: macUpdate.detail },
                  ),
          buttons: replacementFailed
            ? [t('Mostrar instalador'), t('Listo')]
            : [t('Listo')],
          cancelId: replacementFailed ? 1 : 0,
          defaultId: 0,
        });
        if (
          replacementFailed &&
          recovery.response === 0 &&
          macUpdate.installerPath.endsWith('.dmg')
        )
          shell.showItemInFolder(macUpdate.installerPath);
      }
      if (postUpdate.refreshError) {
        await dialog.showMessageBox(window, {
          type: 'warning',
          message: t('Conexiones sin actualizar'),
          detail: t(
            'La actualización ya está instalada, pero no se pudieron actualizar las conexiones de esta instalación. Puedes revisarlas en Conexiones.',
          ),
          buttons: [t('Listo')],
        });
      } else if (postUpdate.refresh?.replaced.length > 0) {
        const names = postUpdate.refresh.replaced
          .map((id) =>
            id === 'claude-desktop'
              ? 'Claude Desktop'
              : id === 'claude-code'
                ? 'Claude Code'
                : id === 'antigravity'
                  ? 'Antigravity'
                  : id === 'codex'
                    ? 'Codex'
                    : 'Cursor',
          )
          .join(', ');
        await dialog.showMessageBox(window, {
          type: 'info',
          message: t('Conexiones actualizadas'),
          detail: t(
            'Tras la actualización se actualizaron las conexiones de esta instalación: {0}. Las entradas ajenas o en conflicto distinto siguen en Conexiones.',
            { 0: names },
          ),
          buttons: [t('Listo')],
        });
      }
      startupUpdateScheduler.cancel();
      startupUpdateScheduler = scheduleStartupUpdateCheck({
        isPackaged: app.isPackaged,
        disabled: Boolean(process.env.HYPERION_DISABLE_UPDATE_CHECK),
        isConnecting: () => connecting,
        check: (manual) => updater.check(manual),
      });
    })
    .catch((error) => {
      report(error);
      app.quit();
    });
  app.on('activate', () => {
    if (!window || window.isDestroyed())
      void openRun(process.argv).catch(report);
  });
  app.on('before-quit', () => {
    startupUpdateScheduler.cancel();
    updater.cancel();
    stopDesktopOutboundWorker();
    liveHarnessChat?.dispose();
    liveHarnessChat = undefined;
  });
  app.on('window-all-closed', () => app.quit());
}

function rebuildMenu() {
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: 'Hyperion',
        submenu: [
          {
            label: `Hyperion ${VERSION} UTC`,
            click: () => app.showAboutPanel(),
          },
          {
            label: t('Conectar con mi IA'),
            click: () => connect(),
          },
          {
            label: t('Buscar actualizaciones…'),
            click: () => updater.check(true),
          },
          { label: t('Cancelar descarga'), click: () => updater.cancel() },
          {
            label: t('Idioma'),
            submenu: [
              ['system', t('Automático (sistema)')],
              ['es', 'Español'],
              ['en', 'English'],
            ].map(([value, label]) => ({
              label,
              type: 'radio',
              checked: language.get() === value,
              click: () => {
                try {
                  setLanguage(value);
                } catch (error) {
                  report(error);
                }
              },
            })),
          },
          { type: 'separator' },
          { label: t('Salir'), role: 'quit' },
        ],
      },
      {
        label: t('Editar'),
        submenu: [
          { label: t('Deshacer'), role: 'undo' },
          { label: t('Rehacer'), role: 'redo' },
          { type: 'separator' },
          { label: t('Cortar'), role: 'cut' },
          { label: t('Copiar'), role: 'copy' },
          { label: t('Pegar'), role: 'paste' },
          { label: t('Pegar sin formato'), role: 'pasteAndMatchStyle' },
          { label: t('Eliminar'), role: 'delete' },
          { label: t('Seleccionar todo'), role: 'selectAll' },
        ],
      },
      {
        label: t('Ver'),
        submenu: [
          ...assertNoBareReloadRoles(
            desktopViewReloadMenuItems({
              t,
              onReload: () => void remountDesktopRun(),
            }),
          ),
          { label: t('Herramientas de desarrollo'), role: 'toggleDevTools' },
          { type: 'separator' },
          { label: t('Tamaño real'), role: 'resetZoom' },
          { label: t('Acercar'), role: 'zoomIn' },
          { label: t('Alejar'), role: 'zoomOut' },
          { label: t('Pantalla completa'), role: 'togglefullscreen' },
        ],
      },
      {
        label: t('Ventana'),
        submenu: [
          { label: t('Minimizar'), role: 'minimize' },
          { label: t('Ampliar ventana'), role: 'zoom' },
          { label: t('Cerrar'), role: 'close' },
        ],
      },
    ]),
  );
}

function validateDesktopSender(event) {
  if (
    !window ||
    event.sender !== window.webContents ||
    event.senderFrame !== window.webContents.mainFrame ||
    !isLocal(event.senderFrame.url)
  )
    throw new Error('Invalid desktop request');
}
function setLanguage(value) {
  language.set(value);
  rebuildMenu();
  if (window && !window.isDestroyed())
    window.webContents.send('hyperion:language:changed', language.snapshot());
}
