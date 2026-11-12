"""Read-only values of the C.M.I. API page."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .cmi.commands import format_clock
from .cmi.parser import ValueKind
from .cmi.units import MEASUREMENT, get_unit_info
from .coordinator import CmiConfigEntry
from .entity import CmiEntity, async_setup_dynamic_entities
from .messages import MessageCoordinator, MessageEntity, summary

# read-only platform, the coordinator does the polling
PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the sensors."""
    async_setup_dynamic_entities(entry, async_add_entities, "sensor", CmiSensor)
    for coordinator in entry.runtime_data.messages.values():
        async_add_entities([CmiMessageCount(coordinator), CmiMessageSummary(coordinator)])


class CmiMessageCount(MessageEntity, SensorEntity):
    """How many rows the page "Meldungen" of a device has."""

    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: MessageCoordinator) -> None:
        super().__init__(coordinator, "message_count")

    @property
    def native_value(self) -> int:
        return len(self.messages)


class CmiMessageSummary(MessageEntity, SensorEntity):
    """All messages of a device in one line; the full list is an attribute."""

    def __init__(self, coordinator: MessageCoordinator) -> None:
        super().__init__(coordinator, "messages")

    @property
    def native_value(self) -> str:
        return summary(self.messages)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"messages": [message.as_dict() for message in self.messages]}


class CmiSensor(CmiEntity, SensorEntity):
    """A read-only numeric, time, duration or text value.

    Unit and device class are derived from the current value, so a sensor that
    switches between e.g. a number and a text (sensor error) stays consistent.
    """

    platform_name = "sensor"

    def _is_number(self) -> bool:
        entry = self.cmi
        return entry is not None and entry.parsed.kind is ValueKind.NUMBER

    def _is_duration(self) -> bool:
        entry = self.cmi
        return entry is not None and entry.parsed.kind is ValueKind.DURATION

    @property
    def native_value(self) -> float | str | None:
        """Return the value."""
        entry = self.cmi
        if entry is None:
            return None
        parsed = entry.parsed
        match parsed.kind:
            case ValueKind.NUMBER | ValueKind.DURATION:
                return float(parsed.value)  # type: ignore[arg-type]
            case ValueKind.TIME:
                return format_clock(parsed.value)  # type: ignore[arg-type]
            case _:
                return str(parsed.value)

    @property
    def device_class(self) -> str | None:
        """Return the device class derived from the unit."""
        if self._is_duration():
            return "duration"
        if self._is_number():
            return get_unit_info(self.cmi.parsed.unit).device_class  # type: ignore[union-attr]
        return None

    @property
    def native_unit_of_measurement(self) -> str | None:
        """Return the unit."""
        if self._is_duration():
            return "s"
        if self._is_number():
            return get_unit_info(self.cmi.parsed.unit).unit  # type: ignore[union-attr]
        return None

    @property
    def state_class(self) -> str | None:
        """Return the state class."""
        if self._is_duration():
            return MEASUREMENT
        if self._is_number():
            return get_unit_info(self.cmi.parsed.unit).state_class  # type: ignore[union-attr]
        return None
