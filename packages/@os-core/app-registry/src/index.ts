/**
 * @os-core/app-registry
 * Typed AppDefinition manifest, single vs multi-instance window policy,
 * open-window tracking, Start/Dock/Search registration.
 */

export type AppLifecycle = 'single' | 'multiple';

export interface AppDefinition {
  id: string;
  name: string;
  icon: string;
  w: number;
  h: number;
  minW: number;
  minH: number;
  lifecycle?: AppLifecycle;
  onPayload?: (payload: any) => void;
}

export interface AppRegistration extends AppDefinition {
  lifecycle: AppLifecycle;
}

export class AppRegistry {
  private apps = new Map<string, AppRegistration>();
  private openIds = new Set<string>();

  register(def: AppDefinition) {
    this.apps.set(def.id, {
      ...def,
      lifecycle: def.lifecycle ?? 'single',
    });
  }

  get(id: string) { return this.apps.get(id) ?? null; }
  get all() { return Array.from(this.apps.values()); }

  isOpen(id: string) { return this.openIds.has(id); }
  markOpen(id: string) { this.openIds.add(id); }
  markClose(id: string) { this.openIds.delete(id); }
  get open() { return Array.from(this.openIds); }

  canLaunch(id: string): boolean {
    const app = this.apps.get(id);
    if (!app) return false;
    if (app.lifecycle === 'multiple') return true;
    return !this.openIds.has(id);
  }
}

export const appRegistry = new AppRegistry();
