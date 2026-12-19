/**
 * Windows 12 Concept — Shared Reactive OS State Store.
 * Uses useSyncExternalStore so both the shell (App.tsx) and imperatively
 * mounted app windows (Settings, Welcome, etc.) share the exact same live state.
 */

import { useSyncExternalStore, ReactNode } from 'react';
import { makeDefaultFS, type VFSSnapshot } from '@os-core/vfs';
import { type Wallpaper } from '@os-core/ui-tokens';

export interface OSState {
  theme: 'dark' | 'light';
  accentIndex: number;
  wallpaper: Wallpaper;
  nightLight: boolean;
  brightness: number;
  volume: number;
  wifi: boolean;
  dnd: boolean;
  dockBlur: number;
  calcHistory: string[];
  fs: VFSSnapshot;
  // Extended state
  pcName: string;
  displayName: string;
  username: string;
  avatar: string;
  avatarColor: string;
  glassBlur: number;
  dockPosition: string;
  dockMode: 'floating' | 'docked';
  dockAutoHide: boolean;
  windowedMode: boolean;
  requireSignInOnWake: boolean;
  allowRealHostPowerActions: boolean;
  notifications: boolean;
  clock24h: boolean;
  showSeconds: boolean;
  textScale: number;
  reducedMotion: boolean;
  powerMode: string;
  powerHistory: Array<{ action: string; mode: string; at: string }>;
  notificationList: Array<{ id: string; title: string; msg: string; icon: string; at: string }>;
  // Boot & Lock state
  booting: boolean;
  lockOpen: boolean;
  passwordHash: string | null;
  passwordSalt: number[] | null;
  passwordHint: string | null;
  pin: string | null;
  // Windows
  openWindows: Array<{ id: string; title: string; icon: string }>;
  focusedWindow: string | null;
}

export interface OSAction {
  type: string;
  payload?: any;
}

const STORAGE_KEY = 'win12_concept_state_v1';

const DEFAULT_STATE: OSState = {
  theme: 'dark',
  accentIndex: 0,
  wallpaper: 'wp-aurora',
  nightLight: false,
  brightness: 100,
  volume: 72,
  wifi: true,
  dnd: false,
  dockBlur: 22,
  calcHistory: [],
  fs: makeDefaultFS(),
  pcName: 'WIN12-DESKTOP',
  displayName: 'Concept User',
  username: 'concept-user',
  avatar: 'W',
  avatarColor: '#60a5fa',
  glassBlur: 22,
  dockPosition: 'bottom',
  dockMode: 'floating',
  dockAutoHide: false,
  windowedMode: false,
  requireSignInOnWake: false,
  allowRealHostPowerActions: false,
  notifications: true,
  clock24h: false,
  showSeconds: false,
  textScale: 100,
  reducedMotion: false,
  powerMode: 'balanced',
  powerHistory: [],
  notificationList: [],
  booting: true,
  lockOpen: true,
  passwordHash: null,
  passwordSalt: null,
  passwordHint: null,
  pin: null,
  openWindows: [],
  focusedWindow: null,
};

function loadInitialState(): OSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_STATE,
        ...parsed,
        fs: parsed.fs && parsed.fs.folders && parsed.fs.files ? parsed.fs : makeDefaultFS(),
        // Always boot cleanly into the boot screen -> lock screen on app launch
        booting: true,
        lockOpen: true,
        openWindows: [],
        focusedWindow: null,
      };
    }
  } catch (_) {
    // ignore
  }
  return { ...DEFAULT_STATE };
}

