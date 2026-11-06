"""Actions of functions on a generated API page."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import CmiConfigEntry
from .entity import CmiEntity, async_setup_dynamic_entities

# writes go to the C.M.I. one at a time
PARALLEL_UPDATES = 1


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the buttons."""
    async_setup_dynamic_entities(entry, async_add_entities, "button", CmiButton)


class CmiButton(CmiEntity, ButtonEntity):
    """An action of a function."""

    platform_name = "button"

    async def async_press(self) -> None:
        """Trigger the action."""
        await self.coordinator.async_press(self._short_name)
