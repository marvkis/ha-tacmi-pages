"""Config flow for the TA C.M.I. Pages integration.

The config entry is the C.M.I. connection (host, user name, password). Every API
page is a config subentry of type ``page`` with its own poll interval.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    OptionsFlow,
    SubentryFlowResult,
)
from homeassistant.const import (
    CONF_HOST,
    CONF_NAME,
    CONF_PASSWORD,
    CONF_SCAN_INTERVAL,
    CONF_USERNAME,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import (
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .cmi.api import CmiAuthError, CmiClient, CmiConnectionError
from .cmi.parser import parse_page
from .const import (
    CONF_INTERVAL_ENTITY,
    CONF_MANAGED,
    CONF_PAGE_ID,
    CONF_USE_HELPER_PAGE,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_USE_HELPER_PAGE,
    DOMAIN,
    MAX_PAGE_ID,
    MAX_SCAN_INTERVAL,
    MIN_SCAN_INTERVAL,
    SUBENTRY_TYPE_PAGE,
)

_LOGGER = logging.getLogger(__name__)

_PASSWORD_SELECTOR = TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))

# numeric input boxes: a Range validator alone is rendered as a slider by the frontend
_PAGE_ID_SELECTOR = NumberSelector(
    NumberSelectorConfig(min=1, max=MAX_PAGE_ID, step=1, mode=NumberSelectorMode.BOX)
)
_SCAN_INTERVAL_SELECTOR = NumberSelector(
    NumberSelectorConfig(
        min=MIN_SCAN_INTERVAL,
        max=MAX_SCAN_INTERVAL,
        step=1,
        mode=NumberSelectorMode.BOX,
        unit_of_measurement="s",
    )
)

USER_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_HOST): str,
        vol.Required(CONF_USERNAME): str,
        vol.Required(CONF_PASSWORD): _PASSWORD_SELECTOR,
    }
)

PAGE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_PAGE_ID, default=1): _PAGE_ID_SELECTOR,
        vol.Optional(CONF_NAME): str,
        vol.Required(CONF_SCAN_INTERVAL, default=DEFAULT_SCAN_INTERVAL): _SCAN_INTERVAL_SELECTOR,
        vol.Optional(CONF_INTERVAL_ENTITY, default=False): bool,
    }
)

PAGE_RECONFIGURE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME): str,
        vol.Required(CONF_PAGE_ID): _PAGE_ID_SELECTOR,
        vol.Required(CONF_SCAN_INTERVAL): _SCAN_INTERVAL_SELECTOR,
        vol.Optional(CONF_INTERVAL_ENTITY, default=False): bool,
    }
)

# the page ID of a generated page belongs to the file on the SD card
MANAGED_PAGE_RECONFIGURE_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_NAME): str,
        vol.Required(CONF_SCAN_INTERVAL): _SCAN_INTERVAL_SELECTOR,
        vol.Optional(CONF_INTERVAL_ENTITY, default=False): bool,
    }
)


def _normalize_host(host: str) -> str:
    """Strip scheme and slashes the user may have entered."""
    host = host.strip()
    for prefix in ("http://", "https://"):
        if host.lower().startswith(prefix):
            host = host[len(prefix) :]
    return host.strip("/")


def _client(hass: HomeAssistant, data: Mapping[str, Any]) -> CmiClient:
    return CmiClient(
        async_get_clientsession(hass),
        data[CONF_HOST],
        data[CONF_USERNAME],
        data[CONF_PASSWORD],
    )


async def _async_validate_connection(hass: HomeAssistant, data: Mapping[str, Any]) -> str | None:
    """Check host and credentials. Returns an error key or None."""
    try:
        await _client(hass, data).async_test_connection()
    except CmiAuthError:
        return "invalid_auth"
    except CmiConnectionError:
        return "cannot_connect"
    return None


async def _async_validate_page(
    hass: HomeAssistant, entry_data: Mapping[str, Any], page_id: int
) -> str | None:
    """Try to load and parse an API page. Returns an error key or None."""
    try:
        html = await _client(hass, entry_data).async_get_page(page_id)
    except CmiAuthError:
        return "invalid_auth"
    except CmiConnectionError:
        return "cannot_connect"
    try:
        entries = parse_page(html)
    except Exception:
        _LOGGER.exception("Unexpected error parsing the API page")
        return "unknown"
    if not entries:
        return "no_entries"
    return None


class CmiConfigFlow(ConfigFlow, domain=DOMAIN):
    """Config flow for a C.M.I. connection; API pages are added as subentries."""

    VERSION = 2

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """Return the supported subentry types."""
        return {SUBENTRY_TYPE_PAGE: PageSubentryFlow}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Return the options of a C.M.I."""
        return CmiOptionsFlow()

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Connect to a C.M.I."""
        errors: dict[str, str] = {}
        if user_input is not None:
            user_input = {**user_input, CONF_HOST: _normalize_host(user_input[CONF_HOST])}
            await self.async_set_unique_id(user_input[CONF_HOST].lower())
            self._abort_if_unique_id_configured()
            if error := await _async_validate_connection(self.hass, user_input):
                errors["base"] = error
            else:
                return self.async_create_entry(
                    title=f"C.M.I. {user_input[CONF_HOST]}", data=user_input
                )

        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(USER_SCHEMA, user_input),
            errors=errors,
        )

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        """Start a reauthentication flow."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask for new credentials."""
        errors: dict[str, str] = {}
        entry = self._get_reauth_entry()
        if user_input is not None:
            data = {**entry.data, **user_input}
            if error := await _async_validate_connection(self.hass, data):
                errors["base"] = error
            else:
                # the update listener of the entry reloads it
                return self.async_update_and_abort(entry, data_updates=user_input)

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_USERNAME, default=entry.data[CONF_USERNAME]): str,
                    vol.Required(CONF_PASSWORD): _PASSWORD_SELECTOR,
                }
            ),
            description_placeholders={"host": entry.data[CONF_HOST]},
            errors=errors,
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Change host and credentials of the C.M.I. for all its pages."""
        errors: dict[str, str] = {}
        entry = self._get_reconfigure_entry()
        if user_input is not None:
            user_input = {**user_input, CONF_HOST: _normalize_host(user_input[CONF_HOST])}
            unique_id = user_input[CONF_HOST].lower()
            if any(
                other.unique_id == unique_id and other.entry_id != entry.entry_id
                for other in self._async_current_entries(include_ignore=False)
            ):
                return self.async_abort(reason="already_configured")
            if error := await _async_validate_connection(self.hass, user_input):
                errors["base"] = error
            else:
                # the update listener of the entry reloads it
                return self.async_update_and_abort(
                    entry,
                    unique_id=unique_id,
                    title=f"C.M.I. {user_input[CONF_HOST]}",
                    data_updates=user_input,
                )

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=self.add_suggested_values_to_schema(USER_SCHEMA, user_input or entry.data),
            errors=errors,
        )


class CmiOptionsFlow(OptionsFlow):
    """Options of a C.M.I."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose whether the panel may use a helper page."""
        if user_input is not None:
            # the update listener of the entry reloads it; options of the panel, like the devices
            # whose messages are polled, stay as they are
            return self.async_create_entry(data={**self.config_entry.options, **user_input})
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_USE_HELPER_PAGE,
                        default=self.config_entry.options.get(
                            CONF_USE_HELPER_PAGE, DEFAULT_USE_HELPER_PAGE
                        ),
                    ): bool,
                }
            ),
        )


