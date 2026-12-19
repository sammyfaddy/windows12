/**
 * @os-core/window-manager
 * Window management: dragging, edge-clamped resizing, snap math, z-index focus
 * stack, minimize/maximize with pre-maximize restore rects.
 */

export interface WindowRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface WindowState {
  id: string;
  el: HTMLElement;
  w: number;
  h: number;
  minW: number;
  minH: number;
  maximized: boolean;
  minimized: boolean;
  prevRect: WindowRect | null;
  focused: boolean;
}

export interface WindowManagerOptions {
  topSafe?: number;
  bottomSafe?: number;
  zIndexStart?: number;
}

export class WindowManager {
  private windows = new Map<string, WindowState>();
  private topZ: number;
  private winCounter = 0;
  private topSafe: number;
  private bottomSafe: number;

  constructor(opts: WindowManagerOptions = {}) {
    this.topSafe = opts.topSafe ?? 54;
    this.bottomSafe = opts.bottomSafe ?? 78;
    this.topZ = opts.zIndexStart ?? 30;
  }

  get size() { return this.windows.size; }
  get ids() { return Array.from(this.windows.keys()); }
  has(id: string) { return this.windows.has(id); }
  get(id: string) { return this.windows.get(id) ?? null; }
  get all() { return Array.from(this.windows.values()); }

  register(win: WindowState) {
    this.windows.set(win.id, win);
  }

  unregister(id: string) {
    this.windows.delete(id);
  }

  focus(id: string) {
    const win = this.windows.get(id);
    if (!win) return;
    this.topZ += 1;
    win.el.style.zIndex = String(this.topZ);
    win.minimized = false;
    win.el.classList.remove('minimized');
    win.el.classList.add('focused');
    this.windows.forEach((w) => {
      if (w.id !== id) w.el.classList.remove('focused');
    });
    win.focused = true;
    this.windows.forEach((w) => { if (w.id !== id) w.focused = false; });
  }

  minimize(id: string) {
    const win = this.windows.get(id);
    if (!win) return;
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    win.focused = false;
  }

  toggleMaximize(id: string) {
    const win = this.windows.get(id);
    if (!win) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = Math.max(260, vw - 16);
    const maxH = Math.max(200, vh - this.topSafe - this.bottomSafe);

    if (!win.maximized) {
      win.prevRect = {
        left: parseFloat(win.el.style.left) || 0,
        top: parseFloat(win.el.style.top) || this.topSafe + 20,
        width: parseFloat(win.el.style.width) || win.w,
        height: parseFloat(win.el.style.height) || win.h,
      };
      win.maximized = true;
      win.el.classList.add('maximized');
      win.el.style.left = '8px';
      win.el.style.top = `${this.topSafe}px`;
      win.el.style.width = `${maxW}px`;
      win.el.style.height = `${maxH}px`;
    } else {
      win.maximized = false;
      win.el.classList.remove('maximized');
      if (win.prevRect) {
        win.el.style.left = `${win.prevRect.left}px`;
        win.el.style.top = `${win.prevRect.top}px`;
        win.el.style.width = `${win.prevRect.width}px`;
        win.el.style.height = `${win.prevRect.height}px`;
        win.prevRect = null;
      }
    }
    this.focus(id);
  }

  snap(id: string, mode: 'left' | 'right' | 'max') {
    const win = this.windows.get(id);
    if (!win) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availH = Math.max(240, vh - this.topSafe - this.bottomSafe);

    if (mode === 'max') {
      if (!win.maximized) this.toggleMaximize(id);
      return;
    }

    win.maximized = false;
    win.el.classList.remove('maximized');
    win.prevRect = null;
    const halfW = Math.floor((vw - 24) / 2);
    win.el.style.top = `${this.topSafe}px`;
    win.el.style.height = `${availH}px`;
    win.el.style.width = `${halfW}px`;
    win.el.style.left = mode === 'left' ? '8px' : `${halfW + 16}px`;
    this.focus(id);
  }

  clamp(win: WindowState) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = Math.max(260, vw - 16);
    const maxH = Math.max(200, vh - this.topSafe - this.bottomSafe);

    if (win.maximized) {
      win.el.style.left = '8px';
      win.el.style.top = `${this.topSafe}px`;
      win.el.style.width = `${maxW}px`;
      win.el.style.height = `${maxH}px`;
      return;
    }

    let rectW = Math.min(parseFloat(win.el.style.width) || win.w, maxW);
    let rectH = Math.min(parseFloat(win.el.style.height) || win.h, maxH);
    let left = parseFloat(win.el.style.left) || 80;
    let top = parseFloat(win.el.style.top) || this.topSafe + 20;
    left = Math.max(6, Math.min(left, vw - rectW - 6));
    top = Math.max(this.topSafe, Math.min(top, vh - this.bottomSafe - rectH));
    win.el.style.width = `${rectW}px`;
    win.el.style.height = `${rectH}px`;
    win.el.style.left = `${left}px`;
    win.el.style.top = `${top}px`;
  }

  clampAll() {
    this.windows.forEach((w) => this.clamp(w));
  }

  positionCentered(w: number, h: number, vw: number, vh: number) {
    const left = Math.max(10, Math.round((vw - w) / 2));
    const top = Math.max(this.topSafe, Math.round((vh - h) / 2) - 10);
    return { left, top };
  }

  positionCascade(w: number, h: number, vw: number, vh: number) {
    const left = Math.max(10, Math.min(vw - w - 10, Math.round((vw - w) / 2) + ((this.winCounter % 5) - 2) * 24));
    const top = Math.max(this.topSafe, Math.min(vh - h - 84, 72 + ((this.winCounter % 5) * 22)));
    this.winCounter += 1;
    return { left, top };
  }
}

export const defaultWindowManager = new WindowManager();
