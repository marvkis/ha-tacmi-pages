"""Read-only ON/OFF values of the C.M.I. API page."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .cmi.addressing import ON_ERROR_STATUS, PageObject
from .coordinator import CmiConfigEntry, CmiCoordinator
from .entity import CmiEntity, async_setup_dynamic_entities, page_device_info
from .messages import MessageCoordinator, MessageEntity

# read-only platform, the coordinator does the polling
PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the binary sensors."""
    async_setup_dynamic_entities(entry, async_add_entities, "binary_sensor", CmiBinarySensor)
    async_add_entities(
        CmiMessagesActive(coordinator) for coordinator in entry.runtime_data.messages.values()
    )
    for subentry_id, coordinator in entry.runtime_data.coordinators.items():
        status = [
            CmiErrorStatus(coordinator, obj)
            for obj in coordinator.objects.values()
            if obj.error_mode == ON_ERROR_STATUS
        ]
        if status:
            async_add_entities(status, config_subentry_id=subentry_id)


class CmiBinarySensor(CmiEntity, BinarySensorEntity):
    """A read-only ON/OFF value."""

    platform_name = "binary_sensor"

    @property
    def is_on(self) -> bool | None:
        """Return true when the value is ON."""
        entry = self.cmi
        return None if entry is None else bool(entry.parsed.value)


class CmiErrorStatus(CoordinatorEntity[CmiCoordinator], BinarySensorEntity):
    """Whether the controller reports an error for a bus input, beside the entity of its value."""

    _attr_has_entity_name = True
    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_translation_key = "input_error"

    def __init__(self, coordinator: CmiCoordinator, obj: PageObject) -> None:
        super().__init__(coordinator)
        self._object = obj
        self._attr_unique_id = f"{coordinator.subentry.subentry_id}_{obj.key}_error"
        self._attr_translation_placeholders = {"name": obj.description or obj.key}
        self._attr_device_info = page_device_info(coordinator)

    @property
    def available(self) -> bool:
        """Return False until the list is read, and while reading it fails."""
        monitor = self.coordinator.error_monitor
        return monitor is not None and monitor.is_current(self._object)

    @property
    def is_on(self) -> bool:
        """Return True while the controller reports an error."""
        monitor = self.coordinator.error_monitor
        return monitor is not None and monitor.has_error(self._object)


class CmiMessagesActive(MessageEntity, BinarySensorEntity):
    """Whether the device reports anything on its page "Meldungen"."""

    _attr_device_class = BinarySensorDeviceClass.PROBLEM

    def __init__(self, coordinator: MessageCoordinator) -> None:
        super().__init__(coordinator, "messages_active")

    @property
    def is_on(self) -> bool:
        return bool(self.messages)
