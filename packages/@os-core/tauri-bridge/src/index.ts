/**
 * @os-core/tauri-bridge
 * Runtime-safe Tauri wrapper with browser fallbacks.
 * Uses Tauri v2 global bridge (withGlobalTauri: true) so it runs cleanly
 * in both Tauri and plain browsers without requiring @tauri-apps/api in npm.
 */

function getTauriGlobal(): any {
  return typeof window !== 'undefined' ? (window as any).__TAURI__ : null;
}

export async function isTauri(): Promise<boolean> {
  return Boolean(
    typeof window !== 'undefined' &&
      ((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__)
  );
}

export async function getCurrentWindow() {
  const tauri = getTauriGlobal();
  if (tauri?.window?.getCurrentWindow) return tauri.window.getCurrentWindow();
  if (tauri?.webviewWindow?.getCurrentWebviewWindow) {
    return tauri.webviewWindow.getCurrentWebviewWindow();
  }
  return null;
}

export async function minimizeWindow() {
  const win = await getCurrentWindow();
  if (win?.minimize) return win.minimize();
  return false;
}

export async function toggleMaximize() {
  const win = await getCurrentWindow();
  if (win?.toggleMaximize) return win.toggleMaximize();
  return false;
}

export async function setFullscreen(fullscreen: boolean) {
  const win = await getCurrentWindow();
  if (win?.setFullscreen) return win.setFullscreen(fullscreen);
  return false;
}

export async function startDragging() {
  const win = await getCurrentWindow();
  if (win?.startDragging) return win.startDragging();
  return false;
}

export async function closeWindow() {
  const win = await getCurrentWindow();
  if (win?.close) {
    try {
      await win.close();
      return true;
    } catch (_) {}
  }
  const internals = typeof window !== 'undefined' ? (window as any).__TAURI_INTERNALS__ : null;
  if (internals?.invoke) {
    try {
      await internals.invoke('plugin:window|close', { label: 'main' });
      return true;
    } catch (_) {}
  }
  if (typeof window !== 'undefined' && typeof window.close === 'function') {
    try { window.close(); } catch (_) {}
  }
  return false;
}

export async function invoke(cmd: string, args?: Record<string, any>) {
  const internals = typeof window !== 'undefined' ? (window as any).__TAURI_INTERNALS__ : null;
  if (internals?.invoke) return internals.invoke(cmd, args);
  const tauri = getTauriGlobal();
  if (tauri?.core?.invoke) return tauri.core.invoke(cmd, args);
  throw new Error('Tauri API not available');
}

export async function openPath(path: string) {
  const tauri = getTauriGlobal();
  if (tauri?.opener?.openPath) return tauri.opener.openPath(path);
  return false;
}
