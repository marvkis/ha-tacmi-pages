"""Base entity and dynamic entity setup for the TA C.M.I. API page entries."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.const import CONF_HOST
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import CmiConfigEntry, CmiCoordinator
from .const import DOMAIN
from .parser import CmiEntry


class CmiEntity(CoordinatorEntity[CmiCoordinator]):
    """Base class: one entity per object of the API page."""

    _attr_has_entity_name = True
    # platform this class represents; the entity is unavailable while the
    # C.M.I. entry would be represented by another platform (type change)
    platform_name: str

    def __init__(self, coordinator: CmiCoordinator, short_name: str) -> None:
        super().__init__(coordinator)
        self._short_name = short_name
        entry = coordinator.config_entry
        self._attr_unique_id = f"{entry.entry_id}_{short_name}"
        first = (coordinator.data or {}).get(short_name)
        self._attr_name = (
            first.parsed.description if first and first.parsed.description else short_name
        )
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            manufacturer="Technische Alternative",
            model="C.M.I. API Page",
            configuration_url=f"http://{entry.data[CONF_HOST]}/",
        )

    @property
    def cmi(self) -> CmiEntry | None:
        """Current entry data, or None when it is missing / of another type."""
        entry = (self.coordinator.data or {}).get(self._short_name)
        if entry is not None and entry.platform != self.platform_name:
            return None
        return entry

    @property
    def available(self) -> bool:
        """Entity is available while the object exists on the API page."""
        return super().available and self.cmi is not None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the C.M.I. object name."""
        return {"cmi_name": self._short_name}


def async_setup_dynamic_entities(
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
    platform_name: str,
    factory: Callable[[CmiCoordinator, str], CmiEntity],
) -> None:
    """Create entities now and whenever new objects show up on the API page.

    New objects appear as new entities on the next poll.
    """
    coordinator = entry.runtime_data
    known: set[str] = set()

    @callback
    def _add_new() -> None:
        new: list[CmiEntity] = []
        for name, cmi_entry in (coordinator.data or {}).items():
            if name not in known and cmi_entry.platform == platform_name:
                known.add(name)
                new.append(factory(coordinator, name))
        if new:
            async_add_entities(new)

    _add_new()
    entry.async_on_unload(coordinator.async_add_listener(_add_new))
