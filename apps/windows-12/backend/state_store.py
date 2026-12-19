"""Persistent JSON state store for Windows 12 Concept settings."""

from __future__ import annotations

import json
import os
import platform

APP_NAME = "Windows12Concept"


def _app_data_dir() -> str:
    if platform.system() == "Windows":
        base = os.environ.get("APPDATA") or os.path.expanduser("~")
        return os.path.join(base, APP_NAME)
    return os.path.expanduser(f"~/.{APP_NAME.lower()}")


class StateStore:
    def __init__(self):
        self.dir = _app_data_dir()
        os.makedirs(self.dir, exist_ok=True)
        self.path = os.path.join(self.dir, "state.json")
        self._default = {
            "pcName": "WIN12-DESKTOP",
            "displayName": "Concept User",
            "username": "concept-user",
            "avatar": "W",
            "avatarColor": "#60a5fa",
            "theme": "dark",
            "accentColor": "#60a5fa",
            "wallpaper": "wp-aurora",
            "glassBlur": 22,
            "dockPosition": "bottom",
            "windowedMode": False,
            "requireSignInOnWake": False,
            "allowRealHostPowerActions": False,
            "notifications": True,
            "clock24h": False,
            "showSeconds": False,
            "textScale": 100,
            "powerMode": "balanced",
            "powerHistory": [],
            "notificationList": [],
        }
        self._lock = __import__("threading").Lock()
        self._data = self._load()

    def _load(self) -> dict:
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                data = json.load(f)
            merged = dict(self._default)
            merged.update(data)
            return merged
        except Exception:
            return dict(self._default)

    def save(self):
        with self._lock:
            tmp = self.path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self._data, f, indent=2)
            os.replace(tmp, self.path)

    def get_settings(self) -> dict:
        return dict(self._data)

    def put_settings(self, patch: dict):
        with self._lock:
            self._data.update(patch)
            self.save()

    def rename_pc(self, name: str) -> dict:
        if not name or not isinstance(name, str):
            return {"ok": False, "message": "PC name required"}
        name = name.strip()
        if not name:
            return {"ok": False, "message": "PC name required"}
        if len(name) > 15:
            return {"ok": False, "message": "PC name must be 15 characters or fewer"}
        import re
        if not re.fullmatch(r"[A-Za-z0-9-]+", name):
            return {"ok": False, "message": "PC name can only contain letters, numbers, and hyphens"}
        with self._lock:
            self._data["pcName"] = name
            self.save()
        return {"ok": True, "message": f"PC renamed to {name}"}
