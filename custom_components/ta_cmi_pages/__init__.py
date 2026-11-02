"""TA C.M.I. Pages integration.

Home Assistant implementation of the 'API Page' feature (TA terminology: online
schematic / page)
"""

from __future__ import annotations

from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import CmiClient
from .const import PLATFORMS
from .coordinator import CmiConfigEntry, CmiCoordinator


async def async_setup_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Set up a C.M.I. API page from a config entry."""
    client = CmiClient(
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
    )
    coordinator = CmiCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: CmiConfigEntry) -> bool:
    """Unload a config entry."""
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
