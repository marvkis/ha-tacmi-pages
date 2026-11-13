"""Tests of the panel backend against a faked C.M.I.: device tree, cache, drafts, publishing."""

from __future__ import annotations

import logging
import re
from typing import Any
from unittest.mock import AsyncMock, patch

import aiohttp
import pytest
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState, ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
    AiohttpClientMockResponse,
)

from custom_components.ta_cmi_pages.const import DOMAIN, MAX_PAGE_ID
from custom_components.ta_cmi_pages.panel.registration import async_register_panel

BASE = "http://cmi.local"

MAIN_MENU = (
    '<div class="menubutton" fadresse="0a025800"><div></div><span>Eingänge</span></div>'
    '<div class="menubutton" fadresse="0a035800"><div></div><span>Fixwerte</span></div>'
    '<div class="menubutton" fadresse="0a045800"><div></div><span>Ausgänge</span></div>'
    '<div class="menubutton" fadresse="0a055800"><div></div><span>Funktionen</span></div>'
    '<div class="menubutton" fadresse="0a075800"><div></div><span>CAN-Bus</span></div>'
    '<div class="menubutton" fadresse="0a135800"><div></div><span>CORA-Geräte</span></div>'
    '<div class="menubutton" fadresse="0a0e5800"><div></div><span>Systemwerte</span></div>'
    '<div class="menubutton" fadresse="0a0b5800"><div></div><span>Version</span></div>'
)
FUNCTION_SCHEDULE = (
    '<div id="ZEITF">\n<div class="ZEITP"><div class="SEL" fadresse="0a005c11">1</div>'
    '<div class="" fadresse="0a005c12">2</div></div>\n<div class="WEEKDAY">'
    '<div class="AKT" badresse="0a00004818b000">Mo</div><div  badresse="0a00004819b000">Di</div>'
    '</div>\n<div class="ZEITF"><div class="VALUE_C TIME" adresse="10048480a87">05:30</div>'
    '<span>-</span><div class="VALUE_C TIME" adresse="100486b0a87">23:00</div></div></div>'
)
SYSTEM_MENU = (
    '<div class="HEADLINE">Systemwerte</div><div class="BOX BOX_BUS_IN" fadresse="0ac45800">'
    '<div class="bez">Allgemein</div></div><div class="BOX BOX_BUS_IN" fadresse="0ac55800">'
    '<div class="bez">Zeit</div></div>'
)
SYSTEM_GENERAL = (
    '<div class="HEADLINE">Systemwerte</div><div class="BOX BOX_BUS_IN">'
    '<div class="bez">Reglerstart</div><div class="val"><div>OFF</div></div></div>'
    '<div class="BOX BOX_BUS_IN">'
    '<div class="bez">Sensorfehler</div><div class="val"><div>No</div></div></div>'
)
FUNCTION_LIST = (
    '<div class="HEADLINE">Funktionen</div><div class="BOX BOX_FKT"><div class="bez">1: -----</div>'
    '<div class="plus" fadresse="0a005c07"></div></div><div class="BOX BOX_FKT"><div class="bez">'
    '2: Heizkreis</div></div><div class="BOX BOX_FKT" fadresse="0a025c01"><div class="bez">'
    "Neue Funktion</div></div>"
)
# the page "Meldungen" of the lab UVR610
MESSAGES = (
    '<div class="HEADLINE">Meldungen</div><div class="HEADLINE_M">CAN-Analogeingänge</div>'
    '<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">1: Überschuß PV</div><div class="val">'
    '<div>0</div></div></div><div class="HEADLINE_M">DL-Eingang</div><div class="BOX BOX_BUS_IN'
    ' BOX_ERR"><div class="bez">1: T.Zirkulation RL 1</div><div class="val"><div>0</div>'
    "</div></div>"
)
# CORA device 1 as on the lab UVR610: only the first output names its address
CORA_LIST = (
    '<div class="HEADLINE">CORA-Geräte</div><div class="BOX BOX_FKT"><div class="bez">1: -----'
    '</div><div class="plus" fadresse="0a805c06"></div></div>'
)
CORA_OUTPUTS = (
    '<div id="INHALT"><div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_LINK L2" adresse="1804d000a87">Timeout</div><div class="VALUE_B">Yes</div>'
    '</div><div class="VALUE"><div class="VALUE_LINK L0" fadresse="0a805c19">RAS Raumtemperatur'
    '</div><div class="VALUE_B">21.5 °C</div></div></div>'
)
CORA_INPUTS = (
    '<div id="INHALT"><div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_LINK L0" fadresse="0a805c2c">Außentemperatur</div><div class="VALUE_B">3'
    "</div></div></div>"
)
FUNCTION_OUTPUTS = (
    '<div id="INHALT"><div class="HEADLINE">-----</div>'
    '<div class="VALUE"><div class="VALUE_LINK L2"'
    ' adresse="1004d000a87">Regelsollwert</div><div class="VALUE_B">60.0 °C</div></div></div>'
)
FUNCTION_INPUTS = (
    '<div id="INHALT"><div class="HEADLINE">-----</div>'
    '<div class="VALUE"><div class="VALUE_LINK L0"'
    ' fadresse="0a005c20">Freigabe</div><div class="VALUE_B">ON</div></div><div class="VALUE">'
    '<div class="VALUE_LINK L0" fadresse="0a005c21">Istwert</div><div class="VALUE_B">17.7 °C</div>'
    "</div></div>"
)
FUNCTION_PARAMETERS = (
    '<div id="INHALT"><div class="HEADLINE">-----</div>'
    '<div class="VALUE"><div class="VALUE_B">Modus'
    '</div><div class="VALUE_C" adresse="10048110a87">Normal</div></div><div class="VALUE">'
    '<div class="VALUE_B">Sollwert</div><div class="VALUE_NC">60.0 °C</div></div>'
    '<div class="LINK" fadresse="0a005c11">Zeitprogramm</div>'
    '<div class="BUTTON" badresse="0a00004f001f00" tovalue="1">Zähler löschen</div>'
    '<div class="TASTER" badresse="0a00004f011f00" tovalue="1">Jalousie auf</div></div>'
)
CAN_OUTPUTS = (
    '<div class="HEADLINE">CAN-Bus</div><div class="BOX BOX_BUS_OUT"><div class="bez">1: Soll</div>'
    '<div class="val"><div>Auto</div><div>15.0 °C</div></div></div>'
    '<div class="BOX BOX_BUS_OUT"><div class="bez">2: unbenutzt</div></div>'
)
CAN_MENU = (
    '<div class="HEADLINE">CAN-Bus</div><div class="BOX BOX_BUS" fadresse="0a245800">'
    '<div class="bez">Datenlogging</div></div><div class="BOX BOX_BUS" fadresse="0a005a85">'
    '<div class="bez">CAN-Einstellungen</div></div><div class="BOX BOX_BUS_IN" fadresse="0a205800">'
    '<div class="bez">CAN-Analogeingänge</div></div><div class="BOX BOX_BUS_OUT" '
    'fadresse="0a225800"><div class="bez">CAN-Analogausgänge</div></div>'
)
CAN_INPUTS = (
    '<div class="HEADLINE">CAN-Bus</div><div class="HEADLINE_M">Analog</div>'
    '<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">1: Aussen</div><div class="val"><div>'
    '7.5 °C</div></div></div><div class="BOX BOX_BUS_IN"><div class="bez">2: unbenutzt</div></div>'
    '<div class="BOX BOX_BUS_IN"><div class="bez">3: unbenutzt</div></div>'
)
FIXED_VALUES = (
    '<div class="HEADLINE">Fixwerte</div><div class="BOX BOX_FIX"><div class="bez">1: Soll'
    '</div><div class="val"><div class="VALUE_C_MENU" adresse="10044140a87">25.0 °C</div></div>'
    '</div><div class="BOX BOX_FIX"><div class="bez">2: unbenutzt</div></div>'
)
INPUTS = (
    '<div class="HEADLINE">Eingänge</div><div class="BOX BOX_IN"><div class="bez">1: Vorlauf'
    '</div><div class="val"><div>17.8 °C</div></div></div>\n'
    '<div class="BOX BOX_IN"><div class="bez">2: unbenutzt</div></div>'
)
OUTPUTS = (
    '<div class="HEADLINE">Ausgänge</div><div class="BOX BOX_OUT_MIX"><div class="bez">'
    '1: Mischer</div><div class="val"><div>Auto</div><div>OFF</div></div></div>'
)
COUNTERS = (
    '<div class="HEADLINE">Ausgang 1</div><div class="VALUE"><div class="VALUE_B">Seit</div>'
    '<div class="VALUE_NC">01.01.2024</div></div><div class="VALUE"><div class="VALUE_B">Gesamt'
    '</div><div class="VALUE_NC">40m 06s</div></div><div class="VALUE"><div class="VALUE_B">'
    'Vortag</div><div class="VALUE_NC">20m</div></div><div class="VALUE"><div class="VALUE_B">'
    'Heute</div><div class="VALUE_NC">5s</div></div>'
)
LOGIN = '<div class="HEADLINE">Benutzer</div><div class="afe pw" uadresse="0a0157ff">x</div>'
SETTINGS = (
    '<div class="HEADLINE">Eingang 1</div><div class="VALUE"><div class="VALUE_B">Typ</div>'
    '<div class="VALUE_C" adresse="1">Analog</div></div>'
)


