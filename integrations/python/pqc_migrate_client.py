"""Minimal Python client for the PQC Migrate HTTP API (stdlib only)."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any, Optional


class PqcMigrateError(RuntimeError):
    pass


class PqcMigrateClient:
    def __init__(self, base_url: str) -> None:
        self.base_url = base_url.rstrip("/")

    def _request(self, method: str, path: str, payload: Optional[dict] = None) -> Any:
        if not path.startswith("/"):
            raise PqcMigrateError("path must be absolute (start with /)")
        if not self.base_url.startswith(("http://", "https://")):
            raise PqcMigrateError("base_url must be http(s)")
        data = None if payload is None else json.dumps(payload).encode("utf-8")
        # URL is built only from validated base_url + absolute API path (no file://).
        url = f"{self.base_url}{path}"
        req = urllib.request.Request(
            url,
            data=data,
            method=method,
            headers={"Content-Type": "application/json"},
        )
        try:
            # nosemgrep: python.lang.security.audit.dynamic-urllib-use-detected.dynamic-urllib-use-detected
            with urllib.request.urlopen(req) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8")
            try:
                parsed = json.loads(body)
                raise PqcMigrateError(parsed.get("error") or body) from exc
            except json.JSONDecodeError as err:
                raise PqcMigrateError(body or str(exc)) from err

    def status(self) -> Any:
        return self._request("GET", "/api/status")

    def encrypt(self, plaintext: str, phase: Optional[str] = None) -> Any:
        payload: dict[str, Any] = {"plaintext": plaintext}
        if phase:
            payload["phase"] = phase
        return self._request("POST", "/api/encrypt", payload)

    def decrypt(self, envelope: Any, prefer: str = "auto") -> Any:
        return self._request(
            "POST",
            "/api/decrypt",
            {"envelope": envelope, "prefer": prefer},
        )

    def report(self, path: str = "examples/sample-estate") -> Any:
        return self._request("POST", "/api/report", {"path": path})
