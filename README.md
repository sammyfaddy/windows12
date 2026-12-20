<p align="center">
  <img src="app-icon.svg" alt="Windows 12 Concept Icon" width="96" height="96" />
</p>

<h1 align="center">Windows 12 Concept Desktop</h1>

<p align="center">
  A glassmorphic desktop OS simulation built with <strong>Tauri v2 (Rust) + React + TypeScript + Vite + Python</strong>.
</p>

> **Disclaimer:** Independent concept project — **not affiliated with Microsoft**.

---

## Features    

- **Boot & Glass Lock Screen:** Animated Windows 12 boot sequence, frosted glass clock & sign-in cards, instant PIN unlock, and PBKDF2-HMAC-SHA256 password support.
- **Window Manager & Aero Snap:** Smooth dragging, multi-edge resizing, maximize/minimize, snap popup, and drag-to-edge Aero Snap (`left`, `right`, `maximize`).
- **Taskbar & Start Menu:** Floating or Docked taskbar with optional **Auto-hide**, plus Start Menu with **Grid**, **List**, and **Category** views and live search.
- **Built-in Apps:**
  - **File Explorer** — Shared virtual filesystem (`Desktop`, `Documents`, `Pictures`, `Downloads`, `Recycle Bin`), create/rename/move/drag-drop files & folders, and import local images.
  - **Browser** — Multi-tab browser with bookmarks, history, and external link launch.
  - **Photos** — Image viewer supporting local image uploads and virtual gallery items with zoom.
  - **Paint** — Drawing canvas that saves PNG sketches directly to `Pictures/`.
  - **Explorer** — File creation and Folder creation.
  - **Notepad** — Text editor with Open/Save/Download `.txt`, word wrap, font zoom, and live bottom status bar (`Lines • Words • Chars`, `Ln, Col`).
  - **Calculator** — Safe expression parser with calculation history.
  - **Terminal** — Interactive command prompt with virtual filesystem commands.
  - **Task Manager** — Live process/window monitoring and system metrics.
  - **Settings** — Dark Glass / Light Frost themes, accent colors, 6 wallpapers (including **Windows 12 Glass**), taskbar style/auto-hide, PIN & password setup, and PC rename.
  - **Windows 12 Copilot** — Slide-over glass assistant drawer for quick actions.

---

## Screenshots

| Lock Screen | Welcome |
|---|---|
| ![Lock Screen](screenshots/win12lockscreen.png) | ![Welcome](screenshots/win12welcome.png) |

| Dark Glass | Light Frost |
|---|---|
| ![Dark Glass](screenshots/win12dark.png) | ![Light Frost](screenshots/win12light.png) |

| Dark Dim | Light Bright |
|---|---|
| ![Dark Dim](screenshots/win12darkdim.png) | ![Light Bright](screenshots/win12lightbright.png) |

| Start Menu & Navigation | Apps & Windows |
|---|---|
| ![Navigation](screenshots/win12nav.png) | ![Windows](screenshots/win12windows.png) |

| Windows 12 Copilot | Power Menu |
|---|---|
| ![Copilot](screenshots/win12copilot.png) | ![Power Menu](screenshots/win12power.png) |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Native Shell | Tauri v2 (Rust) |
| Frontend | React 18, TypeScript, Vite |
| Styling | Glassmorphism CSS |
| Local Backend | Python 3 stdlib (`http.server`) |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run in native Tauri dev mode
npm run tauri:win12 dev

# Or run in browser-only mode
npm run dev:win12

# 3. Build Windows installer (.msi)
npm run build:win12
npm run tauri:win12 build
```
