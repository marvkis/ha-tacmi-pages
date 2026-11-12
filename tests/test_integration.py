"""Integration tests against a faked C.M.I. (needs pytest-homeassistant-custom-component)."""

from __future__ import annotations

import base64
from datetime import timedelta

import aiohttp
from homeassistant.config_entries import ConfigEntryState, ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.ta_cmi_pages.const import DOMAIN

BASE = "http://cmi.local"

API_PAGE = """
<html><body>
<div id="e1" class="changex2" adresse="1234">tempCollector Collector temp: 65.3 &deg;C</div>
<div id="e2">pumpOn Pump state: ON</div>
<div id="e3" class="changex2" adresse="77">hc1Mode Heating circuit 1 mode: Zeit/Auto</div>
<div id="e4" class="buttonx2 visible1" adresse="9"><span>btnParty</span> Party mode</div>
<div id="e5" class="changex2" adresse="55">solarStart Start time: 06:30</div>
<div id="e6">runtime Runtime: 1d 2h 3m</div>
<div id="e7" class="changex2" adresse="56">hc1Delay Delay: 000d 00h 05m 30.0s</div>
<div id="e8">outsideTemp Outside temp: 12.5 &deg;C</div>
<div id="e9" class="changex2" adresse="88">broken Form that fails: 1.0 K</div>
</body></html>
"""

SELECT_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="77">
<select name="changetox2"><option value="0">Zeit/Auto</option>
<option value="1">Normal</option><option value="2">Abgesenkt</option></select>
"""
NUMBER_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="1234"><br>
<input id="changeto" name="changetox2" type="number" min="5" max="90" step="0.5">
"""
TIME_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="55">
<input id="changetotimeh" name="h" type="number" min="0" max="24">
<input id="changetotimem" name="m" type="number" min="0" max="59">
"""
DURATION_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="56">
<input id="changetotimem" name="m" type="number" min="0" max="59">
<input id="changetotimes" name="s" type="number" min="0" max="59">
"""


PAGE2 = """
<html><body>
<div id="b1">boilerTemp Boiler temp: 55.0 &deg;C</div>
<div id="b2" class="changex2" adresse="1234">boilerSet Boiler set point: 60.0 &deg;C</div>
</body></html>
"""


def _mock_cmi(mock: AiohttpClientMocker, page: str = API_PAGE) -> None:
    mock.get(f"{BASE}/", text="<html></html>")  # connection test
    mock.get(f"{BASE}/schematic_files/4.cgi", text=page)
    mock.get(f"{BASE}/schematic_files/5.cgi", text=PAGE2)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=1234", text=NUMBER_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=77", text=SELECT_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=55", text=TIME_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=56", text=DURATION_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=88", status=500)
    mock.get(f"{BASE}/INCLUDE/change.cgi", text="ok")


def _page(
    page_id: int, scan_interval: int = 10, title: str | None = None, **options: object
) -> ConfigSubentryData:
    return ConfigSubentryData(
        data={"page_id": page_id, "scan_interval": scan_interval, **options},
        subentry_id=f"page{page_id}",
        subentry_type="page",
        title=title or f"Page {page_id}",
        unique_id=str(page_id),
    )


def _entry(pages: tuple[ConfigSubentryData, ...] | None = None) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        version=2,
        title="C.M.I. cmi.local",
        unique_id="cmi.local",
        data={"host": "cmi.local", "username": "user", "password": "secret"},
        subentries_data=[_page(4)] if pages is None else list(pages),
    )


async def _setup(
    hass: HomeAssistant,
    mock: AiohttpClientMocker,
    pages: tuple[ConfigSubentryData, ...] | None = None,
) -> MockConfigEntry:
    _mock_cmi(mock)
    entry = _entry(pages)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _entity_id(
    hass: HomeAssistant, entry: MockConfigEntry, platform: str, name: str, page: str = "page4"
) -> str:
    entity_id = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{page}_{name}")
    assert entity_id is not None, f"no {platform} entity for {name}"
    return entity_id


def _writes(mock: AiohttpClientMocker) -> list[tuple[str, dict]]:
    """Return (query, headers) of all change.cgi requests."""
    return [
        (str(url.query_string), headers or {})
        for method, url, _data, headers in mock.mock_calls
        if url.path.endswith("/change.cgi")
    ]


