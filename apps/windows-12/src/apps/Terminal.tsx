/**
 * Terminal app
 */
import React, { useRef, useEffect, useCallback, useState } from 'react';

const HELP = 'Commands: help, clear/cls, date, time, whoami, ver, pwd, ls/dir, cd <folder>, cat/type <file>, mkdir <name>, touch <name>, rm <name>, echo <text>, theme dark|light, open <app>, calc <expr>, neofetch, history';

export function App() {
  const outRef = useRef<HTMLDivElement>(null);
  const inpRef = useRef<HTMLInputElement>(null);
  const [cwd, setCwd] = useState('Documents');

  const defaultFS: Record<string, any> = {
    'Desktop/README.txt': { name: 'README.txt', type: 'text', folder: 'Desktop', content: 'Welcome to Windows 12 Terminal!\n' },
    'Documents/roadmap.txt': { name: 'roadmap.txt', type: 'text', folder: 'Documents', content: 'Roadmap\n' },
    'Documents/notes.txt': { name: 'notes.txt', type: 'text', folder: 'Documents', content: 'Notes\n' },
    'Downloads/welcome-guide.txt': { name: 'welcome-guide.txt', type: 'text', folder: 'Downloads', content: 'Guide\n' },
  };
  const [files, setFiles] = useState(defaultFS);
  const [folders, setFolders] = useState<Record<string, string[]>>({
    Home: [], Desktop: ['README.txt'], Documents: ['roadmap.txt', 'notes.txt'], Pictures: [], Downloads: ['welcome-guide.txt'], RecycleBin: [],
  });

  const print = useCallback((text: string, cls = '') => {
    const div = document.createElement('div');
    div.className = `term-line${cls ? ' ' + cls : ''}`;
    div.textContent = text;
    outRef.current?.appendChild(div);
    outRef.current!.scrollTop = outRef.current!.scrollHeight;
  }, []);

  const updatePrompt = useCallback(() => {
    // prompt span updated inline
  }, []);

  const run = useCallback((raw: string) => {
    const line = raw.trim();
    const promptEl = document.querySelector('.term-prompt-color') as HTMLElement;
    if (promptEl) print(`${promptEl.textContent} ${raw}`, 'term-prompt-color');
    else print(`> ${raw}`, 'term-prompt-color');
    if (!line) return;

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = line.slice(parts[0].length).trim();

    switch (cmd) {
      case 'help':
        print(HELP);
        break;
      case 'clear': case 'cls':
        outRef.current!.innerHTML = '';
        break;
      case 'date':
        print(new Date().toDateString());
        break;
      case 'time':
        print(new Date().toLocaleTimeString());
        break;
      case 'whoami':
        print('win12\\concept-user');
        break;
      case 'ver':
        print('Windows 12 Concept OS — Build 2600.glass');
        break;
      case 'pwd':
        print(`C:\\Win12\\${cwd}`);
        break;
      case 'ls': case 'dir': {
        const items = folders[cwd] || [];
        print(items.length ? items.join('   ') : '(empty folder)');
        break;
      }
      case 'cd': {
        if (!arg) { print(`C:\\Win12\\${cwd}`); break; }
        const match = Object.keys(folders).find((f) => f.toLowerCase() === arg.toLowerCase());
        if (match) { setCwd(match); }
        else print(`Folder not found: ${arg}`, 'term-err');
        break;
      }
      case 'cat': case 'type': {
        const f = files[`${cwd}/${arg}`];
        if (f && f.type === 'text') print(f.content || '');
        else print(`File not found: ${arg}`, 'term-err');
        break;
      }
      case 'mkdir': {
        if (!arg) { print('Usage: mkdir <name>', 'term-err'); break; }
        if (!folders[cwd].includes(arg)) {
          setFolders((prev: any) => { prev[cwd].push(arg); return { ...prev }; });
          setFiles((prev: any) => ({ ...prev, [`${cwd}/${arg}`]: { name: arg, type: 'folder', folder: cwd } }));
          print(`Created folder ${arg}`, 'term-ok');
        }
        break;
      }
      case 'touch': {
        if (!arg) { print('Usage: touch <name>', 'term-err'); break; }
        if (!folders[cwd].includes(arg)) {
          setFolders((prev: any) => { prev[cwd].push(arg); return { ...prev }; });
          setFiles((prev: any) => ({ ...prev, [`${cwd}/${arg}`]: { name: arg, type: 'text', folder: cwd, content: '' } }));
          print(`Created file ${arg}`, 'term-ok');
        }
        break;
      }
      case 'rm': {
        const key = `${cwd}/${arg}`;
        const f = files[key];
        if (!f) { print(`Item not found: ${arg}`, 'term-err'); break; }
        setFiles((prev: any) => { delete prev[key]; return { ...prev }; });
        setFolders((prev: any) => { prev[cwd] = prev[cwd].filter((n: string) => n !== arg); return { ...prev }; });
        print(`Moved ${arg} to Recycle Bin`, 'term-ok');
        break;
      }
      case 'echo':
        print(arg);
        break;
      case 'theme':
        if (arg === 'dark' || arg === 'light') {
          document.body.classList.toggle('theme-light', arg === 'light');
          print(`Theme switched to ${arg}`, 'term-ok');
        } else print('Usage: theme dark|light', 'term-err');
        break;
      case 'open': {
        const map: Record<string, string> = { explorer: 'explorer', notepad: 'notepad', calculator: 'calculator', calc: 'calculator', terminal: 'terminal', settings: 'settings' };
        if (map[arg.toLowerCase()]) {
          (window as any).__win12?.launchApp(map[arg.toLowerCase()]);
          print(`Launched ${arg}`, 'term-ok');
        } else print('Available apps: explorer, notepad, calculator, terminal, settings', 'term-err');
        break;
      }
      case 'calc': {
        try {
          const cleaned = arg.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
          const res = new Function('return ' + cleaned)();
          print(String(res), 'term-ok');
        } catch { print('Error', 'term-err'); }
        break;
      }
      case 'neofetch':
        print('  +----+----+   OS: Windows 12 Concept');
        print('  |    |    |   Theme: Glass');
        print('  +----+----+   Resolution: ' + window.innerWidth + 'x' + window.innerHeight);
        print('  |    |    |   Shell: React + Tauri v2');
        break;
      case 'history':
        print('(command history not persisted in browser mode)');
        break;
      default:
        print(`'${cmd}' is not recognized. Type "help".`, 'term-err');
    }
  }, [cwd, folders, files]);

  useEffect(() => {
    print('Windows 12 Concept Terminal [Version 12.0.2600]');
    print('Type "help" for available commands.\n');
    setTimeout(() => inpRef.current?.focus(), 30);
  }, []);

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      const val = inpRef.current?.value || '';
      inpRef.current!.value = '';
      run(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
    }
  }, [run]);

  return (
    <div className="term-wrap">
      <div className="term-output" ref={outRef} />
      <div className="term-input-row">
        <span className="term-prompt-color">C:\\Win12\\{cwd} {'>'}</span>
        <input
          className="term-input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          ref={inpRef}
          onKeyDown={handleKey}
        />
      </div>
    </div>
  );
}
