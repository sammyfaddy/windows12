/**
 * File Explorer app — shared VFS, folders, rename, move, drag-drop, Recycle Bin, Photos
 */
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useOS } from '../store';

const SIDEBAR_FOLDERS = ['Home', 'Desktop', 'Documents', 'Pictures', 'Downloads', 'RecycleBin'];

export function App({ payload, winObj }: { payload?: any; winObj?: any }) {
  const { state, dispatch } = useOS();
  const [nav, setNav] = useState<{ history: string[]; idx: number }>({
    history: [payload?.folder || 'Home'],
    idx: 0,
  });
  const curFolder = nav.history[nav.idx] || 'Home';
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameVal, setRenameVal] = useState('');
  const [moveOpen, setMoveOpen] = useState(false);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);

  const navigate = useCallback((folder: string) => {
    setNav((prev) => {
      if (prev.history[prev.idx] === folder) return prev;
      const nextHist = [...prev.history.slice(0, prev.idx + 1), folder];
      return { history: nextHist, idx: nextHist.length - 1 };
    });
    setSelectedPath(null);
    setRenaming(false);
    setMoveOpen(false);
  }, []);

  useEffect(() => {
    if (payload?.folder) navigate(payload.folder);
  }, [payload?.folder, navigate]);

  useEffect(() => {
    if (winObj) {
      winObj.onPayload = (nextPayload: any) => {
        if (nextPayload?.folder) navigate(nextPayload.folder);
      };
    }
  }, [winObj, navigate]);

  const goBack = () => {
    setNav((prev) => (prev.idx > 0 ? { ...prev, idx: prev.idx - 1 } : prev));
    setSelectedPath(null);
    setRenaming(false);
    setMoveOpen(false);
  };

  const goFwd = () => {
    setNav((prev) => (prev.idx < prev.history.length - 1 ? { ...prev, idx: prev.idx + 1 } : prev));
    setSelectedPath(null);
    setRenaming(false);
    setMoveOpen(false);
  };

  const goUp = () => {
    if (curFolder === 'Home') return;
    const slash = curFolder.lastIndexOf('/');
    if (slash > 0) navigate(curFolder.slice(0, slash));
    else navigate('Home');
  };

  const getItems = useCallback(() => {
    if (curFolder === 'Home') {
      const all: Array<{ key: string; file: any }> = [];
      ['Desktop', 'Documents', 'Pictures', 'Downloads'].forEach((f) => {
        (state.fs.folders[f] || []).forEach((name: string) => {
          const file = state.fs.files[`${f}/${name}`];
          if (file) all.push({ key: `${f}/${name}`, file });
        });
      });
      return all;
    }
    if (curFolder === 'RecycleBin') {
      return (state.fs.recycleBin || []).map((file, idx) => ({
        key: `RecycleBin/${idx}/${file.name}`,
        file,
      }));
    }
    return (state.fs.folders[curFolder] || [])
      .map((name: string) => ({ key: `${curFolder}/${name}`, file: state.fs.files[`${curFolder}/${name}`] }))
      .filter((x) => x.file);
  }, [curFolder, state.fs]);

  const list = getItems().filter((x) => !searchTerm || x.file.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const visual = (f: any) => {
    if (f.type === 'pic') {
      if (f.dataUrl) {
        return <img className="fe-pic-thumb" src={f.dataUrl} alt={f.name} style={{ objectFit: 'cover' }} />;
      }
      return <div className="fe-pic-thumb" style={{ background: f.gradient || 'linear-gradient(135deg,#60a5fa,#a855f7)' }} />;
    }
    if (f.type === 'folder') {
      return (
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l1.8 2H19.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" fill="#facc15" />
        </svg>
      );
    }
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
        <path d="M6 3h8l4 4v14H6V3Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.2" />
        <path d="M14 3v4h4" fill="#cbd5e1" />
        <path d="M9 11h6M9 14h6M9 17h4" stroke="#64748b" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  };

  const handleDblClick = useCallback((key: string, file: any) => {
    if (curFolder === 'RecycleBin') return;
    if (file.type === 'text') {
      (window as any).__win12?.launchApp('notepad', { fileKey: key });
    } else if (file.type === 'pic') {
      (window as any).__win12?.launchApp('photos', { fileKey: key });
    } else if (file.type === 'folder') {
      navigate(key);
    }
  }, [curFolder, navigate]);

  const handleDelete = useCallback(() => {
    if (!selectedPath || !state.fs.files[selectedPath]) return;
    const file = state.fs.files[selectedPath];
    const nextFiles = { ...state.fs.files };
    delete nextFiles[selectedPath];
    const nextFolders = { ...state.fs.folders };
    nextFolders[file.folder] = (nextFolders[file.folder] || []).filter((n) => n !== file.name);
    const nextRecycle = [...(state.fs.recycleBin || []), file];
    dispatch({ type: 'SET_FS', payload: { folders: nextFolders, files: nextFiles, recycleBin: nextRecycle } });
    setSelectedPath(null);
  }, [selectedPath, state.fs, dispatch]);

  const handleRestore = useCallback(() => {
    if (!selectedPath || !selectedPath.startsWith('RecycleBin/')) return;
    const idx = parseInt(selectedPath.split('/')[1], 10);
    const item = state.fs.recycleBin?.[idx];
    if (!item) return;
    const targetFolder = state.fs.folders[item.folder] ? item.folder : 'Documents';
    const nextRecycle = state.fs.recycleBin.filter((_, i) => i !== idx);
    const nextFolders = { ...state.fs.folders };
    const arr = [...(nextFolders[targetFolder] || [])];
    if (!arr.includes(item.name)) arr.push(item.name);
    nextFolders[targetFolder] = arr;
    const nextFiles = { ...state.fs.files, [`${targetFolder}/${item.name}`]: { ...item, folder: targetFolder } };
    dispatch({ type: 'SET_FS', payload: { folders: nextFolders, files: nextFiles, recycleBin: nextRecycle } });
    setSelectedPath(null);
  }, [selectedPath, state.fs, dispatch]);

  const handleEmptyRecycleBin = useCallback(() => {
    dispatch({ type: 'SET_FS', payload: { ...state.fs, recycleBin: [] } });
    setSelectedPath(null);
  }, [state.fs, dispatch]);

  const handleNewFolder = useCallback(() => {
    const target = curFolder === 'Home' ? 'Documents' : curFolder;
    let n = 1;
    while ((state.fs.folders[target] || []).includes(`New Folder ${n}`)) n++;
    const name = `New Folder ${n}`;
    const newKey = `${target}/${name}`;
    const nextFolders = {
      ...state.fs.folders,
      [target]: [...(state.fs.folders[target] || []), name],
      [newKey]: state.fs.folders[newKey] || [],
    };
    const nextFiles = { ...state.fs.files, [newKey]: { name, type: 'folder' as const, folder: target } };
    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
  }, [curFolder, state.fs, dispatch]);

  const handleNewFile = useCallback(() => {
    const target = curFolder === 'Home' ? 'Documents' : curFolder;
    let n = 1;
    while ((state.fs.folders[target] || []).includes(`note-${n}.txt`)) n++;
    const name = `note-${n}.txt`;
    const nextFolders = { ...state.fs.folders, [target]: [...(state.fs.folders[target] || []), name] };
    const nextFiles = { ...state.fs.files, [`${target}/${name}`]: { name, type: 'text' as const, folder: target, content: '' } };
    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
  }, [curFolder, state.fs, dispatch]);

  const handleRenameSubmit = () => {
    if (!selectedPath || !state.fs.files[selectedPath]) return;
    const newName = renameVal.trim();
    const oldFile = state.fs.files[selectedPath];
    if (!newName || newName === oldFile.name) { setRenaming(false); return; }
    const newKey = `${oldFile.folder}/${newName}`;
    if (state.fs.files[newKey]) { setRenaming(false); return; }

    const nextFiles = { ...state.fs.files };
    delete nextFiles[selectedPath];
    nextFiles[newKey] = { ...oldFile, name: newName };

    const nextFolders = { ...state.fs.folders };
    nextFolders[oldFile.folder] = (nextFolders[oldFile.folder] || []).map((n) => (n === oldFile.name ? newName : n));
    if (oldFile.type === 'folder') {
      nextFolders[newKey] = nextFolders[selectedPath] || [];
      delete nextFolders[selectedPath];
    }

    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
    setSelectedPath(newKey);
    setRenaming(false);
  };

  const moveItemTo = useCallback((sourceKey: string, destFolder: string) => {
    const file = state.fs.files[sourceKey];
    if (!file || file.folder === destFolder || sourceKey === destFolder) return;
    if (destFolder === 'RecycleBin') {
      const nextFiles = { ...state.fs.files };
      delete nextFiles[sourceKey];
      const nextFolders = { ...state.fs.folders };
      nextFolders[file.folder] = (nextFolders[file.folder] || []).filter((n) => n !== file.name);
      const nextRecycle = [...(state.fs.recycleBin || []), file];
      dispatch({ type: 'SET_FS', payload: { folders: nextFolders, files: nextFiles, recycleBin: nextRecycle } });
      setSelectedPath(null);
      return;
    }
    const destKey = `${destFolder}/${file.name}`;
    const nextFiles = { ...state.fs.files };
    delete nextFiles[sourceKey];
    nextFiles[destKey] = { ...file, folder: destFolder };

    const nextFolders = { ...state.fs.folders };
    nextFolders[file.folder] = (nextFolders[file.folder] || []).filter((n) => n !== file.name);
    const destList = [...(nextFolders[destFolder] || [])];
    if (!destList.includes(file.name)) destList.push(file.name);
    nextFolders[destFolder] = destList;

    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
    setSelectedPath(destKey);
    setMoveOpen(false);
    (window as any).__win12?.showToast?.('File Explorer', `Moved ${file.name} to ${destFolder}`);
  }, [state.fs, dispatch]);

  const handleImportImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const target = curFolder === 'Home' || curFolder === 'RecycleBin' ? 'Pictures' : curFolder;
      const nextFolders = { ...state.fs.folders };
      const arr = [...(nextFolders[target] || [])];
      if (!arr.includes(file.name)) arr.push(file.name);
      nextFolders[target] = arr;
      const nextFiles = {
        ...state.fs.files,
        [`${target}/${file.name}`]: { name: file.name, type: 'pic' as const, folder: target, dataUrl },
      };
      dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const moveTargets = Object.keys(state.fs.folders).filter((f) => f !== 'Home' && f !== 'RecycleBin');

  return (
    <div className="fe-wrap" onClick={() => moveOpen && setMoveOpen(false)}>
      <div className="fe-toolbar">
        <button className="btn" data-act="back" type="button" onClick={goBack} disabled={nav.idx === 0}>&#x2190;</button>
        <button className="btn" data-act="fwd" type="button" onClick={goFwd} disabled={nav.idx >= nav.history.length - 1}>&#x2192;</button>
        <button className="btn" data-act="up" type="button" onClick={goUp} disabled={curFolder === 'Home'}>&#x2191;</button>
        <div className="fe-path">{curFolder === 'RecycleBin' ? 'Recycle Bin' : `This PC > ${curFolder.replace(/\//g, ' > ')}`}</div>
        <input className="input" data-act="search" placeholder="Search folder…" style={{ width: 140 }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <button className="btn" data-act="view" type="button" onClick={() => setViewMode((m) => (m === 'grid' ? 'list' : 'grid'))}>{viewMode === 'grid' ? 'List' : 'Grid'}</button>
      </div>
      <div className="fe-body">
        <aside className="fe-sidebar">
          {SIDEBAR_FOLDERS.map((f) => (
            <button
              key={f}
              className={`fe-nav${curFolder === f ? ' active' : ''}`}
              type="button"
              onClick={() => navigate(f)}
              onDragOver={(e) => { if (f !== 'Home') e.preventDefault(); }}
              onDrop={(e) => {
                e.preventDefault();
                if (f !== 'Home' && dragKey) moveItemTo(dragKey, f);
                setDragKey(null);
              }}
            >
              {f === 'RecycleBin' ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.6l1.8 2H19.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" fill="#facc15" /></svg>
              )}
              <span>{f === 'RecycleBin' ? 'Recycle Bin' : f}</span>
            </button>
          ))}
        </aside>
        <div className="fe-main">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }} className="fe-actions">
            {curFolder === 'RecycleBin' ? (
              <>
                <button className="btn btn-accent" data-act="restore" type="button" disabled={!selectedPath} onClick={handleRestore}>Restore</button>
                <button className="btn btn-danger" data-act="empty" type="button" disabled={(state.fs.recycleBin || []).length === 0} onClick={handleEmptyRecycleBin}>Empty Recycle Bin</button>
              </>
            ) : (
              <>
                <button className="btn" data-act="new-folder" type="button" onClick={handleNewFolder}>+ New Folder</button>
                <button className="btn" data-act="new-file" type="button" onClick={handleNewFile}>+ New File</button>
                <button className="btn" data-act="import-img" type="button" onClick={() => imgInputRef.current?.click()}>+ Open Image</button>
                <input ref={imgInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImportImage} />
                <button
                  className="btn"
                  type="button"
                  disabled={!selectedPath}
                  onClick={() => {
                    if (selectedPath && state.fs.files[selectedPath]) {
                      setRenameVal(state.fs.files[selectedPath].name);
                      setRenaming(true);
                    }
                  }}
                >
                  Rename
                </button>
                <div className="np-open-wrap" onClick={(e) => e.stopPropagation()}>
                  <button className="btn" type="button" disabled={!selectedPath} onClick={() => setMoveOpen((o) => !o)}>Move to ▾</button>
                  {moveOpen && selectedPath && (
                    <div className="np-open-menu">
                      {moveTargets.map((dest) => (
                        <button key={dest} className="np-open-item" type="button" onClick={() => moveItemTo(selectedPath, dest)}>
                          <span>{dest}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn btn-danger" data-act="delete" type="button" disabled={!selectedPath} onClick={handleDelete}>Delete</button>
              </>
            )}
          </div>

          {renaming && selectedPath && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <input
                className="input"
                type="text"
                autoFocus
                value={renameVal}
                onChange={(e) => setRenameVal(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSubmit(); if (e.key === 'Escape') setRenaming(false); }}
              />
              <button className="btn btn-accent" type="button" onClick={handleRenameSubmit}>Save</button>
              <button className="btn" type="button" onClick={() => setRenaming(false)}>Cancel</button>
            </div>
          )}

          <div className={viewMode === 'grid' ? 'fe-grid' : 'fe-list'}>
            {list.length === 0 ? (
              <div className="fe-empty">{curFolder === 'RecycleBin' ? 'Recycle Bin is empty.' : 'No items found in this folder.'}</div>
            ) : (
              list.map((x) => (
                <div
                  key={x.key}
                  className={`fe-item${selectedPath === x.key ? ' selected' : ''}`}
                  data-key={x.key}
                  draggable={curFolder !== 'RecycleBin'}
                  onDragStart={() => setDragKey(x.key)}
                  onDragOver={(e) => { if (x.file.type === 'folder') e.preventDefault(); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (x.file.type === 'folder' && dragKey && dragKey !== x.key) {
                      moveItemTo(dragKey, x.key);
                    }
                    setDragKey(null);
                  }}
                  onClick={() => setSelectedPath(x.key)}
                  onDoubleClick={() => handleDblClick(x.key, x.file)}
                >
                  {visual(x.file)}
                  <span>{x.file.name}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <div className="fe-inline-bar">
        <span className="fe-status">{list.length} item{list.length === 1 ? '' : 's'}</span>
        <span>{selectedPath ? state.fs.files[selectedPath]?.name || selectedPath.split('/').pop() : 'Drag items onto folders or use Move to ▾'}</span>
      </div>
    </div>
  );
}
