/**
 * @os-core/hotkey-bus
 * Scoped keyboard shortcut registration with input/modal focus guards so
 * typing in Notepad/Terminal/password fields never triggers OS hotkeys.
 */

export type HotkeyHandler = (event: KeyboardEvent) => void;

interface HotkeyEntry {
  key: string;
  ctrl?: boolean;
  alt?: boolean;
  shift?: boolean;
  meta?: boolean;
  handler: HotkeyHandler;
}

export class HotkeyBus {
  private hotkeys: HotkeyEntry[] = [];
  private bound = false;

  /**
   * Returns true when the event target is an input/textarea/editable element
   * where OS hotkeys should be suppressed.
   */
  static isInputTarget(target: EventTarget | null): boolean {
    if (!target) return false;
    const el = target as HTMLElement;
    const tag = el.tagName?.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable) return true;
    return false;
  }

  register(key: string, handler: HotkeyHandler, opts: { ctrl?: boolean; alt?: boolean; shift?: boolean; meta?: boolean } = {}) {
    this.hotkeys.push({ key: key.toLowerCase(), ...opts, handler });
  }

  unregister(handler: HotkeyHandler) {
    this.hotkeys = this.hotkeys.filter((h) => h.handler !== handler);
  }

  handle(event: KeyboardEvent) {
    if (HotkeyBus.isInputTarget(event.target)) return;
    const key = event.key.toLowerCase();
    for (const hk of this.hotkeys) {
      if (hk.key !== key) continue;
      if ((hk.ctrl ?? false) && !event.ctrlKey) continue;
      if ((hk.alt ?? false) && !event.altKey) continue;
      if ((hk.shift ?? false) && !event.shiftKey) continue;
      if ((hk.meta ?? false) && !event.metaKey) continue;
      // Ensure no extra modifiers beyond what's declared
      const declared = [hk.ctrl, hk.alt, hk.shift, hk.meta].filter(Boolean).length;
      const actual = [event.ctrlKey, event.altKey, event.shiftKey, event.metaKey].filter(Boolean).length;
      if (declared !== actual) continue;
      event.preventDefault();
      hk.handler(event);
      return;
    }
  }

  attach(windowObj: Window = window) {
    if (this.bound) return;
    windowObj.addEventListener('keydown', (e) => this.handle(e));
    this.bound = true;
  }

  detach(windowObj: Window = window) {
    if (!this.bound) return;
    windowObj.removeEventListener('keydown', (e) => this.handle(e));
    this.bound = false;
  }
}

export const hotkeyBus = new HotkeyBus();