def _version(data_file: str = "a.dat") -> str:
    return (
        '<div class="HEADLINE">Version</div><div class="SUBMEN_DT_TEXT">Version: 1.48</div>'
        '<div class="SUBMEN_DT_TEXT">Seriennummer: UVR610-000000</div>'
        f'<div class="SUBMEN_DT_TEXT">Funktionsdaten: {data_file}</div>'
    )


def _select(current: str, value: str = "1") -> str:
    return (
        '<input type="hidden" id="changeadr" name="changeadrx2" value="0A000040101202">'
        f'<select id="changeto" name="changetox2"><option selected="selected" value="{value}">'
        f"{current}</option></select>"
    )


READ_ONLY_FORM = '<input type="hidden" id="changeadr" name="changeadrx2" value="0A000040500000">'


class FakeCmi:
    """Stateful C.M.I. behind the aiohttp mock: pages are rendered from the uploaded source."""

    def __init__(self, mock: AiohttpClientMocker) -> None:
        self.mock = mock
        self.files = {"1.CGI": b"t <div>hk1 Designer: \r\nc o c 10020500A91\r\nt </div>\r\n."}
        self.version = _version()
        self.upload_fails = False
        self.messages = MESSAGES
        self.messages_fail = False
        # how many of the next uploads arrive cut short, as one that overlaps another request
        self.uploads_cut_short = 0
        self.can_input_error = True
        self.can_input_list_fails = False
        self.can_input_list_reads = 0
        self.substitute_defined = True
        self.uploads = 0
        self.transfer_status = "100#Data upload was successful!"
        self.page_get_fails = False
        self.type_reads = 0
        # the number of the type of function 1 (field 2800); 30 is Start-Stop
        self.function_type_id = "1"
        self.values = {
            "2050": "17.8 °C",
            "20DA": "Auto",
            "2414": "25.0 °C",
            "2250": "7.5 °C",
            "2D01": "60.0 °C",
            "2D0B": "21.5 °C",
            "2B05": "ON",
            "2490": "OFF",
            "2811": "Normal",
            "2800": "Mischerregelung",
            "2848": "05:30",
            "286B": "23:00",
        }

    def install(self) -> None:
        """Register the routes; the mock takes the first match."""
        mock = self.mock
        mock.get(f"{BASE}/", text="<html></html>")
        mock.get(f"{BASE}/INCLUDE/datenv-nodes.cgi", text="10,UVR610,UVR610;")
        mock.get(
            f"{BASE}/can_knoten.cgi",
            text='<a href="menupagex.cgi?nodex2=0A005800"></a>',
        )
        mock.get(f"{BASE}/INCLUDE/devpagex.cgi", side_effect=self._menu)
        mock.get(f"{BASE}/INCLUDE/changerx2.cgi", side_effect=self._changer)
        mock.get(f"{BASE}/INCLUDE/devpagexUser.cgi", side_effect=self._login)
        mock.get(f"{BASE}/status_ssd.cgi", side_effect=self._listing)
        mock.post(f"{BASE}/INCLUDE/get.cgi", side_effect=self._upload)
        mock.get(f"{BASE}/INCLUDE/get.cgi", side_effect=self._delete)
        mock.get(re.compile(r"/schematic_files/[^/]+\.cgi$"), side_effect=self._page)

    def _response(self, url: Any, text: str = "", status: int = 200) -> Any:
        return AiohttpClientMockResponse("GET", url, status=status, text=text)

    async def _menu(self, method: str, url: Any, data: Any) -> Any:
        code = url.query["pagex2"]
        if code == "0a065800" and self.messages_fail:
            raise aiohttp.ClientError("reading the messages failed")
        if code == "0a205800":
            self.can_input_list_reads += 1
            if self.can_input_list_fails:
                raise aiohttp.ClientError("reading the list failed")
            if not self.can_input_error:
                return self._response(url, CAN_INPUTS.replace(" BOX_ERR", ""))
        cookie = (self.mock.mock_calls[-1][3] or {}).get("Cookie")
        pages = {
            "0a005800": MAIN_MENU,
            "0a0b5800": self.version,
            "0a065800": self.messages,
            "0a025800": INPUTS,
            "0a035800": FIXED_VALUES,
            "0a055800": FUNCTION_LIST,
            "0a0e5800": SYSTEM_MENU,
            "0ac45800": SYSTEM_GENERAL,
            "0ac55800": SYSTEM_GENERAL,
            "0a005c07": FUNCTION_OUTPUTS,
            "0a135800": CORA_LIST,
            "0a805c07": CORA_OUTPUTS,
            "0a075800": CAN_MENU,
            "0a205800": CAN_INPUTS,
            "0a225800": CAN_OUTPUTS,
            "0a045800": OUTPUTS,
            "0a005848": COUNTERS,
        }
        logged_in = cookie == "canremote10=20A75EFAA"
        if code == "0a005805":
            return self._response(url, SETTINGS if logged_in else LOGIN)
        if code == "0a805c03":
            return self._response(url, CORA_INPUTS if logged_in else LOGIN)
        if code == "0a005c03":
            return self._response(url, FUNCTION_INPUTS if logged_in else LOGIN)
        if code == "0a005c05":
            return self._response(url, FUNCTION_PARAMETERS if logged_in else LOGIN)
        if code == "0a005c01":
            general = (
                '<div class="HEADLINE">Funktion 1</div><div class="SUBHEADLINE">Typ</div>'
                '<div class="VALUE"><div class="VALUE_C_FULL" adresse="10048000a87">Schaltuhr'
                "</div></div>"
            )
            return self._response(url, general if logged_in else LOGIN)
        if code == "0a005c11":
            return self._response(url, FUNCTION_SCHEDULE if logged_in else LOGIN)
        return self._response(url, pages.get(code, LOGIN))

    async def _changer(self, method: str, url: Any, data: Any) -> Any:
        address = url.query["sadrx2"]
        text = READ_ONLY_FORM
        if address[3:7] == "2010":
            text = _select("Analog")
        elif address[3:7] == "2090":
            text = _select("Ausgangspaar")
        elif address[3:7] in ("40DA", "4414"):
            text = _select("Auto")
        elif address[3:7] == "2413":
            text = _select("Temperatur °C")
        elif address[3:7] == "2415":
            text = (
                '<input type="hidden" id="changeadr" name="changeadrx2" value="1">'
                '<input id="changeto" type="number" name="changetox2" min="0" value="15.0">'
            )
        elif address[1:7] == "802800":
            text = _select("RAS-CT4")
        elif address[3:7] == "2800":
            self.type_reads += 1
            text = _select("Mischerregelung", self.function_type_id)
        elif address[3:7] == "4F00":  # the state of an action, as a number
            text = (
                '<input type="hidden" value="0A00004F00B100" name="changeadrx2" id="changeadr">'
                '<input type="number" name="changetox2" min="255" max="2" value="1" id="changeto">'
            )
        elif address[3:7] == "4B04":  # a fixed value; 4B0A comes from a sensor
            text = _select("ON")
        elif address[3:7] == "4848":
            text = (
                '<input type="hidden" id="changeadr" name="changeadrx2" value="1">'
                '<input type="number" id="changetotimeh" value="05" max="24" min="0" name="x">'
                '<input type="number" id="changetotimem" value="30" max="59" min="0" name="x">'
            )
        elif address[3:7] == "221F":
            selected = "1" if self.substitute_defined else "0"
            text = (
                '<input type="hidden" id="changeadr" name="changeadrx2" value="1">'
                '<select id="changeto" name="changetox2">'
                + "".join(
                    f'<option value="{value}"'
                    f"{' selected=selected' if value == selected else ''}>{label}</option>"
                    for value, label in (("0", "Unverändert"), ("1", "Benutzerdefiniert"))
                )
                + "</select>"
            )
        elif address[3:7] == "4293":
            text = _select("Auto")
        elif address[3:7] == "22D0":
            text = _select("Fixwerte")
        elif address[3:7] == "22D1":
            text = _select("1: Soll")
        elif address[3:7] == "2210":
            text = _select("Knoten 21")
        return self._response(url, text)

    async def _login(self, method: str, url: Any, data: Any) -> Any:
        answer = "20A75EFAA" if url.query["changeuserx2"] == "0a0257ff128" else "200000000"
        return self._response(url, answer)

    async def _listing(self, method: str, url: Any, data: Any) -> Any:
        rows = "".join(
            f'<tr><td>1.</td><td align=left><a href="SD/schematic_files/{name}">{name}</a></td>'
            f"<td align=right>{len(data):,}</td><td>06.11.2026 - 21:05</td></tr>".replace(",", ".")
            for name, data in self.files.items()
        )
        return self._response(url, f"<table>{rows}</table>")

    async def _upload(self, method: str, url: Any, data: Any) -> Any:
        if self.upload_fails:
            raise aiohttp.ClientError("upload failed")
        # the web server of the C.M.I. only handles a complete body, it hangs on a stream
        assert isinstance(data, bytes)
        self.uploads += 1
        head, _, rest = data.partition(b"\r\n\r\n")
        name = re.search(rb'filename="([^"]+)"', head).group(1).decode()
        boundary = head.split(b"\r\n", 1)[0]
        self.files[name] = rest.rpartition(b"\r\n" + boundary)[0]
        if self.uploads_cut_short:
            self.uploads_cut_short -= 1
            self.files[name] = self.files[name][: len(self.files[name]) // 2]
        return self._response(url, self.transfer_status)

    async def _delete(self, method: str, url: Any, data: Any) -> Any:
        name = url.query["ddel"].rsplit("\\", 1)[-1]
        self.files.pop(name, None)
        return self._response(url, "0#ok")

    async def _page(self, method: str, url: Any, data: Any) -> Any:
        name = url.path.rsplit("/", 1)[-1].replace(".cgi", ".CGI")
        if self.page_get_fails and name != "1.CGI":
            raise aiohttp.ClientError("reading the page failed")
        source = self.files.get(name)
        if source is None:
            return self._response(url, status=404)
        out = []
        for line in source.decode().split("\r\n"):
            if line.startswith("t "):
                out.append(line[2:])
            elif line.startswith("c o c 2"):
                out.append("visible1")
            elif line.startswith("c o c "):
                out.append(self.values.get(line[9:13], "No data found!"))
        return self._response(url, "\r\n".join(out))


@pytest.fixture
def fake_cmi(aioclient_mock: AiohttpClientMocker) -> FakeCmi:
    fake = FakeCmi(aioclient_mock)
    fake.install()
    return fake


@pytest.fixture
async def entry(hass: HomeAssistant, fake_cmi: FakeCmi) -> MockConfigEntry:
    config = MockConfigEntry(
        domain=DOMAIN,
        version=2,
        title="C.M.I. cmi.local",
        unique_id="cmi.local",
        data={"host": "cmi.local", "username": "user", "password": "secret"},
        subentries_data=[
            ConfigSubentryData(
                data={"page_id": 1, "scan_interval": 10},
                subentry_id="designer",
                subentry_type="page",
                title="Designer",
                unique_id="1",
            )
        ],
    )
    config.add_to_hass(hass)
    assert await hass.config_entries.async_setup(config.entry_id)
    await hass.async_block_till_done()
    return config


@pytest.fixture
async def ws(hass: HomeAssistant, entry: MockConfigEntry, hass_ws_client: Any) -> Any:
    client = await hass_ws_client(hass)
    counter = iter(range(1, 1000))

    async def call(command: str, **kwargs: Any) -> dict[str, Any]:
        await client.send_json(
            {
                "id": next(counter),
                "type": f"{DOMAIN}/{command}",
                "entry_id": entry.entry_id,
                **kwargs,
            }
        )
        return await client.receive_json()

    return call


def _requests(mock: AiohttpClientMocker, path: str) -> int:
    return sum(1 for _m, url, _d, _h in mock.mock_calls if url.path.endswith(path))


INPUT_VALUE = {
    "node": 10,
    "object_class": "input",
    "instance": 1,
    "point": "value",
    "description": "Vorlauf",
}
OUTPUT_MODE = {
    "node": 10,
    "object_class": "output",
    "instance": 1,
    "point": "mode",
    "description": "Mischer",
}


async def _draft(ws: Any, objects: list[dict[str, Any]], page: str | None = None) -> str:
    response = await ws("save_draft", page=page, title="Heizung", scan_interval=30, objects=objects)
    assert response["success"], response
    return response["result"]["page"]


async def test_interval_entity_is_taken_from_the_draft(
    hass: HomeAssistant, ws: Any, entry: MockConfigEntry
) -> None:
    response = await ws(
        "save_draft",
        title="Heizung",
        scan_interval=30,
        interval_entity=True,
        objects=[INPUT_VALUE],
    )
    page = response["result"]["page"]
    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == page)["interval_entity"] is True
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert entry.subentries[result["id"]].data["interval_entity"] is True
    assert er.async_get(hass).async_get_entity_id("number", DOMAIN, f"{result['id']}_scan_interval")
    # a draft without the option turns it off again
    await _draft(ws, [INPUT_VALUE], page=result["id"])
    await ws("publish_page", page=result["id"])
    await hass.async_block_till_done()
    assert entry.subentries[result["id"]].data["interval_entity"] is False


