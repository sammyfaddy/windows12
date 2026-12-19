/**
 * Welcome app — Welcome to Windows 12 Concept
 */
import React from 'react';

export function App() {
  const launch = (id: string) => {
    (window as any).__win12?.launchApp(id);
  };

  return (
    <div className="welcome-body">
      <div
        style={{ width: 48, height: 48 }}
        dangerouslySetInnerHTML={{
          __html: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8.5" height="8.5" rx="2.2" fill="#60a5fa"/><rect x="12.5" y="3" width="8.5" height="8.5" rx="2.2" fill="#38bdf8"/><rect x="3" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#818cf8"/><rect x="12.5" y="12.5" width="8.5" height="8.5" rx="2.2" fill="#2dd4bf"/></svg>`,
        }}
      />
      <h3 style={{ fontSize: 18, fontWeight: 600 }}>Welcome to Windows 12 Concept</h3>
      <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', maxWidth: 360, lineHeight: 1.5 }}>
        A glassmorphic desktop OS simulation with a floating dock, virtual filesystem, and working apps — built with React + Tauri v2.
      </p>
      <div className="welcome-actions" style={{ marginTop: 6 }}>
        <button className="btn btn-accent" type="button" onClick={() => launch('explorer')}>File Explorer</button>
        <button className="btn" type="button" onClick={() => launch('notepad')}>Notepad</button>
        <button className="btn" type="button" onClick={() => launch('calculator')}>Calculator</button>
        <button className="btn" type="button" onClick={() => launch('terminal')}>Terminal</button>
        <button className="btn" type="button" onClick={() => launch('settings')}>Settings</button>
      </div>
    </div>
  );
}
