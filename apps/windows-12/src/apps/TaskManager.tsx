/**
 * Task Manager app — performance metrics + process list.
 * Open windows are tracked by the shell and exposed via window.__win12.
 */
import React, { useState, useEffect, useCallback } from 'react';

interface ProcRow {
  id: string;
  name: string;
  cpu: number;
  mem: number;
}

export function App() {
  const [activeTab, setActiveTab] = useState<'processes' | 'performance'>('processes');
  const [cpu, setCpu] = useState(0);
  const [ramUsed, setRamUsed] = useState(0);
  const [disk, setDisk] = useState(0);
  const [uptime, setUptime] = useState('00:00:00');
  const [cpuHistory, setCpuHistory] = useState<number[]>([]);
  const [ramHistory, setRamHistory] = useState<number[]>([]);

  useEffect(() => {
    const iv = setInterval(() => {
      const newCpu = Math.round(Math.random() * 30 + 10);
      const newRam = Math.round((Math.random() * 4 + 2) * 10) / 10;
      const newDisk = Math.round(Math.random() * 15 + 2);
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      setCpu(newCpu);
      setRamUsed(newRam);
      setDisk(newDisk);
      setUptime(`${h}:${m}:${s}`);
      setCpuHistory((h) => { const n = [...h, newCpu]; if (n.length > 20) n.shift(); return n; });
      setRamHistory((h) => { const n = [...h, Math.round((newRam / 16) * 100)]; if (n.length > 20) n.shift(); return n; });
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  const procs = useCallback<() => ProcRow[]>(() => {
    const shell = (window as any).__win12;
    // The shell doesn't expose process metrics directly; synthesize one row per open window
    const wins = (shell && shell.openWindows ? shell.openWindows : []) as Array<{ id: string; title: string }>;
    return wins.map((w, i) => ({
      id: w.id,
      name: w.title,
      cpu: Math.round(Math.random() * 5),
      mem: Math.round(12 + Math.random() * 45),
    }));
  }, []);

  const endTask = useCallback((id: string) => {
    const shell = (window as any).__win12;
    shell?.closeWindow?.(id);
  }, []);

  return (
    <div className="task-mgr-wrap">
      <div className="task-mgr-header">
        <h4>Task Manager</h4>
        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>More details</div>
      </div>
      <div className="task-mgr-tabs">
        <button className={`task-mgr-tab${activeTab === 'processes' ? ' active' : ''}`} type="button" onClick={() => setActiveTab('processes')}>Processes</button>
        <button className={`task-mgr-tab${activeTab === 'performance' ? ' active' : ''}`} type="button" onClick={() => setActiveTab('performance')}>Performance</button>
        <button className="task-mgr-tab" type="button">App history</button>
        <button className="task-mgr-tab" type="button">Startup</button>
      </div>
      <div className={`task-mgr-panel${activeTab === 'processes' ? ' active' : ''}`} id="tm-processes">
        <div style={{ overflowX: 'auto' }}>
          <table className="proc-table">
            <thead>
              <tr>
                <th style={{ width: '34%' }}>Name</th>
                <th style={{ width: '16%' }}>Status</th>
                <th style={{ width: '14%' }}>CPU</th>
                <th style={{ width: '16%' }}>Memory</th>
                <th style={{ width: '20%' }}>Actions</th>
              </tr>
            </thead>
            <tbody id="tm-proc-list">
              {procs().map((p) => (
                <tr key={p.id} className="proc-row">
                  <td className="proc-cell name">{p.name}</td>
                  <td className="proc-cell"><span style={{ color: 'var(--success)' }}>●</span> Running</td>
                  <td className="proc-cell cpu">{p.cpu}%</td>
                  <td className="proc-cell mem">{p.mem} MB</td>
                  <td className="proc-cell actions">
                    <button className="btn-endtask" type="button" onClick={(e) => { e.stopPropagation(); endTask(p.id); }}>End task</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className={`task-mgr-panel${activeTab === 'performance' ? ' active' : ''}`} id="tm-performance">
        <div className="perf-grid">
          <div className="metric-card">
            <div className="metric-label">CPU</div>
            <div className="metric-value">{cpu}%</div>
            <div className="metric-sub">Base speed: 2.40 GHz • Cores: 4</div>
            <div className="sparkline" id="tm-cpu-spark">
              {cpuHistory.map((v, i) => <div key={i} className="sparkline-bar" style={{ height: Math.max(4, (v / 100) * 26) }} />)}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Memory</div>
            <div className="metric-value">{ramUsed} / 16 GB</div>
            <div className="metric-sub">Available: {16 - ramUsed} GB</div>
            <div className="sparkline" id="tm-ram-spark">
              {ramHistory.map((v, i) => <div key={i} className="sparkline-bar" style={{ height: Math.max(4, (v / 100) * 26) }} />)}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Disk (C:)</div>
            <div className="metric-value">{disk}%</div>
            <div className="metric-sub">Virtual disk • Simulation</div>
            <div className="sparkline" id="tm-disk-spark">
              {[disk].map((v, i) => <div key={i} className="sparkline-bar" style={{ height: Math.max(4, (v / 100) * 26) }} />)}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Uptime</div>
            <div className="metric-value">{uptime}</div>
            <div className="metric-sub">Up since boot</div>
            <div className="sparkline" style={{ opacity: 0 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