async def test_tree_shows_devices_groups_and_used_objects(ws: Any) -> None:
    nodes = (await ws("get_nodes"))["result"]
    assert nodes == [
        {
            "node": 10,
            "type": "UVR610",
            "supported": True,
            "version": "1.48",
            "serial": "UVR610-000000",
            "changed": False,
            "credentials": {"fachmann": False, "experte": False},
            "messages": False,
        }
    ]
    groups = (await ws("get_groups", node=10))["result"]
    assert [(g["key"], g["label"], g["implemented"], g["folder"]) for g in groups] == [
        ("input", "Eingänge", True, False),
        ("fixed_value", "Fixwerte", True, False),
        ("output", "Ausgänge", True, False),
        ("function", "Funktionen", True, False),
        ("cora", "CORA-Geräte", True, False),
        ("can_bus", "CAN-Bus", True, True),
        ("system", "Systemwerte", True, True),
    ]
    objects = (await ws("get_objects", node=10, group="input"))["result"]
    assert objects == [
        {
            "instance": 1,
            "name": "Vorlauf",
            "values": ["17.8 °C"],
            "pair": False,
            "has_error": False,
        }
    ]


async def test_details_combine_summary_and_current_values(ws: Any) -> None:
    details = (await ws("get_details", node=10, group="output", instance=1))["result"]
    assert details["name"] == "Mischer"
    assert details["has_error"] is False
    assert details["pair"] is True
    assert details["fields"]["type"] == "Ausgangspaar"
    assert {p["point"]: (p["value"], p["changeable"]) for p in details["points"]} == {
        "mode": ("Auto", True),
        "state": (None, False),
        "value": ("OFF", False),
        "hours_total": ("40m 06s", False),
        "hours_today": ("5s", False),
    }


async def test_folder_lists_only_the_lists_of_objects(ws: Any, aioclient_mock: Any) -> None:
    groups = (await ws("get_groups", node=10, parent="can_bus"))["result"]
    assert [(g["key"], g["label"], g["folder"]) for g in groups] == [
        ("can_analog_input", "CAN-Analogeingänge", False),
        ("can_analog_output", "CAN-Analogausgänge", False),
    ]
    menus = _requests(aioclient_mock, "/devpagex.cgi")
    await ws("get_groups", node=10, parent="can_bus")
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus


async def test_bus_input_can_be_published(hass: HomeAssistant, ws: Any) -> None:
    objects = (await ws("get_objects", node=10, group="can_analog_input"))["result"]
    assert objects == [
        {
            "instance": 1,
            "name": "Aussen",
            "values": ["7.5 °C"],
            "pair": False,
            "has_error": True,
        }
    ]
    details = (await ws("get_details", node=10, group="can_analog_input", instance=1))["result"]
    assert details["has_error"] is True
    assert details["fields"] == {"source_node": "Knoten 21"}
    point = details["points"][0]
    assert (point["point"], point["value"], point["changeable"]) == ("value", "7.5 °C", False)

    page = await _draft(ws, [_bus_object("substitute")])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{result['id']}_n10_canai1_value"
    )
    assert hass.states.get(entity_id).state == "7.5"


