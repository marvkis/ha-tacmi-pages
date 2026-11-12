"""Drafts of generated API pages and their way onto the C.M.I.

A published page is a config subentry with the flag ``managed``. Drafts are kept apart in the
store of the panel because every change of a subentry reloads the config entry.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Iterable, Mapping
from types import MappingProxyType
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState, ConfigSubentry
from homeassistant.const import CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util.ulid import ulid_now

from ..cmi.addressing import ON_ERROR_STATUS, SUBSTITUTE_SUFFIX, PageObject
from ..cmi.api import CmiClient, CmiError
from ..cmi.const import SCHEMATIC_DIRECTORY
from ..cmi.menu import parse_sd_listing, parse_sd_sizes
from ..cmi.page_builder import build_page, build_value_page, has_managed_marker
from ..cmi.parser import parse_page
from ..const import (
    CONF_INTERVAL_ENTITY,
    CONF_MANAGED,
    CONF_OBJECTS,
    CONF_PAGE_ID,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    MAX_PAGE_ID,
    SUBENTRY_TYPE_PAGE,
)
from .catalog import PanelStorage, get_client

_LOGGER = logging.getLogger(__name__)

# reading time grows with the values on a page, and this keeps one request well below the timeout
_HELPER_PAGE_VALUES = 100
# An upload that overlaps another request to the C.M.I. (a browser, another tool) arrives cut
# short without any error, so its size is checked and it is sent once more.
_UPLOAD_ATTEMPTS = 2

# the answers of the C.M.I. for a value it cannot deliver
_ERROR_VALUES = ("Nodes-error", "No data found", "keine Daten gefunden")


class PublishError(CmiError):
    """A page cannot be changed; ``code`` is translated by the panel."""

    def __init__(self, code: str, message: str = "") -> None:
        super().__init__(message or code)
        self.code = code


def parse_objects(objects: Iterable[dict[str, Any]]) -> list[PageObject]:
    """Validate objects sent by the panel; the addresses are always derived here."""
    try:
        parsed = [PageObject.from_dict(obj) for obj in objects]
    except (KeyError, StopIteration, TypeError, ValueError) as err:
        raise PublishError("invalid_object", repr(err)) from err
    if len({obj.key for obj in parsed}) != len(parsed):
        raise PublishError("invalid_object", "duplicate object")
    return parsed


def _used_page_ids(files: Iterable[str]) -> set[int]:
    """Return the IDs of all pages, whatever part of a page exists (.CGI, .html, .PNG)."""
    used: set[int] = set()
    for name in files:
        stem = name.partition(".")[0]
        if stem.isdecimal():
            used.add(int(stem))
    return used


class PagePublisher:
    """Manages the drafts and generated pages of one C.M.I."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, storage: PanelStorage) -> None:
        self._hass = hass
        self._entry = entry
        self._storage = storage
        self._lock = asyncio.Lock()

    @property
    def _client(self) -> CmiClient:
        return get_client(self._hass, self._entry)

    def _subentry(self, page: str) -> ConfigSubentry | None:
        subentry = self._entry.subentries.get(page)
        if subentry is not None and subentry.subentry_type != SUBENTRY_TYPE_PAGE:
            return None
        return subentry

    def list_pages(self) -> list[dict[str, Any]]:
        """Return all pages of the C.M.I. with their drafts."""
        pages: list[dict[str, Any]] = []
        for subentry_id, subentry in self._entry.subentries.items():
            if subentry.subentry_type != SUBENTRY_TYPE_PAGE:
                continue
            draft = self._storage.drafts.get(subentry_id)
            pages.append(
                {
                    "id": subentry_id,
                    "title": subentry.title,
                    "page_id": subentry.data[CONF_PAGE_ID],
                    "scan_interval": subentry.data.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL),
                    "interval_entity": bool(subentry.data.get(CONF_INTERVAL_ENTITY)),
                    "managed": bool(subentry.data.get(CONF_MANAGED)),
                    "objects": list(subentry.data.get(CONF_OBJECTS, [])),
                    "draft": draft,
                    "device_id": self._device_id(subentry_id),
                }
            )
        pages += [
            {
                "id": page,
                "title": draft["title"],
                "page_id": None,
                "scan_interval": draft["scan_interval"],
                "interval_entity": bool(draft.get("interval_entity")),
                "managed": True,
                "objects": [],
                "draft": draft,
                "device_id": None,
            }
            for page, draft in self._storage.drafts.items()
            if page not in self._entry.subentries
        ]
        return pages

    def _device_id(self, subentry_id: str) -> str | None:
        """Return the device of a page, which exists once it has entities."""
        registry = dr.async_get(self._hass)
        for device in dr.async_entries_for_config_entry(registry, self._entry.entry_id):
            if (DOMAIN, subentry_id) in device.identifiers:
                return device.id
        return None

    async def async_save_draft(
        self,
        page: str | None,
        title: str,
        scan_interval: int,
        objects: list[dict[str, Any]],
        interval_entity: bool = False,
    ) -> str:
        """Store the draft of a page; without ``page`` it starts a new one. Return its id."""
        if not title.strip():
            raise PublishError("invalid_title")
        if page is None:
            page = ulid_now()
        elif page in self._entry.subentries:
            subentry = self._subentry(page)
            if subentry is None or not subentry.data.get(CONF_MANAGED):
                raise PublishError("foreign_page")
        elif page not in self._storage.drafts:
            raise PublishError("not_found")
        self._storage.drafts[page] = {
            "title": title.strip(),
            "scan_interval": scan_interval,
            "interval_entity": interval_entity,
            "objects": [obj.as_dict() for obj in parse_objects(objects)],
        }
        await self._storage.async_save()
        return page

    async def async_discard_draft(self, page: str) -> None:
        """Forget the unpublished changes of a page."""
        if self._storage.drafts.pop(page, None) is not None:
            await self._storage.async_save()

    async def _async_page_is_ours(self, page_id: int) -> bool:
        return has_managed_marker(await self._client.async_get_page(page_id))

    async def async_publish(self, page: str) -> dict[str, Any]:
        """Generate and upload a page and make it a subentry; the entry reloads after this.

        Nothing but the upload touches the C.M.I. A failure leaves the draft in place.
        """
        async with self._lock:
            return await self._async_publish_locked(page)

    async def _async_publish_locked(self, page: str) -> dict[str, Any]:
        subentry = self._subentry(page)
        draft = self._storage.drafts.get(page)
        if subentry is not None and not subentry.data.get(CONF_MANAGED):
            raise PublishError("foreign_page")
        if subentry is None and draft is None:
            raise PublishError("not_found")

        old_objects = parse_objects(subentry.data.get(CONF_OBJECTS, [])) if subentry else []
        raw_objects = draft["objects"] if draft else subentry.data[CONF_OBJECTS]
        objects = parse_objects(raw_objects)
        if not objects:
            raise PublishError("no_objects")

        client = self._client
        files = parse_sd_listing(await client.async_list_schematic_files(), SCHEMATIC_DIRECTORY)
        if subentry is not None:
            page_id: int = subentry.data[CONF_PAGE_ID]
        else:
            page_id = self._free_page_id(files)
        file_exists = f"{page_id}.CGI".lower() in {name.lower() for name in files}
        # the upload overwrites without asking: never replace what is not ours, whatever we
        # believe to know about this ID
        if file_exists and not await self._async_page_is_ours(page_id):
            raise PublishError("foreign_page", f"Page {page_id} was not generated here")

        try:
            await self._async_upload(page_id, build_page(objects))
            warnings = await self._async_check_page(page_id, objects)
        except CmiError:
            await self._async_restore_page(page_id, old_objects, file_exists)
            raise

        title = draft["title"] if draft else subentry.title
        scan_interval = draft["scan_interval"] if draft else subentry.data.get(CONF_SCAN_INTERVAL)
        data = {
            CONF_PAGE_ID: page_id,
            CONF_SCAN_INTERVAL: scan_interval or DEFAULT_SCAN_INTERVAL,
            CONF_MANAGED: True,
            CONF_OBJECTS: [obj.as_dict() for obj in objects],
            CONF_INTERVAL_ENTITY: bool(
                draft.get("interval_entity") if draft else subentry.data.get(CONF_INTERVAL_ENTITY)
            ),
        }
        if draft is not None:
            del self._storage.drafts[page]
            await self._storage.async_save()
        if subentry is None:
            subentry = ConfigSubentry(
                data=MappingProxyType(data),
                # a page keeps its id from draft to subentry
                subentry_id=page,
                subentry_type=SUBENTRY_TYPE_PAGE,
                title=title,
                unique_id=str(page_id),
            )
            self._hass.config_entries.async_add_subentry(self._entry, subentry)
        else:
            self._remove_stale_entities(subentry.subentry_id, old_objects, objects)
            self._hass.config_entries.async_update_subentry(
                self._entry, subentry, data=data, title=title
            )
        # while an entry waits for its pages there is no update listener: this may have been the
        # page it was waiting for
        if self._entry.state is ConfigEntryState.SETUP_RETRY:
            self._hass.config_entries.async_schedule_reload(self._entry.entry_id)
        return {"id": subentry.subentry_id, "page_id": page_id, "warnings": warnings}

    async def async_read_values(self, addresses: Mapping[str, str]) -> dict[str, str]:
        """Read many addresses at once through a short-lived page, the text values of them.

        It takes a free ID and is deleted right after, whatever happens in between.
        """
        async with self._lock:
            client = self._client
            files = parse_sd_listing(await client.async_list_schematic_files(), SCHEMATIC_DIRECTORY)
            page_id = self._free_page_id(files)
            names = list(addresses)
            result: dict[str, str] = {}
            try:
                for start in range(0, len(names), _HELPER_PAGE_VALUES):
                    part = {
                        name: addresses[name] for name in names[start : start + _HELPER_PAGE_VALUES]
                    }
                    await self._async_upload(page_id, build_value_page(part))
                    for entry in parse_page(await client.async_get_page(page_id)):
                        if isinstance(entry.value, str) and entry.value:
                            result[entry.short_name] = entry.value
            finally:
                try:
                    await client.async_delete_page(page_id)
                except CmiError as err:
                    _LOGGER.warning("Could not delete helper page %s: %s", page_id, err)
            return result

    async def _async_upload(self, page_id: int, source: bytes) -> None:
        """Upload a page and make sure it arrived complete; raises PublishError if it did not."""
        name = f"{page_id}.CGI"
        size = None
        for _attempt in range(_UPLOAD_ATTEMPTS):
            await self._client.async_upload_page(page_id, source)
            listing = await self._client.async_list_schematic_files()
            size = parse_sd_sizes(listing, SCHEMATIC_DIRECTORY).get(name)
            if size == len(source):
                return
            _LOGGER.debug("Page %s arrived with %s of %s bytes", page_id, size, len(source))
        raise PublishError(
            "upload_incomplete", f"Page {page_id} arrived with {size} of {len(source)} bytes"
        )

    def _free_page_id(self, files: Iterable[str]) -> int:
        """Return the highest free ID; IDs of the TA-Designer start at the other end."""
        used = _used_page_ids(files)
        used |= {
            sub.data[CONF_PAGE_ID]
            for sub in self._entry.subentries.values()
            if sub.subentry_type == SUBENTRY_TYPE_PAGE
        }
        for page_id in range(MAX_PAGE_ID, 0, -1):
            if page_id not in used:
                return page_id
        raise PublishError("no_free_page_id")

    async def _async_restore_page(
        self, page_id: int, old_objects: list[PageObject], existed: bool
    ) -> None:
        """Put back what was there before a page that cannot be used, as far as possible."""
        try:
            if existed and old_objects:
                await self._async_upload(page_id, build_page(old_objects))
            elif not existed:
                await self._client.async_delete_page(page_id)
        except CmiError as err:
            _LOGGER.warning("Could not restore page %s: %s", page_id, err)

    async def _async_check_page(self, page_id: int, objects: list[PageObject]) -> list[str]:
        """Read the uploaded page back and return the objects it cannot deliver."""
        entries = parse_page(await self._client.async_get_page(page_id))
        if not entries:
            # a page without any value would keep the whole entry from loading
            raise PublishError("page_unreadable", f"Page {page_id} delivers no values")
        by_name = {entry.short_name: entry for entry in entries}
        warnings = []
        for obj in objects:
            entry = by_name.get(obj.key)
            substitute = by_name.get(f"{obj.key}{SUBSTITUTE_SUFFIX}")
            if entry is not None and entry.value == "" and substitute is not None:
                entry = substitute
            # an unused object answers with nothing at all
            if entry is None or (
                isinstance(entry.value, str)
                and (not entry.value or any(error in entry.value for error in _ERROR_VALUES))
            ):
                warnings.append(obj.key)
        return warnings

    def _remove_stale_entities(
        self, subentry_id: str, old_objects: list[PageObject], objects: list[PageObject]
    ) -> None:
        """Remove the entities of removed objects and of those that change their platform."""
        new_write = {obj.key: obj.writable for obj in objects}
        new_mode = {obj.key: obj.error_mode for obj in objects}
        stale = {
            f"{subentry_id}_{obj.key}"
            for obj in old_objects
            if new_write.get(obj.key) != obj.writable
        }
        stale |= {
            f"{subentry_id}_{obj.key}_error"
            for obj in old_objects
            if obj.error_mode == ON_ERROR_STATUS and new_mode.get(obj.key) != ON_ERROR_STATUS
        }
        registry = er.async_get(self._hass)
        for entity in er.async_entries_for_config_entry(registry, self._entry.entry_id):
            if entity.unique_id in stale:
                registry.async_remove(entity.entity_id)

    async def async_delete(self, page: str) -> None:
        """Delete a draft or a generated page including its file; the entry reloads after this."""
        async with self._lock:
            subentry = self._subentry(page)
            if subentry is None:
                await self.async_discard_draft(page)
                return
            if not subentry.data.get(CONF_MANAGED):
                raise PublishError("foreign_page")
            page_id = subentry.data[CONF_PAGE_ID]
            files = parse_sd_listing(
                await self._client.async_list_schematic_files(), SCHEMATIC_DIRECTORY
            )
            if f"{page_id}.CGI".lower() in {name.lower() for name in files}:
                if await self._async_page_is_ours(page_id):
                    await self._client.async_delete_page(page_id)
                else:
                    _LOGGER.warning("Keeping file of page %s: it was not generated here", page_id)
            await self.async_discard_draft(page)
            self._hass.config_entries.async_remove_subentry(self._entry, page)
