"""The page "Meldungen" of a device, polled for the devices chosen in the panel.

It lists what the controller reports at the moment, e.g. a bus input whose source is missing.
A device of the C.M.I. gets a device in Home Assistant with three entities: whether there is a
message, how many and a summary. Acknowledging a message is not supported yet.
"""

from __future__ import annotations

import logging
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import (
    CoordinatorEntity,
    DataUpdateCoordinator,
    UpdateFailed,
)

from .cmi.addressing import MENU_MESSAGES, menu_code
from .cmi.api import CmiClient, CmiError
from .cmi.menu import Message, is_login_page, parse_message_page
from .const import CONF_MESSAGE_NODES, DOMAIN, MESSAGES_SCAN_SECONDS

_LOGGER = logging.getLogger(__name__)

# the longest state Home Assistant takes
_MAX_STATE = 255


def message_nodes(entry: ConfigEntry) -> dict[int, str]:
    """Return the devices whose messages are polled, with their type."""
    nodes = entry.options.get(CONF_MESSAGE_NODES, {})
    return {int(node): str(device_type) for node, device_type in nodes.items()}


class MessageCoordinator(DataUpdateCoordinator[list[Message]]):
    """Polls the page "Meldungen" of one device."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        client: CmiClient,
        node: int,
        device_type: str,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} {entry.title} messages of node {node}",
            update_interval=timedelta(seconds=MESSAGES_SCAN_SECONDS),
        )
        self.client = client
        self.node = node
        self.device_type = device_type

    async def _async_update_data(self) -> list[Message]:
        try:
            html = await self.client.async_get_menu_page(menu_code(self.node, MENU_MESSAGES))
        except CmiError as err:
            raise UpdateFailed(f"Cannot read the messages of node {self.node}: {err}") from err
        if is_login_page(html):
            raise UpdateFailed(f"The messages of node {self.node} need a login")
        return parse_message_page(html)

    @property
    def device_info(self) -> DeviceInfo:
        """Return the device in Home Assistant that stands for the device of the C.M.I."""
        assert self.config_entry is not None
        return DeviceInfo(
            identifiers={(DOMAIN, f"{self.config_entry.entry_id}_node{self.node}")},
            name=f"{self.device_type} CAN {self.node}",
            manufacturer="Technische Alternative",
            model=self.device_type,
            configuration_url=f"http://{self.config_entry.data[CONF_HOST]}/",
        )


def summary(messages: list[Message]) -> str:
    """Return all messages in one line, shortened to fit a state."""
    text = "; ".join(str(message) for message in messages)
    return text if len(text) <= _MAX_STATE else f"{text[: _MAX_STATE - 1]}…"


class MessageEntity(CoordinatorEntity[MessageCoordinator]):
    """Base of the entities of the messages of a device."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: MessageCoordinator, key: str) -> None:
        super().__init__(coordinator)
        assert coordinator.config_entry is not None
        self._attr_translation_key = key
        self._attr_unique_id = f"{coordinator.config_entry.entry_id}_node{coordinator.node}_{key}"
        self._attr_device_info = coordinator.device_info

    @property
    def messages(self) -> list[Message]:
        """Return the current messages."""
        return self.coordinator.data or []
