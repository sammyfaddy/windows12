/**
 * Windows 12 Concept — React App
 * Ports the full index.html glassmorphic desktop into React + TypeScript + Tauri v2.
 */

import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { useOS, verifyPassword } from './store';
import { defaultWindowManager } from '@os-core/window-manager';
import { appRegistry } from '@os-core/app-registry';
import { hotkeyBus } from '@os-core/hotkey-bus';
import { closeWindow as closeTauriWindow } from '@os-core/tauri-bridge';
import { mountAppContent } from './apps/mounters';
import { ACCENTS, WALLPAPERS, LAYER } from '@os-core/ui-tokens';

// ---------- Icons (inline SVGs) ----------
const ICONS: Record<string, string> = {
  start: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8.5" height="8.5" rx="2.2" fill="#60a5fa"/><rect x="12.5" y="3" width="8.5" height="8.5" rx="2.2" fill="#38bdf8"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#818cf8"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#2dd4bf"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="11" cy="11" r="7" fill="rgba(96,165,250,0.18)"/><path d="m20 20-3.5-3.5"/></svg>`,
  explorer: `<svg viewBox="0 0 24 24" fill="none"><path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" fill="#fbbf24"/><path d="M3 10h18v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7Z" fill="#f59e0b"/></svg>`,
  notepad: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="3" width="16" height="18" rx="3" fill="#38bdf8"/><rect x="7" y="7" width="10" height="1.8" rx=".9" fill="#fff"/><rect x="7" y="11" width="10" height="1.8" rx=".9" fill="#fff"/><rect x="7" y="15" width="6.5" height="1.8" rx=".9" fill="#fff"/></svg>`,
  calculator: `<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="2.5" width="16" height="19" rx="3" fill="#64748b"/><rect x="6.5" y="5" width="11" height="4.5" rx="1.2" fill="#bae6fd"/><circle cx="8.5" cy="13" r="1.3" fill="#f8fafc"/><circle cx="12" cy="13" r="1.3" fill="#f8fafc"/><circle cx="15.5" cy="13" r="1.3" fill="#fbbf24"/><circle cx="8.5" cy="17" r="1.3" fill="#f8fafc"/><circle cx="12" cy="17" r="1.3" fill="#f8fafc"/><circle cx="15.5" cy="17" r="1.3" fill="#38bdf8"/></svg>`,
  terminal: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#0f172a" stroke="#475569" stroke-width="1.5"/><path d="m7 9 3.5 3L7 15m5.5 0H17" stroke="#4ade80" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#475569"/><circle cx="12" cy="12" r="4" fill="#e2e8f0"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>`,
  taskmgr: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#1e293b" stroke="#60a5fa" stroke-width="1.5"/><path d="M6 14l3-4 3 3 3-5 3 4" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  recycle: `<svg viewBox="0 0 24 24" fill="none"><path d="M5 7h14l-1.2 12a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" fill="rgba(148,163,184,0.35)" stroke="#cbd5e1" stroke-width="1.6"/><path d="M3 7h18M9 4h6" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  file: `<svg viewBox="0 0 24 24" fill="none"><path d="M6 3h8l4 4v14H6V3Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/><path d="M14 3v4h4" fill="#cbd5e1"/><path d="M9 11h6M9 14h6M9 17h4" stroke="#64748b" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" fill="none"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l1.8 2H19.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" fill="#facc15"/></svg>`,
  welcome: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8.5" height="8.5" rx="2.2" fill="#60a5fa"/><rect x="12.5" y="3" width="8.5" height="8.5" rx="2.2" fill="#38bdf8"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#818cf8"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#2dd4bf"/></svg>`,
  photos: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#0ea5e9"/><circle cx="8.5" cy="9.5" r="2" fill="#fde047"/><path d="m4 17 5-5 3.5 3.5L16 12l4 5H4Z" fill="#e0f2fe"/></svg>`,
  browser: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#0ea5e9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" stroke="#e0f2fe" stroke-width="1.5"/></svg>`,
  paint: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.2A4.8 4.8 0 0 0 22 10.7C22 6.4 17.5 3 12 3Z" fill="#a855f7"/><circle cx="8" cy="10" r="1.4" fill="#fde047"/><circle cx="11.5" cy="7.5" r="1.4" fill="#38bdf8"/><circle cx="15.5" cy="9" r="1.4" fill="#4ade80"/></svg>`,
  copilot: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z" fill="url(#cpGrad)"/><defs><linearGradient id="cpGrad" x1="3" y1="2" x2="21" y2="20"><stop stop-color="#60a5fa"/><stop offset=".5" stop-color="#a855f7"/><stop offset="1" stop-color="#2dd4bf"/></linearGradient></defs></svg>`,
};

// ---------- App definitions ----------
const DOCK_APPS = [
  { id: 'explorer', name: 'File Explorer', category: 'Productivity', icon: ICONS.explorer, w: 720, h: 460, minW: 420, minH: 300 },
  { id: 'browser', name: 'Browser', category: 'Productivity', icon: ICONS.browser, w: 820, h: 520, minW: 460, minH: 340 },
  { id: 'notepad', name: 'Notepad', category: 'Productivity', icon: ICONS.notepad, w: 580, h: 420, minW: 340, minH: 260 },
  { id: 'photos', name: 'Photos', category: 'Creative & Media', icon: ICONS.photos, w: 660, h: 460, minW: 380, minH: 300 },
  { id: 'paint', name: 'Paint', category: 'Creative & Media', icon: ICONS.paint, w: 700, h: 480, minW: 440, minH: 340 },
  { id: 'calculator', name: 'Calculator', category: 'Utilities', icon: ICONS.calculator, w: 340, h: 470, minW: 280, minH: 390 },
  { id: 'terminal', name: 'Terminal', category: 'Utilities', icon: ICONS.terminal, w: 620, h: 400, minW: 360, minH: 240 },
  { id: 'settings', name: 'Settings', category: 'System', icon: ICONS.settings, w: 660, h: 470, minW: 420, minH: 320 },
  { id: 'taskmgr', name: 'Task Manager', category: 'System', icon: ICONS.taskmgr, w: 700, h: 500, minW: 520, minH: 360 },
] as const;

const WELCOME_APP = {
  id: 'welcome',
  name: 'Welcome to Windows 12 Concept',
  icon: ICONS.welcome,
  w: 480,
  h: 340,
  minW: 360,
  minH: 280,
} as const;

const ALL_APPS = [...DOCK_APPS, WELCOME_APP];
for (const a of ALL_APPS) appRegistry.register(a);

export default function App() {
  const { state, dispatch } = useOS();
  const windowsLayerRef = useRef<HTMLDivElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const toastContainerRef = useRef<HTMLDivElement>(null);
  const hasWelcomedRef = useRef(false);
  const [snapPreview, setSnapPreview] = useState<'left' | 'right' | 'max' | null>(null);
  const [dockHovered, setDockHovered] = useState(false);

  // Live clock tick (1s)
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Boot screen timer (1.7s -> fade out -> Lock Screen)
  const [bootFading, setBootFading] = useState(false);
  useEffect(() => {
    if (!state.booting) return;
    setBootFading(false);
    const t1 = setTimeout(() => setBootFading(true), 1400);
    const t2 = setTimeout(() => {
      dispatch({ type: 'SET_BOOTING', payload: false });
      setBootFading(false);
    }, 1850);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [state.booting, dispatch]);

  // Sync theme, accent, glass blur, reduced motion, text scale to document
  useEffect(() => {
    document.body.classList.toggle('theme-light', state.theme === 'light');
    document.body.classList.toggle('reduced-motion', state.reducedMotion);
    const acc = ACCENTS[state.accentIndex] || ACCENTS[0];
    document.documentElement.style.setProperty('--accent', acc.hex);
    document.documentElement.style.setProperty('--accent-rgb', acc.rgb);
    document.documentElement.style.setProperty('--dock-blur', `${state.glassBlur}px`);
    document.documentElement.style.fontSize = `${state.textScale}%`;
  }, [state.theme, state.accentIndex, state.glassBlur, state.reducedMotion, state.textScale]);

  // Toast helper
  const showToast = useCallback((title: string, msg: string) => {
    if (!toastContainerRef.current) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<strong>${title}</strong><span>${msg}</span>`;
    toastContainerRef.current.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 2800);
  }, []);

  // ---- Window management ----
  const openWindowsMap = useRef<Map<string, any>>(new Map());

  const focusWindow = useCallback((appId: string) => {
    const win = openWindowsMap.current.get(appId);
    if (!win) return;
    defaultWindowManager.focus(appId);
    dispatch({ type: 'FOCUS_WINDOW', payload: appId });
  }, [dispatch]);

  const closeWindow = useCallback((appId: string) => {
    const win = openWindowsMap.current.get(appId);
    if (!win) return;
    win.el.remove();
    openWindowsMap.current.delete(appId);
    defaultWindowManager.unregister(appId);
    dispatch({ type: 'CLOSE_WINDOW', payload: appId });
  }, [dispatch]);

  const toggleMaximize = useCallback((appId: string) => {
    defaultWindowManager.toggleMaximize(appId);
    focusWindow(appId);
  }, [focusWindow]);

  const snapWindow = useCallback((appId: string, mode: 'left' | 'right' | 'max') => {
    defaultWindowManager.snap(appId, mode);
    focusWindow(appId);
  }, [focusWindow]);

  const launchApp = useCallback((appId: string, payload: any = {}) => {
    if (appId === 'recycle') { launchApp('explorer', { folder: 'RecycleBin' }); return; }
    const existing = openWindowsMap.current.get(appId);
    if (existing) {
      focusWindow(appId);
      if (existing.onPayload) existing.onPayload(payload);
      return;
    }
    const def = ALL_APPS.find((a) => a.id === appId);
    if (!def) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(def.w, vw - 20);
    const h = Math.min(def.h, vh - 140);
    const { left, top } = appId === 'welcome'
      ? defaultWindowManager.positionCentered(w, h, vw, vh)
      : defaultWindowManager.positionCascade(w, h, vw, vh);

    const el = document.createElement('div');
    el.className = 'window';
    el.dataset.app = appId;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;

    el.innerHTML = `
      <div class="win-header">
        <div class="win-title">${def.icon}<span>${def.name}</span></div>
        <div class="win-controls">
          <div class="snap-wrap">
            <button class="win-btn" type="button" title="Snap Layout" aria-label="Snap Layout">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>
            </button>
            <div class="snap-popup">
              <button class="snap-opt" data-snap="left" type="button"><i></i><i class="empty"></i></button>
              <button class="snap-opt" data-snap="right" type="button"><i class="empty"></i><i></i></button>
              <button class="snap-opt" data-snap="max" type="button"><i></i></button>
            </div>
          </div>
          <button class="win-btn min" type="button" title="Minimize" aria-label="Minimize"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14"/></svg></button>
          <button class="win-btn max" type="button" title="Maximize / Restore" aria-label="Maximize"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="5" width="14" height="14" rx="2"/></svg></button>
          <button class="win-btn close" type="button" title="Close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
      </div>
      <div class="win-body" data-body="1"></div>
      <div class="resize-e" aria-hidden="true"></div>
      <div class="resize-s" aria-hidden="true"></div>
      <div class="resize-w" aria-hidden="true"></div>
      <div class="resize-handle" aria-hidden="true"></div>
    `;
    windowsLayerRef.current!.appendChild(el);

    const body = el.querySelector('[data-body]')! as HTMLElement;
    const winObj: any = {
      id: appId, el, w: def.w, h: def.h, minW: def.minW, minH: def.minH,
      maximized: false, minimized: false, prevRect: null, focused: true, onPayload: null,
    };
    openWindowsMap.current.set(appId, winObj);
    defaultWindowManager.register(winObj);
    dispatch({ type: 'OPEN_WINDOW', payload: { id: appId, title: def.name, icon: def.icon } });

    const header = el.querySelector('.win-header')!;

    // Focus on click
    el.addEventListener('pointerdown', () => focusWindow(appId));

    // Minimize
    el.querySelector('.win-btn.min')!.addEventListener('click', (e) => {
      e.stopPropagation();
      defaultWindowManager.minimize(appId);
    });

    // Maximize
    el.querySelector('.win-btn.max')!.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximize(appId);
    });

    // Close
    el.querySelector('.win-btn.close')!.addEventListener('click', (e) => {
      e.stopPropagation();
      closeWindow(appId);
    });

    // Snap popup
    el.querySelectorAll('.snap-opt').forEach((btn: Element) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        snapWindow(appId, (btn as any).dataset.snap);
      });
    });

    // Double-click titlebar to maximize
    header.addEventListener('dblclick', (e) => {
      if ((e.target as Element).closest('.win-controls')) return;
      toggleMaximize(appId);
    });

    // Dragging + Aero Snap
    header.addEventListener('pointerdown', (e: Event) => {
      const ev = e as PointerEvent;
      if ((ev.target as Element).closest('.win-controls') || ev.button !== 0 || winObj.maximized) return;
      ev.preventDefault();
      focusWindow(appId);
      const startX = ev.clientX;
      const startY = ev.clientY;
      const startLeft = parseFloat(el.style.left) || 0;
      const startTop = parseFloat(el.style.top) || LAYER.topSafe;
      let pendingSnap: 'left' | 'right' | 'max' | null = null;
      el.classList.add('dragging');
      try { (header as HTMLElement).setPointerCapture(ev.pointerId); } catch (_) {}
      const onMove = (mv: PointerEvent) => {
        const vwNow = window.innerWidth;
        const vhNow = window.innerHeight;
        const rectW = parseFloat(el.style.width) || 300;
        const nextL = Math.max(0, Math.min(vwNow - rectW, startLeft + mv.clientX - startX));
        const nextT = Math.max(LAYER.topSafe - 2, Math.min(vhNow - 82, startTop + mv.clientY - startY));
        el.style.left = `${nextL}px`;
        el.style.top = `${nextT}px`;
        if (mv.clientX <= 14) pendingSnap = 'left';
        else if (mv.clientX >= vwNow - 14) pendingSnap = 'right';
        else if (mv.clientY <= 14) pendingSnap = 'max';
        else pendingSnap = null;
        setSnapPreview(pendingSnap);
      };
      const onUp = () => {
        el.classList.remove('dragging');
        setSnapPreview(null);
        try { (header as HTMLElement).releasePointerCapture(ev.pointerId); } catch (_) {}
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        if (pendingSnap) snapWindow(appId, pendingSnap);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // Multi-edge Resizing (SE corner, East, South, West)
    const bindResize = (sel: string, edges: { e?: boolean; s?: boolean; w?: boolean }) => {
      const hEl = el.querySelector(sel) as HTMLElement | null;
      if (!hEl) return;
      hEl.addEventListener('pointerdown', (e: Event) => {
        const ev = e as PointerEvent;
        if (ev.button !== 0 || winObj.maximized) return;
        ev.preventDefault();
        ev.stopPropagation();
        focusWindow(appId);
        const startX = ev.clientX;
        const startY = ev.clientY;
        const startW = parseFloat(el.style.width) || def.w;
        const startH = parseFloat(el.style.height) || def.h;
        const startL = parseFloat(el.style.left) || 0;
        const startT = parseFloat(el.style.top) || LAYER.topSafe;
        el.classList.add('resizing');
        try { hEl.setPointerCapture(ev.pointerId); } catch (_) {}
        const onMove = (mv: PointerEvent) => {
          const dx = mv.clientX - startX;
          const dy = mv.clientY - startY;
          if (edges.e) {
            const maxW = window.innerWidth - startL - 6;
            el.style.width = `${Math.max(winObj.minW, Math.min(maxW, startW + dx))}px`;
          }
          if (edges.s) {
            const maxH = window.innerHeight - startT - 20;
            el.style.height = `${Math.max(winObj.minH, Math.min(maxH, startH + dy))}px`;
          }
          if (edges.w) {
            const maxDelta = startW - winObj.minW;
            const clampedDx = Math.max(-startL + 6, Math.min(maxDelta, dx));
            el.style.left = `${startL + clampedDx}px`;
            el.style.width = `${startW - clampedDx}px`;
          }
        };
        const onUp = () => {
          el.classList.remove('resizing');
          try { hEl.releasePointerCapture(ev.pointerId); } catch (_) {}
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    };
    bindResize('.resize-handle', { e: true, s: true });
    bindResize('.resize-e', { e: true });
    bindResize('.resize-s', { s: true });
    bindResize('.resize-w', { w: true });

    mountAppContent(appId, body, winObj, payload);
    focusWindow(appId);
  }, [focusWindow, toggleMaximize, snapWindow, closeWindow, dispatch]);

  // ---- Shell: desktop icons ----
  const buildDesktopIcons = useCallback(() => {
    if (!desktopRef.current) return;
    const items = [
      { id: 'explorer', label: 'File Explorer', icon: ICONS.explorer },
      { id: 'browser', label: 'Browser', icon: ICONS.browser },
      { id: 'photos', label: 'Photos', icon: ICONS.photos },
      { id: 'paint', label: 'Paint', icon: ICONS.paint },
      { id: 'notepad', label: 'Notepad', icon: ICONS.notepad },
      { id: 'calculator', label: 'Calculator', icon: ICONS.calculator },
      { id: 'terminal', label: 'Terminal', icon: ICONS.terminal },
      { id: 'settings', label: 'Settings', icon: ICONS.settings },
      { id: 'taskmgr', label: 'Task Manager', icon: ICONS.taskmgr },
      { id: 'recycle', label: 'Recycle Bin', icon: ICONS.recycle },
      { id: 'readme', label: 'README.txt', icon: ICONS.file },
    ];
    desktopRef.current.innerHTML = items.map((it) =>
      `<div class="desktop-icon" data-id="${it.id}"><div class="icon-svg">${it.icon}</div><span>${it.label}</span></div>`
    ).join('');
    desktopRef.current.querySelectorAll('.desktop-icon').forEach((el: Element) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        desktopRef.current!.querySelectorAll('.desktop-icon').forEach((i) => i.classList.remove('selected'));
        el.classList.add('selected');
      });
      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if ((el as HTMLElement).dataset.id === 'readme') launchApp('notepad', { fileKey: 'Desktop/README.txt' });
        else if ((el as HTMLElement).dataset.id === 'recycle') launchApp('explorer', { folder: 'RecycleBin' });
        else launchApp((el as HTMLElement).dataset.id!);
      });
    });
  }, [launchApp]);

  // ---- Flyout state ----
  const [startOpen, setStartOpen] = useState(false);
  const [startQuery, setStartQuery] = useState('');
  const [startView, setStartView] = useState<'grid' | 'list' | 'category'>('grid');
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotMsgs, setCopilotMsgs] = useState<Array<{ role: 'bot' | 'user'; text: string }>>([
    { role: 'bot', text: 'Hi! I am Windows 12 Copilot. Ask me to open an app, switch Dark/Light mode, change wallpaper, or toggle the floating/auto-hide taskbar.' },
  ]);
  const [qsOpen, setQsOpen] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [calCursor, setCalCursor] = useState(() => new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [powerOpen, setPowerOpen] = useState(false);
  const [altTabOpen, setAltTabOpen] = useState(false);
  const [taskViewOpen, setTaskViewOpen] = useState(false);
  const [ctxMenuPos, setCtxMenuPos] = useState<{ x: number; y: number } | null>(null);

  const closeAllFlyouts = useCallback(() => {
    setStartOpen(false);
    setQsOpen(false);
    setCalOpen(false);
    setNotifOpen(false);
    setPowerOpen(false);
    setCtxMenuPos(null);
  }, []);

  const toggleStart = useCallback((open?: boolean) => {
    const next = open === undefined ? !startOpen : open;
    closeAllFlyouts();
    if (next) setStartQuery('');
    setStartOpen(next);
  }, [closeAllFlyouts, startOpen]);

  const toggleQS = useCallback((open?: boolean) => {
    const next = open === undefined ? !qsOpen : open;
    closeAllFlyouts();
    setQsOpen(next);
  }, [closeAllFlyouts, qsOpen]);

  const toggleCal = useCallback(() => {
    const next = !calOpen;
    closeAllFlyouts();
    if (next) setCalCursor(new Date());
    setCalOpen(next);
  }, [closeAllFlyouts, calOpen]);

  // ---- Dock ----
  const buildDock = useCallback(() => {
    if (!dockRef.current) return;
    dockRef.current.innerHTML = `
      <button class="dock-btn" id="dock-start" title="Start" aria-label="Start" type="button">${ICONS.start}</button>
      <button class="dock-btn" id="dock-search" title="Search" aria-label="Search" type="button">${ICONS.search}</button>
      <div class="dock-sep"></div>
      ${DOCK_APPS.map((a) => `<button class="dock-btn" data-app="${a.id}" title="${a.name}" aria-label="${a.name}" type="button">${a.icon}<span class="dot"></span></button>`).join('')}
    `;
    const startBtn = dockRef.current.querySelector('#dock-start')!;
    const searchBtn = dockRef.current.querySelector('#dock-search')!;
    startBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleStart(); });
    searchBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleStart(true); });
    dockRef.current.querySelectorAll('.dock-btn[data-app]').forEach((btn: Element) => {
      const b = btn as HTMLElement;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = b.dataset.app!;
        const win = openWindowsMap.current.get(id);
        if (!win) launchApp(id);
        else if (win.minimized || !win.el.classList.contains('focused')) focusWindow(id);
        else defaultWindowManager.minimize(id);
      });
    });
  }, [launchApp, focusWindow, toggleStart]);

  // Update dock active/open indicators
  useEffect(() => {
    if (!dockRef.current) return;
    const openIds = new Set(state.openWindows.map((w) => w.id));
    dockRef.current.querySelectorAll('.dock-btn[data-app]').forEach((btn) => {
      const id = (btn as HTMLElement).dataset.app!;
      btn.classList.toggle('open', openIds.has(id));
      btn.classList.toggle('active', state.focusedWindow === id);
    });
  }, [state.openWindows, state.focusedWindow]);

  // ---- Lock screen state & auth ----
  const hasPin = Boolean(state.pin);
  const hasPassword = Boolean(state.passwordHash && state.passwordSalt);
  const hasAuthConfigured = hasPin || hasPassword;

  const [authMode, setAuthMode] = useState<'pin' | 'password'>(() => (hasPin ? 'pin' : 'password'));
  const [authInput, setAuthInput] = useState('');
  const [showAuthText, setShowAuthText] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (hasPin && !hasPassword) setAuthMode('pin');
    else if (!hasPin && hasPassword) setAuthMode('password');
  }, [hasPin, hasPassword]);

  const lockDesktop = useCallback(() => {
    closeAllFlyouts();
    setAuthInput('');
    setAuthError(null);
    dispatch({ type: 'SET_LOCK_OPEN', payload: true });
  }, [closeAllFlyouts, dispatch]);

  const finishUnlock = useCallback(() => {
    setAuthInput('');
    setAuthError(null);
    dispatch({ type: 'SET_LOCK_OPEN', payload: false });
    if (!hasWelcomedRef.current) {
      hasWelcomedRef.current = true;
      setTimeout(() => launchApp('welcome'), 220);
    }
  }, [dispatch, launchApp]);

  const handleSignIn = useCallback(async () => {
    if (!hasAuthConfigured) {
      finishUnlock();
      return;
    }
    if (authMode === 'pin' && hasPin) {
      if (authInput === state.pin) {
        finishUnlock();
      } else {
        setAuthError('Incorrect PIN. Try again.');
      }
      return;
    }
    if (authMode === 'password' && hasPassword) {
      const ok = await verifyPassword(authInput, state.passwordHash!, state.passwordSalt!);
      if (ok) {
        finishUnlock();
      } else {
        setAuthError('Incorrect password. Try again.');
      }
      return;
    }
    finishUnlock();
  }, [hasAuthConfigured, authMode, hasPin, hasPassword, authInput, state.pin, state.passwordHash, state.passwordSalt, finishUnlock]);

  // ---- Power menu ----
  const executePowerAction = useCallback(async (action: string) => {
    setPowerOpen(false);
    dispatch({ type: 'ADD_POWER_HISTORY', payload: { action, mode: state.allowRealHostPowerActions ? 'real' : 'simulated', at: new Date().toISOString() } });
    if (action === 'lock') { lockDesktop(); return; }
    if (action === 'signout') {
      closeAllFlyouts();
      state.openWindows.forEach((w) => closeWindow(w.id));
      hasWelcomedRef.current = false;
      lockDesktop();
      return;
    }
    if (action === 'sleep') {
      showToast('Sleep', 'Windows 12 is sleeping. Press any key to wake.');
      if (state.requireSignInOnWake) lockDesktop();
      return;
    }
    if (action === 'hibernate') {
      showToast('Hibernate', 'Session saved to local storage.');
      return;
    }
    if (action === 'restart') {
      closeAllFlyouts();
      state.openWindows.forEach((w) => closeWindow(w.id));
      hasWelcomedRef.current = false;
      dispatch({ type: 'SET_LOCK_OPEN', payload: true });
      dispatch({ type: 'SET_BOOTING', payload: true });
      return;
    }
    if (action === 'shutdown' || action === 'exit') {
      await closeTauriWindow();
    }
  }, [lockDesktop, closeAllFlyouts, closeWindow, showToast, state.allowRealHostPowerActions, state.openWindows, state.requireSignInOnWake, dispatch]);

  // ---- Hotkeys ----
  useEffect(() => {
    hotkeyBus.attach(window);
    return () => hotkeyBus.detach(window);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target && (e.target as HTMLElement).tagName && ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      if (e.key === 'Meta' || e.key === 'OS' || (e.ctrlKey && e.key === 'Escape')) { e.preventDefault(); toggleStart(); return; }
      if ((e.metaKey && e.key === 'l') || (e.ctrlKey && e.altKey && e.key === 'l')) { e.preventDefault(); lockDesktop(); return; }
      if (e.altKey && e.key === 'Tab') { e.preventDefault(); setAltTabOpen(true); return; }
      if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        const focused = state.focusedWindow;
        if (focused) closeWindow(focused);
        else setPowerOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        setAltTabOpen(false);
        setTaskViewOpen(false);
        setPowerOpen(false);
        closeAllFlyouts();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleStart, lockDesktop, closeWindow, state.focusedWindow, closeAllFlyouts]);

  // ---- Mount shell on first render ----
  useEffect(() => {
    buildDesktopIcons();
    buildDock();
    (window as any).__win12 = { launchApp, closeWindow, focusWindow, toggleMaximize, snapWindow, showToast };
  }, [buildDesktopIcons, buildDock, launchApp, closeWindow, focusWindow, toggleMaximize, snapWindow, showToast]);

  // ---- Context menu ----
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    closeAllFlyouts();
    setCtxMenuPos({ x: Math.min(e.clientX, window.innerWidth - 210), y: Math.min(e.clientY, window.innerHeight - 230) });
  }, [closeAllFlyouts]);

  const cycleWallpaper = useCallback(() => {
    const idx = WALLPAPERS.findIndex((w) => w.id === state.wallpaper);
    const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
    dispatch({ type: 'SET_WALLPAPER', payload: next.id });
    showToast('Wallpaper Changed', next.name);
  }, [state.wallpaper, dispatch, showToast]);

  // ---- Calendar grid ----
  const calendarDays = useMemo(() => {
    const year = calCursor.getFullYear();
    const month = calCursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const today = new Date();
    const cells: Array<{ day: number; muted: boolean; isToday: boolean }> = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: prevDays - i, muted: true, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
      cells.push({ day: d, muted: false, isToday });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: cells.length - firstDay - daysInMonth + 1, muted: true, isToday: false });
    }
    return cells;
  }, [calCursor]);

  // ---- Formatted clock ----
  const formattedTime = useMemo(() => {
    return now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      ...(state.showSeconds ? { second: '2-digit' } : {}),
      hour12: !state.clock24h,
    });
  }, [now, state.clock24h, state.showSeconds]);

  // ---- Filtered Start Search ----
  const q = startQuery.trim().toLowerCase();
  const filteredApps = q ? DOCK_APPS.filter((a) => a.name.toLowerCase().includes(q) || a.id.includes(q)) : DOCK_APPS;
  const filteredFiles = Object.entries(state.fs.files)
    .filter(([, f]) => f.type === 'text')
    .filter(([k, f]) => !q || f.name.toLowerCase().includes(q) || k.toLowerCase().includes(q))
    .slice(0, 6);

  const handleCopilotSend = useCallback((promptText?: string) => {
    const raw = (promptText ?? copilotInput).trim();
    if (!raw) return;
    const lower = raw.toLowerCase();
    let reply = `I heard "${raw}". Try asking me to open an app (Browser, Paint, Photos, Explorer, Notepad, Settings), switch Dark/Light mode, change wallpaper, or toggle floating/auto-hide taskbar.`;

    const appMatch = DOCK_APPS.find((a) => lower.includes(a.id) || lower.includes(a.name.toLowerCase()));
    if (appMatch && (lower.includes('open') || lower.includes('launch') || lower.includes('start'))) {
      launchApp(appMatch.id);
      reply = `Opened ${appMatch.name} for you.`;
    } else if (lower.includes('light mode') || lower.includes('light frost')) {
      dispatch({ type: 'SET_THEME', payload: 'light' });
      reply = 'Switched to Light Frost theme.';
    } else if (lower.includes('dark mode') || lower.includes('dark glass')) {
      dispatch({ type: 'SET_THEME', payload: 'dark' });
      reply = 'Switched to Dark Glass theme.';
    } else if (lower.includes('wallpaper')) {
      cycleWallpaper();
      reply = 'Cycled to the next glassmorphic wallpaper.';
    } else if (lower.includes('auto-hide') || lower.includes('hide taskbar')) {
      dispatch({ type: 'SET_DOCK_AUTO_HIDE', payload: !state.dockAutoHide });
      reply = `Auto-hide taskbar is now ${!state.dockAutoHide ? 'On' : 'Off'}.`;
    } else if (lower.includes('dock') || lower.includes('floating')) {
      const next = state.dockMode === 'floating' ? 'docked' : 'floating';
      dispatch({ type: 'SET_DOCK_MODE', payload: next });
      reply = `Taskbar style switched to ${next}.`;
    } else if (lower.includes('lock')) {
      lockDesktop();
      setCopilotOpen(false);
      return;
    }
    setCopilotMsgs((m) => [...m, { role: 'user', text: raw }, { role: 'bot', text: reply }]);
    if (!promptText) setCopilotInput('');
  }, [copilotInput, launchApp, dispatch, cycleWallpaper, state.dockAutoHide, state.dockMode, lockDesktop]);

  const snapRectStyle = useMemo(() => {
    if (!snapPreview) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const availH = Math.max(240, vh - LAYER.topSafe - LAYER.bottomSafe);
    if (snapPreview === 'max') return { left: 8, top: LAYER.topSafe, width: vw - 16, height: availH };
    const halfW = Math.floor((vw - 24) / 2);
    return {
      left: snapPreview === 'left' ? 8 : halfW + 16,
      top: LAYER.topSafe,
      width: halfW,
      height: availH,
    };
  }, [snapPreview]);

  return (
    <div
      className="app"
      onContextMenu={handleContextMenu}
      onClick={() => {
        if (ctxMenuPos) setCtxMenuPos(null);
        if (startOpen) setStartOpen(false);
        if (qsOpen) setQsOpen(false);
        if (calOpen) setCalOpen(false);
        if (powerOpen) setPowerOpen(false);
        if (copilotOpen) setCopilotOpen(false);
      }}
    >
      {/* Wallpaper */}
      <div id="wallpaper" className={state.wallpaper} />
      {state.wallpaper === 'wp-win12glass' && (
        <div id="wp-glass-emblem" aria-hidden="true">
          <div className="wp-glass-card">
            <div className="wp-glass-logo" dangerouslySetInnerHTML={{ __html: ICONS.start }} />
            <span className="wp-glass-num">12</span>
          </div>
        </div>
      )}

      <div id="brightness-overlay" style={{ opacity: Math.max(0, (100 - state.brightness) / 100) }} />
      <div id="night-light-overlay" className={state.nightLight ? 'active' : ''} />

      {/* Desktop icons layer */}
      <main id="desktop-icons" ref={desktopRef} aria-label="Desktop icons" />

      {/* Windows layer */}
      <div id="windows-layer" ref={windowsLayerRef} />
      {snapRectStyle && <div id="snap-preview" style={snapRectStyle} />}

      {/* Auto-hide taskbar hover trigger */}
      {state.dockAutoHide && (
        <div
          id="dock-hover-zone"
          onMouseEnter={() => setDockHovered(true)}
        />
      )}

      {/* Dock / Taskbar */}
      <div
        id="dock-wrap"
        className={`${state.dockMode === 'docked' ? 'docked' : ''}${state.dockAutoHide && !dockHovered ? ' auto-hidden' : ''}`}
        onMouseEnter={() => state.dockAutoHide && setDockHovered(true)}
        onMouseLeave={() => state.dockAutoHide && setDockHovered(false)}
      >
        <nav id="dock" ref={dockRef} aria-label="Taskbar dock" />
      </div>

      {/* Top bar */}
      <header id="topbar">
        <div id="weather-pill" className="pill" title="System Status">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#fbbf24' }}><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" /></svg>
          <span>28°C • Sunny</span>
        </div>
        <button id="top-search-btn" className="pill top-search" type="button" aria-label="Search" onClick={(e) => { e.stopPropagation(); toggleStart(true); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <span>Search apps &amp; files…</span>
        </button>
        <div className="pill tray-group">
          <button
            className="tray-btn"
            type="button"
            title="Windows 12 Copilot"
            aria-label="Windows 12 Copilot"
            onClick={(e) => { e.stopPropagation(); closeAllFlyouts(); setCopilotOpen((o) => !o); }}
          >
            <span style={{ display: 'inline-flex', width: 16, height: 16 }} dangerouslySetInnerHTML={{ __html: ICONS.copilot }} />
          </button>
          <button id="qs-toggle-btn" className="tray-btn" type="button" title="Quick Settings" aria-label="Quick Settings" onClick={(e) => { e.stopPropagation(); toggleQS(); }}>
            <svg id="tray-wifi-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ opacity: state.wifi ? 1 : 0.4 }}><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><circle cx="12" cy="20" r="1" fill="currentColor" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="16" height="10" rx="2" /><path d="M22 11v2" /><rect x="4" y="9" width="10" height="6" rx="1" fill="currentColor" stroke="none" /></svg>
          </button>
          <button id="cal-toggle-btn" className="tray-btn" type="button" title="Calendar" aria-label="Calendar" onClick={(e) => { e.stopPropagation(); toggleCal(); }}>
            <div className="tray-clock">
              <strong id="clock-time">{formattedTime}</strong>
              <span id="clock-date">{now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
            </div>
          </button>
        </div>
      </header>

      {/* Start Menu */}
      {startOpen && (
        <section id="start-menu" className="flyout open" aria-label="Start Menu" onClick={(e) => e.stopPropagation()}>
          <div className="start-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              id="start-search-input"
              type="text"
              placeholder="Type to search apps or virtual files…"
              autoComplete="off"
              autoFocus
              value={startQuery}
              onChange={(e) => setStartQuery(e.target.value)}
            />
          </div>
          <div id="start-results">
            <div>
              <div className="start-head-row">
                <div className="start-section-title" style={{ marginBottom: 0 }}>{q ? 'Matching Apps' : 'All Apps'}</div>
                {!q && (
                  <div className="start-view-tabs">
                    {(['grid', 'list', 'category'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        className={`start-view-btn${startView === v ? ' active' : ''}`}
                        onClick={() => setStartView(v)}
                      >
                        {v === 'grid' ? 'Grid' : v === 'list' ? 'List' : 'Category'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {(q || startView === 'grid') && (
                <div className="pinned-grid">
                  {filteredApps.map((a) => (
                    <button key={a.id} className="pinned-item" type="button" onClick={() => { launchApp(a.id); setStartOpen(false); }}>
                      <span dangerouslySetInnerHTML={{ __html: a.icon }} />
                      <span>{a.name}</span>
                    </button>
                  ))}
                </div>
              )}

              {!q && startView === 'list' && (
                <div className="pinned-list">
                  {filteredApps.map((a) => (
                    <button key={a.id} className="pinned-list-item" type="button" onClick={() => { launchApp(a.id); setStartOpen(false); }}>
                      <span dangerouslySetInnerHTML={{ __html: a.icon }} />
                      <span style={{ flex: 1 }}>{a.name}</span>
                      <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>{a.category}</span>
                    </button>
                  ))}
                </div>
              )}

              {!q && startView === 'category' && (
                <div>
                  {(['Productivity', 'Creative & Media', 'Utilities', 'System'] as const).map((cat) => (
                    <div key={cat} className="start-cat-group">
                      <div className="start-section-title" style={{ fontSize: 10.5, opacity: 0.85 }}>{cat}</div>
                      <div className="pinned-grid">
                        {DOCK_APPS.filter((a) => a.category === cat).map((a) => (
                          <button key={a.id} className="pinned-item" type="button" onClick={() => { launchApp(a.id); setStartOpen(false); }}>
                            <span dangerouslySetInnerHTML={{ __html: a.icon }} />
                            <span>{a.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ marginTop: 14 }}>
              <div className="start-section-title">{q ? 'Matching Files' : 'Recommended Files'}</div>
              <div className="rec-list">
                {filteredFiles.map(([k, f]) => (
                  <button key={k} className="rec-item" type="button" onClick={() => { launchApp('notepad', { fileKey: k }); setStartOpen(false); }}>
                    <span dangerouslySetInnerHTML={{ __html: ICONS.file }} />
                    <div><strong>{f.name}</strong><span>{f.folder}</span></div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="start-footer">
            <div className="user-badge">
              <div className="avatar" style={{ background: `linear-gradient(135deg, ${state.avatarColor}, #a855f7)` }}>{state.avatar}</div>
              <span>{state.displayName}</span>
            </div>
            <div className="power-actions">
              <button className="btn" type="button" onClick={() => { lockDesktop(); setStartOpen(false); }}>Lock</button>
              <button className="btn" type="button" onClick={() => { setStartOpen(false); setPowerOpen(true); }}>Power</button>
            </div>
          </div>
        </section>
      )}

      {/* Quick Settings */}
      {qsOpen && (
        <section id="quick-settings" className="flyout open" aria-label="Quick Settings" onClick={(e) => e.stopPropagation()}>
          <div className="qs-grid">
            <button className={`qs-tile ${state.theme === 'light' ? 'active' : ''}`} type="button" onClick={() => dispatch({ type: 'SET_THEME', payload: state.theme === 'dark' ? 'light' : 'dark' })}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></svg>
              <span id="qs-theme-label">{state.theme === 'light' ? 'Light Frost' : 'Dark Glass'}</span>
            </button>
            <button className={`qs-tile ${state.wifi ? 'active' : ''}`} type="button" onClick={() => dispatch({ type: 'SET_WIFI', payload: !state.wifi })}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><circle cx="12" cy="20" r="1" fill="currentColor" /></svg>
              <span>Wi-Fi</span>
            </button>
            <button className={`qs-tile ${state.dnd ? 'active' : ''}`} type="button" onClick={() => dispatch({ type: 'SET_DND', payload: !state.dnd })}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>
              <span>Do Not Disturb</span>
            </button>
            <button className={`qs-tile ${state.nightLight ? 'active' : ''}`} type="button" onClick={() => dispatch({ type: 'SET_NIGHT_LIGHT', payload: !state.nightLight })}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2" /></svg>
              <span>Night Light</span>
            </button>
          </div>
          <div className="slider-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2" /></svg>
            <input id="qs-brightness" type="range" min="40" max="100" value={state.brightness} onChange={(e) => dispatch({ type: 'SET_BRIGHTNESS', payload: parseInt(e.target.value, 10) })} />
            <span id="qs-brightness-val">{state.brightness}%</span>
          </div>
          <div className="slider-row">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>
            <input id="qs-volume" type="range" min="0" max="100" value={state.volume} onChange={(e) => dispatch({ type: 'SET_VOLUME', payload: parseInt(e.target.value, 10) })} />
            <span id="qs-volume-val">{state.volume}%</span>
          </div>
        </section>
      )}

      {/* Calendar */}
      {calOpen && (
        <section id="calendar-flyout" className="flyout open" aria-label="Calendar" onClick={(e) => e.stopPropagation()}>
          <div className="cal-head">
            <button id="cal-prev" className="btn" type="button" aria-label="Previous month" onClick={() => setCalCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}>&lsaquo;</button>
            <strong id="cal-title">{calCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong>
            <button id="cal-next" className="btn" type="button" aria-label="Next month" onClick={() => setCalCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}>&rsaquo;</button>
          </div>
          <div id="cal-grid" className="cal-grid">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="cal-dow">{d}</div>
            ))}
            {calendarDays.map((c, idx) => (
              <div key={idx} className={`cal-day${c.muted ? ' muted' : ''}${c.isToday ? ' today' : ''}`}>{c.day}</div>
            ))}
          </div>
        </section>
      )}

      {/* Power Menu */}
      {powerOpen && (
        <section id="power-menu" role="menu" aria-label="Power options" className="open" onClick={(e) => e.stopPropagation()}>
          <button className="power-item" type="button" onClick={() => executePowerAction('lock')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            <span>Lock</span>
          </button>
          <button className="power-item" type="button" onClick={() => executePowerAction('signout')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            <span>Sign out</span>
          </button>
          <div className="power-divider" />
          <button className="power-item" type="button" onClick={() => executePowerAction('sleep')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" /></svg>
            <span>Sleep</span>
          </button>
          <button className="power-item" type="button" onClick={() => executePowerAction('hibernate')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12H13z" /></svg>
            <span>Hibernate</span>
          </button>
          <div className="power-divider" />
          <button className="power-item danger" type="button" onClick={() => executePowerAction('restart')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>
            <span>Restart</span>
          </button>
          <button className="power-item danger" type="button" onClick={() => executePowerAction('shutdown')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0" /><line x1="12" y1="2" x2="12" y2="12" /></svg>
            <span>Shut down</span>
          </button>
          <div className="power-divider" />
          <button className="power-item" type="button" onClick={() => executePowerAction('exit')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
            <span>Exit to host desktop</span>
          </button>
        </section>
      )}

      {/* Alt+Tab Switcher */}
      {altTabOpen && state.openWindows.length > 0 && (
        <section id="alt-tab-switcher" className="open" aria-label="App switcher" role="dialog" aria-modal="true">
          <div className="alt-tab-panel">
            <div className="alt-tab-bar">
              <div className="alt-tab-title">Switch apps</div>
              <div className="alt-tab-hint">Click to switch • Esc to cancel</div>
            </div>
            <div className="alt-tab-list">
              {state.openWindows.map((w, i) => (
                <div key={w.id} className={`alt-tab-item${i === 0 ? ' active' : ''}`} data-app={w.id} onClick={() => { focusWindow(w.id); setAltTabOpen(false); }}>
                  <div className="alt-tab-thumb" dangerouslySetInnerHTML={{ __html: w.icon }} />
                  <div className="alt-tab-info">
                    <div className="alt-tab-name">{w.title}</div>
                    <div className="alt-tab-desc">Running • {w.id}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Task View */}
      {taskViewOpen && (
        <section id="task-view" className="open" aria-label="Task View" role="dialog" aria-modal="true">
          <div className="task-view-panel">
            <div className="task-view-header">
              <div className="task-view-title">Task View</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Virtual desktops</div>
            </div>
            <div className="task-view-windows" id="task-view-windows">
              {state.openWindows.length === 0 ? (
                <div className="notif-empty" style={{ textAlign: 'center', gridColumn: '1 / -1' }}>No open windows</div>
              ) : (
                state.openWindows.map((w) => (
                  <div key={w.id} className="tv-window" data-app={w.id} onClick={() => { focusWindow(w.id); setTaskViewOpen(false); }}>
                    <div className="tv-window-thumb">
                      <span dangerouslySetInnerHTML={{ __html: w.icon }} />
                      <div style={{ position: 'absolute', bottom: 8, left: 8, right: 8, color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: 600 }}>{w.title}</div>
                    </div>
                    <div className="tv-window-info">
                      <div className="tv-window-name">{w.title}</div>
                      <div className="tv-window-desc">{w.id}</div>
                    </div>
                    <button className="tv-window-close" type="button" onClick={(e) => { e.stopPropagation(); closeWindow(w.id); }}>×</button>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* Notifications */}
      {notifOpen && (
        <section id="notification-center" aria-label="Notifications">
          <div className="notif-panel">
            <div className="notif-header">
              <div className="notif-title">Notifications</div>
              <span className="notif-count">{state.notificationList.length}</span>
            </div>
            <div className="notif-list">
              {state.notificationList.length === 0 ? (
                <div className="notif-empty">No notifications</div>
              ) : (
                state.notificationList.map((n) => (
                  <div key={n.id} className="notification" onClick={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: n.id })}>
                    <div className="notif-icon">{n.icon}</div>
                    <div className="notif-content">
                      <div className="notif-from">{n.title}</div>
                      <div className="notif-msg">{n.msg}</div>
                      <div className="notif-time">{new Date(n.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="notif-footer">
              <button className="btn" type="button" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { dispatch({ type: 'CLEAR_NOTIFICATIONS' }); setNotifOpen(false); }}>Clear all</button>
              <button className="btn btn-accent" type="button" style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => { setNotifOpen(false); launchApp('settings'); }}>Settings</button>
            </div>
          </div>
        </section>
      )}

      {/* Context Menu */}
      {ctxMenuPos && (
        <div id="context-menu" role="menu" style={{ left: ctxMenuPos.x, top: ctxMenuPos.y }} className="open" onClick={(e) => e.stopPropagation()}>
          <button className="ctx-item" data-ctx="new-note" type="button" onClick={() => { launchApp('notepad'); setCtxMenuPos(null); }}>New Text Note</button>
          <button className="ctx-item" data-ctx="wallpaper" type="button" onClick={() => { cycleWallpaper(); setCtxMenuPos(null); }}>Change Wallpaper</button>
          <button className="ctx-item" data-ctx="theme" type="button" onClick={() => { dispatch({ type: 'SET_THEME', payload: state.theme === 'dark' ? 'light' : 'dark' }); setCtxMenuPos(null); }}>Toggle Dark/Light Theme</button>
          <div className="ctx-sep" />
          <button className="ctx-item" data-ctx="terminal" type="button" onClick={() => { launchApp('terminal'); setCtxMenuPos(null); }}>Open Terminal</button>
          <button className="ctx-item" data-ctx="settings" type="button" onClick={() => { launchApp('settings'); setCtxMenuPos(null); }}>Display Settings</button>
          <button className="ctx-item" data-ctx="refresh" type="button" onClick={() => { buildDesktopIcons(); showToast('Desktop Refreshed', 'Icons updated'); setCtxMenuPos(null); }}>Refresh</button>
        </div>
      )}

      {/* Toasts */}
      <div id="toast-container" ref={toastContainerRef} />

      {/* Lock Screen */}
      {state.lockOpen && (
        <div id="lock-screen" className="open" aria-hidden="false" role="dialog" aria-modal="true">
          <div className="lock-content">
            <div className="lock-clock-glass">
              <div id="lock-time">{formattedTime}</div>
              <div id="lock-date">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
            </div>

            <div className="lock-card-glass">
              <div className="avatar lock-avatar" id="lock-avatar" style={{ marginTop: 0, background: `linear-gradient(135deg, ${state.avatarColor}, #a855f7)` }}>{state.avatar}</div>
              <div id="lock-user" className="lock-user">{state.displayName}</div>
              <div id="lock-sub" className="lock-sub">
                {hasAuthConfigured ? 'Sign in to Windows 12' : 'No PIN or password set — click Sign in to enter'}
              </div>

              <div className="lock-auth">
                {hasAuthConfigured && (
                  <>
                    {hasPin && hasPassword && (
                      <div className="lock-mode-tabs">
                        <button
                          className={`lock-mode-tab${authMode === 'pin' ? ' active' : ''}`}
                          type="button"
                          onClick={() => { setAuthMode('pin'); setAuthInput(''); setAuthError(null); }}
                        >
                          PIN
                        </button>
                        <button
                          className={`lock-mode-tab${authMode === 'password' ? ' active' : ''}`}
                          type="button"
                          onClick={() => { setAuthMode('password'); setAuthInput(''); setAuthError(null); }}
                        >
                          Password
                        </button>
                      </div>
                    )}
                    <div className="lock-password-form">
                      <div className="lock-pw-row">
                        <input
                          id="lock-pw-input"
                          className="lock-pw-input"
                          type={showAuthText ? 'text' : 'password'}
                          inputMode={authMode === 'pin' ? 'numeric' : 'text'}
                          placeholder={authMode === 'pin' ? 'Enter PIN' : 'Password'}
                          autoComplete="off"
                          autoFocus
                          value={authInput}
                          onChange={(e) => {
                            const v = authMode === 'pin' ? e.target.value.replace(/\D/g, '').slice(0, 8) : e.target.value;
                            setAuthInput(v);
                            if (authError) setAuthError(null);
                            if (authMode === 'pin' && state.pin && v === state.pin) {
                              finishUnlock();
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSignIn();
                          }}
                        />
                        <button
                          className="lock-pw-eye"
                          type="button"
                          aria-label={showAuthText ? 'Hide' : 'Show'}
                          onClick={() => setShowAuthText((v) => !v)}
                        >
                          {showAuthText ? (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                              <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                          ) : (
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                      {authMode === 'password' && state.passwordHint && (
                        <div className="lock-pw-hint">Hint: {state.passwordHint}</div>
                      )}
                      {authError && <div className="lock-error-msg visible" id="lock-error">{authError}</div>}
                    </div>
                  </>
                )}
                <div className="lock-actions">
                  <button
                    className="btn btn-accent"
                    id="lock-submit"
                    type="button"
                    style={{ padding: '11px 32px', borderRadius: '999px', fontSize: 14, fontWeight: 600 }}
                    onClick={handleSignIn}
                  >
                    Sign in
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Copilot AI Glass Drawer */}
      {copilotOpen && (
        <aside id="copilot-drawer" aria-label="Windows 12 Copilot" onClick={(e) => e.stopPropagation()}>
          <div className="copilot-head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: 13.5 }}>
              <span style={{ display: 'inline-flex', width: 18, height: 18 }} dangerouslySetInnerHTML={{ __html: ICONS.copilot }} />
              <span>Windows 12 Copilot</span>
            </div>
            <button className="btn" type="button" style={{ padding: '3px 8px' }} onClick={() => setCopilotOpen(false)}>×</button>
          </div>
          <div className="copilot-msgs">
            {copilotMsgs.map((m, idx) => (
              <div key={idx} className={`copilot-msg ${m.role}`}>{m.text}</div>
            ))}
          </div>
          <div className="copilot-chips">
            {['Open Browser', 'Open Paint', 'Change wallpaper', 'Toggle auto-hide taskbar'].map((chip) => (
              <button key={chip} className="btn" type="button" style={{ fontSize: 11, padding: '4px 8px' }} onClick={() => handleCopilotSend(chip)}>
                {chip}
              </button>
            ))}
          </div>
          <div className="copilot-input-row">
            <input
              className="input"
              style={{ flex: 1 }}
              type="text"
              placeholder="Ask Copilot to do something…"
              value={copilotInput}
              onChange={(e) => setCopilotInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleCopilotSend(); }}
            />
            <button className="btn btn-accent" type="button" onClick={() => handleCopilotSend()}>Send</button>
          </div>
        </aside>
      )}

      {/* Boot Screen */}
      {state.booting && (
        <div id="boot-screen" className={bootFading ? 'fade-out' : ''} aria-label="Starting Windows 12">
          <div className="boot-logo" dangerouslySetInnerHTML={{ __html: ICONS.start }} />
          <div className="boot-spinner" />
          <div className="boot-text">Starting Windows 12…</div>
        </div>
      )}
    </div>
  );
}
