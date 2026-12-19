"""Power actions: simulated by default, opt-in real host actions."""

from __future__ import annotations

import platform
import shlex
import subprocess
import time

from state_store import StateStore


class Power:
    def __init__(self, store: StateStore):
        self.store = store
        self._history: list[dict] = []

    def history(self) -> list[dict]:
        return list(self._history)

    def _log(self, action: str, mode: str):
        self._history.insert(0, {"action": action, "mode": mode, "at": time.time()})
        if len(self._history) > 50:
            self._history = self._history[:50]

    def action(self, action: str | None, confirm: bool = False) -> dict:
        settings = self.store.get_settings()
        real = bool(settings.get("allowRealHostPowerActions")) and confirm
        mode = "real" if real else "simulated"
        self._log(action, mode)

        if not real:
            return {"mode": "simulated", "executed": False}

        if platform.system() != "Windows":
            return {"mode": "real", "executed": False, "error": "host is not Windows"}

        commands = {
            "lock": ["rundll32.exe", "user32.dll,LockWorkStation"],
            "signout": ["shutdown", "/l"],
            "shutdown": ["shutdown", "/s", "/t", "0"],
            "restart": ["shutdown", "/r", "/t", "0"],
            "hibernate": ["shutdown", "/h"],
            "sleep": [
                "powershell", "-NoProfile", "-Command",
                "Add-Type -AssemblyName System.Windows.Forms; "
                "[System.Windows.Forms.Application]::SetSuspendState('Sleep', $false, $false)",
            ],
        }
        cmd = commands.get(action)
        if not cmd:
            return {"mode": "real", "executed": False, "error": f"unknown action: {action}"}
        try:
            subprocess.run(cmd, check=False, capture_output=True)
            return {"mode": "real", "executed": True}
        except Exception as exc:  # pragma: no cover - safety net
            return {"mode": "real", "executed": False, "error": str(exc)}
