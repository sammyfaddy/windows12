/**
 * @os-core/vfs
 * Virtual filesystem tree: CRUD, rename, move, Recycle Bin, path resolution.
 * Persistence adapter is pluggable — localStorage in browser, Python backend JSON
 * when running under Tauri.
 */

export interface VFSFile {
  name: string;
  type: 'text' | 'folder' | 'pic';
  folder: string;
  content?: string;
  gradient?: string;
  dataUrl?: string;
}

export interface VFSSnapshot {
  folders: Record<string, string[]>;
  files: Record<string, VFSFile>;
  recycleBin: VFSFile[];
}

export interface PersistenceAdapter {
  load(): VFSSnapshot | null;
  save(snapshot: VFSSnapshot): void;
}

const DEFAULT_FOLDERS = ['Home', 'Desktop', 'Documents', 'Pictures', 'Downloads', 'RecycleBin'];

export function makeDefaultFS(): VFSSnapshot {
  return {
    folders: {
      Home: [],
      Desktop: ['README.txt'],
      Documents: ['roadmap.txt', 'notes.txt'],
      Pictures: ['Aurora-Bloom.pic', 'Sunset-Quartz.pic', 'Emerald-Mist.pic'],
      Downloads: ['welcome-guide.txt'],
      RecycleBin: [],
    },
    files: {
      'Desktop/README.txt': {
        name: 'README.txt',
        type: 'text',
        folder: 'Desktop',
        content: 'Welcome to Windows 12 Concept!\n\nThis is a self-contained browser-based OS concept simulation.\n',
      },
      'Documents/roadmap.txt': {
        name: 'roadmap.txt',
        type: 'text',
        folder: 'Documents',
        content: 'Windows 12 Concept Roadmap\n--------------------------\n',
      },
      'Documents/notes.txt': {
        name: 'notes.txt',
        type: 'text',
        folder: 'Documents',
        content: 'Quick Notes\n- Remember to try Night Light in Quick Settings.\n',
      },
      'Downloads/welcome-guide.txt': {
        name: 'welcome-guide.txt',
        type: 'text',
        folder: 'Downloads',
        content: 'Keyboard Shortcuts & Tips\n',
      },
      'Pictures/Aurora-Bloom.pic': {
        name: 'Aurora-Bloom.pic',
        type: 'pic',
        folder: 'Pictures',
        gradient: 'linear-gradient(135deg, #0ea5e9, #a855f7, #ec4899)',
      },
      'Pictures/Sunset-Quartz.pic': {
        name: 'Sunset-Quartz.pic',
        type: 'pic',
        folder: 'Pictures',
        gradient: 'linear-gradient(135deg, #fb923c, #f43f5e, #8b5cf6)',
      },
      'Pictures/Emerald-Mist.pic': {
        name: 'Emerald-Mist.pic',
        type: 'pic',
        folder: 'Pictures',
        gradient: 'linear-gradient(135deg, #10b981, #14b8a6, #06b6d4)',
      },
    },
    recycleBin: [],
  };
}

export class VFS {
  private folders: Record<string, string[]>;
  private files: Record<string, VFSFile>;
  private recycleBin: VFSFile[];

  constructor(adapter?: PersistenceAdapter) {
    const saved = adapter?.load();
    if (saved && saved.folders && saved.files) {
      this.folders = saved.folders;
      this.files = saved.files;
      this.recycleBin = saved.recycleBin;
    } else {
      const def = makeDefaultFS();
      this.folders = def.folders;
      this.files = def.files;
      this.recycleBin = def.recycleBin;
    }
    // Ensure default folders exist
    for (const f of DEFAULT_FOLDERS) {
      if (!this.folders[f]) this.folders[f] = [];
    }
  }

  get snapshot(): VFSSnapshot {
    return { folders: this.folders, files: this.files, recycleBin: this.recycleBin };
  }

  persist(adapter: PersistenceAdapter) {
    adapter.save(this.snapshot);
  }

  listFolder(folder: string): VFSFile[] {
    if (folder === 'Home') {
      const all: VFSFile[] = [];
      ['Desktop', 'Documents', 'Pictures', 'Downloads'].forEach((f) => {
        (this.folders[f] || []).forEach((name) => {
          const file = this.files[`${f}/${name}`];
          if (file) all.push(file);
        });
      });
      return all;
    }
    if (folder === 'RecycleBin') return this.recycleBin;
    return (this.folders[folder] || [])
      .map((name) => this.files[`${folder}/${name}`])
      .filter((f): f is VFSFile => !!f);
  }

  getFile(key: string): VFSFile | undefined {
    return this.files[key];
  }

  createFolder(target: string, name?: string): string {
    const n = name ?? this.uniqueFolderName(target, 'New Folder');
    if (!this.folders[target]) this.folders[target] = [];
    this.folders[target].push(n);
    this.files[`${target}/${n}`] = { name: n, type: 'folder', folder: target };
    return n;
  }

  createTextFile(target: string, name?: string, content = ''): string {
    const n = name ?? this.uniqueFileName(target, 'note', '.txt');
    if (!this.folders[target]) this.folders[target] = [];
    this.folders[target].push(n);
    this.files[`${target}/${n}`] = { name: n, type: 'text', folder: target, content };
    return n;
  }

  deleteItem(key: string): VFSFile | null {
    const file = this.files[key];
    if (!file) return null;
    delete this.files[key];
    const arr = this.folders[file.folder];
    if (arr) {
      const i = arr.indexOf(file.name);
      if (i !== -1) arr.splice(i, 1);
    }
    this.recycleBin.push(file);
    return file;
  }

  restoreFromBin(binIdx: number, dest?: string): VFSFile | null {
    const item = this.recycleBin[binIdx];
    if (!item) return null;
    this.recycleBin.splice(binIdx, 1);
    const target = (dest && this.folders[dest]) ? dest : (item.folder || 'Documents');
    if (!this.folders[target].includes(item.name)) this.folders[target].push(item.name);
    this.files[`${target}/${item.name}`] = item;
    return item;
  }

  emptyBin() {
    this.recycleBin = [];
  }

  renameItem(key: string, newName: string): boolean {
    const file = this.files[key];
    if (!file) return false;
    const oldKey = key;
    delete this.files[oldKey];
    const arr = this.folders[file.folder];
    if (arr) {
      const i = arr.indexOf(file.name);
      if (i !== -1) arr.splice(i, 1, newName);
    }
    file.name = newName;
    file.folder = file.folder; // unchanged
    this.files[`${file.folder}/${newName}`] = file;
    return true;
  }

  moveItem(key: string, destFolder: string): boolean {
    const file = this.files[key];
    if (!file) return false;
    if (!this.folders[destFolder]) return false;
    const oldKey = key;
    delete this.files[oldKey];
    const srcArr = this.folders[file.folder];
    if (srcArr) {
      const i = srcArr.indexOf(file.name);
      if (i !== -1) srcArr.splice(i, 1);
    }
    this.folders[destFolder].push(file.name);
    file.folder = destFolder;
    this.files[`${destFolder}/${file.name}`] = file;
    return true;
  }

  private uniqueFolderName(target: string, base: string): string {
    let n = 1;
    while (this.folders[target]?.includes(`${base} ${n}`)) n++;
    return `${base} ${n}`;
  }

  private uniqueFileName(target: string, base: string, ext: string): string {
    let n = 1;
    while (this.folders[target]?.includes(`${base}-${n}${ext}`)) n++;
    return `${base}-${n}${ext}`;
  }
}
