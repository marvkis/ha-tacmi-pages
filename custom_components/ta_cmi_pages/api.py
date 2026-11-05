"""HTTP client for the TA C.M.I. API pages."""

from __future__ import annotations

import asyncio

import aiohttp

from .const import REQUEST_TIMEOUT


class CmiError(Exception):
    """Base class for C.M.I. errors."""


class CmiAuthError(CmiError):
    """Credentials were rejected."""


class CmiConnectionError(CmiError):
    """The C.M.I. could not be reached or returned an error."""


class CmiClient:
    """Minimal client for the C.M.I. web interface."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        host: str,
        username: str,
        password: str,
    ) -> None:
        self._session = session
        # the C.M.I. web server is slow: requests of all pages go through one at a time
        self._lock = asyncio.Lock()
        self._base = f"http://{host}/"
        # the C.M.I. expects ISO-8859-1 encoded credentials
        # (aiohttp.BasicAuth is deprecated, so we build the header value ourselves)
        self._authorization = aiohttp.encode_basic_auth(username, password, encoding="latin1")

    async def _get(
        self,
        path: str,
        params: dict[str, str] | None = None,
        *,
        referer: bool = False,
    ) -> str:
        headers = {
            "Accept-Language": "en",  # we want the on/off states in english
            "Authorization": self._authorization,
        }
        if referer:
            headers["Referer"] = f"{self._base}schema.html"  # required by change.cgi
        try:
            async with (
                self._lock,
                asyncio.timeout(REQUEST_TIMEOUT),
                self._session.get(
                    f"{self._base}{path}",
                    params=params,
                    headers=headers,
                ) as response,
            ):
                if response.status == 401:
                    raise CmiAuthError("Invalid username or password")
                if response.status >= 400:
                    raise CmiConnectionError(f"HTTP {response.status} for {path}")
                raw = await response.read()
                # the C.M.I. sometimes doesn't return a valid encoding - it
                # then defaults to UTF-8 instead of ISO
                charset = response.charset or "utf-8"
        except (aiohttp.ClientError, TimeoutError) as err:
            raise CmiConnectionError(f"Error talking to the C.M.I.: {err}") from err
        try:
            return raw.decode(charset, errors="replace")
        except LookupError:
            return raw.decode("utf-8", errors="replace")

    async def async_test_connection(self) -> None:
        """Check host and credentials without needing a page (GET / is authenticated)."""
        await self._get("")

    async def async_get_page(self, page_id: int) -> str:
        """Fetch the API page."""
        return await self._get(f"schematic_files/{page_id}.cgi")

    async def async_get_changer_page(self, address: str) -> str:
        """Fetch the changerx2 form of an object."""
        return await self._get("INCLUDE/changerx2.cgi", {"sadrx2": address})

    async def async_change_value(self, address: str, value: str) -> None:
        """Send a new value for an object."""
        await self._get(
            "INCLUDE/change.cgi",
            {"changeadrx2": address, "changetox2": value},
            referer=True,
        )
