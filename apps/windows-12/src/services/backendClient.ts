/**
 * @os-core backend client — typed Python API client with browser localStorage fallback.
 * Falls back gracefully when running outside Tauri (no Python backend reachable).
 */

export interface BackendSettings {
  pcName: string;
  displayName: string;
  username: string;
  avatar: string;
  theme: 'dark' | 'light';
  accentColor: string;
  wallpaper: string;
  glassBlur: number;
  dockPosition: string;
  windowedMode: boolean;
  requireSignInOnWake: boolean;
  allowRealHostPowerActions: boolean;
}

export interface SystemInfo {
  hostname: string;
  os: string;
  osVersion: string;
  cpuModel: string;
  cpuCores: number;
  cpuUsage: number;
  ramTotal: number;
  ramUsed: number;
  ramFree: number;
  diskTotal: number;
  diskUsed: number;
  diskFree: number;
  arch: string;
  pythonVersion: string;
  uptime: number;
}

export interface SystemMetrics {
  cpu: number;
  ramUsed: number;
  ramTotal: number;
  disk: number;
  uptime: number;
}

export interface AuthStatus {
  passwordConfigured: boolean;
  displayName: string;
  hint: string | null;
}

export interface PowerEvent {
  action: string;
  mode: 'simulated' | 'real';
  at: string;
}

export class BackendClient {
  private baseUrl: string;
  private useBackend: boolean = false;

  constructor(baseUrl = 'http://127.0.0.1:4211') {
    this.baseUrl = baseUrl;
  }

  async health(): Promise<{ ok: boolean; mode: string }> {
    try {
      const res = await fetch(`${this.baseUrl}/api/health`, { signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        this.useBackend = true;
        return await res.json();
      }
    } catch (_) {
      // backend not reachable — browser mode
    }
    return { ok: false, mode: 'browser' };
  }

  async systemInfo(): Promise<SystemInfo | null> {
    if (!this.useBackend) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/system/info`);
      return await res.json();
    } catch (_) { return null; }
  }

  async systemMetrics(): Promise<SystemMetrics | null> {
    if (!this.useBackend) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/system/metrics`);
      return await res.json();
    } catch (_) { return null; }
  }

  async getSettings(): Promise<BackendSettings | null> {
    if (!this.useBackend) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/settings`);
      return await res.json();
    } catch (_) { return null; }
  }

  async putSettings(settings: Partial<BackendSettings>): Promise<boolean> {
    if (!this.useBackend) return false;
    try {
      const res = await fetch(`${this.baseUrl}/api/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      return res.ok;
    } catch (_) { return false; }
  }

  async renamePC(name: string): Promise<{ ok: boolean; message?: string }> {
    if (!this.useBackend) return { ok: false, message: 'backend unavailable' };
    try {
      const res = await fetch(`${this.baseUrl}/api/system/rename-pc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      return await res.json();
    } catch (_) { return { ok: false, message: 'backend unavailable' }; }
  }

  async authStatus(): Promise<AuthStatus | null> {
    if (!this.useBackend) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/status`);
      return await res.json();
    } catch (_) { return null; }
  }

  async setPassword(password: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.useBackend) return { ok: false, error: 'backend unavailable' };
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/set-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      return await res.json();
    } catch (_) { return { ok: false, error: 'backend unavailable' }; }
  }

  async verifyPassword(password: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.useBackend) return { ok: false, error: 'backend unavailable' };
    try {
      const res = await fetch(`${this.baseUrl}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      return await res.json();
    } catch (_) { return { ok: false, error: 'backend unavailable' }; }
  }

  async getVFS(): Promise<any | null> {
    if (!this.useBackend) return null;
    try {
      const res = await fetch(`${this.baseUrl}/api/vfs`);
      return await res.json();
    } catch (_) { return null; }
  }

  async putVFS(vfs: any): Promise<boolean> {
    if (!this.useBackend) return false;
    try {
      const res = await fetch(`${this.baseUrl}/api/vfs`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vfs),
      });
      return res.ok;
    } catch (_) { return false; }
  }

  async powerAction(action: string, confirm = false): Promise<{ mode: string; executed: boolean }> {
    if (!this.useBackend) return { mode: 'simulated', executed: false };
    try {
      const res = await fetch(`${this.baseUrl}/api/power/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, confirm }),
      });
      return await res.json();
    } catch (_) { return { mode: 'simulated', executed: false }; }
  }

  async powerHistory(): Promise<PowerEvent[]> {
    if (!this.useBackend) return [];
    try {
      const res = await fetch(`${this.baseUrl}/api/power/history`);
      return await res.json();
    } catch (_) { return []; }
  }

  isBackend(): boolean {
    return this.useBackend;
  }
}

export const backendClient = new BackendClient();
