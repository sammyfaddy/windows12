/**
 * @os-core/ui-tokens
 * Shared design tokens for Windows 12 Concept — glassmorphism aesthetic.
 * These mirror the CSS custom properties from index.html so JS and CSS stay in sync.
 */

export const ACCENTS = [
  { name: 'Blue', hex: '#60a5fa', rgb: '96, 165, 250' },
  { name: 'Violet', hex: '#a78bfa', rgb: '167, 139, 250' },
  { name: 'Teal', hex: '#2dd4bf', rgb: '45, 212, 191' },
  { name: 'Rose', hex: '#fb7185', rgb: '251, 113, 133' },
  { name: 'Amber', hex: '#fbbf24', rgb: '251, 191, 36' },
  { name: 'Emerald', hex: '#34d399', rgb: '52, 211, 153' },
] as const;

export const WALLPAPERS = [
  { id: 'wp-win12glass', name: 'Windows 12 Glass' },
  { id: 'wp-aurora', name: 'Aurora Bloom' },
  { id: 'wp-midnight', name: 'Midnight Slate' },
  { id: 'wp-sunset', name: 'Sunset Quartz' },
  { id: 'wp-emerald', name: 'Emerald Mist' },
  { id: 'wp-ocean', name: 'Ocean Prism' },
] as const;

export type Accent = (typeof ACCENTS)[number];
export type Wallpaper = (typeof WALLPAPERS)[number]['id'];

export const DEFAULT_THEME = 'dark';
export const DEFAULT_ACCENT_INDEX = 0;
export const DEFAULT_WALLPAPER = 'wp-aurora';

export const Z_INDEX = {
  wallpaper: 0,
  desktopIcons: 10,
  windows: 20,
  topbar: 100,
  dock: 100,
  flyout: 200,
  contextMenu: 300,
  toast: 400,
  lockScreen: 500,
  powerMenu: 600,
  altTab: 1000,
  sleep: 10000,
} as const;

export const LAYER = {
  topSafe: 54,
  bottomSafe: 78,
  dockHeight: 58,
  topbarHeight: 38,
} as const;

export const MOTION = {
  fast: '140ms ease',
  normal: '170ms ease',
  slow: '220ms ease',
  spring: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
} as const;

export const Glass = {
  bg: 'rgba(20, 26, 40, 0.62)',
  bgStrong: 'rgba(16, 21, 34, 0.82)',
  bgSubtle: 'rgba(255, 255, 255, 0.06)',
  hover: 'rgba(255, 255, 255, 0.12)',
  border: 'rgba(255, 255, 255, 0.14)',
  borderStrong: 'rgba(255, 255, 255, 0.24)',
} as const;

export function accentCssVars(accent: Accent) {
  return {
    '--accent': accent.hex,
    '--accent-rgb': accent.rgb,
  };
}
