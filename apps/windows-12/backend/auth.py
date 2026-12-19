"""Authentication: password hashing, verify, PIN."""

from __future__ import annotations

import hashlib
import hmac
import os
import time

from state_store import StateStore


class Auth:
    def __init__(self, store: StateStore):
        self.store = store
        self._fail_count = 0
        self._lockout_until = 0.0

    def status(self) -> dict:
        data = self.store.get_settings()
        # auth state lives in the store under nested keys if present
        auth_state = self.store._data.get("_auth", {})
        return {
            "passwordConfigured": bool(auth_state.get("passwordHash")),
            "displayName": data.get("displayName", "Concept User"),
            "hint": auth_state.get("passwordHint"),
        }

    def set_password(self, password: str | None) -> dict:
        if not password:
            return {"ok": False, "error": "Password required"}
        salt = os.urandom(16)
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
        auth_state = self.store._data.setdefault("_auth", {})
        auth_state["passwordHash"] = dk.hex()
        auth_state["passwordSalt"] = salt.hex()
        self.store.save()
        return {"ok": True}

    def verify(self, password: str) -> dict:
        now = time.time()
        if self._lockout_until and now < self._lockout_until:
            return {"ok": False, "error": "Too many attempts. Try again later."}
        auth_state = self.store._data.get("_auth", {})
        stored_hash = auth_state.get("passwordHash")
        stored_salt = auth_state.get("passwordSalt")
        if not stored_hash or not stored_salt:
            # No password set — allow entry
            self._fail_count = 0
            self._lockout_until = 0.0
            return {"ok": True}
        try:
            salt = bytes.fromhex(stored_salt)
        except Exception:
            return {"ok": False, "error": "Verification error"}
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100000)
        ok = hmac.compare_digest(dk.hex(), stored_hash)
        if ok:
            self._fail_count = 0
            self._lockout_until = 0.0
            return {"ok": True}
        self._fail_count += 1
        if self._fail_count >= 5:
            self._lockout_until = now + 60
        return {"ok": False, "error": "Incorrect password"}
