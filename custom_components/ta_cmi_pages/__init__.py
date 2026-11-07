"""TA C.M.I. Pages integration.

Home Assistant implementation of the 'API Page' feature (TA terminology: online
schematic / page). One config entry is a C.M.I. connection (host, credentials);
every API page is a config subentry with its own poll interval and its own device.
A panel shows the devices behind the C.M.I. and generates API pages from a selection.
"""

from __future__ import annotations

from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .cmi.api import CmiClient
from .const import DOMAIN, PLATFORMS, SUBENTRY_TYPE_PAGE
from .coordinator import CmiConfigEntry, CmiCoordinator, CmiRuntime, page_objects
from .error_monitor import ErrorMonitor
from .panel.registration import async_register_panel, async_unregister_panel
from .panel.websocket_api import async_register_commands, async_remove_panel_data

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the commands of the panel."""
    async_register_commands(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Set up a C.M.I. connection with one coordinator per API page."""
    # Before the first request: the panel is also the way to repair a page that keeps the
    # entry from loading.
    await async_register_panel(hass)
    # Reload when pages are added/removed/changed or the credentials are updated. Registered
    # before the pages are read, so a change during the setup cannot get lost.
    entry.async_on_unload(entry.add_update_listener(_async_reload_on_update))
    client = CmiClient(
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
    )
    pages = {
        subentry_id: subentry
        for subentry_id, subentry in entry.subentries.items()
        if subentry.subentry_type == SUBENTRY_TYPE_PAGE
    }
    objects = {subentry_id: page_objects(subentry) for subentry_id, subentry in pages.items()}
    monitor = ErrorMonitor(
        hass, entry, client, [obj for page in objects.values() for obj in page.values()]
    )
    coordinators: dict[str, CmiCoordinator] = {}
    for subentry_id, subentry in pages.items():
        coordinator = CmiCoordinator(hass, entry, subentry, client, objects[subentry_id])
        coordinator.error_monitor = monitor
        monitor.async_add_listener(coordinator.async_update_listeners)
        await coordinator.async_config_entry_first_refresh()
        coordinators[subentry_id] = coordinator
    entry.runtime_data = CmiRuntime(client, coordinators, monitor)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    monitor.async_start()
    return True


async def _async_reload_on_update(hass: HomeAssistant, entry: CmiConfigEntry) -> None:
    """Reload the entry after an update."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> None:
    """Remove what the panel stored for this C.M.I., and the panel with the last one."""
    await async_remove_panel_data(hass, entry)
    if not [
        other
        for other in hass.config_entries.async_entries(DOMAIN)
        if other.entry_id != entry.entry_id
    ]:
        async_unregister_panel(hass)
