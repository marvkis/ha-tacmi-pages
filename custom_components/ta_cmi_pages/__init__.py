"""TA C.M.I. Pages integration.

Home Assistant implementation of the 'API Page' feature (TA terminology: online
schematic / page). One config entry is a C.M.I. connection (host, credentials);
every API page is a config subentry with its own poll interval and its own device.
"""

from __future__ import annotations

from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import CmiClient
from .const import PLATFORMS, SUBENTRY_TYPE_PAGE
from .coordinator import CmiConfigEntry, CmiCoordinator, CmiRuntime


async def async_setup_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Set up a C.M.I. connection with one coordinator per API page."""
    # Reload when pages are added/removed/changed or the credentials are updated. Registered
    # before the pages are read, so a change during the setup cannot get lost.
    entry.async_on_unload(entry.add_update_listener(_async_reload_on_update))
    client = CmiClient(
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
    )
    coordinators: dict[str, CmiCoordinator] = {}
    for subentry_id, subentry in entry.subentries.items():
        if subentry.subentry_type != SUBENTRY_TYPE_PAGE:
            continue
        coordinator = CmiCoordinator(hass, entry, subentry, client)
        await coordinator.async_config_entry_first_refresh()
        coordinators[subentry_id] = coordinator
    entry.runtime_data = CmiRuntime(client, coordinators)

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def _async_reload_on_update(hass: HomeAssistant, entry: CmiConfigEntry) -> None:
    """Reload the entry after an update."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