async def test_entities_are_created(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)
    assert entry.state is ConfigEntryState.LOADED

    number = hass.states.get(_entity_id(hass, entry, "number", "tempCollector"))
    assert number.state == "65.3"
    assert number.attributes["unit_of_measurement"] == "°C"
    assert number.attributes["min"] == 5
    assert number.attributes["max"] == 90
    assert number.attributes["step"] == 0.5
    assert number.attributes["friendly_name"].endswith("Collector temp")

    assert hass.states.get(_entity_id(hass, entry, "binary_sensor", "pumpOn")).state == "on"

    select = hass.states.get(_entity_id(hass, entry, "select", "hc1Mode"))
    assert select.state == "Zeit/Auto"
    assert select.attributes["options"] == ["Zeit/Auto", "Normal", "Abgesenkt"]

    assert hass.states.get(_entity_id(hass, entry, "switch", "btnParty")).state == "on"
    assert hass.states.get(_entity_id(hass, entry, "time", "solarStart")).state == "06:30:00"

    runtime = hass.states.get(_entity_id(hass, entry, "sensor", "runtime"))
    assert float(runtime.state) == 93780.0
    assert runtime.attributes["device_class"] == "duration"

    delay = hass.states.get(_entity_id(hass, entry, "number", "hc1Delay"))
    assert float(delay.state) == 330.0
    assert delay.attributes["unit_of_measurement"] == "s"

    outside = hass.states.get(_entity_id(hass, entry, "sensor", "outsideTemp"))
    assert float(outside.state) == 12.5
    assert outside.attributes["device_class"] == "temperature"

    # a form whose changerx2 page fails is exposed read-only
    broken = hass.states.get(_entity_id(hass, entry, "sensor", "broken"))
    assert float(broken.state) == 1.0


async def test_writing_values(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)

    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": _entity_id(hass, entry, "number", "tempCollector"), "value": 70},
        blocking=True,
    )
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": _entity_id(hass, entry, "select", "hc1Mode"), "option": "Normal"},
        blocking=True,
    )
    await hass.services.async_call(
        "switch",
        "turn_off",
        {"entity_id": _entity_id(hass, entry, "switch", "btnParty")},
        blocking=True,
    )
    await hass.services.async_call(
        "time",
        "set_value",
        {"entity_id": _entity_id(hass, entry, "time", "solarStart"), "time": "07:15:00"},
        blocking=True,
    )
    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": _entity_id(hass, entry, "number", "hc1Delay"), "value": 90},
        blocking=True,
    )

    writes = _writes(aioclient_mock)
    queries = [q for q, _ in writes]
    assert "changeadrx2=1234&changetox2=70.00" in queries
    assert "changeadrx2=77&changetox2=1" in queries
    assert "changeadrx2=9&changetox2=0" in queries
    assert "changeadrx2=55&changetox2=435" in queries  # 07:15 -> 435 minutes
    assert "changeadrx2=56&changetox2=90" in queries  # fields m,s -> full seconds
    # change.cgi requires a Referer
    assert all(h.get("Referer") == f"{BASE}/schema.html" for _, h in writes)

    # states were updated optimistically
    assert hass.states.get(_entity_id(hass, entry, "number", "tempCollector")).state == "70.0"
    assert hass.states.get(_entity_id(hass, entry, "select", "hc1Mode")).state == "Normal"
    assert hass.states.get(_entity_id(hass, entry, "switch", "btnParty")).state == "off"
    assert hass.states.get(_entity_id(hass, entry, "time", "solarStart")).state == "07:15:00"


async def test_requests_use_basic_auth(hass: HomeAssistant, aioclient_mock) -> None:
    """Credentials are sent as a Basic Authorization header (latin1 encoded)."""
    await _setup(hass, aioclient_mock)
    expected = "Basic " + base64.b64encode(b"user:secret").decode()
    assert aioclient_mock.mock_calls
    assert all(
        headers.get("Authorization") == expected for _, _, _, headers in aioclient_mock.mock_calls
    )


