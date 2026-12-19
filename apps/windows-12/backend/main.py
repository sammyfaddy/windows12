"""Windows 12 Concept Python Backend

stdlib-only HTTP server (ThreadingHTTPServer) bound to 127.0.0.1.
Exposes /api/health, /api/system/info, /api/system/metrics,
/api/settings, /api/auth/*, /api/vfs, /api/power/*.
"""

from __future__ import annotations

import json
import os
import platform
import shutil
import sys
import threading
import time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

from state_store import StateStore
from auth import Auth
from power import Power
from vfs_store import VFSStore
from system_info import SystemInfo

HOST = "127.0.0.1"
PORT = 4211

START_TIME = time.time()


class BackendHandler(BaseHTTPRequestHandler):
    """Request handler with CORS restricted to local origins."""

    store: StateStore
    auth: Auth
    power: Power
    vfs: VFSStore
    system: SystemInfo

    def log_message(self, format, *args):
        # Suppress default stderr logging to keep console quiet
        return

    def _send_json(self, status: int, payload: dict | list | str):
        body = payload if isinstance(payload, str) else json.dumps(payload)
        data = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Access-Control-Allow-Origin", "http://localhost:1420")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(data)

    def _read_body(self) -> dict:
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            return json.loads(raw.decode("utf-8")) if raw else {}
        except Exception:
            return {}

    def do_OPTIONS(self):
        self._send_json(204, "")

    def do_GET(self):
        path = self.path.split("?")[0]
        try:
            if path == "/api/health":
                self._send_json(200, self.system.health())
            elif path == "/api/system/info":
                self._send_json(200, self.system.info())
            elif path == "/api/system/metrics":
                self._send_json(200, self.system.metrics())
            elif path == "/api/settings":
                self._send_json(200, self.store.get_settings())
            elif path == "/api/auth/status":
                self._send_json(200, self.auth.status())
            elif path == "/api/vfs":
                self._send_json(200, self.vfs.get())
            elif path == "/api/power/history":
                self._send_json(200, self.power.history())
            else:
                self._send_json(404, {"error": "not found"})
        except Exception as exc:  # pragma: no cover - safety net
            self._send_json(500, {"error": str(exc)})

    def do_POST(self):
        path = self.path.split("?")[0]
        body = self._read_body()
        try:
            if path == "/api/auth/set-password":
                self._send_json(200, self.auth.set_password(body.get("password")))
            elif path == "/api/auth/verify":
                self._send_json(200, self.auth.verify(body.get("password", "")))
            elif path == "/api/system/rename-pc":
                self._send_json(200, self.store.rename_pc(body.get("name", "")))
            elif path == "/api/power/action":
                result = self.power.action(body.get("action"), body.get("confirm", False))
                self._send_json(200, result)
            else:
                self._send_json(404, {"error": "not found"})
        except Exception as exc:  # pragma: no cover - safety net
            self._send_json(500, {"error": str(exc)})

    def do_PUT(self):
        path = self.path.split("?")[0]
        body = self._read_body()
        try:
            if path == "/api/settings":
                self.store.put_settings(body)
                self._send_json(200, {"ok": True})
            elif path == "/api/vfs":
                self.vfs.put(body)
                self._send_json(200, {"ok": True})
            else:
                self._send_json(404, {"error": "not found"})
        except Exception as exc:  # pragma: no cover - safety net
            self._send_json(500, {"error": str(exc)})


def run():
    store = StateStore()
    handler = BackendHandler
    handler.store = store
    handler.auth = Auth(store)
    handler.power = Power(store)
    handler.vfs = VFSStore(store)
    handler.system = SystemInfo()

    server = ThreadingHTTPServer((HOST, PORT), handler)
    print(f"[win12] Python backend listening on http://{HOST}:{PORT}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        print("[win12] Python backend stopped", flush=True)


if __name__ == "__main__":
    run()
