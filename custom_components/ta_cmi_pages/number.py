"""Changeable numeric values and durations of the C.M.I. API page."""

from __future__ import annotations

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.const import CONF_SCAN_INTERVAL, EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .cmi.commands import duration_step, format_duration, format_number
from .cmi.parser import ValueKind
from .cmi.units import get_unit_info
from .const import CONF_INTERVAL_ENTITY, MAX_SCAN_INTERVAL, MIN_SCAN_INTERVAL
from .coordinator import CmiConfigEntry, CmiCoordinator
from .entity import CmiEntity, async_setup_dynamic_entities, page_device_info

# limits used when the form of the C.M.I. doesn't state any
_FALLBACK_MIN = -1_000_000.0
_FALLBACK_MAX = 1_000_000.0
_FALLBACK_STEP = 0.01


# writes go to the C.M.I. one at a time
PARALLEL_UPDATES = 1


async def async_setup_entry(
    hass: HomeAssistant,
    entry: CmiConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the number entities."""
    async_setup_dynamic_entities(entry, async_add_entities, "number", CmiNumber)
    for subentry_id, coordinator in entry.runtime_data.coordinators.items():
        if coordinator.subentry.data.get(CONF_INTERVAL_ENTITY):
            async_add_entities([CmiScanIntervalNumber(coordinator)], config_subentry_id=subentry_id)


class CmiScanIntervalNumber(CoordinatorEntity[CmiCoordinator], NumberEntity):
    """The poll interval of a page, for automations; a change needs no reload of the entry."""

    _attr_has_entity_name = True
    _attr_translation_key = "scan_interval"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_device_class = NumberDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS
    _attr_native_min_value = MIN_SCAN_INTERVAL
    _attr_native_max_value = MAX_SCAN_INTERVAL
    _attr_native_step = 1
    _attr_mode = NumberMode.BOX

    def __init__(self, coordinator: CmiCoordinator) -> None:
        super().__init__(coordinator)
        # not a name of an object on the page: those start with "n" and a node
        self._attr_unique_id = f"{coordinator.subentry.subentry_id}_scan_interval"
        self._attr_device_info = page_device_info(coordinator)

    @property
    def available(self) -> bool:
        """Stay available while the page cannot be read: a longer interval may be the remedy."""
        return True

    @property
    def native_value(self) -> float | None:
        interval = self.coordinator.update_interval
        return interval.total_seconds() if interval else None

    async def async_set_native_value(self, value: float) -> None:
        """Store the interval in the page; the update listener applies it."""
        entry = self.coordinator.config_entry
        subentry = entry.subentries[self.coordinator.subentry.subentry_id]
        self.hass.config_entries.async_update_subentry(
            entry, subentry, data={**subentry.data, CONF_SCAN_INTERVAL: int(value)}
        )


def _to_float(value: str | None) -> float | None:
    """Parse a limit given by the form (it can be missing or 'any')."""
    if value is None:
        return None
    try:
        return float(value)
    except ValueError:
        return None


class CmiNumber(CmiEntity, NumberEntity):
    """A changeable number or duration (in seconds)."""

    platform_name = "number"
    _attr_mode = NumberMode.BOX

    @property
    def _is_duration(self) -> bool:
        entry = self.cmi
        return entry is not None and entry.parsed.kind is ValueKind.DURATION

    @property
    def native_value(self) -> float | None:
        """Return the current value."""
        entry = self.cmi
        return None if entry is None else float(entry.parsed.value)  # type: ignore[arg-type]

    @property
    def native_unit_of_measurement(self) -> str | None:
        """Return the unit."""
        entry = self.cmi
        if entry is None:
            return None
        if self._is_duration:
            return "s"
        return get_unit_info(entry.parsed.unit).unit

    @property
    def device_class(self) -> NumberDeviceClass | None:
        """Return the device class when Home Assistant knows one for the unit."""
        entry = self.cmi
        if entry is None:
            return None
        name = "duration" if self._is_duration else get_unit_info(entry.parsed.unit).device_class
        if name is None:
            return None
        try:
            return NumberDeviceClass(name)
        except ValueError:
            return None

    @property
    def native_min_value(self) -> float:
        """Return the minimum value."""
        entry = self.cmi
        if entry is None or entry.changer is None:
            return _FALLBACK_MIN
        if self._is_duration:
            return 0.0
        value = _to_float(entry.changer.number_min)
        return _FALLBACK_MIN if value is None else value

    @property
    def native_max_value(self) -> float:
        """Return the maximum value."""
        entry = self.cmi
        if entry is None or entry.changer is None or self._is_duration:
            return _FALLBACK_MAX
        value = _to_float(entry.changer.number_max)
        return _FALLBACK_MAX if value is None else value

    @property
    def native_step(self) -> float:
        """Return the step."""
        entry = self.cmi
        if entry is None or entry.changer is None:
            return _FALLBACK_STEP
        if self._is_duration:
            return duration_step(entry.changer)
        value = _to_float(entry.changer.number_step)
        return value if value else _FALLBACK_STEP

    async def async_set_native_value(self, value: float) -> None:
        """Send a new value."""
        entry = self.cmi
        if entry is None or entry.changer is None:
            return
        raw = format_duration(value, entry.changer) if self._is_duration else format_number(value)
        await self.coordinator.async_send_value(self._short_name, raw, value)
