/**
 * Edge Concept Browser app — tabbed browser with bookmarks & search
 */
import React, { useState } from 'react';
import { openPath } from '@os-core/tauri-bridge';

interface Tab {
  id: string;
  title: string;
  url: string;
  history: string[];
  histIdx: number;
}

const BOOKMARKS = [
  { label: 'New Tab', url: '' },
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Special:Search' },
  { label: 'MDN Docs', url: 'https://developer.mozilla.org/en-US/' },
  { label: 'Example', url: 'https://example.com' },
];

function normalizeInput(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+/.test(s) && !s.includes(' ')) return `https://${s}`;
  return `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(s)}`;
}

export function App() {
  const [tabs, setTabs] = useState<Tab[]>([
    { id: 't1', title: 'New Tab', url: '', history: [''], histIdx: 0 },
  ]);
  const [activeId, setActiveId] = useState('t1');
  const activeTab = tabs.find((t) => t.id === activeId) || tabs[0];
  const [addr, setAddr] = useState(activeTab.url);
  const [reloadNonce, setReloadNonce] = useState(0);

  const navigateTab = (raw: string) => {
    const nextUrl = normalizeInput(raw);
    setAddr(nextUrl);
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTab.id) return t;
        const nextHist = [...t.history.slice(0, t.histIdx + 1), nextUrl];
        let title = 'New Tab';
        try {
          if (nextUrl) title = new URL(nextUrl).hostname.replace(/^www\./, '');
        } catch (_) {}
        return { ...t, url: nextUrl, title, history: nextHist, histIdx: nextHist.length - 1 };
      })
    );
  };

  const selectTab = (t: Tab) => {
    setActiveId(t.id);
    setAddr(t.url);
  };

  const addTab = () => {
    const id = `t-${Date.now()}`;
    const next: Tab = { id, title: 'New Tab', url: '', history: [''], histIdx: 0 };
    setTabs((prev) => [...prev, next]);
    setActiveId(id);
    setAddr('');
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) {
      navigateTab('');
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (id === activeTab.id) {
      const fallback = next[Math.max(0, idx - 1)];
      setActiveId(fallback.id);
      setAddr(fallback.url);
    }
  };

  const stepHist = (dir: -1 | 1) => {
    const nextIdx = activeTab.histIdx + dir;
    if (nextIdx < 0 || nextIdx >= activeTab.history.length) return;
    const url = activeTab.history[nextIdx];
    setAddr(url);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, url, histIdx: nextIdx } : t))
    );
  };

  return (
    <div className="br-wrap">
      <div className="br-tabs">
        {tabs.map((t) => (
          <div
            key={t.id}
            className={`br-tab${t.id === activeTab.id ? ' active' : ''}`}
            onClick={() => selectTab(t)}
          >
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
            <button
              type="button"
              style={{ border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 12 }}
              onClick={(e) => { e.stopPropagation(); closeTab(t.id); }}
            >
              ×
            </button>
          </div>
        ))}
        <button className="btn" type="button" style={{ padding: '3px 8px' }} onClick={addTab}>+</button>
      </div>

      <div className="br-toolbar">
        <button className="btn" type="button" disabled={activeTab.histIdx <= 0} onClick={() => stepHist(-1)}>&#x2190;</button>
        <button className="btn" type="button" disabled={activeTab.histIdx >= activeTab.history.length - 1} onClick={() => stepHist(1)}>&#x2192;</button>
        <button className="btn" type="button" onClick={() => setReloadNonce((n) => n + 1)}>&#x21bb;</button>
        <input
          className="input br-url"
          type="text"
          placeholder="Search or enter web address…"
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') navigateTab(addr); }}
        />
        <button className="btn btn-accent" type="button" onClick={() => navigateTab(addr)}>Go</button>
        {activeTab.url && (
          <button
            className="btn"
            type="button"
            title="Open in host browser"
            onClick={() => { openPath(activeTab.url); window.open(activeTab.url, '_blank'); }}
          >
            ↗
          </button>
        )}
      </div>

      <div className="br-bookmarks">
        {BOOKMARKS.map((b) => (
          <button key={b.label} className="btn" type="button" style={{ padding: '3px 9px', fontSize: 11 }} onClick={() => navigateTab(b.url)}>
            {b.label}
          </button>
        ))}
      </div>

      <div className="br-body">
        {!activeTab.url ? (
          <div className="br-newtab">
            <h2 style={{ fontSize: 22, fontWeight: 600 }}>Windows 12 Browser</h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', maxWidth: 380 }}>
              Enter any URL or search term above, or pick a quick bookmark. (Note: some external sites block iframe embedding—use ↗ to open them in your host browser.)
            </p>
            <div style={{ display: 'flex', gap: 8, width: 'min(420px, 90%)' }}>
              <input
                className="input br-url"
                type="text"
                placeholder="Search Wikipedia or enter URL…"
                value={addr}
                onChange={(e) => setAddr(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') navigateTab(addr); }}
              />
              <button className="btn btn-accent" type="button" onClick={() => navigateTab(addr)}>Search</button>
            </div>
          </div>
        ) : (
          <iframe
            key={`${activeTab.id}-${reloadNonce}-${activeTab.url}`}
            className="br-frame"
            src={activeTab.url}
            title={activeTab.title}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        )}
      </div>
    </div>
  );
}
