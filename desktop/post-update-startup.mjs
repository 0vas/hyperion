import {
  confirmMacUpdateResult,
  consumeMacUpdateResult,
} from './macos-update-status.mjs';
import {
  consumePostUpdateRefresh,
  markPostUpdateRefresh,
} from './post-update-refresh.mjs';

/**
 * Reconcile the detached macOS updater with the newly launched process.
 *
 * A successful signed copy is still an installed update when refreshing local
 * connection records cannot be scheduled or completed. Those records are a
 * recoverable convenience, not evidence for installation, so failures must be
 * recorded without turning a successful relaunch into an application-startup
 * failure.
 */
export async function reconcilePostUpdateStartup({
  userDataPath,
  bundledCalVer,
  connection,
  consumeMacUpdate = consumeMacUpdateResult,
  confirmMacUpdate = confirmMacUpdateResult,
  markRefresh = markPostUpdateRefresh,
  consumeRefresh = consumePostUpdateRefresh,
  refreshConnections,
  record = () => {},
}) {
  const update = confirmMacUpdate(
    consumeMacUpdate(userDataPath),
    bundledCalVer,
  );
  let scheduleError;
  let refresh;
  let refreshError;
  const rememberError = (error) => {
    try {
      record(error);
    } catch {
      // Recording must not change an honest post-update outcome.
    }
  };

  if (update?.state === 'installed') {
    try {
      markRefresh(userDataPath);
    } catch (error) {
      scheduleError = error;
      rememberError(error);
    }
  }

  try {
    if (consumeRefresh(userDataPath) && connection && refreshConnections)
      refresh = await refreshConnections(connection);
  } catch (error) {
    refreshError = error;
    rememberError(error);
  }

  return { update, scheduleError, refresh, refreshError };
}
