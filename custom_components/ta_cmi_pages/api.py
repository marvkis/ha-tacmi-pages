"""HTTP client for the TA C.M.I. API pages."""

from __future__ import annotations

import asyncio
import secrets

import aiohttp

from .const import REQUEST_TIMEOUT, SCHEMATIC_DIRECTORY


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
        cookie: str | None = None,
        secret: bool = False,
    ) -> str:
        return await self._request(path, params, referer=referer, cookie=cookie, secret=secret)

    async def _request(
        self,
        path: str,
        params: dict[str, str] | None = None,
        *,
        referer: bool = False,
        cookie: str | None = None,
        secret: bool = False,
        upload: tuple[bytes, str] | None = None,
    ) -> str:
        """Send a request; ``secret`` keeps the URL out of errors as it holds a password."""
        headers = {
            "Accept-Language": "en",  # we want the on/off states in english
            "Authorization": self._authorization,
        }
        if referer:
            headers["Referer"] = f"{self._base}schema.html"  # required by change.cgi
        if cookie:
            headers["Cookie"] = cookie
        if upload is not None:
            headers["Content-Type"] = upload[1]
        url = f"{self._base}{path}"
        try:
            async with (
                self._lock,
                asyncio.timeout(REQUEST_TIMEOUT),
                (
                    self._session.post(url, data=upload[0], headers=headers)
                    if upload is not None
                    else self._session.get(url, params=params, headers=headers)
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
            if secret:
                raise CmiConnectionError("Error talking to the C.M.I.") from None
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

    async def async_get_nodes(self) -> str:
        """Fetch the list of devices on the CAN bus."""
        return await self._get("INCLUDE/datenv-nodes.cgi")

    async def async_get_node_tile(self, node: int) -> str:
        """Fetch the tile of a device, which links to its menu if it has an x2 menu."""
        return await self._get("can_knoten.cgi", {"node": str(node)})

    async def async_get_menu_page(self, code: str, *, cookie: str | None = None) -> str:
        """Fetch a page of the device menu."""
        return await self._get("INCLUDE/devpagex.cgi", {"pagex2": code}, cookie=cookie)

    async def async_login(self, node: int, level: int, password: str) -> str:
        """Log in to the menu of a device, return the raw answer of the C.M.I."""
        return await self._get(
            "INCLUDE/devpagexUser.cgi",
            {"changeuserx2": f"{node:02x}{level:02x}57ff{password}"},
            secret=True,
        )

    async def async_list_schematic_files(self) -> str:
        """Fetch the listing of the directory that holds the API pages."""
        return await self._get("status_ssd.cgi", {"dir": f"SD/{SCHEMATIC_DIRECTORY}/"})

    async def async_upload_page(self, page_id: int, source: bytes) -> None:
        """Upload the source of an API page; an existing page is overwritten without asking."""
        # aiohttp.FormData streams its parts, on which the web server of the C.M.I. hangs until
        # the timeout. It handles a complete body with a Content-Length.
        boundary = secrets.token_hex(16)
        body = (
            f'--{boundary}\r\nContent-Disposition: form-data; name="file"; '
            f'filename="{page_id}.CGI"\r\nContent-Type: application/octet-stream\r\n\r\n'
        ).encode()
        body += source + f"\r\n--{boundary}--\r\n".encode()
        # The answer is the status of the last transfer of any kind, e.g. a warning about function
        # data loaded earlier, so it tells nothing about this upload: read the page back instead.
        await self._request(
            "INCLUDE/get.cgi", upload=(body, f"multipart/form-data; boundary={boundary}")
        )

    async def async_delete_page(self, page_id: int) -> None:
        """Delete the source of an API page from the SD card."""
        await self._get("INCLUDE/get.cgi", {"ddel": f"M0:\\{SCHEMATIC_DIRECTORY}\\{page_id}.CGI"})