async def test_object_disappears_and_appears(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)
    pump = _entity_id(hass, entry, "binary_sensor", "pumpOn")
    assert hass.states.get(pump).state == "on"

    reduced = API_PAGE.replace('<div id="e2">pumpOn Pump state: ON</div>', "")
    extra = reduced.replace("</body>", '<div id="e20">newValue New value: 7.5 bar</div></body>')
    aioclient_mock.clear_requests()
    _mock_cmi(aioclient_mock, extra)
    await entry.runtime_data.coordinators["page4"].async_refresh()
    await hass.async_block_till_done()

    assert hass.states.get(pump).state == "unavailable"
    new = hass.states.get(_entity_id(hass, entry, "sensor", "newValue"))
    assert float(new.state) == 7.5
    assert new.attributes["device_class"] == "pressure"


async def test_auth_failure_starts_reauth(hass: HomeAssistant, aioclient_mock) -> None:
    aioclient_mock.get(f"{BASE}/schematic_files/4.cgi", status=401)
    entry = _entry()
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.SETUP_ERROR
    flows = hass.config_entries.flow.async_progress()
    assert any(f["context"]["source"] == "reauth" for f in flows)


async def test_connection_failure_retries(hass: HomeAssistant, aioclient_mock) -> None:
    aioclient_mock.get(f"{BASE}/schematic_files/4.cgi", exc=aiohttp.ClientError)
    entry = _entry()
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.SETUP_RETRY


USER_INPUT = {"host": "http://cmi.local/", "username": "user", "password": "secret"}


async def test_config_flow_success(hass: HomeAssistant, aioclient_mock) -> None:
    _mock_cmi(aioclient_mock)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM

    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"]["host"] == "cmi.local"  # scheme and slash stripped
    assert result["result"].unique_id == "cmi.local"
    assert result["title"] == "C.M.I. cmi.local"
    assert "page_id" not in result["data"]  # pages are subentries


async def test_config_flow_errors(hass: HomeAssistant, aioclient_mock) -> None:
    cases = [
        ({"status": 401}, "invalid_auth"),
        ({"exc": aiohttp.ClientError}, "cannot_connect"),
        ({"status": 404}, "cannot_connect"),
    ]
    for kwargs, expected in cases:
        aioclient_mock.clear_requests()
        aioclient_mock.get(f"{BASE}/", **kwargs)
        result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
        assert result["type"] is FlowResultType.FORM, expected
        assert result["errors"] == {"base": expected}
        hass.config_entries.flow.async_abort(result["flow_id"])


async def test_config_flow_duplicate(hass: HomeAssistant, aioclient_mock) -> None:
    _mock_cmi(aioclient_mock)
    _entry().add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_pages_get_own_devices_and_intervals(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4, 10, "Heating"), _page(5, 30, "Boiler")))
    assert entry.state is ConfigEntryState.LOADED

    coordinators = entry.runtime_data.coordinators
    assert coordinators["page4"].update_interval == timedelta(seconds=10)
    assert coordinators["page5"].update_interval == timedelta(seconds=30)
    assert coordinators["page4"].client is coordinators["page5"].client  # one shared connection

    device_registry = dr.async_get(hass)
    heating = device_registry.async_get_device_by_identifier((DOMAIN, "page4"), entry.entry_id)
    boiler = device_registry.async_get_device_by_identifier((DOMAIN, "page5"), entry.entry_id)
    assert heating is not None
    assert boiler is not None
    assert heating.id != boiler.id
    assert heating.name == "Heating"
    assert boiler.name == "Boiler"

    entity_registry = er.async_get(hass)
    boiler_temp = entity_registry.async_get(
        _entity_id(hass, entry, "sensor", "boilerTemp", page="page5")
    )
    assert boiler_temp.device_id == boiler.id
    pump = entity_registry.async_get(_entity_id(hass, entry, "binary_sensor", "pumpOn"))
    assert pump.device_id == heating.id


async def test_add_page_with_subentry_flow(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "user"}
    )
    assert result["type"] is FlowResultType.FORM

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"page_id": 5, "name": "Boiler", "scan_interval": 30}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()

    subentry = next(s for s in entry.subentries.values() if s.unique_id == "5")
    assert subentry.title == "Boiler"
    assert subentry.data == {"page_id": 5, "scan_interval": 30, "interval_entity": False}
    # the entry was reloaded and the new page has its own coordinator and device
    coordinator = entry.runtime_data.coordinators[subentry.subentry_id]
    assert coordinator.update_interval == timedelta(seconds=30)
    assert dr.async_get(hass).async_get_device_by_identifier(
        (DOMAIN, subentry.subentry_id), entry.entry_id
    )