async def test_bus_output_has_mode_and_value(ws: Any) -> None:
    objects = (await ws("get_objects", node=10, group="can_analog_output"))["result"]
    assert [o["instance"] for o in objects] == [1]
    details = (await ws("get_details", node=10, group="can_analog_output", instance=1))["result"]
    assert details["fields"]["source"] == "Fixwerte"
    assert details["fields"]["source_object"] == "1: Soll"
    assert details["points"] == [
        {"point": "mode", "value": "Auto", "changeable": True},
        {"point": "value", "value": "15.0 °C", "changeable": False},
    ]


def _bus_object(on_error: str | None = None) -> dict[str, Any]:
    data = {
        "node": 10,
        "object_class": "can_analog_input",
        "instance": 1,
        "point": "value",
        "description": "Aussen",
    }
    return {**data, "on_error": on_error} if on_error else data


async def _publish_bus_input(hass: HomeAssistant, ws: Any, on_error: str | None) -> dict[str, Any]:
    page = await _draft(ws, [_bus_object(on_error)])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done(wait_background_tasks=True)
    return result


def _state_of(hass: HomeAssistant, platform: str, unique_id: str) -> Any:
    entity_id = er.async_get(hass).async_get_entity_id(platform, DOMAIN, unique_id)
    assert entity_id is not None, unique_id
    return hass.states.get(entity_id)


