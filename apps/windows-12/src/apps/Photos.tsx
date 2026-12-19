/**
 * Photos / Image Viewer app — opens VFS .pic artwork and real images from disk
 */
import React, { useState, useEffect, useRef } from 'react';
import { useOS } from '../store';

export function App({ payload, winObj }: { payload?: { fileKey?: string }; winObj?: any }) {
  const { state, dispatch } = useOS();
  const picEntries = Object.entries(state.fs.files).filter(([, f]) => f.type === 'pic');
  const [activeKey, setActiveKey] = useState<string>(payload?.fileKey || picEntries[0]?.[0] || '');
  const [zoom, setZoom] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (payload?.fileKey) {
      setActiveKey(payload.fileKey);
      setZoom(1);
    }
  }, [payload?.fileKey]);

  useEffect(() => {
    if (winObj) {
      winObj.onPayload = (nextPayload: any) => {
        if (nextPayload?.fileKey) {
          setActiveKey(nextPayload.fileKey);
          setZoom(1);
        }
      };
    }
  }, [winObj]);

  const activeFile = activeKey ? state.fs.files[activeKey] : picEntries[0]?.[1];
  const currentIdx = picEntries.findIndex(([k]) => k === activeKey);

  const stepImage = (dir: -1 | 1) => {
    if (picEntries.length === 0) return;
    const idx = currentIdx >= 0 ? (currentIdx + dir + picEntries.length) % picEntries.length : 0;
    setActiveKey(picEntries[idx][0]);
    setZoom(1);
  };

  const handleImportImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const folder = 'Pictures';
      const name = file.name;
      const key = `${folder}/${name}`;
      const nextFolders = { ...state.fs.folders };
      const arr = [...(nextFolders[folder] || [])];
      if (!arr.includes(name)) arr.push(name);
      nextFolders[folder] = arr;
      const nextFiles = {
        ...state.fs.files,
        [key]: { name, type: 'pic' as const, folder, dataUrl },
      };
      dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
      setActiveKey(key);
      setZoom(1);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="photos-wrap">
      <div className="photos-toolbar">
        <button className="btn" type="button" onClick={() => stepImage(-1)} disabled={picEntries.length <= 1}>&#x2190; Prev</button>
        <button className="btn" type="button" onClick={() => stepImage(1)} disabled={picEntries.length <= 1}>Next &#x2192;</button>
        <button className="btn" type="button" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)))}>-</button>
        <button className="btn" type="button" onClick={() => setZoom(1)}>{Math.round(zoom * 100)}%</button>
        <button className="btn" type="button" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}>+</button>
        <button className="btn btn-accent" type="button" style={{ marginLeft: 'auto' }} onClick={() => fileInputRef.current?.click()}>
          Open image…
        </button>
        <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImportImage} />
      </div>
      <div className="photos-stage">
        {!activeFile ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No images in Pictures. Click "Open image…" to load one from your laptop.</div>
        ) : activeFile.dataUrl ? (
          <img
            className="photos-img"
            src={activeFile.dataUrl}
            alt={activeFile.name}
            style={{ transform: `scale(${zoom})` }}
          />
        ) : (
          <div
            className="photos-gradient-card"
            style={{ background: activeFile.gradient || 'linear-gradient(135deg,#60a5fa,#a855f7)', transform: `scale(${zoom})` }}
          >
            {activeFile.name}
          </div>
        )}
      </div>
      <div className="np-status">
        <span>{activeFile ? activeFile.name : 'No image selected'}</span>
        <span>{picEntries.length} image{picEntries.length === 1 ? '' : 's'} in library</span>
      </div>
    </div>
  );
}
