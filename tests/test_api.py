"""Tests for the C.M.I. HTTP client that need no Home Assistant instance."""

from __future__ import annotations

import asyncio

from custom_components.ta_cmi_pages.cmi.api import CmiClient


class _Response:
    status = 200
    charset = "utf-8"

    async def read(self) -> bytes:
        return b"ok"


class _Request:
    def __init__(self, session: _Session) -> None:
        self._session = session

    async def __aenter__(self) -> _Response:
        self._session.running += 1
        self._session.max_running = max(self._session.max_running, self._session.running)
        await asyncio.sleep(0.01)
        return _Response()

    async def __aexit__(self, *exc: object) -> None:
        self._session.running -= 1


class _Session:
    """Stand-in for the aiohttp session that records concurrent requests."""

    def __init__(self) -> None:
        self.running = 0
        self.max_running = 0

    def get(self, *args: object, **kwargs: object) -> _Request:
        return _Request(self)


async def test_requests_to_one_cmi_are_serialised() -> None:
    session = _Session()
    client = CmiClient(session, "cmi.local", "user", "secret")  # type: ignore[arg-type]

    await asyncio.gather(*(client.async_get_page(page_id) for page_id in range(1, 6)))

    assert session.max_running == 1
