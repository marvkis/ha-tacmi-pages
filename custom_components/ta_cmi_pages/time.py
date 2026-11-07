"""Changeable times of day of the C.M.I. API page."""

from __future__ import annotations

from datetime import time
from typing import Any

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .cmi.commands import format_clock, format_time_of_day, minutes_to_time
from .coordinator import CmiConfigEntry
from .entity import CmiEntity, async_setup_dynamic_entities

# writes go to the C.M.I. one at a time
PARALLEL_UPDATES = 1

_MINUTES_PER_DAY = 24 * 60


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the time entities."""
    async_setup_dynamic_entities(entry, async_add_entities, "time", CmiTime)


class CmiTime(CmiEntity, TimeEntity):
    """A changeable time of day (transferred as minutes since midnight).

    The C.M.I. also knows 24:00, which Home Assistant cannot represent; the
    entity is unknown in that case.
    """

    platform_name = "time"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Tell 24:00 from an unknown value, as the state cannot show it."""
        attributes = super().extra_state_attributes
        entry = self.cmi
        if entry is not None and entry.parsed.value == _MINUTES_PER_DAY:
            attributes["cmi_value"] = format_clock(_MINUTES_PER_DAY)
        return attributes

    @property
    def native_value(self) -> time | None:
        """Return the time."""
        entry = self.cmi
        if entry is None:
            return None
        return minutes_to_time(entry.parsed.value)  # type: ignore[arg-type]

    async def async_set_value(self, value: time) -> None:
        """Send a new time."""
        await self.coordinator.async_send_value(
            self._short_name,
            format_time_of_day(value),
            value.hour * 60 + value.minute,
        )
