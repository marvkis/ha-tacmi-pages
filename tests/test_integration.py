"""Integration tests against a faked C.M.I. (needs pytest-homeassistant-custom-component)."""

from __future__ import annotations

import base64
from unittest.mock import patch

import aiohttp
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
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


def _mock_cmi(mock: AiohttpClientMocker, page: str = API_PAGE) -> None:
    mock.get(f"{BASE}/schematic_files/4.cgi", text=page)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=1234", text=NUMBER_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=77", text=SELECT_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=55", text=TIME_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=56", text=DURATION_PAGE)
    mock.get(f"{BASE}/INCLUDE/changerx2.cgi?sadrx2=88", status=500)
    mock.get(f"{BASE}/INCLUDE/change.cgi", text="ok")


def _entry() -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="C.M.I. cmi.local (page 4)",
        unique_id="cmi.local_4",
        data={
            "host": "cmi.local",
            "username": "user",
            "password": "secret",
            "page_id": 4,
        },
    )


async def _setup(hass: HomeAssistant, mock: AiohttpClientMocker) -> MockConfigEntry:
    _mock_cmi(mock)
    entry = _entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


def _entity_id(hass: HomeAssistant, entry: MockConfigEntry, platform: str, name: str) -> str:
    entity_id = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{name}")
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
    await entry.runtime_data.async_refresh()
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


USER_INPUT = {
    "host": "http://cmi.local/",
    "username": "user",
    "password": "secret",
    "page_id": 4,
}


async def test_config_flow_success(hass: HomeAssistant, aioclient_mock) -> None:
    _mock_cmi(aioclient_mock)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM

    with patch("custom_components.ta_cmi_pages.async_setup_entry", return_value=True):
        result = await hass.config_entries.flow.async_configure(result["flow_id"], USER_INPUT)
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"]["host"] == "cmi.local"  # scheme and slash stripped
    assert result["result"].unique_id == "cmi.local_4"


async def test_config_flow_errors(hass: HomeAssistant, aioclient_mock) -> None:
    url = f"{BASE}/schematic_files/4.cgi"
    cases = [
        ({"status": 401}, "invalid_auth"),
        ({"exc": aiohttp.ClientError}, "cannot_connect"),
        ({"status": 404}, "cannot_connect"),
        ({"text": "<html><body>empty</body></html>"}, "no_entries"),
    ]
    for kwargs, expected in cases:
        aioclient_mock.clear_requests()
        aioclient_mock.get(url, **kwargs)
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
