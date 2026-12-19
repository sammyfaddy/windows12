/**
 * Paint / Sketch app — draw and save PNGs directly to Pictures/ in VFS
 */
import React, { useRef, useState, useEffect } from 'react';
import { useOS } from '../store';

const COLORS = ['#0f172a', '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#ffffff'];

export function App() {
  const { state, dispatch } = useOS();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#3b82f6');
  const [size, setSize] = useState(5);
  const [eraser, setEraser] = useState(false);
  const drawingRef = useRef(false);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    c.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const ctx = c.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = eraser ? '#ffffff' : color;
    ctx.lineWidth = size;
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  const saveToPictures = () => {
    const c = canvasRef.current;
    if (!c) return;
    const dataUrl = c.toDataURL('image/png');
    let n = 1;
    while ((state.fs.folders.Pictures || []).includes(`Sketch-${n}.png`)) n++;
    const name = `Sketch-${n}.png`;
    const nextFolders = {
      ...state.fs.folders,
      Pictures: [...(state.fs.folders.Pictures || []), name],
    };
    const nextFiles = {
      ...state.fs.files,
      [`Pictures/${name}`]: { name, type: 'pic' as const, folder: 'Pictures', dataUrl },
    };
    dispatch({ type: 'SET_FS', payload: { ...state.fs, folders: nextFolders, files: nextFiles } });
    (window as any).__win12?.showToast?.('Paint', `Saved ${name} to Pictures`);
  };

  return (
    <div className="paint-wrap">
      <div className="paint-toolbar">
        <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setColor(c); setEraser(false); }}
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                border: !eraser && color === c ? '2px solid var(--accent)' : '1px solid var(--glass-border-strong)',
                background: c,
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
        <button className={`btn${eraser ? ' btn-accent' : ''}`} type="button" onClick={() => setEraser((v) => !v)}>Eraser</button>
        <input type="range" min="2" max="28" value={size} onChange={(e) => setSize(parseInt(e.target.value, 10))} style={{ width: 80 }} />
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{size}px</span>
        <button className="btn" type="button" onClick={clearCanvas}>Clear</button>
        <button className="btn btn-accent" type="button" style={{ marginLeft: 'auto' }} onClick={saveToPictures}>Save to Pictures</button>
      </div>
      <div className="paint-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="paint-canvas"
          width={640}
          height={380}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
        />
      </div>
    </div>
  );
}
