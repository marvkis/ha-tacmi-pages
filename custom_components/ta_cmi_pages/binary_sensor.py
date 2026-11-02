"""Read-only ON/OFF values of the C.M.I. API page."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import CmiConfigEntry
from .entity import CmiEntity, async_setup_dynamic_entities

# read-only platform, the coordinator does the polling
PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the binary sensors."""
    async_setup_dynamic_entities(entry, async_add_entities, "binary_sensor", CmiBinarySensor)


class CmiBinarySensor(CmiEntity, BinarySensorEntity):
    """A read-only ON/OFF value."""

    platform_name = "binary_sensor"

    @property
    def is_on(self) -> bool | None:
        """Return true when the value is ON."""
        entry = self.cmi
        return None if entry is None else bool(entry.parsed.value)
