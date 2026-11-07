"""Switches / buttons of the C.M.I. API page."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .cmi.commands import format_switch
from .coordinator import CmiConfigEntry
from .entity import CmiEntity, async_setup_dynamic_entities

# writes go to the C.M.I. one at a time
PARALLEL_UPDATES = 1


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the switches."""
    async_setup_dynamic_entities(entry, async_add_entities, "switch", CmiSwitch)


class CmiSwitch(CmiEntity, SwitchEntity):
    """A changeable ON/OFF value or a button object."""

    platform_name = "switch"

    @property
    def is_on(self) -> bool | None:
        """Return true when the switch is on."""
        entry = self.cmi
        return None if entry is None else bool(entry.parsed.value)

    async def async_turn_on(self, **kwargs: Any) -> None:
        """Turn the switch on."""
        await self.coordinator.async_send_value(self._short_name, format_switch(True), True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        """Turn the switch off."""
        await self.coordinator.async_send_value(self._short_name, format_switch(False), False)
