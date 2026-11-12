"""WebSocket commands of the panel; all of them are limited to administrators."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.util.hass_dict import HassKey

from ..cmi.addressing import FUNCTION_CLASS
from ..cmi.api import CmiAuthError, CmiConnectionError
from ..const import (
    CONF_MESSAGE_NODES,
    CONF_USE_HELPER_PAGE,
    DEFAULT_USE_HELPER_PAGE,
    DOMAIN,
    MAX_DESCRIPTION_LENGTH,
    MAX_PAGE_OBJECTS,
    MAX_PASSWORD_LENGTH,
    MAX_SCAN_INTERVAL,
    MAX_TITLE_LENGTH,
    MIN_SCAN_INTERVAL,
)
from .catalog import (
    LEVEL_CODES,
    Catalog,
    CmiItemNotFound,
    CmiLoginRejected,
    CmiLoginRequired,
    PanelStorage,
)
from .publisher import PagePublisher, PublishError


@dataclass(slots=True)
class PanelData:
    """What the panel keeps per C.M.I.; it outlives reloads of the config entry."""

    storage: PanelStorage
    catalog: Catalog
    publisher: PagePublisher


_PANEL_DATA: HassKey[dict[str, PanelData]] = HassKey(f"{DOMAIN}_panel_data")

type _Handler = Callable[[HomeAssistant, PanelData, dict[str, Any]], Awaitable[Any]]


async def _async_panel_data(hass: HomeAssistant, entry: ConfigEntry) -> PanelData:
    """Return the panel data of an entry, loading its store on first use."""
    all_data = hass.data.setdefault(_PANEL_DATA, {})
    data = all_data.get(entry.entry_id)
    if data is None:
        storage = PanelStorage(hass, entry.entry_id)
        await storage.async_load()
        data = all_data.setdefault(
            entry.entry_id,
            PanelData(storage, Catalog(hass, entry, storage), PagePublisher(hass, entry, storage)),
        )
    return data


async def async_remove_panel_data(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Remove the stored panel data of a removed entry."""
    data = hass.data.get(_PANEL_DATA, {}).pop(entry.entry_id, None)
    storage = data.storage if data is not None else PanelStorage(hass, entry.entry_id)
    await storage.async_remove()


