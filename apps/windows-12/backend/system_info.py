"""System info & metrics using only the Python standard library."""

from __future__ import annotations

import os
import platform
import shutil
import sys
import time

START_TIME = time.time()


class SystemInfo:
    def health(self) -> dict:
        return {
            "status": "ok",
            "version": "1.0.0",
            "uptime": round(time.time() - START_TIME, 2),
            "mode": "stdlib",
            "host": platform.system(),
        }

    def info(self) -> dict:
        try:
            total, used, free = shutil.disk_usage("/")
        except Exception:
            total = used = free = 0
        ram_total_gb = round(total / (1024 ** 3), 1)
        ram_used_gb = round(used / (1024 ** 3), 1)
        ram_free_gb = round(free / (1024 ** 3), 1)
        return {
            "hostname": platform.node() or "win12-desktop",
            "os": platform.system(),
            "osVersion": platform.version() or platform.release(),
            "cpuModel": platform.processor() or "Concept CPU",
            "cpuCores": os.cpu_count() or 4,
            "cpuUsage": 0,
            "ramTotal": ram_total_gb,
            "ramUsed": ram_used_gb,
            "ramFree": ram_free_gb,
            "diskTotal": round(total / (1024 ** 3), 1),
            "diskUsed": round(used / (1024 ** 3), 1),
            "diskFree": round(free / (1024 ** 3), 1),
            "arch": platform.machine() or "x64",
            "pythonVersion": sys.version.split()[0],
            "uptime": round(time.time() - START_TIME, 2),
        }

    def metrics(self) -> dict:
        try:
            total, used, free = shutil.disk_usage("/")
        except Exception:
            total = used = free = 0
        return {
            "cpu": 0,
            "ramUsed": round(used / (1024 ** 3), 1),
            "ramTotal": round(total / (1024 ** 3), 1),
            "disk": 0,
            "uptime": round(time.time() - START_TIME, 2),
        }
