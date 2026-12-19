"""Virtual filesystem persistence for Windows 12 Concept."""

from __future__ import annotations

import json
import os

from state_store import StateStore


class VFSStore:
    def __init__(self, store: StateStore):
        self.store = store
        self.vfs_path = os.path.join(store.dir, "vfs.json")
        self._default = {
            "folders": {
                "Home": [],
                "Desktop": ["README.txt"],
                "Documents": ["roadmap.txt", "notes.txt"],
                "Pictures": ["Aurora-Bloom.pic", "Sunset-Quartz.pic", "Emerald-Mist.pic"],
                "Downloads": ["welcome-guide.txt"],
                "RecycleBin": [],
            },
            "files": {},
            "recycleBin": [],
        }

    def get(self) -> dict:
        try:
            with open(self.vfs_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            # merge defaults for missing keys
            merged = json.loads(json.dumps(self._default))
            merged.update(data)
            return merged
        except Exception:
            return json.loads(json.dumps(self._default))

    def put(self, data: dict):
        os.makedirs(self.store.dir, exist_ok=True)
        tmp = self.vfs_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        os.replace(tmp, self.vfs_path)