def _entry_command(name: str, schema: dict[Any, Any]) -> Callable[[_Handler], Any]:
    """Build a command that acts on one C.M.I. and maps its errors to error codes."""

    def decorator(handler: _Handler) -> Any:
        @websocket_api.require_admin
        @websocket_api.websocket_command(
            {vol.Required("type"): f"{DOMAIN}/{name}", vol.Required("entry_id"): str, **schema}
        )
        @websocket_api.async_response
        async def command(
            hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]
        ) -> None:
            entry = hass.config_entries.async_get_entry(msg["entry_id"])
            if entry is None or entry.domain != DOMAIN:
                connection.send_error(msg["id"], "not_found", "Unknown C.M.I.")
                return
            try:
                result = await handler(hass, await _async_panel_data(hass, entry), msg)
            except PublishError as err:
                connection.send_error(msg["id"], err.code, str(err))
            except CmiItemNotFound as err:
                connection.send_error(msg["id"], "not_found", str(err))
            except CmiLoginRejected as err:
                connection.send_error(msg["id"], "invalid_password", str(err))
            except CmiLoginRequired as err:
                connection.send_error(msg["id"], "login_required", str(err))
            except CmiAuthError as err:
                connection.send_error(msg["id"], "auth_failed", str(err))
            except CmiConnectionError as err:
                connection.send_error(msg["id"], "cannot_connect", str(err))
            else:
                connection.send_result(msg["id"], result)

        return command

    return decorator


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/list_cmis"})
@callback
def _ws_list_cmis(hass: HomeAssistant, connection: ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_result(
        msg["id"],
        [
            {
                "entry_id": entry.entry_id,
                "title": entry.title,
                "host": entry.data[CONF_HOST],
                "state": entry.state.value,
            }
            for entry in hass.config_entries.async_entries(DOMAIN)
        ],
    )


@_entry_command("get_nodes", {})
async def _ws_get_nodes(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    assert entry is not None
    monitored = entry.options.get(CONF_MESSAGE_NODES, {})
    return [
        {**node, "messages": str(node["node"]) in monitored}
        for node in await data.catalog.async_get_nodes()
    ]


@_entry_command(
    "set_message_monitoring", {vol.Required("node"): int, vol.Required("enabled"): bool}
)
async def _ws_set_message_monitoring(
    hass: HomeAssistant, data: PanelData, msg: dict[str, Any]
) -> Any:
    """Poll the page "Meldungen" of a device, or stop it; the entry reloads with its entities."""
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    assert entry is not None
    node = next((n for n in await data.catalog.async_get_nodes() if n["node"] == msg["node"]), None)
    if node is None:
        raise CmiItemNotFound(f"node {msg['node']}")
    monitored = dict(entry.options.get(CONF_MESSAGE_NODES, {}))
    if msg["enabled"]:
        monitored[str(msg["node"])] = node["type"]
    else:
        monitored.pop(str(msg["node"]), None)
        # its entities would stay behind without a source
        registry = dr.async_get(hass)
        device = registry.async_get_device_by_identifier(
            (DOMAIN, f"{entry.entry_id}_node{msg['node']}"), entry.entry_id
        )
        if device is not None:
            registry.async_update_device(device.id, remove_config_entry_id=entry.entry_id)
    hass.config_entries.async_update_entry(
        entry, options={**entry.options, CONF_MESSAGE_NODES: monitored}
    )


@_entry_command("get_groups", {vol.Required("node"): int, vol.Optional("parent"): str})
async def _ws_get_groups(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return await data.catalog.async_get_groups(msg["node"], msg.get("parent"))


@_entry_command(
    "get_objects",
    {
        vol.Required("node"): int,
        vol.Required("group"): str,
        vol.Optional("cached", default=False): bool,
    },
)
async def _ws_get_objects(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return await data.catalog.async_get_objects(msg["node"], msg["group"], cached=msg["cached"])


@_entry_command(
    "get_details",
    {
        vol.Required("node"): int,
        vol.Required("group"): str,
        vol.Required("instance"): int,
        vol.Optional("section"): str,
        vol.Optional("refresh", default=False): bool,
    },
)
async def _ws_get_details(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    if "section" in msg:
        return await data.catalog.async_get_function_section(
            msg["node"],
            msg["instance"],
            msg["section"],
            refresh=msg["refresh"],
            class_key=msg["group"],
        )
    return await data.catalog.async_get_details(
        msg["node"], msg["group"], msg["instance"], refresh=msg["refresh"]
    )


# functions and CORA devices have the same pages; "group" names the class
_GROUP = {vol.Optional("group", default=FUNCTION_CLASS): str}


@_entry_command("get_function_types", {vol.Required("node"): int, **_GROUP})
async def _ws_get_function_types(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    assert entry is not None
    allowed = entry.options.get(CONF_USE_HELPER_PAGE, DEFAULT_USE_HELPER_PAGE)
    return await data.catalog.async_load_function_types(
        msg["node"], data.publisher.async_read_values if allowed else None, msg["group"]
    )


@_entry_command(
    "get_function_links", {vol.Required("node"): int, vol.Required("instance"): int, **_GROUP}
)
async def _ws_get_function_links(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return await data.catalog.async_get_function_links(msg["node"], msg["instance"], msg["group"])


@_entry_command(
    "get_function_type", {vol.Required("node"): int, vol.Required("instance"): int, **_GROUP}
)
async def _ws_get_function_type(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return await data.catalog.async_get_function_type(msg["node"], msg["instance"], msg["group"])


@_entry_command("refresh", {vol.Required("node"): int})
async def _ws_refresh(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    await data.catalog.async_refresh(msg["node"])


@_entry_command(
    "set_credentials",
    {
        vol.Required("node"): int,
        vol.Required("level"): vol.In(list(LEVEL_CODES)),
        vol.Required("password"): vol.Any(vol.All(str, vol.Length(max=MAX_PASSWORD_LENGTH)), None),
    },
)
async def _ws_set_credentials(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    await data.catalog.async_set_credentials(msg["node"], msg["level"], msg["password"])


@_entry_command("list_pages", {})
async def _ws_list_pages(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return data.publisher.list_pages()


@_entry_command(
    "save_draft",
    {
        vol.Optional("page"): vol.Any(str, None),
        vol.Required("title"): vol.All(str, vol.Length(max=MAX_TITLE_LENGTH)),
        vol.Required("scan_interval"): vol.All(
            int, vol.Range(min=MIN_SCAN_INTERVAL, max=MAX_SCAN_INTERVAL)
        ),
        vol.Optional("interval_entity", default=False): bool,
        vol.Required("objects"): vol.All(
            [
                vol.Schema(
                    {
                        vol.Optional("description"): vol.Any(
                            None, vol.All(str, vol.Length(max=MAX_DESCRIPTION_LENGTH))
                        )
                    },
                    extra=vol.ALLOW_EXTRA,
                )
            ],
            vol.Length(max=MAX_PAGE_OBJECTS),
        ),
    },
)
async def _ws_save_draft(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return {
        "page": await data.publisher.async_save_draft(
            msg.get("page"),
            msg["title"],
            msg["scan_interval"],
            msg["objects"],
            msg["interval_entity"],
        )
    }


@_entry_command("discard_draft", {vol.Required("page"): str})
async def _ws_discard_draft(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    await data.publisher.async_discard_draft(msg["page"])


@_entry_command("publish_page", {vol.Required("page"): str})
async def _ws_publish_page(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    return await data.publisher.async_publish(msg["page"])


@_entry_command("delete_page", {vol.Required("page"): str})
async def _ws_delete_page(hass: HomeAssistant, data: PanelData, msg: dict[str, Any]) -> Any:
    await data.publisher.async_delete(msg["page"])


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    """Register the commands of the panel."""
    for command in (
        _ws_list_cmis,
        _ws_get_nodes,
        _ws_get_groups,
        _ws_get_objects,
        _ws_get_details,
        _ws_get_function_links,
        _ws_get_function_types,
        _ws_get_function_type,
        _ws_refresh,
        _ws_set_credentials,
        _ws_list_pages,
        _ws_save_draft,
        _ws_discard_draft,
        _ws_publish_page,
        _ws_delete_page,
        _ws_set_message_monitoring,
    ):
        websocket_api.async_register_command(hass, command)
