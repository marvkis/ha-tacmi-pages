"""Tree of the devices behind a C.M.I. with a persistent cache of what does not change.

Reading the device menu is slow, so only what is opened gets read, and the structure stays in a
store until the fingerprint of the device changes or the user asks for a refresh. Current values
are never cached: the list pages that carry them are always read live.
"""

from __future__ import annotations

import logging
import time
from collections.abc import Awaitable, Callable, Mapping
from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store

from ..cmi.addressing import (
    FUNCTION_CLASS,
    FUNCTION_GENERAL_PAGE,
    FUNCTION_SECTION_PAGES,
    FUNCTION_SUB_PREFIX,
    FUNCTION_TYPE_INDEX,
    FUNCTION_UNNAMED,
    MENU_MAIN,
    MENU_VERSION,
    OBJECT_CLASSES,
    ON_ERROR_MODES,
    ON_ERROR_SUBSTITUTE,
    ON_ERROR_UNAVAILABLE,
    SYSTEM_OBJECT_CLASS,
    TOGGLE_FUNCTION_TYPES,
    ObjectClass,
    function_data_point,
    function_section_page,
    function_toggle_point,
    menu_code,
    page_address,
    page_code,
    system_point,
)
from ..cmi.api import CmiClient, CmiError
from ..cmi.menu import (
    FunctionValue,
    ListRow,
    Schedule,
    has_device_menu,
    is_login_page,
    parse_detail_page,
    parse_function_actions,
    parse_function_links,
    parse_function_page,
    parse_list_page,
    parse_login_response,
    parse_main_menu,
    parse_nodes,
    parse_schedule_page,
    parse_version_page,
)
from ..cmi.parser import parse_changer_page
from ..const import DOMAIN

_LOGGER = logging.getLogger(__name__)

_STORE_VERSION = 1
_SAVE_DELAY = 10  # seconds
# the C.M.I. keeps a session for 30 minutes
_TOKEN_LIFETIME = 25 * 60  # seconds
# a value is shown right after the list it comes from was read, no need to read it twice
_LIVE_LIST_LIFETIME = 15  # seconds

LEVEL_FACHMANN = "fachmann"
LEVEL_EXPERTE = "experte"
# user levels of the device menu, highest last
LEVEL_CODES = {LEVEL_FACHMANN: 1, LEVEL_EXPERTE: 2}


class CmiLoginRequired(CmiError):
    """The page needs a user level for which no valid password is stored."""


class CmiLoginRejected(CmiError):
    """The device did not accept the password."""


class CmiItemNotFound(CmiError):
    """The requested device, class or object does not exist."""


def get_client(hass: HomeAssistant, entry: ConfigEntry) -> CmiClient:
    """Return the client of the entry.

    The panel also has to work while the entry is not loaded, e.g. when a page is gone from the
    SD card and the entry waits for it to come back.
    """
    if entry.state is ConfigEntryState.LOADED:
        return entry.runtime_data.client
    return CmiClient(
        async_get_clientsession(hass),
        entry.data[CONF_HOST],
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
    )


