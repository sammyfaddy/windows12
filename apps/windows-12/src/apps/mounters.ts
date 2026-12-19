/**
 * App content mounters — imperatively populate a window's .win-body container,
 * mirroring the original index.html mount* functions. Each receives the body
 * DOM element, a winObj, and an optional payload.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { defaultWindowManager } from '@os-core/window-manager';
import { App as ExplorerApp } from './Explorer';
import { App as NotepadApp } from './Notepad';
import { App as CalculatorApp } from './Calculator';
import { App as TerminalApp } from './Terminal';
import { App as SettingsApp } from './Settings';
import { App as TaskManagerApp } from './TaskManager';
import { App as WelcomeApp } from './Welcome';
import { App as PhotosApp } from './Photos';
import { App as BrowserApp } from './Browser';
import { App as PaintApp } from './Paint';

const appComponents: Record<string, React.ComponentType<any>> = {
  explorer: ExplorerApp,
  notepad: NotepadApp,
  calculator: CalculatorApp,
  terminal: TerminalApp,
  settings: SettingsApp,
  taskmgr: TaskManagerApp,
  welcome: WelcomeApp,
  photos: PhotosApp,
  browser: BrowserApp,
  paint: PaintApp,
};

export function mountAppContent(appId: string, body: HTMLElement, winObj: any, payload: any) {
  // Clear body
  body.innerHTML = '';
  const Comp = appComponents[appId] || appComponents.welcome;
  const root = ReactDOM.createRoot(body);
  root.render(React.createElement(Comp, { payload, winObj }));
}