async def _read_error_marks(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    await entry.runtime_data.error_monitor.async_read()
    await hass.async_block_till_done()


async def test_unavailable_while_an_error_is_reported(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    result = await _publish_bus_input(hass, ws, None)
    unique_id = f"{result['id']}_n10_canai1_value"
    assert _state_of(hass, "sensor", unique_id).state == "unavailable"

    fake_cmi.can_input_error = False
    await _read_error_marks(hass, entry)
    state = _state_of(hass, "sensor", unique_id)
    assert state.state == "7.5"
    assert state.attributes["cmi_error"] is False


async def test_status_is_a_separate_entity(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    result = await _publish_bus_input(hass, ws, "status")
    unique_id = f"{result['id']}_n10_canai1_value"
    assert _state_of(hass, "sensor", unique_id).state == "7.5"
    status = _state_of(hass, "binary_sensor", f"{unique_id}_error")
    assert status.state == "on"
    assert status.attributes["device_class"] == "problem"

    fake_cmi.can_input_error = False
    await _read_error_marks(hass, entry)
    assert _state_of(hass, "binary_sensor", f"{unique_id}_error").state == "off"
    assert _state_of(hass, "sensor", unique_id).state == "7.5"


async def test_status_is_unavailable_while_the_list_cannot_be_read(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    result = await _publish_bus_input(hass, ws, "status")
    unique_id = f"{result['id']}_n10_canai1_value"
    fake_cmi.can_input_list_fails = True
    await _read_error_marks(hass, entry)
    assert _state_of(hass, "binary_sensor", f"{unique_id}_error").state == "unavailable"
    assert _state_of(hass, "sensor", unique_id).state == "7.5"


async def test_substitute_mode_reads_no_list_and_keeps_the_value(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, aioclient_mock: Any
) -> None:
    result = await _publish_bus_input(hass, ws, "substitute")
    assert _state_of(hass, "sensor", f"{result['id']}_n10_canai1_value").state == "7.5"
    assert fake_cmi.can_input_list_reads == 0


async def test_empty_value_is_replaced_by_the_substitute(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    fake_cmi.values["2250"] = ""
    fake_cmi.values["2220"] = "3.5 °C"
    page = await _draft(ws, [_bus_object("substitute")])
    result = (await ws("publish_page", page=page))["result"]
    assert result["warnings"] == []
    await hass.async_block_till_done()
    assert _state_of(hass, "sensor", f"{result['id']}_n10_canai1_value").state == "3.5"
    # the helper object does not become an entity
    assert not er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{result['id']}_n10_canai1_value__sub"
    )


async def test_changing_the_mode_removes_the_status_entity(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    result = await _publish_bus_input(hass, ws, "status")
    registry = er.async_get(hass)
    unique_id = f"{result['id']}_n10_canai1_value_error"
    assert registry.async_get_entity_id("binary_sensor", DOMAIN, unique_id)
    await _draft(ws, [_bus_object("unavailable")], page=result["id"])
    assert (await ws("publish_page", page=result["id"]))["success"]
    await hass.async_block_till_done(wait_background_tasks=True)
    assert registry.async_get_entity_id("binary_sensor", DOMAIN, unique_id) is None


async def test_no_list_is_read_without_a_bus_input(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    await ws("publish_page", page=page)
    await hass.async_block_till_done(wait_background_tasks=True)
    await _read_error_marks(hass, entry)
    assert fake_cmi.can_input_list_reads == 0


@pytest.mark.parametrize(
    ("defined", "modes", "default"),
    [
        (True, ["unavailable", "substitute", "status"], "substitute"),
        (False, ["unavailable", "status"], "unavailable"),
    ],
)
async def test_details_offer_the_behaviour_by_the_substitute_setting(
    ws: Any, fake_cmi: FakeCmi, defined: bool, modes: list[str], default: str
) -> None:
    fake_cmi.substitute_defined = defined
    details = (await ws("get_details", node=10, group="can_analog_input", instance=1))["result"]
    assert details["points"][0]["on_error"] == {"modes": modes, "default": default}


async def test_invalid_behaviour_is_refused(ws: Any) -> None:
    response = await ws("save_draft", title="x", scan_interval=10, objects=[_bus_object("nope")])
    assert response["error"]["code"] == "invalid_object"


async def test_fixed_value_summary_and_changeable_value(ws: Any) -> None:
    details = (await ws("get_details", node=10, group="fixed_value", instance=1))["result"]
    assert details["fields"]["quantity"] == "Temperatur °C"
    assert details["fields"]["minimum"] == "15.0"
    assert details["points"] == [{"point": "value", "value": "25.0 °C", "changeable": True}]


async def test_folder_has_no_objects(ws: Any, aioclient_mock: Any) -> None:
    menus = _requests(aioclient_mock, "/devpagex.cgi")
    assert (await ws("get_objects", node=10, group="can_bus"))["error"]["code"] == "not_found"
    response = await ws("get_details", node=10, group="can_bus", instance=1)
    assert response["error"]["code"] == "not_found"
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus


async def test_functions_are_listed_without_the_entry_for_a_new_one(ws: Any) -> None:
    objects = (await ws("get_objects", node=10, group="function"))["result"]
    assert [(o["instance"], o["name"], o["unnamed"], o["function_type"]) for o in objects] == [
        (1, "-----", True, None),
        (2, "Heizkreis", False, None),
    ]


async def test_function_list_is_kept_until_refreshed(ws: Any, aioclient_mock: Any) -> None:
    await ws("get_objects", node=10, group="function")
    menus = _requests(aioclient_mock, "/devpagex.cgi")
    await ws("get_objects", node=10, group="function")
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus
    await ws("refresh", node=10)
    await ws("get_objects", node=10, group="function")
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus + 1


async def test_last_known_objects_are_available(ws: Any) -> None:
    assert (await ws("get_objects", node=10, group="input", cached=True))["result"] is None
    live = (await ws("get_objects", node=10, group="input"))["result"]
    assert (await ws("get_objects", node=10, group="input", cached=True))["result"] == live


async def test_helper_page_reads_all_types_and_is_deleted(ws: Any, fake_cmi: FakeCmi) -> None:
    before = dict(fake_cmi.files)
    types = (await ws("get_function_types", node=10))["result"]
    assert types == {"1": "Mischerregelung", "2": "Mischerregelung"}
    assert fake_cmi.uploads == 1
    assert fake_cmi.type_reads == 0
    assert fake_cmi.files == before
    # known types need no further page
    assert (await ws("get_function_types", node=10))["result"] == types
    assert fake_cmi.uploads == 1


async def test_helper_page_is_deleted_after_an_error_and_types_are_read_singly(
    ws: Any, fake_cmi: FakeCmi
) -> None:
    before = dict(fake_cmi.files)
    fake_cmi.page_get_fails = True
    response = await ws("get_function_types", node=10)
    assert response["result"] == {}
    assert fake_cmi.files == before
    fake_cmi.page_get_fails = False
    assert (await ws("get_function_type", node=10, instance=1))["result"] == "Mischerregelung"
    assert fake_cmi.type_reads == 1


async def test_helper_page_never_takes_a_used_id(ws: Any, fake_cmi: FakeCmi) -> None:
    fake_cmi.files[f"{MAX_PAGE_ID}.CGI"] = (
        b"t <div>foreign x: \r\nc o c 10020500A87\r\nt </div>\r\n."
    )
    foreign = fake_cmi.files[f"{MAX_PAGE_ID}.CGI"]
    assert (await ws("get_function_types", node=10))["success"]
    assert fake_cmi.files[f"{MAX_PAGE_ID}.CGI"] == foreign


async def _monitored_entities(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    registry = er.async_get(hass)
    ids = {
        key: registry.async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_node10_{key}")
        for platform, key in (
            ("binary_sensor", "messages_active"),
            ("sensor", "message_count"),
            ("sensor", "messages"),
        )
    }
    return {
        key: hass.states.get(entity_id) if entity_id else None for key, entity_id in ids.items()
    }


async def test_messages_of_a_device_can_be_monitored(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    assert (await ws("get_nodes"))["result"][0]["messages"] is False
    assert all(state is None for state in (await _monitored_entities(hass, entry)).values())

    assert (await ws("set_message_monitoring", node=10, enabled=True))["success"]
    await hass.async_block_till_done()
    assert entry.options["message_nodes"] == {"10": "UVR610"}
    states = await _monitored_entities(hass, entry)
    assert states["messages_active"].state == "on"
    assert states["message_count"].state == "2"
    assert states["messages"].state == (
        "CAN-Analogeingänge 1: Überschuß PV; DL-Eingang 1: T.Zirkulation RL 1"
    )
    assert states["messages"].attributes["messages"][1] == {
        "group": "DL-Eingang",
        "number": 1,
        "name": "T.Zirkulation RL 1",
        "value": "0",
    }
    device = dr.async_get(hass).async_get_device_by_identifier(
        (DOMAIN, f"{entry.entry_id}_node10"), entry.entry_id
    )
    assert device.name == "UVR610 CAN 10"
    assert (await ws("get_nodes"))["result"][0]["messages"] is True

    # the options flow keeps the devices
    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(result["flow_id"], {"use_helper_page": False})
    await hass.async_block_till_done()
    assert entry.options["message_nodes"] == {"10": "UVR610"}

    assert (await ws("set_message_monitoring", node=10, enabled=False))["success"]
    await hass.async_block_till_done()
    assert entry.options["message_nodes"] == {}
    # device and entities are gone
    assert all(state is None for state in (await _monitored_entities(hass, entry)).values())
    assert (
        dr.async_get(hass).async_get_device_by_identifier(
            (DOMAIN, f"{entry.entry_id}_node10"), entry.entry_id
        )
        is None
    )


async def test_no_messages_and_an_unreadable_page(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    fake_cmi.messages = '<div class="HEADLINE">Meldungen</div>'
    await ws("set_message_monitoring", node=10, enabled=True)
    await hass.async_block_till_done()
    states = await _monitored_entities(hass, entry)
    assert states["messages_active"].state == "off"
    assert states["message_count"].state == "0"

    fake_cmi.messages_fail = True
    await entry.runtime_data.messages[10].async_refresh()
    await hass.async_block_till_done()
    assert (await _monitored_entities(hass, entry))["messages_active"].state == "unavailable"


async def test_monitoring_an_unknown_device(ws: Any) -> None:
    response = await ws("set_message_monitoring", node=33, enabled=True)
    assert response["error"]["code"] == "not_found"


async def test_option_keeps_the_panel_off_the_sd_card(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"use_helper_page": False}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    assert entry.options["use_helper_page"] is False

    assert (await ws("get_function_types", node=10))["result"] == {}
    assert fake_cmi.uploads == 0


async def test_type_comes_from_the_general_page_with_a_password(ws: Any, fake_cmi: FakeCmi) -> None:
    assert (await ws("set_credentials", node=10, level="experte", password="128"))["success"]
    assert (await ws("get_function_type", node=10, instance=1))["result"] == "Schaltuhr"
    assert fake_cmi.type_reads == 0


async def test_several_drafts_can_be_published_right_after_each_other(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    first = await _draft(ws, [INPUT_VALUE])
    second = await _draft(ws, [OUTPUT_MODE])
    empty = await _draft(ws, [])
    assert (await ws("publish_page", page=first))["success"]
    assert (await ws("publish_page", page=second))["success"]
    assert (await ws("publish_page", page=empty))["error"]["code"] == "no_objects"
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED
    assert {first, second} <= set(entry.subentries)
    assert f"{MAX_PAGE_ID}.CGI" in fake_cmi.files
    assert f"{MAX_PAGE_ID - 1}.CGI" in fake_cmi.files


async def test_function_type_is_read_once(ws: Any, fake_cmi: FakeCmi) -> None:
    assert (await ws("get_function_type", node=10, instance=1))["result"] == "Mischerregelung"
    assert (await ws("get_function_type", node=10, instance=1))["result"] == "Mischerregelung"
    assert fake_cmi.type_reads == 1
    objects = (await ws("get_objects", node=10, group="function"))["result"]
    assert objects[0]["function_type"] == "Mischerregelung"


async def test_function_outputs_need_no_password(ws: Any) -> None:
    details = (await ws("get_details", node=10, group="function", instance=1, section="outputs"))[
        "result"
    ]
    assert details["name"] == "Mischerregelung"
    assert details["points"] == [
        {
            "point": "o1",
            "label": "Regelsollwert",
            "section": None,
            "value": "60.0 °C",
            "changeable": False,
            "action": False,
        }
    ]


@pytest.mark.parametrize("section", ["inputs", "parameters"])
async def test_function_inputs_and_parameters_need_a_password(ws: Any, section: str) -> None:
    response = await ws("get_details", node=10, group="function", instance=1, section=section)
    assert response["error"]["code"] == "login_required"


async def test_function_values_with_a_password(ws: Any) -> None:
    assert (await ws("set_credentials", node=10, level="experte", password="128"))["success"]
    inputs = (await ws("get_details", node=10, group="function", instance=1, section="inputs"))[
        "result"
    ]["points"]
    assert [(p["point"], p["label"], p["changeable"]) for p in inputs] == [
        ("i1", "Freigabe", True),
        ("i2", "Istwert", False),
    ]
    parameters = (
        await ws("get_details", node=10, group="function", instance=1, section="parameters")
    )["result"]["points"]
    assert [(p["point"], p["label"], p["changeable"], p["action"]) for p in parameters] == [
        ("p2811", "Modus", True, False),
        (None, "Sollwert", False, False),
        ("a4F00v1", "Zähler löschen", False, True),
        ("t4F01v1", "Jalousie auf", False, True),
    ]


async def test_action_is_published_and_pressed(
    hass: HomeAssistant, ws: Any, aioclient_mock: Any
) -> None:
    def obj(point: str, description: str) -> dict[str, Any]:
        return {
            "node": 10,
            "object_class": "function",
            "instance": 1,
            "point": point,
            "description": description,
        }

    aioclient_mock.get(f"{BASE}/INCLUDE/change.cgi", text="ok")
    page = await _draft(ws, [obj("a4F00v1", "Aktion"), obj("t4F01v1", "Halten")])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    registry = er.async_get(hass)

    def changes() -> list[str]:
        return [
            str(url.query_string)
            for _m, url, _d, _h in aioclient_mock.mock_calls
            if url.path.endswith("/change.cgi")
        ]

    entity = registry.async_get_entity_id("button", DOMAIN, f"{result['id']}_n10_fn1_a4F00v1")
    await hass.services.async_call("button", "press", {"entity_id": entity}, blocking=True)
    assert changes() == ["changeadrx2=0A00004F001F00&changetox2=1"]

    held = registry.async_get_entity_id("button", DOMAIN, f"{result['id']}_n10_fn1_t4F01v1")
    with patch("custom_components.ta_cmi_pages.coordinator.ACTION_PULSE_SECONDS", 0):
        await hass.services.async_call("button", "press", {"entity_id": held}, blocking=True)
    assert changes()[1:] == [
        "changeadrx2=0A00004F011F00&changetox2=1",
        "changeadrx2=0A00004F011F00&changetox2=0",
    ]


async def test_action_of_a_toggling_type_is_a_switch(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, aioclient_mock: Any
) -> None:
    await ws("set_credentials", node=10, level="experte", password="128")
    section = {"node": 10, "group": "function", "instance": 1, "section": "parameters"}

    points = (await ws("get_details", **section))["result"]["points"]
    assert [p["point"] for p in points if p["action"]] == ["a4F00v1", "t4F01v1"]

    fake_cmi.function_type_id = "30"
    await ws("refresh", node=10)
    points = (await ws("get_details", **section))["result"]["points"]
    toggle = next(p for p in points if p["point"] == "b4F00")
    assert (toggle["label"], toggle["value"], toggle["changeable"], toggle["action"]) == (
        "Zähler löschen",
        "ON",
        True,
        False,
    )
    # one held while pressed stays an action
    assert [p["point"] for p in points if p["action"]] == ["t4F01v1"]

    aioclient_mock.get(f"{BASE}/INCLUDE/change.cgi", text="ok")
    page = await _draft(
        ws,
        [
            {
                "node": 10,
                "object_class": "function",
                "instance": 1,
                "point": "b4F00",
                "description": "Start",
                "writable": True,
            }
        ],
    )
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert b"c o c 2002F000A87" in fake_cmi.files[f"{result['page_id']}.CGI"]
    entity_id = er.async_get(hass).async_get_entity_id(
        "switch", DOMAIN, f"{result['id']}_n10_fn1_b4F00"
    )
    assert hass.states.get(entity_id).state == "on"
    await hass.services.async_call("switch", "turn_off", {"entity_id": entity_id}, blocking=True)
    assert [
        str(url.query_string)
        for _m, url, _d, _h in aioclient_mock.mock_calls
        if url.path.endswith("/change.cgi")
    ] == ["changeadrx2=0A00004F00B100&changetox2=0"]


async def test_system_values_are_listed_by_their_position(hass: HomeAssistant, ws: Any) -> None:
    groups = (await ws("get_groups", node=10, parent="system"))["result"]
    assert [(g["key"], g["label"], g["system_group"]) for g in groups] == [
        ("system_1", "Allgemein", 1),
        ("system_2", "Zeit", 2),
    ]
    details = (await ws("get_details", node=10, group="system_1", instance=1))["result"]
    assert details["object_class"] == "system"
    assert details["instance"] == 1
    assert details["name"] == "Allgemein"
    assert [(p["point"], p["label"], p["value"]) for p in details["points"]] == [
        ("s2490", "Reglerstart", "OFF"),
        ("s2491", "Sensorfehler", "No"),
    ]
    fields = (await ws("get_details", node=10, group="system_2", instance=1))["result"]
    assert fields["instance"] == 2

    page = await _draft(
        ws,
        [
            {
                "node": 10,
                "object_class": "system",
                "instance": 1,
                "point": "s2490",
                "description": "Reglerstart",
            }
        ],
    )
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    assert er.async_get(hass).async_get_entity_id(
        "binary_sensor", DOMAIN, f"{result['id']}_n10_sys1_s2490"
    )


@pytest.mark.parametrize("section", ["nope", "sub:5c01", "sub:xyz"])
async def test_function_of_an_unknown_section(ws: Any, section: str) -> None:
    response = await ws("get_details", node=10, group="function", instance=1, section=section)
    assert response["error"]["code"] == "not_found"


async def test_function_links_and_sub_page(ws: Any, aioclient_mock: Any) -> None:
    assert (await ws("set_credentials", node=10, level="experte", password="128"))["success"]
    links = (await ws("get_function_links", node=10, instance=1))["result"]
    assert links == [
        {
            "section": "sub:5c11",
            "label": "Zeitprogramm",
            "points": ["d2818", "d2819", "p2848", "p286B"],
        }
    ]
    menus = _requests(aioclient_mock, "/devpagex.cgi")
    assert (await ws("get_function_links", node=10, instance=1))["result"] == links
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus

    details = (await ws("get_details", node=10, group="function", instance=1, section="sub:5c11"))[
        "result"
    ]
    assert details["section_label"] == "Zeitprogramm"
    assert details["points"] == []
    schedule = details["schedule"]
    assert [p["selected"] for p in schedule["programs"]] == [True, False]
    assert schedule["days"][0] == {"point": "d2818", "label": "Mo", "active": True}
    assert schedule["windows"][0]["end"] == {"point": "p286B", "value": "23:00"}


async def test_function_links_need_a_password(ws: Any) -> None:
    response = await ws("get_function_links", node=10, instance=1)
    assert response["error"]["code"] == "login_required"


async def test_time_program_can_be_published(hass: HomeAssistant, ws: Any) -> None:
    def obj(point: str, description: str, writable: bool = False) -> dict[str, Any]:
        return {
            "node": 10,
            "object_class": "function",
            "instance": 1,
            "point": point,
            "description": description,
            "writable": writable,
        }

    page = await _draft(
        ws,
        [
            obj("d2818", "Mo", True),
            obj("d2819", "Di"),
            obj("p2848", "Beginn", True),
            obj("p286B", "Ende"),
        ],
    )
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("switch", DOMAIN, f"{result['id']}_n10_fn1_d2818")
    assert registry.async_get_entity_id("binary_sensor", DOMAIN, f"{result['id']}_n10_fn1_d2819")
    assert registry.async_get_entity_id("time", DOMAIN, f"{result['id']}_n10_fn1_p2848")
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{result['id']}_n10_fn1_p286B")


async def test_function_values_can_be_published(hass: HomeAssistant, ws: Any) -> None:
    def obj(point: str, description: str, writable: bool = False) -> dict[str, Any]:
        return {
            "node": 10,
            "object_class": "function",
            "instance": 1,
            "point": point,
            "description": description,
            "writable": writable,
        }

    page = await _draft(
        ws, [obj("o1", "Sollwert"), obj("i1", "Freigabe"), obj("p2811", "Modus", True)]
    )
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{result['id']}_n10_fn1_o1")
    assert registry.async_get_entity_id("binary_sensor", DOMAIN, f"{result['id']}_n10_fn1_i1")


async def test_cora_device_is_named_by_its_type(ws: Any) -> None:
    objects = (await ws("get_objects", node=10, group="cora"))["result"]
    assert [(o["instance"], o["name"], o["unnamed"]) for o in objects] == [(1, "-----", True)]
    assert (await ws("get_function_type", node=10, instance=1, group="cora"))["result"] == "RAS-CT4"
    # the functions keep their own types
    assert (await ws("get_function_type", node=10, instance=1))["result"] == "Mischerregelung"


async def test_cora_outputs_can_be_published(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    details = (await ws("get_details", node=10, group="cora", instance=1, section="outputs"))[
        "result"
    ]
    assert details["name"] == "RAS-CT4"
    assert [(p["point"], p["label"], p["value"]) for p in details["points"]] == [
        ("o1", "Timeout", "Yes"),
        ("o2", "RAS Raumtemperatur", "21.5 °C"),
    ]
    page = await _draft(
        ws,
        [
            {
                "node": 10,
                "object_class": "cora",
                "instance": 1,
                "point": "o2",
                "description": "Raum",
            }
        ],
    )
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    # sub-index 80 for CORA device 1, and the value of output 2 ten fields after that of output 1
    assert b"c o c 1802D0B0A87" in fake_cmi.files[f"{result['page_id']}.CGI"]
    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{result['id']}_n10_cora1_o2"
    )
    assert hass.states.get(entity_id).state == "21.5"


async def test_cora_inputs_start_at_their_own_page(ws: Any) -> None:
    response = await ws("get_details", node=10, group="cora", instance=1, section="inputs")
    assert response["error"]["code"] == "login_required"
    await ws("set_credentials", node=10, level="experte", password="128")
    details = (await ws("get_details", node=10, group="cora", instance=1, section="inputs"))[
        "result"
    ]
    assert [(p["point"], p["label"]) for p in details["points"]] == [("i1", "Außentemperatur")]


async def test_details_of_unknown_object(ws: Any) -> None:
    response = await ws("get_details", node=10, group="input", instance=2 + 40)
    assert response["error"]["code"] == "not_found"


async def test_structure_is_cached_and_values_are_not(ws: Any, aioclient_mock: Any) -> None:
    await ws("get_nodes")
    await ws("get_groups", node=10)
    await ws("get_details", node=10, group="input", instance=1)
    changers = _requests(aioclient_mock, "/changerx2.cgi")
    menus = _requests(aioclient_mock, "/devpagex.cgi")

    await ws("get_groups", node=10)
    await ws("get_details", node=10, group="input", instance=1)
    assert _requests(aioclient_mock, "/changerx2.cgi") == changers
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus

    await ws("get_objects", node=10, group="input")
    assert _requests(aioclient_mock, "/devpagex.cgi") == menus + 1


async def test_changed_fingerprint_drops_the_cache_but_not_the_drafts(
    ws: Any, fake_cmi: FakeCmi, aioclient_mock: Any
) -> None:
    await ws("get_nodes")
    await ws("get_details", node=10, group="input", instance=1)
    page = await _draft(ws, [INPUT_VALUE])
    changers = _requests(aioclient_mock, "/changerx2.cgi")

    fake_cmi.version = _version("b.dat")
    assert (await ws("get_nodes"))["result"][0]["changed"] is True
    assert (await ws("get_nodes"))["result"][0]["changed"] is False

    await ws("get_details", node=10, group="input", instance=1)
    assert _requests(aioclient_mock, "/changerx2.cgi") > changers
    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == page)["draft"]["objects"] == [
        {**INPUT_VALUE, "writable": False}
    ]


async def test_manual_refresh_reads_again(ws: Any, aioclient_mock: Any) -> None:
    await ws("get_details", node=10, group="input", instance=1)
    changers = _requests(aioclient_mock, "/changerx2.cgi")
    assert (await ws("refresh", node=10))["success"]
    await ws("get_details", node=10, group="input", instance=1)
    assert _requests(aioclient_mock, "/changerx2.cgi") > changers


async def test_wrong_password_is_rejected(ws: Any) -> None:
    response = await ws("set_credentials", node=10, level="experte", password="wrong")
    assert response["error"]["code"] == "invalid_password"
    nodes = (await ws("get_nodes"))["result"]
    assert nodes[0]["credentials"] == {"fachmann": False, "experte": False}


async def test_password_is_stored_but_never_returned(ws: Any) -> None:
    assert (await ws("set_credentials", node=10, level="experte", password="128"))["success"]
    nodes = await ws("get_nodes")
    assert nodes["result"][0]["credentials"] == {"fachmann": False, "experte": True}
    assert "128" not in str(nodes["result"])
    assert (await ws("set_credentials", node=10, level="experte", password=None))["success"]
    nodes = (await ws("get_nodes"))["result"]
    assert nodes[0]["credentials"]["experte"] is False


async def test_settings_appear_once_a_password_is_stored(ws: Any) -> None:
    details = (await ws("get_details", node=10, group="input", instance=1))["result"]
    assert details["settings"] == []
    assert details["fields"]["type"] == "Analog"

    assert (await ws("set_credentials", node=10, level="experte", password="128"))["success"]
    details = (await ws("get_details", node=10, group="input", instance=1))["result"]
    assert details["settings"] == [{"section": None, "label": "Typ", "value": "Analog"}]


async def test_password_does_not_reach_the_log_on_a_connection_error(
    ws: Any, aioclient_mock: Any, caplog: pytest.LogCaptureFixture
) -> None:
    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{BASE}/INCLUDE/devpagexUser.cgi", exc=aiohttp.ClientError("url ...128"))
    caplog.set_level(logging.DEBUG)
    response = await ws("set_credentials", node=10, level="experte", password="128")
    assert response["error"]["code"] == "cannot_connect"
    assert "128" not in response["error"]["message"]
    assert "57ff128" not in caplog.text


async def test_publish_creates_page_at_the_top_and_entities(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    response = await ws("publish_page", page=page)
    assert response["success"], response
    assert response["result"]["id"] == page
    assert response["result"]["page_id"] == MAX_PAGE_ID
    assert response["result"]["warnings"] == []
    await hass.async_block_till_done()

    assert f"{MAX_PAGE_ID}.CGI" in fake_cmi.files
    assert entry.state is ConfigEntryState.LOADED
    subentry = entry.subentries[response["result"]["id"]]
    assert subentry.title == "Heizung"
    assert subentry.data["managed"] is True
    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{subentry.subentry_id}_n10_in1_value"
    )
    assert hass.states.get(entity_id).state == "17.8"

    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == subentry.subentry_id)["draft"] is None


async def test_pages_know_their_device(
    hass: HomeAssistant, ws: Any, entry: MockConfigEntry
) -> None:
    def device_of(page: str) -> str:
        registry = dr.async_get(hass)
        return next(
            device.id
            for device in dr.async_entries_for_config_entry(registry, entry.entry_id)
            if (DOMAIN, page) in device.identifiers
        )

    draft = await _draft(ws, [INPUT_VALUE])
    pages = {page["id"]: page for page in (await ws("list_pages"))["result"]}
    assert pages[draft]["device_id"] is None
    assert pages["designer"]["device_id"] == device_of("designer")

    result = (await ws("publish_page", page=draft))["result"]
    await hass.async_block_till_done()
    pages = {page["id"]: page for page in (await ws("list_pages"))["result"]}
    assert pages[result["id"]]["device_id"] == device_of(result["id"])


async def test_next_page_takes_the_next_free_id(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    fake_cmi.files[f"{MAX_PAGE_ID}.html"] = b""
    page = await _draft(ws, [INPUT_VALUE])
    response = await ws("publish_page", page=page)
    assert response["result"]["page_id"] == MAX_PAGE_ID - 1
    await hass.async_block_till_done()


async def test_writable_is_opt_in(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [OUTPUT_MODE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert b"changex2" not in fake_cmi.files[f"{result['page_id']}.CGI"]
    registry = er.async_get(hass)
    unique_id = f"{result['id']}_n10_out1_mode"
    assert registry.async_get_entity_id("sensor", DOMAIN, unique_id)

    await _draft(ws, [{**OUTPUT_MODE, "writable": True}], page=result["id"])
    assert (await ws("publish_page", page=result["id"]))["success"]
    await hass.async_block_till_done()
    assert b"changex2" in fake_cmi.files[f"{result['page_id']}.CGI"]
    assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) is None
    assert registry.async_get_entity_id("select", DOMAIN, unique_id)


async def test_removed_object_loses_its_entity(hass: HomeAssistant, ws: Any) -> None:
    page = await _draft(ws, [INPUT_VALUE, OUTPUT_MODE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    removed = f"{result['id']}_n10_out1_mode"
    assert registry.async_get_entity_id("sensor", DOMAIN, removed)

    await _draft(ws, [INPUT_VALUE], page=result["id"])
    assert (await ws("publish_page", page=result["id"]))["success"]
    await hass.async_block_till_done()
    assert registry.async_get_entity_id("sensor", DOMAIN, removed) is None
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{result['id']}_n10_in1_value")


async def test_renaming_keeps_the_entity(hass: HomeAssistant, ws: Any) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    unique_id = f"{result['id']}_n10_in1_value"
    before = registry.async_get_entity_id("sensor", DOMAIN, unique_id)

    await _draft(ws, [{**INPUT_VALUE, "description": "Neu"}], page=result["id"])
    assert (await ws("publish_page", page=result["id"]))["success"]
    await hass.async_block_till_done()
    assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) == before


async def test_page_without_marker_is_never_overwritten(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    foreign = b"t <div>x Designer: \r\nc o c 10020500A91\r\nt </div>\r\n."
    fake_cmi.files[f"{result['page_id']}.CGI"] = foreign

    await _draft(ws, [OUTPUT_MODE], page=result["id"])
    response = await ws("publish_page", page=result["id"])
    assert response["error"]["code"] == "foreign_page"
    assert fake_cmi.files[f"{result['page_id']}.CGI"] == foreign


async def test_designer_page_stays_read_only(ws: Any, fake_cmi: FakeCmi) -> None:
    before = dict(fake_cmi.files)
    response = await ws(
        "save_draft", page="designer", title="x", scan_interval=10, objects=[INPUT_VALUE]
    )
    assert response["error"]["code"] == "foreign_page"
    assert (await ws("publish_page", page="designer"))["error"]["code"] == "foreign_page"
    assert (await ws("delete_page", page="designer"))["error"]["code"] == "foreign_page"
    assert fake_cmi.files == before


async def test_failed_upload_keeps_the_draft_and_creates_nothing(
    ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    subentries = set(entry.subentries)
    fake_cmi.upload_fails = True
    response = await ws("publish_page", page=page)
    assert response["error"]["code"] == "cannot_connect"
    assert set(entry.subentries) == subentries
    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == page)["draft"] is not None


async def test_upload_cut_short_is_sent_again(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    fake_cmi.uploads_cut_short = 1
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert result["warnings"] == []
    assert fake_cmi.uploads == 2


async def test_upload_that_stays_cut_short_is_undone(
    ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    subentries = set(entry.subentries)
    files = set(fake_cmi.files)
    fake_cmi.uploads_cut_short = 2
    response = await ws("publish_page", page=page)
    assert response["error"]["code"] == "upload_incomplete"
    assert set(entry.subentries) == subentries
    # the new page was removed again
    assert set(fake_cmi.files) == files
    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == page)["draft"] is not None


async def test_status_of_an_earlier_transfer_does_not_fail_the_upload(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    fake_cmi.transfer_status = "-30#Caution Function data and device hardware not fully compatible!"
    page = await _draft(ws, [INPUT_VALUE])
    response = await ws("publish_page", page=page)
    assert response["success"], response
    await hass.async_block_till_done()


async def test_new_page_that_cannot_be_read_back_is_removed(
    ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    subentries = set(entry.subentries)
    fake_cmi.page_get_fails = True
    response = await ws("publish_page", page=page)
    assert response["error"]["code"] == "cannot_connect"
    assert f"{MAX_PAGE_ID}.CGI" not in fake_cmi.files
    assert set(entry.subentries) == subentries
    pages = (await ws("list_pages"))["result"]
    assert next(p for p in pages if p["id"] == page)["draft"] is not None


async def test_existing_page_is_put_back_if_the_new_one_cannot_be_read(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    name = f"{result['page_id']}.CGI"
    before = fake_cmi.files[name]

    await _draft(ws, [OUTPUT_MODE], page=result["id"])
    original = fake_cmi._page

    async def fail_once_changed(method: str, url: Any, data: Any) -> Any:
        if fake_cmi.files[name] != before:
            raise aiohttp.ClientError("reading the page failed")
        return await original(method, url, data)

    for mock in fake_cmi.mock._mocks:
        if mock.side_effect == original:
            mock.side_effect = fail_once_changed
    response = await ws("publish_page", page=result["id"])
    assert response["error"]["code"] == "cannot_connect"
    assert fake_cmi.files[name] == before


async def test_value_the_cmi_cannot_deliver_is_reported(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    del fake_cmi.values["20DA"]
    page = await _draft(ws, [INPUT_VALUE, OUTPUT_MODE])
    response = await ws("publish_page", page=page)
    assert response["result"]["warnings"] == ["n10_out1_mode"]
    await hass.async_block_till_done()


async def test_empty_answer_of_an_unused_object_is_reported(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi
) -> None:
    fake_cmi.values["2050"] = ""
    page = await _draft(ws, [INPUT_VALUE, OUTPUT_MODE])
    response = await ws("publish_page", page=page)
    assert response["result"]["warnings"] == ["n10_in1_value"]
    await hass.async_block_till_done()


async def test_empty_or_invalid_drafts_are_refused(ws: Any) -> None:
    page = await _draft(ws, [])
    assert (await ws("publish_page", page=page))["error"]["code"] == "no_objects"
    for bad in (
        [{**INPUT_VALUE, "writable": True}],
        [INPUT_VALUE, INPUT_VALUE],
        [{**INPUT_VALUE, "point": "nope"}],
    ):
        response = await ws("save_draft", title="x", scan_interval=10, objects=bad)
        assert response["error"]["code"] == "invalid_object"


async def test_delete_removes_file_and_subentry(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()
    assert (await ws("delete_page", page=result["id"]))["success"]
    await hass.async_block_till_done()
    assert f"{result['page_id']}.CGI" not in fake_cmi.files
    assert result["id"] not in entry.subentries


async def test_panel_works_while_a_page_keeps_the_entry_from_loading(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert (await ws("get_nodes"))["success"]


async def test_publishing_repairs_an_entry_waiting_for_its_page(
    hass: HomeAssistant, ws: Any, fake_cmi: FakeCmi, entry: MockConfigEntry
) -> None:
    page = await _draft(ws, [INPUT_VALUE])
    result = (await ws("publish_page", page=page))["result"]
    await hass.async_block_till_done()

    del fake_cmi.files[f"{result['page_id']}.CGI"]
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.SETUP_RETRY

    assert (await ws("publish_page", page=result["id"]))["success"]
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED


# A valid message of every command of the panel. A new command must be added here, so that the test
# below proves it is refused for users who are not admins.
_COMMAND_SAMPLES: dict[str, dict[str, Any]] = {
    "list_cmis": {},
    "get_nodes": {"entry_id": None},
    "get_groups": {"entry_id": None, "node": 10},
    "get_objects": {"entry_id": None, "node": 10, "group": "input"},
    "get_details": {"entry_id": None, "node": 10, "group": "input", "instance": 1},
    "get_function_types": {"entry_id": None, "node": 10},
    "get_function_links": {"entry_id": None, "node": 10, "instance": 1},
    "get_function_type": {"entry_id": None, "node": 10, "instance": 1},
    "refresh": {"entry_id": None, "node": 10},
    "set_credentials": {"entry_id": None, "node": 10, "level": "experte", "password": None},
    "list_pages": {"entry_id": None},
    "save_draft": {"entry_id": None, "title": "Page", "scan_interval": 10, "objects": []},
    "discard_draft": {"entry_id": None, "page": "draft"},
    "publish_page": {"entry_id": None, "page": "draft"},
    "delete_page": {"entry_id": None, "page": "draft"},
    "set_message_monitoring": {"entry_id": None, "node": 10, "enabled": False},
}


async def test_non_admin_is_refused(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    fake_cmi: FakeCmi,
    aioclient_mock: AiohttpClientMocker,
    hass_ws_client: Any,
    hass_admin_user: Any,
) -> None:
    """Every command of the panel, also one added later, is for admins only."""
    registered = {
        command.removeprefix(f"{DOMAIN}/")
        for command in hass.data[websocket_api.DOMAIN]
        if command.startswith(f"{DOMAIN}/")
    }
    assert registered == set(_COMMAND_SAMPLES)
    hass_admin_user.groups = []
    client = await hass_ws_client(hass)
    calls = len(aioclient_mock.mock_calls)
    for number, (command, sample) in enumerate(_COMMAND_SAMPLES.items(), start=1):
        message = {
            key: entry.entry_id if key == "entry_id" else value for key, value in sample.items()
        }
        await client.send_json({"id": number, "type": f"{DOMAIN}/{command}", **message})
        assert (await client.receive_json())["error"]["code"] == "unauthorized", command
    # nothing reached the C.M.I.
    assert len(aioclient_mock.mock_calls) == calls


async def test_admin_passes_the_samples(ws: Any) -> None:
    """The samples are valid messages: an admin gets past the schema with each of them."""
    for command, sample in _COMMAND_SAMPLES.items():
        if command == "list_cmis":
            continue
        response = await ws(
            command, **{key: value for key, value in sample.items() if key != "entry_id"}
        )
        assert response.get("error", {}).get("code") != "invalid_format", (command, response)


async def test_panel_is_for_admins_only(hass: HomeAssistant) -> None:
    """The sidebar panel is registered for admins only."""
    hass.config.components.add("frontend")
    with (
        patch.object(hass, "http", create=True) as http,
        patch(
            "homeassistant.components.panel_custom.async_register_panel", return_value=None
        ) as register,
    ):
        http.async_register_static_paths = AsyncMock()
        await async_register_panel(hass)
    assert register.call_args.kwargs["require_admin"] is True


@pytest.mark.parametrize(
    ("command", "message"),
    [
        ("save_draft", {"title": "x" * 101, "scan_interval": 10, "objects": []}),
        (
            "save_draft",
            {
                "title": "Page",
                "scan_interval": 10,
                "objects": [{"node": 10, "object_class": "input", "instance": 1, "point": "value"}]
                * 501,
            },
        ),
        (
            "save_draft",
            {
                "title": "Page",
                "scan_interval": 10,
                "objects": [
                    {
                        "node": 10,
                        "object_class": "input",
                        "instance": 1,
                        "point": "value",
                        "description": "x" * 101,
                    }
                ],
            },
        ),
        ("set_credentials", {"node": 10, "level": "experte", "password": "1" * 65}),
    ],
    ids=["title", "objects", "description", "password"],
)
async def test_limits(ws: Any, fake_cmi: FakeCmi, command: str, message: dict[str, Any]) -> None:
    """Too long texts or too many objects are refused before anything is stored or sent."""
    response = await ws(command, **message)
    assert response["error"]["code"] == "invalid_format"
    pages = (await ws("list_pages"))["result"]
    assert all(page.get("draft") is None for page in pages)


async def test_limits_allow_the_maximum(ws: Any) -> None:
    obj = {"node": 10, "object_class": "input", "instance": 1, "point": "value"}
    response = await ws(
        "save_draft",
        title="x" * 100,
        scan_interval=10,
        objects=[{**obj, "description": "y" * 100}],
    )
    assert "result" in response, response


async def test_list_cmis(hass: HomeAssistant, entry: MockConfigEntry, hass_ws_client: Any) -> None:
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": f"{DOMAIN}/list_cmis"})
    response = await client.receive_json()
    assert response["result"] == [
        {
            "entry_id": entry.entry_id,
            "title": "C.M.I. cmi.local",
            "host": "cmi.local",
            "state": "loaded",
        }
    ]