class PanelStorage:
    """Persistent data of the panel for one C.M.I.: device cache, drafts and passwords."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store: Store[dict[str, Any]] = Store(
            hass, _STORE_VERSION, f"{DOMAIN}.{entry_id}", private=True
        )
        self.nodes: dict[str, dict[str, Any]] = {}
        self.drafts: dict[str, dict[str, Any]] = {}
        self.credentials: dict[str, dict[str, str]] = {}

    async def async_load(self) -> None:
        """Load the stored data."""
        data = await self._store.async_load() or {}
        self.nodes = data.get("nodes", {})
        self.drafts = data.get("drafts", {})
        self.credentials = data.get("credentials", {})

    def _data(self) -> dict[str, Any]:
        return {"nodes": self.nodes, "drafts": self.drafts, "credentials": self.credentials}

    def async_schedule_save(self) -> None:
        """Save soon; for data that could be read again."""
        self._store.async_delay_save(self._data, _SAVE_DELAY)

    async def async_save(self) -> None:
        """Save now; for what the user entered."""
        await self._store.async_save(self._data())

    async def async_remove(self) -> None:
        """Remove the stored data."""
        await self._store.async_remove()


@dataclass(slots=True)
class _LiveList:
    rows: list[ListRow]
    fetched: float


class Catalog:
    """Reads the devices of one C.M.I. for the panel."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, storage: PanelStorage) -> None:
        self._hass = hass
        self._entry = entry
        self._storage = storage
        self._tokens: dict[int, tuple[str, float]] = {}
        self._live: dict[tuple[int, str], _LiveList] = {}

    @property
    def _client(self) -> CmiClient:
        return get_client(self._hass, self._entry)

    def _node_cache(self, node: int) -> dict[str, Any]:
        return self._storage.nodes.setdefault(str(node), {})

    def _level(self, node: int) -> int:
        """Return the highest user level with a stored password."""
        stored = self._storage.credentials.get(str(node), {})
        return max((code for key, code in LEVEL_CODES.items() if key in stored), default=0)

    async def _async_cookie(self, node: int, *, renew: bool = False) -> str | None:
        """Return the session cookie of a device, or None without a valid password."""
        level = self._level(node)
        if level == 0:
            return None
        cached = self._tokens.get(node)
        now = time.monotonic()
        if cached is not None and not renew and now - cached[1] < _TOKEN_LIFETIME:
            token = cached[0]
        else:
            stored = self._storage.credentials[str(node)]
            level_key = next(key for key, code in LEVEL_CODES.items() if code == level)
            token = parse_login_response(
                await self._client.async_login(node, level, stored[level_key])
            )
            if token is None:
                _LOGGER.warning("The stored password of node %s was not accepted", node)
                self._tokens.pop(node, None)
                return None
            self._tokens[node] = (token, now)
        return f"canremote{node}={token}"

    async def _async_menu_page(self, node: int, code: str) -> str:
        """Read a menu page, logging in if the device asks for it."""
        html = await self._client.async_get_menu_page(code, cookie=await self._async_cookie(node))
        if not is_login_page(html):
            return html
        cookie = await self._async_cookie(node, renew=True)
        if cookie is not None:
            html = await self._client.async_get_menu_page(code, cookie=cookie)
            if not is_login_page(html):
                return html
        raise CmiLoginRequired(f"Page {code} needs a user level")

    async def async_get_nodes(self) -> list[dict[str, Any]]:
        """Return the devices and drop the cache of those whose fingerprint changed."""
        result: list[dict[str, Any]] = []
        for info in parse_nodes(await self._client.async_get_nodes()):
            cache = self._node_cache(info.node)
            changed = False
            supported = has_device_menu(await self._client.async_get_node_tile(info.node))
            if supported:
                version = parse_version_page(
                    await self._async_menu_page(info.node, menu_code(info.node, MENU_VERSION))
                )
                if version is not None:
                    changed = cache.get("fingerprint") not in (None, version.fingerprint)
                    if changed:
                        _LOGGER.debug("Configuration of node %s changed", info.node)
                        cache.clear()
                        self._live = {k: v for k, v in self._live.items() if k[0] != info.node}
                    cache.update(
                        fingerprint=version.fingerprint,
                        version=version.version,
                        serial=version.serial,
                    )
            stored = self._storage.credentials.get(str(info.node), {})
            result.append(
                {
                    "node": info.node,
                    "type": info.type_name,
                    "supported": supported,
                    "version": cache.get("version"),
                    "serial": cache.get("serial"),
                    "changed": changed,
                    "credentials": {key: key in stored for key in LEVEL_CODES},
                }
            )
        self._storage.async_schedule_save()
        return result

    async def async_get_groups(self, node: int, parent: str | None = None) -> list[dict[str, Any]]:
        """Return the entries of the main menu or of a folder, from the cache if possible."""
        cache = self._node_cache(node)
        labels: dict[str, str] = cache.setdefault("menu", {})
        loaded: list[str] = cache.setdefault("loaded_menus", [])
        menu_key = parent or ""
        if menu_key not in loaded:
            if parent is None:
                html = await self._async_menu_page(node, menu_code(node, MENU_MAIN))
                entries = [(entry.menu, entry.label) for entry in parse_main_menu(html)]
            else:
                folder = _object_class(parent)
                html = await self._async_menu_page(node, menu_code(node, folder.menu))
                entries = [
                    (int(row.target[2:4], 16), row.name)
                    for row in parse_list_page(html)
                    if row.target and row.target.endswith("5800")
                ]
            labels.update({str(menu): label for menu, label in entries if menu is not None})
            loaded.append(menu_key)
            self._storage.async_schedule_save()
        return [
            {
                "key": cls.key,
                "label": labels[str(cls.menu)],
                "implemented": cls.implemented,
                "folder": cls.is_folder,
                "system_group": cls.system_group,
            }
            for cls in OBJECT_CLASSES.values()
            if cls.parent == parent and str(cls.menu) in labels
        ]

    async def _async_live_rows(self, node: int, cls: ObjectClass) -> list[ListRow]:
        """Return the rows of a list read moments ago, or read it."""
        live = self._live.get((node, cls.key))
        if live is not None and time.monotonic() - live.fetched <= _LIVE_LIST_LIFETIME:
            return live.rows
        return await self._async_read_list(node, cls)

    async def _async_read_list(self, node: int, cls: ObjectClass) -> list[ListRow]:
        rows = parse_list_page(await self._async_menu_page(node, menu_code(node, cls.menu)))
        self._live[(node, cls.key)] = _LiveList(rows, time.monotonic())
        # a renamed object may have been reconfigured on the controller as well
        cache = self._node_cache(node)
        names = cache.setdefault("names", {}).setdefault(cls.key, {})
        summaries = cache.setdefault("summaries", {})
        for row in rows:
            if row.number is None:
                continue
            if names.get(str(row.number), row.name) != row.name:
                summaries.pop(f"{cls.key}:{row.number}", None)
            names[str(row.number)] = row.name
        self._storage.async_schedule_save()
        return rows

    async def async_get_objects(
        self, node: int, class_key: str, *, cached: bool = False
    ) -> list[dict[str, Any]] | None:
        """Return the used objects of a class with their values; or the last known, if any."""
        cls = _class_with_objects(class_key)
        cache = self._node_cache(node).setdefault("objects", {})
        if cached:
            return cache.get(class_key)
        if cls.has_dynamic_points:
            return await self._async_function_rows(node, cls)
        rows = await self._async_read_list(node, cls)
        objects = [
            {
                "instance": row.number,
                "name": row.name,
                "values": row.values,
                "pair": row.is_pair,
                "has_error": row.has_error,
            }
            for row in rows
            if row.number is not None and row.used
        ]
        cache[class_key] = objects
        self._storage.async_schedule_save()
        return objects

    async def _async_function_rows(self, node: int, cls: ObjectClass) -> list[dict[str, Any]]:
        """Return the functions or CORA devices; the list shows no values, so it is kept."""
        cache = self._node_cache(node).setdefault("objects", {})
        stored = cache.get(cls.key)
        if stored is None:
            rows = await self._async_read_list(node, cls)
            stored = [
                {
                    "instance": row.number,
                    "name": row.name,
                    "values": [],
                    "pair": False,
                    "unnamed": row.name == FUNCTION_UNNAMED,
                }
                for row in rows
                if row.number is not None
            ]
            cache[cls.key] = stored
            self._storage.async_schedule_save()
        types = self._node_cache(node).get(_cache_name(cls, "function_types"), {})
        return [{**row, "function_type": types.get(str(row["instance"]))} for row in stored]

    def _cached_function_type(self, node: int, cls: ObjectClass, instance: int) -> str | None:
        return self._node_cache(node).get(_cache_name(cls, "function_types"), {}).get(str(instance))

    def _store_function_type(
        self, node: int, cls: ObjectClass, instance: int, function_type: str
    ) -> None:
        types = self._node_cache(node).setdefault(_cache_name(cls, "function_types"), {})
        types[str(instance)] = function_type
        self._storage.async_schedule_save()

    async def async_get_function_type(
        self, node: int, instance: int, class_key: str = FUNCTION_CLASS
    ) -> str | None:
        """Return the type of a function or CORA device, which is kept as it is slow to read."""
        cls = _class_with_pages(class_key)
        cached = self._cached_function_type(node, cls, instance)
        if cached is not None:
            return cached
        function_type = await self._async_read_function_type(node, cls, instance)
        if function_type is not None:
            self._store_function_type(node, cls, instance, function_type)
        return function_type

    async def _async_read_function_type(
        self, node: int, cls: ObjectClass, instance: int
    ) -> str | None:
        """Read a type from the general page if a password allows it, a few times faster."""
        sub_index = instance + cls.instance_offset
        if self._level(node) > 0:
            try:
                rows = parse_detail_page(
                    await self._async_menu_page(
                        node, page_code(node, sub_index - 1, FUNCTION_GENERAL_PAGE)
                    )
                )
            except CmiLoginRequired:
                _LOGGER.debug("No access to the general page of %s %s", cls.key, instance)
            else:
                if rows:
                    return rows[0].value
        return await self._async_changer_current(node, sub_index, FUNCTION_TYPE_INDEX)

    async def async_load_function_types(
        self,
        node: int,
        read_values: Callable[[Mapping[str, str]], Awaitable[dict[str, str]]] | None,
        class_key: str = FUNCTION_CLASS,
    ) -> dict[str, str]:
        """Read the types of all functions at once if allowed; return all that are known."""
        cls = _class_with_pages(class_key)
        rows = await self._async_function_rows(node, cls)
        missing = [row["instance"] for row in rows if not row["function_type"]]
        if missing and read_values is not None:
            addresses = {
                f"f{instance}": page_address(
                    node, instance + cls.instance_offset, FUNCTION_TYPE_INDEX
                )
                for instance in missing
            }
            try:
                values = await read_values(addresses)
            except CmiError as err:
                _LOGGER.debug("Reading types through a helper page failed: %s", err)
            else:
                for name, value in values.items():
                    self._store_function_type(node, cls, int(name[1:]), value)
        return dict(self._node_cache(node).get(_cache_name(cls, "function_types"), {}))

    async def async_get_function_links(
        self, node: int, instance: int, class_key: str = FUNCTION_CLASS
    ) -> list[dict[str, str]]:
        """Return the further pages of the parameters of a function, from the cache if possible."""
        cls = _class_with_pages(class_key)
        cache = self._node_cache(node).setdefault(_cache_name(cls, "function_links"), {})
        links = cache.get(str(instance))
        # entries of an earlier version do not list their values yet
        if links is None or any("points" not in link for link in links):
            html = await self._async_menu_page(
                node,
                page_code(
                    node,
                    instance + cls.instance_offset - 1,
                    FUNCTION_SECTION_PAGES["parameters"],
                ),
            )
            links = [
                {
                    "section": section,
                    "label": label,
                    "points": await self._async_section_points(node, cls, instance, section),
                }
                for section, label in parse_function_links(html)
            ]
            cache[str(instance)] = links
            self._storage.async_schedule_save()
        return links

    async def _async_section_points(
        self, node: int, cls: ObjectClass, instance: int, section: str
    ) -> list[str]:
        """Return which values a further page has, to mark it in the tree."""
        page_type = function_section_page(section)
        assert page_type is not None
        html = await self._async_menu_page(
            node, page_code(node, instance + cls.instance_offset - 1, page_type)
        )
        schedule = parse_schedule_page(html)
        if schedule is None:
            values = _parse_section(html, cls, section)
            return [value.point for value in values if value.point]
        return [
            *(day.point for day in schedule.days),
            *(time_of_day.point for window in schedule.windows for time_of_day in window),
        ]

    async def async_get_function_section(
        self,
        node: int,
        instance: int,
        section: str,
        *,
        refresh: bool = False,
        class_key: str = FUNCTION_CLASS,
    ) -> dict[str, Any]:
        """Return the values of a section of a function or CORA device, always read live."""
        cls = _class_with_pages(class_key)
        page_type = function_section_page(section)
        if page_type is None:
            raise CmiItemNotFound(section)
        html = await self._async_menu_page(
            node, page_code(node, instance + cls.instance_offset - 1, page_type)
        )
        schedule = parse_schedule_page(html)
        section_label = None
        if section.startswith(FUNCTION_SUB_PREFIX):
            links = await self.async_get_function_links(node, instance, cls.key)
            section_label = next(
                (link["label"] for link in links if link["section"] == section), None
            )
        values = [] if schedule else _parse_section(html, cls, section, section_label or "")
        if section == "parameters":
            values += await self._async_actions(node, cls, instance, html)
        changeable = await self._async_changeable_points(
            node,
            cls,
            instance,
            section,
            [value.point for value in values if not value.action],
            refresh=refresh,
        )
        rows = await self._async_function_rows(node, cls)
        row = next((r for r in rows if r["instance"] == instance), None)
        if row is None:
            raise CmiItemNotFound(f"{cls.key} {instance} of node {node}")
        function_type = await self.async_get_function_type(node, instance, cls.key)
        return {
            "instance": instance,
            "name": function_type if row["unnamed"] and function_type else row["name"],
            "pair": False,
            "fields": {"function_type": function_type},
            "settings": [],
            "section_label": section_label,
            "schedule": _schedule_as_dict(schedule) if schedule else None,
            "points": [
                {
                    "point": value.point,
                    "label": value.label,
                    "section": value.section,
                    "value": None if value.action else value.value,
                    "changeable": changeable.get(value.point or "", False),
                    "action": value.action,
                }
                for value in values
            ],
        }

    async def _async_actions(
        self, node: int, cls: ObjectClass, instance: int, html: str
    ) -> list[FunctionValue]:
        """Return the actions of a parameter page; those with a state as switches with it."""
        actions = parse_function_actions(html)
        if cls.key != FUNCTION_CLASS or not actions:
            return actions
        if await self._async_function_type_id(node, cls, instance) not in TOGGLE_FUNCTION_TYPES:
            return actions
        values = []
        for action in actions:
            toggle = function_toggle_point(action.point) if action.point else None
            if toggle is None:
                values.append(action)
                continue
            point = function_data_point(toggle)
            assert point.write_index is not None
            state = await self._async_changer_current(
                node, instance + cls.instance_offset, point.write_index
            )
            value = {"0": "OFF", "1": "ON"}.get(state or "", state or "")
            values.append(FunctionValue(toggle, action.label, value, action.section))
        return values

    async def _async_function_type_id(
        self, node: int, cls: ObjectClass, instance: int
    ) -> int | None:
        """Return the number of the type of a function, which does not depend on the language."""
        cache = self._node_cache(node).setdefault(_cache_name(cls, "function_type_ids"), {})
        if str(instance) not in cache:
            html = await self._client.async_get_changer_page(
                page_address(node, instance + cls.instance_offset, FUNCTION_TYPE_INDEX)
            )
            changer = parse_changer_page(html, f"{node}/{instance}/type")
            option = changer.options.get(changer.current or "") if changer is not None else None
            cache[str(instance)] = int(option) if option and option.isdecimal() else None
            self._storage.async_schedule_save()
        return cache[str(instance)]

    async def _async_changeable_points(
        self,
        node: int,
        cls: ObjectClass,
        instance: int,
        section: str,
        points: list[str | None],
        *,
        refresh: bool,
    ) -> dict[str, bool]:
        """Return which values can be changed; an input only while it has a fixed value."""
        if section == "outputs":
            return {}
        if section == "parameters" or section.startswith(FUNCTION_SUB_PREFIX):
            # the menu only gives an address to a parameter that can be changed
            return {point: True for point in points if point}
        cache = self._node_cache(node).setdefault(_cache_name(cls, "function_changeable"), {})
        changeable: dict[str, bool] = cache.setdefault(str(instance), {})
        for point in points:
            if point and (refresh or point not in changeable):
                write_index = function_data_point(point, cls.output_stride).write_index
                assert write_index is not None
                html = await self._client.async_get_changer_page(
                    page_address(node, instance + cls.instance_offset, write_index)
                )
                changeable[point] = parse_changer_page(html, point) is not None
                self._storage.async_schedule_save()
        return changeable

    async def _async_changer_current(self, node: int, sub_index: int, index: int) -> str | None:
        """Return the current value of a form; ``sub_index`` is 1-based as page_address takes it."""
        html = await self._client.async_get_changer_page(page_address(node, sub_index, index))
        changer = parse_changer_page(html, f"{node}/{sub_index}/{index:04X}")
        return changer.current if changer is not None else None

    async def _async_has_substitute(self, node: int, cls: ObjectClass, instance: int) -> bool:
        """Return whether a bus input has a value set for a timeout: option 0 keeps the last."""
        if cls.substitute_setting is None:
            return False
        html = await self._client.async_get_changer_page(
            page_address(node, instance, cls.substitute_setting)
        )
        changer = parse_changer_page(html, f"{node}/{instance}/substitute")
        if changer is None or changer.current is None:
            return False
        return changer.options.get(changer.current) != "0"

    async def _async_summary(
        self, node: int, cls: ObjectClass, instance: int, *, refresh: bool
    ) -> dict[str, Any]:
        summaries = self._node_cache(node).setdefault("summaries", {})
        key = f"{cls.key}:{instance}"
        level = self._level(node)
        cached = summaries.get(key)
        # entries of an earlier version do not know about a substitute value yet
        if (
            cached is not None
            and cached["level"] == level
            and "substitute" in cached
            and not refresh
        ):
            return cached

        # the change forms need no login, unlike the settings pages
        fields = {
            field.key: await self._async_changer_current(node, instance, field.read_index)
            for field in cls.summary
        }
        settings: list[dict[str, str | None]] = []
        if level > 0 and cls.settings_page_type is not None:
            try:
                html = await self._async_menu_page(
                    node, page_code(node, instance - 1, cls.settings_page_type)
                )
            except CmiLoginRequired:
                _LOGGER.debug("No access to the settings of %s %s", cls.key, instance)
            else:
                settings = [
                    {"section": row.section, "label": row.label, "value": row.value}
                    for row in parse_detail_page(html)
                ]
        changeable: dict[str, bool] = {}
        for point in cls.points:
            if point.write_index is not None:
                html = await self._client.async_get_changer_page(
                    page_address(node, instance, point.write_index)
                )
                changeable[point.key] = parse_changer_page(html, point.key) is not None
        summary = {
            "level": level,
            "fields": fields,
            "settings": settings,
            "changeable": changeable,
            "substitute": await self._async_has_substitute(node, cls, instance),
        }
        summaries[key] = summary
        self._storage.async_schedule_save()
        return summary

    async def async_get_details(
        self, node: int, class_key: str, instance: int, *, refresh: bool = False
    ) -> dict[str, Any]:
        """Return summary, data points and current values of an object."""
        system = OBJECT_CLASSES.get(class_key)
        if system is not None and system.system_group is not None:
            return await self._async_get_system_values(node, system)
        cls = _class_with_objects(class_key)
        if cls.has_dynamic_points:
            raise CmiItemNotFound(f"{class_key} needs a section")
        rows = await self._async_live_rows(node, cls)
        row = next((r for r in rows if r.number == instance), None)
        if row is None:
            raise CmiItemNotFound(f"{class_key} {instance} of node {node}")

        summary = await self._async_summary(node, cls, instance, refresh=refresh)

        counters: list[str] = []
        if cls.counters_page_type is not None:
            try:
                html = await self._async_menu_page(
                    node, page_code(node, instance - 1, cls.counters_page_type)
                )
            except CmiLoginRequired:
                _LOGGER.debug("No access to the counters of %s %s", class_key, instance)
            else:
                counters = [detail.value for detail in parse_detail_page(html)]

        points = []
        for point in cls.points:
            value = None
            if point.list_value is not None and point.list_value < len(row.values):
                value = row.values[point.list_value]
            elif point.counter_row is not None and point.counter_row < len(counters):
                value = counters[point.counter_row]
            data = {
                "point": point.key,
                "value": value,
                "changeable": summary["changeable"].get(point.key, False),
            }
            if cls.substitute_setting is not None:
                data["on_error"] = {
                    "modes": [
                        mode
                        for mode in ON_ERROR_MODES
                        if mode != ON_ERROR_SUBSTITUTE or summary["substitute"]
                    ],
                    "default": (
                        ON_ERROR_SUBSTITUTE if summary["substitute"] else ON_ERROR_UNAVAILABLE
                    ),
                }
            points.append(data)
        return {
            "instance": instance,
            "name": row.name,
            "pair": row.is_pair,
            "has_error": row.has_error,
            "fields": summary["fields"],
            "settings": summary["settings"],
            "points": points,
        }

    async def _async_get_system_values(self, node: int, cls: ObjectClass) -> dict[str, Any]:
        """Return a list of system values, whose rows have no numbers: their position counts."""
        assert cls.system_group is not None
        rows = await self._async_read_list(node, cls)
        await self.async_get_groups(node, cls.parent)
        return {
            "object_class": SYSTEM_OBJECT_CLASS,
            "instance": cls.system_group,
            "name": self._node_cache(node)["menu"].get(str(cls.menu), cls.key),
            "pair": False,
            "fields": {},
            "settings": [],
            "points": [
                {
                    "point": system_point(cls.system_group, position),
                    "label": row.name,
                    "section": None,
                    "value": row.values[0] if row.values else None,
                    "changeable": False,
                }
                for position, row in enumerate(rows)
            ],
        }

    async def async_refresh(self, node: int) -> None:
        """Forget all that is cached about a device."""
        self._storage.nodes.pop(str(node), None)
        self._live = {key: value for key, value in self._live.items() if key[0] != node}
        await self._storage.async_save()

    async def async_set_credentials(self, node: int, level: str, password: str | None) -> None:
        """Store the password of a user level after checking it, or remove it."""
        stored = self._storage.credentials.setdefault(str(node), {})
        if password is None:
            stored.pop(level, None)
        else:
            answer = await self._client.async_login(node, LEVEL_CODES[level], password)
            if parse_login_response(answer) is None:
                raise CmiLoginRejected(f"Password rejected for node {node}")
            stored[level] = password
        self._tokens.pop(node, None)
        await self._storage.async_save()


