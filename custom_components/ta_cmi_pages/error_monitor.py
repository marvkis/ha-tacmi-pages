"""The error marks of bus inputs, which only the list pages of the device menu show.

An API page has no such mark, it delivers a substitute, start or last value like a reading. Menu
pages are slow, so only the lists are read that a page needs, and not at all if none does.
"""

from __future__ import annotations

import logging
from collections.abc import Callable, Iterable
from datetime import datetime, timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval

from .cmi.addressing import (
    OBJECT_CLASSES,
    ON_ERROR_STATUS,
    ON_ERROR_UNAVAILABLE,
    PageObject,
    menu_code,
)
from .cmi.api import CmiClient, CmiError
from .cmi.menu import is_login_page, parse_list_page
from .const import ERROR_MONITOR_SECONDS

_LOGGER = logging.getLogger(__name__)

_READ_MODES = (ON_ERROR_UNAVAILABLE, ON_ERROR_STATUS)


class ErrorMonitor:
    """Knows which bus inputs of one C.M.I. the controller reports an error for."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        client: CmiClient,
        objects: Iterable[PageObject],
    ) -> None:
        self._hass = hass
        self._entry = entry
        self._client = client
        self._lists = sorted(
            {(obj.node, obj.object_class) for obj in objects if obj.error_mode in _READ_MODES}
        )
        self._errors: dict[tuple[int, str], set[int]] = {}
        self._failed: set[tuple[int, str]] = set()
        self._listeners: list[Callable[[], None]] = []
        self._reading = False

    @callback
    def async_add_listener(self, listener: Callable[[], None]) -> None:
        """Call this after each reading."""
        self._listeners.append(listener)

    @callback
    def async_start(self) -> None:
        """Read the lists now and regularly, if a page needs them."""
        if not self._lists:
            return
        self._entry.async_on_unload(
            async_track_time_interval(
                self._hass,
                self._async_tick,
                timedelta(seconds=ERROR_MONITOR_SECONDS),
                cancel_on_shutdown=True,
            )
        )
        self._entry.async_create_background_task(
            self._hass, self.async_read(), "ta_cmi_pages error marks"
        )

    async def _async_tick(self, now: datetime) -> None:
        await self.async_read()

    async def async_read(self) -> None:
        """Read the lists one after the other; one that fails keeps its last known state."""
        if self._reading:
            return
        self._reading = True
        try:
            for node, class_key in self._lists:
                await self._async_read_list(node, class_key)
        finally:
            self._reading = False
        for listener in self._listeners:
            listener()

    async def _async_read_list(self, node: int, class_key: str) -> None:
        key = (node, class_key)
        code = menu_code(node, OBJECT_CLASSES[class_key].menu)
        try:
            html = await self._client.async_get_menu_page(code)
        except CmiError as err:
            _LOGGER.debug("Could not read the error marks of %s: %s", code, err)
            self._failed.add(key)
            return
        if is_login_page(html):
            _LOGGER.debug("The list %s needs a login", code)
            self._failed.add(key)
            return
        self._failed.discard(key)
        self._errors[key] = {
            row.number for row in parse_list_page(html) if row.has_error and row.number is not None
        }

    def has_error(self, obj: PageObject) -> bool:
        """Return whether an error is known, by the last reading that worked."""
        known = self._errors.get((obj.node, obj.object_class))
        return known is not None and obj.instance in known

    def is_current(self, obj: PageObject) -> bool:
        """Return whether the last reading of the list of this object worked."""
        key = (obj.node, obj.object_class)
        return key in self._errors and key not in self._failed
