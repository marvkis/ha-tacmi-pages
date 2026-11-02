"""Multi-state fields of the C.M.I. API page."""

from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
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
    """Set up the selects."""
    async_setup_dynamic_entities(entry, async_add_entities, "select", CmiSelect)


class CmiSelect(CmiEntity, SelectEntity):
    """A changeable multi-state field (e.g. the operation mode of a heating circuit).

    Note: some fields have more states than options, e.g. a manual output
    override shows 'Auto/On' and 'Auto/Off' but can only be set to 'Auto'. The
    unmapped state is then shown as unknown; the raw value is available in the
    ``cmi_value`` attribute.
    """

    platform_name = "select"

    @property
    def options(self) -> list[str]:
        """Return the options offered by the C.M.I."""
        entry = self.cmi
        if entry is None or entry.changer is None:
            return []
        return list(entry.changer.options)

    @property
    def current_option(self) -> str | None:
        """Return the current option."""
        entry = self.cmi
        if entry is None:
            return None
        value = str(entry.parsed.value)
        return value if value in self.options else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the raw value the C.M.I. reported."""
        attrs = super().extra_state_attributes
        entry = self.cmi
        if entry is not None:
            attrs["cmi_value"] = str(entry.parsed.value)
        return attrs

    async def async_select_option(self, option: str) -> None:
        """Send the chosen option."""
        entry = self.cmi
        option_id = entry.changer.options.get(option) if entry and entry.changer else None
        if option_id is None:
            raise ServiceValidationError(
                f"Unknown option '{option}' for {self._short_name}; "
                f"valid options are: {', '.join(self.options)}"
            )
        await self.coordinator.async_send_value(self._short_name, option_id, option)