async def test_add_page_default_name_and_errors(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)

    # page that is already configured
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "user"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"page_id": 4, "scan_interval": 10}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"

    # page that does not exist / is empty
    aioclient_mock.get(f"{BASE}/schematic_files/9.cgi", status=404)
    aioclient_mock.get(f"{BASE}/schematic_files/8.cgi", text="<html><body>empty</body></html>")
    for page_id, expected in ((9, "cannot_connect"), (8, "no_entries")):
        result = await hass.config_entries.subentries.async_init(
            (entry.entry_id, "page"), context={"source": "user"}
        )
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], {"page_id": page_id, "scan_interval": 10}
        )
        assert result["type"] is FlowResultType.FORM
        assert result["errors"] == {"base": expected}
        hass.config_entries.subentries.async_abort(result["flow_id"])

    # no name given -> default title
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "user"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"page_id": 5, "scan_interval": 10}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Page 5"


async def test_reconfigure_page(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "reconfigure", "subentry_id": "page4"}
    )
    assert result["type"] is FlowResultType.FORM

    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "Heating circuit", "page_id": 4, "scan_interval": 60}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()

    assert entry.subentries["page4"].title == "Heating circuit"
    assert entry.subentries["page4"].data == {
        "page_id": 4,
        "scan_interval": 60,
        "interval_entity": False,
    }
    assert entry.runtime_data.coordinators["page4"].update_interval == timedelta(seconds=60)
    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, "page4"), entry.entry_id)
    assert device.name == "Heating circuit"


async def test_interval_entity_only_with_the_option(hass: HomeAssistant, aioclient_mock) -> None:
    await _setup(hass, aioclient_mock, (_page(4), _page(5, interval_entity=True)))
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("number", DOMAIN, "page4_scan_interval") is None
    entity_id = registry.async_get_entity_id("number", DOMAIN, "page5_scan_interval")
    assert hass.states.get(entity_id).state == "10.0"


async def test_interval_entity_changes_the_interval_without_a_reload(
    hass: HomeAssistant, aioclient_mock
) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4, interval_entity=True),))
    coordinator = entry.runtime_data.coordinators["page4"]
    entity_id = _entity_id(hass, entry, "number", "scan_interval")
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id, "value": 45}, blocking=True
    )
    await hass.async_block_till_done()
    assert entry.subentries["page4"].data["scan_interval"] == 45
    # the same coordinator: the entry was not reloaded
    assert entry.runtime_data.coordinators["page4"] is coordinator
    assert coordinator.update_interval == timedelta(seconds=45)
    assert hass.states.get(entity_id).state == "45.0"

    # any other change still reloads the entry
    hass.config_entries.async_update_subentry(entry, entry.subentries["page4"], title="Renamed")
    await hass.async_block_till_done()
    assert entry.runtime_data.coordinators["page4"] is not coordinator
    assert entry.runtime_data.coordinators["page4"].update_interval == timedelta(seconds=45)


async def test_reconfigure_page_id(hass: HomeAssistant, aioclient_mock) -> None:
    """Title, page ID and poll interval can all be edited afterwards."""
    entry = await _setup(hass, aioclient_mock)
    entity_registry = er.async_get(hass)
    old_unique_ids = {
        e.unique_id for e in er.async_entries_for_config_entry(entity_registry, entry.entry_id)
    }

    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "reconfigure", "subentry_id": "page4"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "Boiler", "page_id": 5, "scan_interval": 45}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()

    subentry = entry.subentries["page4"]  # same subentry, so devices and entities stay linked
    assert subentry.title == "Boiler"
    assert subentry.unique_id == "5"
    assert subentry.data == {"page_id": 5, "scan_interval": 45, "interval_entity": False}
    coordinator = entry.runtime_data.coordinators["page4"]
    assert coordinator.update_interval == timedelta(seconds=45)
    # the new page is polled now
    assert hass.states.get(_entity_id(hass, entry, "sensor", "boilerTemp")).state == "55.0"
    # entities of objects that do not exist on the new page are unavailable, not deleted
    assert hass.states.get(_entity_id(hass, entry, "sensor", "outsideTemp")).state == "unavailable"
    assert old_unique_ids <= {
        e.unique_id for e in er.async_entries_for_config_entry(entity_registry, entry.entry_id)
    }


