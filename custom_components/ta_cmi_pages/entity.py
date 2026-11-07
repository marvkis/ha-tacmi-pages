"""Base entity and dynamic entity setup for the TA C.M.I. API page entries."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

from homeassistant.const import CONF_HOST
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .cmi.addressing import ON_ERROR_STATUS, ON_ERROR_UNAVAILABLE
from .cmi.parser import CmiEntry
from .const import DOMAIN
from .coordinator import CmiConfigEntry, CmiCoordinator


def page_device_info(coordinator: CmiCoordinator) -> DeviceInfo:
    """Return the device of an API page."""
    return DeviceInfo(
        identifiers={(DOMAIN, coordinator.subentry.subentry_id)},
        name=coordinator.subentry.title,
        manufacturer="Technische Alternative",
        model="C.M.I. API Page",
        configuration_url=f"http://{coordinator.config_entry.data[CONF_HOST]}/",
    )


class CmiEntity(CoordinatorEntity[CmiCoordinator]):
    """Base class: one entity per object of the API page."""

    _attr_has_entity_name = True
    # platform this class represents; the entity is unavailable while the
    # C.M.I. entry would be represented by another platform (type change)
    platform_name: str

    def __init__(self, coordinator: CmiCoordinator, short_name: str) -> None:
        super().__init__(coordinator)
        self._short_name = short_name
        subentry = coordinator.subentry
        self._attr_unique_id = f"{subentry.subentry_id}_{short_name}"
        first = (coordinator.data or {}).get(short_name)
        self._attr_name = (
            first.parsed.description if first and first.parsed.description else short_name
        )
        self._attr_device_info = page_device_info(coordinator)

    @property
    def cmi(self) -> CmiEntry | None:
        """Current entry data, or None when it is missing / of another type."""
        entry = (self.coordinator.data or {}).get(self._short_name)
        if entry is not None and entry.platform != self.platform_name:
            return None
        return entry

    @property
    def available(self) -> bool:
        """Entity is available while the object exists on the API page, and has no error."""
        return super().available and self.cmi is not None and not self._hidden_by_error

    @property
    def _error_known(self) -> bool:
        """Return whether the controller reports an error for this object."""
        obj = self.coordinator.objects.get(self._short_name)
        monitor = self.coordinator.error_monitor
        return obj is not None and monitor is not None and monitor.has_error(obj)

    @property
    def _hidden_by_error(self) -> bool:
        obj = self.coordinator.objects.get(self._short_name)
        return obj is not None and obj.error_mode == ON_ERROR_UNAVAILABLE and self._error_known

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Expose the C.M.I. object name, and an error as far as the page asks for it."""
        attributes: dict[str, Any] = {"cmi_name": self._short_name}
        obj = self.coordinator.objects.get(self._short_name)
        if obj is not None and obj.error_mode in (ON_ERROR_UNAVAILABLE, ON_ERROR_STATUS):
            attributes["cmi_error"] = self._error_known
        return attributes


def async_setup_dynamic_entities(
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
    platform_name: str,
    factory: Callable[[CmiCoordinator, str], CmiEntity],
) -> None:
    """Create entities now and whenever new objects show up on an API page.

    Every page (config subentry) has its own coordinator and device. New objects
    appear as new entities on the next poll of their page.
    """
    for subentry_id, coordinator in entry.runtime_data.coordinators.items():
        _setup_page_entities(
            entry, async_add_entities, platform_name, factory, subentry_id, coordinator
        )


def _setup_page_entities(
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
    platform_name: str,
    factory: Callable[[CmiCoordinator, str], CmiEntity],
    subentry_id: str,
    coordinator: CmiCoordinator,
) -> None:
    known: set[str] = set()

    @callback
    def _add_new() -> None:
        new: list[CmiEntity] = []
        for name, cmi_entry in (coordinator.data or {}).items():
            if name not in known and cmi_entry.platform == platform_name:
                known.add(name)
                new.append(factory(coordinator, name))
        if new:
            async_add_entities(new, config_subentry_id=subentry_id)

    _add_new()
    entry.async_on_unload(coordinator.async_add_listener(_add_new))