function osReducer(state: OSState, action: OSAction): OSState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'SET_ACCENT':
      return { ...state, accentIndex: action.payload };
    case 'SET_WALLPAPER':
      return { ...state, wallpaper: action.payload };
    case 'SET_NIGHT_LIGHT':
      return { ...state, nightLight: action.payload };
    case 'SET_BRIGHTNESS':
      return { ...state, brightness: action.payload };
    case 'SET_VOLUME':
      return { ...state, volume: action.payload };
    case 'SET_WIFI':
      return { ...state, wifi: action.payload };
    case 'SET_DND':
      return { ...state, dnd: action.payload };
    case 'SET_DOCK_BLUR':
      return { ...state, dockBlur: action.payload, glassBlur: action.payload };
    case 'SET_GLASS_BLUR':
      return { ...state, glassBlur: action.payload, dockBlur: action.payload };
    case 'SET_DOCK_MODE':
      return { ...state, dockMode: action.payload };
    case 'SET_DOCK_AUTO_HIDE':
      return { ...state, dockAutoHide: action.payload };
    case 'SET_WINDOWED_MODE':
      return { ...state, windowedMode: action.payload };
    case 'SET_CLOCK_24H':
      return { ...state, clock24h: action.payload };
    case 'SET_SHOW_SECONDS':
      return { ...state, showSeconds: action.payload };
    case 'SET_TEXT_SCALE':
      return { ...state, textScale: action.payload };
    case 'SET_REDUCED_MOTION':
      return { ...state, reducedMotion: action.payload };
    case 'SET_FS':
      return { ...state, fs: action.payload };
    case 'SET_PC_NAME':
      return { ...state, pcName: action.payload };
    case 'SET_DISPLAY_NAME':
      return { ...state, displayName: action.payload, avatar: (action.payload || 'W').trim().charAt(0).toUpperCase() || 'W' };
    case 'SET_USERNAME':
      return { ...state, username: action.payload };
    case 'SET_AVATAR':
      return { ...state, avatar: action.payload };
    case 'SET_AVATAR_COLOR':
      return { ...state, avatarColor: action.payload };
    case 'SET_POWER_MODE':
      return { ...state, powerMode: action.payload };
    case 'SET_REAL_POWER':
      return { ...state, allowRealHostPowerActions: action.payload };
    case 'SET_REQUIRE_SIGNIN':
      return { ...state, requireSignInOnWake: action.payload };
    case 'ADD_POWER_HISTORY':
      return {
        ...state,
        powerHistory: [action.payload, ...state.powerHistory].slice(0, 50),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notificationList: [action.payload, ...state.notificationList].slice(0, 50),
      };
    case 'CLEAR_NOTIFICATIONS':
      return { ...state, notificationList: [] };
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notificationList: state.notificationList.filter((n) => n.id !== action.payload),
      };
    case 'SET_BOOTING':
      return { ...state, booting: action.payload };
    case 'SET_LOCK_OPEN':
      return { ...state, lockOpen: action.payload };
    case 'SET_PASSWORD':
      return {
        ...state,
        passwordHash: action.payload.hash,
        passwordSalt: action.payload.salt,
        passwordHint: action.payload.hint ?? null,
      };
    case 'SET_PIN':
      return { ...state, pin: action.payload };
    case 'REMOVE_PASSWORD':
      return { ...state, passwordHash: null, passwordSalt: null, passwordHint: null };
    case 'REMOVE_PIN':
      return { ...state, pin: null };
    case 'OPEN_WINDOW':
      return {
        ...state,
        openWindows: state.openWindows.filter((w) => w.id !== action.payload.id).concat([action.payload]),
        focusedWindow: action.payload.id,
      };
    case 'CLOSE_WINDOW':
      return {
        ...state,
        openWindows: state.openWindows.filter((w) => w.id !== action.payload),
        focusedWindow: state.focusedWindow === action.payload ? null : state.focusedWindow,
      };
    case 'FOCUS_WINDOW':
      return { ...state, focusedWindow: action.payload };
    case 'CLEAR_CALC':
      return { ...state, calcHistory: [] };
    case 'ADD_CALC_HISTORY':
      return {
        ...state,
        calcHistory: [action.payload, ...state.calcHistory].slice(0, 20),
      };
    case 'RESET_ALL':
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      return { ...DEFAULT_STATE, booting: false, lockOpen: true };
    default:
      return state;
  }
}

// ---------- Module-level singleton store ----------
let currentState: OSState = loadInitialState();
const listeners = new Set<() => void>();

function persistState(state: OSState) {
  try {
    const { booting: _b, lockOpen: _l, openWindows: _o, focusedWindow: _f, ...persisted } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch (_) {
    // ignore
  }
}

export function getOSState(): OSState {
  return currentState;
}

export function dispatchOS(action: OSAction): void {
  const next = osReducer(currentState, action);
  if (next !== currentState) {
    currentState = next;
    persistState(currentState);
    listeners.forEach((l) => l());
  }
}

function subscribeOS(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function OSProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useOS() {
  const state = useSyncExternalStore(subscribeOS, getOSState, getOSState);
  return { state, dispatch: dispatchOS };
}

// ---------- Password hashing helpers (PBKDF2-HMAC-SHA256) ----------
export async function hashPassword(password: string): Promise<{ hash: string; salt: number[] }> {
  const saltArr = new Uint8Array(16);
  crypto.getRandomValues(saltArr);
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltArr, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  const hash = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return { hash, salt: Array.from(saltArr) };
}

export async function verifyPassword(password: string, storedHash: string, storedSalt: number[]): Promise<boolean> {
  try {
    const saltArr = new Uint8Array(storedSalt);
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltArr, iterations: 100000, hash: 'SHA-256' },
      key,
      256
    );
    const hash = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
    return hash === storedHash;
  } catch (_) {
    return false;
  }
}
