"""Test configuration: a local C.M.I. test instance if configured, else local fake data.

``test_config.local.json`` in the project root (git-ignored, see
``test_config.example.json``) describes a real test C.M.I. If it exists it is
used; otherwise the defaults of the fake C.M.I. in ``../ha-dev`` apply.
"""

from __future__ import annotations

import json
import pathlib
from typing import Any

LOCAL_FILE = pathlib.Path(__file__).resolve().parent.parent / "test_config.local.json"

FAKE_DEFAULTS: dict[str, Any] = {
    "host": "127.0.0.1:8099",
    "username": "user",
    "password": "secret",
    "page_id": 4,
}


def has_local_config() -> bool:
    """Return True if a local test instance is configured."""
    return LOCAL_FILE.is_file()


def load() -> dict[str, Any]:
    """Return host/username/password/page_id of the C.M.I. to test against."""
    if not has_local_config():
        return dict(FAKE_DEFAULTS)
    data = json.loads(LOCAL_FILE.read_text(encoding="utf-8"))
    missing = set(FAKE_DEFAULTS) - set(data)
    if missing:
        raise ValueError(f"{LOCAL_FILE.name} is missing keys: {sorted(missing)}")
    return {**FAKE_DEFAULTS, **data}
