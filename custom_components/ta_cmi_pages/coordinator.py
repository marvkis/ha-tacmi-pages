"""Data update coordinator for the TA C.M.I. API page.

Cyclic polling and parsing of the API pages
"""

from __future__ import annotations

import asyncio
import logging
import time
from dataclasses import dataclass, field, replace
from datetime import timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigSubentry
from homeassistant.const import CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, HomeAssistantError
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .cmi.addressing import SUBSTITUTE_SUFFIX, PageObject
from .cmi.api import CmiAuthError, CmiClient, CmiConnectionError
from .cmi.parser import (
    ChangerX2,
    CmiEntry,
    FieldType,
    ParsedEntry,
    parse_changer_page,
    parse_page,
)
from .const import (
    ACTION_PULSE_SECONDS,
    CHANGER_RETRY_INTERVAL,
    CONF_OBJECTS,
    CONF_PAGE_ID,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
)
from .error_monitor import ErrorMonitor

_LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class CmiRuntime:
    """Runtime data of a C.M.I. entry: one shared client, one coordinator per page."""

    client: CmiClient
    coordinators: dict[str, CmiCoordinator]
    error_monitor: ErrorMonitor
    # the entry as it was set up, apart from the poll intervals (see __init__._reload_key)
    reload_key: Any = None
    # coordinators of the page "Meldungen" by node (messages.MessageCoordinator)
    messages: dict[int, Any] = field(default_factory=dict)


type CmiConfigEntry = ConfigEntry[CmiRuntime]


@dataclass(slots=True)
class _ChangerCache:
    address: str
    changer: ChangerX2 | None
    fetched: float


def page_objects(subentry: ConfigSubentry) -> dict[str, PageObject]:
    """Return the objects of a generated page by their names; an invalid one is left out."""
    objects = {}
    for data in subentry.data.get(CONF_OBJECTS, []):
        try:
            obj = PageObject.from_dict(data)
        except (KeyError, StopIteration, TypeError, ValueError) as err:
            _LOGGER.warning("Ignoring an invalid object of %s: %s", subentry.title, err)
        else:
            objects[obj.key] = obj
    return objects


def _with_substitutes(parsed: list[ParsedEntry]) -> list[ParsedEntry]:
    """Show a substitute value where the value itself is empty, and hide its helper object."""
    substitutes = {
        entry.short_name.removesuffix(SUBSTITUTE_SUFFIX): entry
        for entry in parsed
        if entry.short_name.endswith(SUBSTITUTE_SUFFIX)
    }
    result = []
    for entry in parsed:
        if entry.short_name.endswith(SUBSTITUTE_SUFFIX):
            continue
        substitute = substitutes.get(entry.short_name)
        if substitute is not None and entry.value == "":
            entry = replace(
                entry, kind=substitute.kind, value=substitute.value, unit=substitute.unit
            )
        result.append(entry)
    return result


class CmiCoordinator(DataUpdateCoordinator[dict[str, CmiEntry]]):
    """Polls one API page and holds the current entries by short name."""

    config_entry: CmiConfigEntry

    def __init__(
        self,
        hass: HomeAssistant,
        entry: CmiConfigEntry,
        subentry: ConfigSubentry,
        client: CmiClient,
        objects: dict[str, PageObject] | None = None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} {entry.title} {subentry.title}",
            update_interval=timedelta(
                seconds=subentry.data.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
            ),
        )
        self.subentry = subentry
        self.client = client
        # the objects of a generated page, by their names on it
        self.objects = objects or {}
        self.error_monitor: ErrorMonitor | None = None
        self._changers: dict[str, _ChangerCache] = {}
        # monotonic time of the last command sent per entry (de-bounce for polls
        # that were already in flight when the command was sent)
        self._last_command: dict[str, float] = {}

    async def _async_update_data(self) -> dict[str, CmiEntry]:
        started = time.monotonic()
        try:
            html = await self.client.async_get_page(self.subentry.data[CONF_PAGE_ID])
            parsed = parse_page(html)
            result: dict[str, CmiEntry] = {}
            for entry in _with_substitutes(parsed):
                changer = None
                if entry.field_type is FieldType.FORM_VALUE and entry.address:
                    changer = await self._async_get_changer(entry)
                result[entry.short_name] = CmiEntry(entry, changer)
        except CmiAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except CmiConnectionError as err:
            raise UpdateFailed(str(err)) from err

        # Only take over the polled state when no command was sent after we
        # started polling - the response might still carry the previous state.
        current = self.data or {}
        for name, sent in self._last_command.items():
            if sent >= started and name in result and name in current:
                result[name] = current[name]
        return result

    async def _async_get_changer(self, entry: ParsedEntry) -> ChangerX2 | None:
        """Return the form data for a changeable object (cached)."""
        cached = self._changers.get(entry.short_name)
        now = time.monotonic()
        if (
            cached is not None
            and cached.address == entry.address
            and (cached.changer is not None or now - cached.fetched < CHANGER_RETRY_INTERVAL)
        ):
            return cached.changer

        assert entry.address is not None
        changer: ChangerX2 | None = None
        try:
            html = await self.client.async_get_changer_page(entry.address)
            changer = parse_changer_page(html, entry.short_name)
        except CmiConnectionError as err:
            _LOGGER.warning(
                "Error loading options for %s, treating it as read-only: %s",
                entry.short_name,
                err,
            )
        if changer is None:
            _LOGGER.debug("No usable form found for %s, read-only", entry.short_name)
        self._changers[entry.short_name] = _ChangerCache(entry.address, changer, now)
        return changer

    async def _async_change(self, short_name: str, address: str, raw_value: str) -> None:
        try:
            await self.client.async_change_value(address, raw_value)
        except CmiAuthError as err:
            self.config_entry.async_start_reauth(self.hass)
            raise HomeAssistantError(f"Authentication failed: {err}") from err
        except CmiConnectionError as err:
            raise HomeAssistantError(f"Error sending {raw_value} for {short_name}: {err}") from err

    async def async_press(self, short_name: str) -> None:
        """Trigger an action of the page."""
        entry = (self.data or {}).get(short_name)
        address = entry.write_address if entry else None
        if entry is None or address is None or entry.parsed.action_value is None:
            raise HomeAssistantError(f"'{short_name}' cannot be pressed")
        await self._async_change(short_name, address, entry.parsed.action_value)
        if entry.parsed.action_pulse:
            await asyncio.sleep(ACTION_PULSE_SECONDS)
            await self._async_change(short_name, address, "0")

    async def async_send_value(
        self, short_name: str, raw_value: str, new_value: bool | float | int | str
    ) -> None:
        """Send a value to the C.M.I. and optimistically update our state."""
        entry = (self.data or {}).get(short_name)
        address = entry.write_address if entry else None
        if entry is None or address is None:
            raise HomeAssistantError(f"'{short_name}' cannot be changed")

        self._last_command[short_name] = time.monotonic()
        await self._async_change(short_name, address, raw_value)

        # update ok, we update the state (the data may have changed meanwhile)
        current = dict(self.data or {})
        latest = current.get(short_name)
        if latest is not None:
            current[short_name] = replace(latest, parsed=replace(latest.parsed, value=new_value))
            self.async_set_updated_data(current)
