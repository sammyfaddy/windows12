/**
 * Notepad app — wired to shared VFS with live bottom status reader
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useOS } from '../store';

export function App({ payload, winObj }: { payload?: any; winObj?: any }) {
  const { state, dispatch } = useOS();
  const [activeKey, setActiveKey] = useState<string | null>(payload?.fileKey || 'Desktop/README.txt');
  const [content, setContent] = useState<string>(() => {
    const k = payload?.fileKey || 'Desktop/README.txt';
    return state.fs.files[k]?.content ?? '';
  });
  const [fontSize, setFontSize] = useState(13);
  const [wrap, setWrap] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [cursorPos, setCursorPos] = useState({ ln: 1, col: 1 });
  const taRef = useRef<HTMLTextAreaElement>(null);

  const loadKey = useCallback((key: string) => {
    setActiveKey(key);
    setContent(state.fs.files[key]?.content ?? '');
    setDirty(false);
    setOpenMenu(false);
  }, [state.fs.files]);

  useEffect(() => {
    if (payload?.fileKey && state.fs.files[payload.fileKey]) {
      loadKey(payload.fileKey);
    }
  }, [payload?.fileKey]);

  useEffect(() => {
    if (winObj) {
      winObj.onPayload = (nextPayload: any) => {
        if (nextPayload?.fileKey && state.fs.files[nextPayload.fileKey]) {
          loadKey(nextPayload.fileKey);
        }
      };
    }
  }, [winObj, loadKey, state.fs.files]);

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  const updateCursor = useCallback(() => {
    const ta = taRef.current;
    if (!ta) return;
    const pos = ta.selectionStart || 0;
    const before = ta.value.slice(0, pos);
    const lines = before.split('\n');
    setCursorPos({ ln: lines.length, col: lines[lines.length - 1].length + 1 });
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setDirty(true);
    updateCursor();
  };

  const handleSave = useCallback(() => {
    let targetKey = activeKey;
    const nextFolders = { ...state.fs.folders };
    if (!targetKey || !state.fs.files[targetKey]) {
      let n = 1;
      while ((nextFolders.Documents || []).includes(`note-${n}.txt`)) n++;
      const name = `note-${n}.txt`;
      targetKey = `Documents/${name}`;
      nextFolders.Documents = [...(nextFolders.Documents || []), name];
      setActiveKey(targetKey);
    }
    const existing = state.fs.files[targetKey];
    const nextFiles = {
      ...state.fs.files,
      [targetKey]: {
        name: existing?.name || targetKey.split('/').pop() || 'note.txt',
        type: 'text' as const,
        folder: existing?.folder || 'Documents',
        content,
      },
    };
    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
    setDirty(false);
    (window as any).__win12?.showToast?.('Notepad', `Saved ${nextFiles[targetKey].name}`);
  }, [activeKey, content, state.fs, dispatch]);

  const handleNew = () => {
    setActiveKey(null);
    setContent('');
    setDirty(false);
    setOpenMenu(false);
    taRef.current?.focus();
  };

  const handleDownload = () => {
    const name = (activeKey && state.fs.files[activeKey]?.name) || 'Untitled.txt';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const textFiles = Object.entries(state.fs.files).filter(([, f]) => f.type === 'text');
  const lineCount = content.split('\n').length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="np-wrap" onClick={() => openMenu && setOpenMenu(false)}>
      <div className="np-toolbar">
        <button className="btn" data-act="new" type="button" onClick={handleNew}>New</button>
        <div className="np-open-wrap" onClick={(e) => e.stopPropagation()}>
          <button className="btn" data-act="open" type="button" onClick={() => setOpenMenu((o) => !o)}>Open ▾</button>
          {openMenu && (
            <div className="np-open-menu">
              {textFiles.map(([k, f]) => (
                <button key={k} className="np-open-item" type="button" onClick={() => loadKey(k)}>
                  <span>{f.name}</span>
                  <span>{f.folder}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button className="btn btn-accent" data-act="save" type="button" onClick={handleSave}>Save</button>
        <button className="btn" data-act="dl" type="button" onClick={handleDownload}>Download .txt</button>
        <button className="btn" data-act="wrap" type="button" onClick={() => setWrap((w) => !w)}>Wrap: {wrap ? 'On' : 'Off'}</button>
        <button className="btn" data-act="zoom-out" type="button" onClick={() => setFontSize((f) => Math.max(10, f - 1))}>A-</button>
        <button className="btn" data-act="zoom-in" type="button" onClick={() => setFontSize((f) => Math.min(24, f + 1))}>A+</button>
        <span className="np-filename" style={{ marginLeft: 'auto' }}>{activeKey && state.fs.files[activeKey] ? state.fs.files[activeKey].name : 'Untitled.txt'}</span>
        <span className={`np-badge ${dirty ? 'dirty' : ''}`}>{dirty ? 'Unsaved' : 'Saved'}</span>
      </div>
      <textarea
        ref={taRef}
        className="np-textarea"
        spellCheck={false}
        placeholder="Start typing…"
        value={content}
        onChange={handleInput}
        onClick={updateCursor}
        onKeyUp={updateCursor}
        style={{ whiteSpace: wrap ? 'pre-wrap' : 'pre', fontSize: `${fontSize}px` }}
      />
      <div className="np-status">
        <span className="np-stats">
          Lines: {lineCount} • Words: {wordCount} • Chars: {content.length}
        </span>
        <span className="np-cursor">Ln {cursorPos.ln}, Col {cursorPos.col} • UTF-8</span>
      </div>
    </div>
  );
}