class PageSubentryFlow(ConfigSubentryFlow):
    """Add or reconfigure an API page (name and poll interval)."""

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Add an API page."""
        errors: dict[str, str] = {}
        entry = self._get_entry()
        if user_input is not None:
            page_id = int(user_input[CONF_PAGE_ID])
            if any(sub.unique_id == str(page_id) for sub in entry.subentries.values()):
                return self.async_abort(reason="already_configured")
            if error := await _async_validate_page(self.hass, entry.data, page_id):
                errors["base"] = error
            else:
                name = (user_input.get(CONF_NAME) or "").strip() or f"Page {page_id}"
                return self.async_create_entry(
                    title=name,
                    data={
                        CONF_PAGE_ID: page_id,
                        CONF_SCAN_INTERVAL: int(user_input[CONF_SCAN_INTERVAL]),
                        CONF_INTERVAL_ENTITY: bool(user_input.get(CONF_INTERVAL_ENTITY)),
                    },
                    unique_id=str(page_id),
                )

        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(PAGE_SCHEMA, user_input),
            errors=errors,
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> SubentryFlowResult:
        """Change name, API page ID and poll interval of an API page."""
        errors: dict[str, str] = {}
        entry = self._get_entry()
        subentry = self._get_reconfigure_subentry()
        managed = bool(subentry.data.get(CONF_MANAGED))
        if user_input is not None:
            page_id = subentry.data[CONF_PAGE_ID] if managed else int(user_input[CONF_PAGE_ID])
            if any(
                other.unique_id == str(page_id) and other.subentry_id != subentry.subentry_id
                for other in entry.subentries.values()
            ):
                return self.async_abort(reason="already_configured")
            # a changed page ID must point to a page that exists and has objects
            error = None
            if page_id != subentry.data[CONF_PAGE_ID]:
                error = await _async_validate_page(self.hass, entry.data, page_id)
            if error:
                errors["base"] = error
            else:
                # the update listener of the entry reloads it
                return self.async_update_and_abort(
                    entry,
                    subentry,
                    title=user_input[CONF_NAME].strip() or f"Page {page_id}",
                    unique_id=str(page_id),
                    data_updates={
                        CONF_PAGE_ID: page_id,
                        CONF_SCAN_INTERVAL: int(user_input[CONF_SCAN_INTERVAL]),
                        CONF_INTERVAL_ENTITY: bool(user_input.get(CONF_INTERVAL_ENTITY)),
                    },
                )

        return self.async_show_form(
            step_id="reconfigure",
            data_schema=self.add_suggested_values_to_schema(
                MANAGED_PAGE_RECONFIGURE_SCHEMA if managed else PAGE_RECONFIGURE_SCHEMA,
                user_input
                or {
                    CONF_NAME: subentry.title,
                    CONF_PAGE_ID: subentry.data[CONF_PAGE_ID],
                    CONF_SCAN_INTERVAL: subentry.data.get(
                        CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL
                    ),
                    CONF_INTERVAL_ENTITY: subentry.data.get(CONF_INTERVAL_ENTITY, False),
                },
            ),
            errors=errors,
        )
