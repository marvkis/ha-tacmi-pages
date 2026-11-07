"""Registration of the sidebar panel."""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.util.hass_dict import HassKey

from ..const import DOMAIN

_LOGGER = logging.getLogger(__name__)

_PANEL_FILE = Path(__file__).parent / "frontend" / "ta-cmi-panel.js"
_PANEL_ELEMENT = "ta-cmi-panel"
_PANEL_PATH = "ta-cmi-pages"
_PANEL_ICON = "mdi:file-tree"
_PANEL_TITLES = {"de": "TA C.M.I. Seiten"}
_DEFAULT_PANEL_TITLE = "TA C.M.I. Pages"

_REGISTERED: HassKey[bool] = HassKey(f"{DOMAIN}_panel_registered")
# routes cannot be removed from aiohttp, so this one stays until Home Assistant restarts
_STATIC_URL: HassKey[str] = HassKey(f"{DOMAIN}_panel_url")


def _read_panel_hash() -> str | None:
    if not _PANEL_FILE.is_file():
        return None
    return hashlib.sha256(_PANEL_FILE.read_bytes()).hexdigest()[:8]


async def async_register_panel(hass: HomeAssistant) -> None:
    """Register the panel once, no matter how many C.M.I.s are configured."""
    if hass.data.get(_REGISTERED):
        return
    if "frontend" not in hass.config.components:
        _LOGGER.debug("The frontend is not loaded, skipping the panel")
        return
    # set before the first await: entries are set up concurrently
    hass.data[_REGISTERED] = True

    url = hass.data.get(_STATIC_URL)
    if url is None:
        file_hash = await hass.async_add_executor_job(_read_panel_hash)
        if file_hash is None:
            _LOGGER.warning("Panel file %s is missing, skipping the panel", _PANEL_FILE)
            hass.data.pop(_REGISTERED)
            return
        # the hash makes browsers load a new version after an update
        url = f"/{DOMAIN}/{_PANEL_ELEMENT}-{file_hash}.js"
        await hass.http.async_register_static_paths(
            [StaticPathConfig(url, str(_PANEL_FILE), cache_headers=True)]
        )
        hass.data[_STATIC_URL] = url

    await panel_custom.async_register_panel(
        hass,
        webcomponent_name=_PANEL_ELEMENT,
        frontend_url_path=_PANEL_PATH,
        sidebar_title=_PANEL_TITLES.get(hass.config.language, _DEFAULT_PANEL_TITLE),
        sidebar_icon=_PANEL_ICON,
        module_url=url,
        require_admin=True,
    )


@callback
def async_unregister_panel(hass: HomeAssistant) -> None:
    """Remove the panel from the sidebar."""
    if hass.data.pop(_REGISTERED, False):
        frontend.async_remove_panel(hass, _PANEL_PATH)