def _schedule_as_dict(schedule: Schedule) -> dict[str, Any]:
    return {
        "programs": [
            {"section": program.section, "label": program.label, "selected": program.selected}
            for program in schedule.programs
        ],
        "days": [
            {"point": day.point, "label": day.label, "active": day.active} for day in schedule.days
        ],
        "windows": [
            {
                "begin": {"point": begin.point, "value": begin.value},
                "end": {"point": end.point, "value": end.value},
            }
            for begin, end in schedule.windows
        ],
    }


def _cache_name(cls: ObjectClass, name: str) -> str:
    """Return the cache key of a class with the pages of a function; functions keep theirs."""
    return name if cls.key == FUNCTION_CLASS else f"{cls.key}_{name}"


def _class_with_pages(key: str) -> ObjectClass:
    cls = _object_class(key)
    if not cls.has_dynamic_points:
        raise CmiItemNotFound(key)
    return cls


def _parse_section(
    html: str, cls: ObjectClass, section: str, fallback_label: str = ""
) -> list[FunctionValue]:
    return parse_function_page(
        html,
        section,
        fallback_label=fallback_label,
        input_page=cls.input_page,
        first_output_page=cls.first_output_page,
    )


def _class_with_objects(key: str) -> ObjectClass:
    cls = _object_class(key)
    if not cls.has_objects:
        raise CmiItemNotFound(key)
    return cls


def _object_class(key: str) -> ObjectClass:
    cls = OBJECT_CLASSES.get(key)
    if cls is None:
        raise CmiItemNotFound(key)
    return cls