async def test_reconfigure_page_id_errors(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4), _page(5)))

    # another page already uses the ID
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, "page"), context={"source": "reconfigure", "subentry_id": "page4"}
    )
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"name": "x", "page_id": 5, "scan_interval": 10}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"

    # new page ID does not exist / is empty
    aioclient_mock.get(f"{BASE}/schematic_files/9.cgi", status=404)
    aioclient_mock.get(f"{BASE}/schematic_files/8.cgi", text="<html><body>empty</body></html>")
    for page_id, expected in ((9, "cannot_connect"), (8, "no_entries")):
        result = await hass.config_entries.subentries.async_init(
            (entry.entry_id, "page"), context={"source": "reconfigure", "subentry_id": "page4"}
        )
        result = await hass.config_entries.subentries.async_configure(
            result["flow_id"], {"name": "x", "page_id": page_id, "scan_interval": 10}
        )
        assert result["type"] is FlowResultType.FORM
        assert result["errors"] == {"base": expected}
        hass.config_entries.subentries.async_abort(result["flow_id"])
    assert entry.subentries["page4"].data["page_id"] == 4  # unchanged


def test_page_inputs_are_number_boxes() -> None:
    """A Range validator is rendered as a slider; the forms use numeric input boxes."""
    from homeassistant.helpers.selector import NumberSelector, NumberSelectorMode

    from custom_components.ta_cmi_pages import config_flow

    for schema in (config_flow.PAGE_SCHEMA, config_flow.PAGE_RECONFIGURE_SCHEMA):
        for key in ("page_id", "scan_interval"):
            selector = next(v for k, v in schema.schema.items() if k == key)
            assert isinstance(selector, NumberSelector)
            assert selector.config["mode"] == NumberSelectorMode.BOX


async def test_reconfigure_connection(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4), _page(5)))
    result = await entry.start_reconfigure_flow(hass)
    assert result["type"] is FlowResultType.FORM

    aioclient_mock.clear_requests()
    _mock_cmi(aioclient_mock)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"host": "cmi.local", "username": "admin", "password": "new"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    await hass.async_block_till_done()

    assert entry.data["username"] == "admin"
    assert entry.data["password"] == "new"
    # all pages use the new credentials after the reload
    expected = "Basic " + base64.b64encode(b"admin:new").decode()
    page_requests = [
        headers
        for _, url, _, headers in aioclient_mock.mock_calls
        if url.path.startswith("/schematic_files/")
    ]
    assert len(page_requests) >= 2
    assert all(h.get("Authorization") == expected for h in page_requests)


async def test_reauth_updates_credentials_for_all_pages(
    hass: HomeAssistant, aioclient_mock
) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4), _page(5)))
    result = await entry.start_reauth_flow(hass)
    assert result["step_id"] == "reauth_confirm"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"username": "user", "password": "changed"}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"
    assert entry.data["password"] == "changed"


async def test_removing_a_page_removes_its_device(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock, (_page(4), _page(5)))
    device_registry = dr.async_get(hass)
    assert device_registry.async_get_device_by_identifier((DOMAIN, "page5"), entry.entry_id)

    hass.config_entries.async_remove_subentry(entry, "page5")
    await hass.async_block_till_done()

    assert device_registry.async_get_device_by_identifier((DOMAIN, "page5"), entry.entry_id) is None
    assert device_registry.async_get_device_by_identifier((DOMAIN, "page4"), entry.entry_id)
    assert set(entry.runtime_data.coordinators) == {"page4"}


async def test_entry_without_pages_loads(hass: HomeAssistant, aioclient_mock) -> None:
    entry = await _setup(hass, aioclient_mock, ())
    assert entry.state is ConfigEntryState.LOADED
    assert entry.runtime_data.coordinators == {}
