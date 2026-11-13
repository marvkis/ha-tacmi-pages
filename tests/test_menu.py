"""Standalone tests of the pure menu, addressing and page builder modules."""

from __future__ import annotations

import gzip
import importlib
import json
import pathlib
import sys
import types
from collections import Counter

import pytest

# the integration package __init__ imports Home Assistant, the library cmi/ does not
_PKG_DIR = pathlib.Path(__file__).resolve().parents[1] / "custom_components/ta_cmi_pages/cmi"
_pkg = types.ModuleType("cmi_pure")
_pkg.__path__ = [str(_PKG_DIR)]
sys.modules.setdefault("cmi_pure", _pkg)

addressing = importlib.import_module("cmi_pure.addressing")
menu = importlib.import_module("cmi_pure.menu")
page_builder = importlib.import_module("cmi_pure.page_builder")
parser = importlib.import_module("cmi_pure.parser")

MAIN_MENU = """ <div id="menueingang" class="menubutton" fadresse="0a025800">
<div></div>
<span>Eingänge</span>
</div>
<div id="menuausgang" class="menubutton" fadresse="0a045800">
<div></div>
<span>Ausgänge</span>
</div>
<div id="menueinstellungen" class="menubutton" fadresse="0a035a85">
<div></div>
<span>Grundeinstellungen</span>
</div>
"""

INPUTS = (
    ' <div class="HEADLINE">Eingänge</div><div class="BOX BOX_IN"><div class="bez">'
    '1: T.Vorlauf</div><div class="val"><div>17.8 °C</div></div></div>\n'
    '<div class="BOX BOX_IN"><div class="bez">3: unbenutzt</div></div>\n'
    '<div class="BOX BOX_IN"><div class="bez">5: Digital</div><div class="val">'
    "<div>OFF</div></div></div>\n\n"
)

OUTPUTS = (
    ' <div class="HEADLINE">Ausgänge</div><div class="BOX BOX_OUT_MIX" fadresse="0a005848">'
    '<div class="bez">1: Mischer</div><div class="val"><div>Auto</div><div>OFF</div>'
    "</div></div>\n"
    '<div class="BOX BOX_OUT"><div class="bez">3: unbenutzt</div></div>\n'
    '<div class="BOX BOX_OUT" fadresse="0a095848"><div class="bez">10: Anforderung</div>'
    '<div class="val"><div class="VALUE_C_MENU" adresse="10940da0a87">Auto</div>'
    "<div>0.00 V</div></div></div>\n</div>\n"
)

LOGIN_PAGE = (
    ' <div class="HEADLINE">Benutzer</div><div id="afe" ><div id="user0" class="afe nopw akt">'
    'Anwender</div><div id="user1" class="afe pw" uadresse="0a0157ff">Fachmann</div></div>'
)

VERSION = (
    ' <div class="HEADLINE">Version</div><div class="SUBMEN_DT_TEXT">Version: 1.48</div>'
    '<div class="SUBMEN_DT_TEXT">Seriennummer: UVR610-000000 S</div>'
    '<div class="SUBMEN_DT_TEXT">Aktuelle Funktionsdaten: a.dat (1.1.2026-9:14)</div>'
    '<div class="SUBMEN_DT_TEXT">Interne Kennzahl: 12345678</div>'
)

COUNTERS = (
    '<div id="centerf"><div id="fmenu"><div class="FLINK"fadresse="0a005845">'
    '<div class="tabparameter"></div></div></div><div id="INHALT">\n'
    '<div class="HEADLINE">Ausgang 1</div><div class="VALUE"><div class="VALUE_B">Seit</div>'
    '<div class="VALUE_NC">01.01.2024</div></div><div class="SUBHEADLINE">Stunden</div>'
    '<div class="VALUE"><div class="VALUE_B">Gesamt</div><div class="VALUE_NC">40m 06s</div>'
    '</div><div class="VALUE"><div class="VALUE_B">Unter\xadbrechung</div>'
    '<div class="VALUE_C" adresse="1">Ja</div></div></div></div>'
)


FUNCTION_OUTPUTS = (
    '<div id="centerf"><div id="fmenu"><div class="FLINK BORD" fadresse="0a005c07">'
    '<div class="tabausgang"></div></div></div><div id="INHALT">\n'
    '<div class="HEADLINE">-----</div><div class="VALUE"><div class="VALUE_LINK L2" '
    'adresse="1004d000a87">Regelsollwert</div><div class="VALUE_B">60.0 °C</div></div>'
    '<div class="VALUE"><div class="VALUE_C" adresse="1004d020a87">Mischer Auf/Zu</div>'
    '<div class="VALUE_B">OFF</div></div></div></div>'
)
FUNCTION_INPUTS = (
    '<div id="INHALT">\n<div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_LINK L0" fadresse="0a005c20">Freigabe</div><div class="VALUE_B">ON</div>'
    '</div><div class="VALUE"><div class="VALUE_LINK L0" fadresse="0a005c21">Istwert</div>'
    '<div class="VALUE_B">17.7 °C</div></div></div>'
)
FUNCTION_PARAMETERS = (
    '<div id="INHALT">\n<div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_B">Modus</div><div class="VALUE_C" adresse="10048110a87">Normal</div></div>'
    '<div class="SUBHEADLINE">Regelsollwert</div><div class="VALUE"><div class="VALUE_B">Sollwert'
    '</div><div class="VALUE_NC">60.0 °C</div></div><div class="SUBHEADLINE">Mischer</div>'
    '<div class="VALUE"><div class="VALUE_B">Regel\xadgeschw.</div><div class="VALUE_C" '
    'adresse="10048100a87">100.0 %</div></div><div class="SUBHEADLINE">Bezeichnung</div>'
    '<div class="VALUE BGAP"><div class="VALUE_C_FULL" adresse="10048010a87">-----</div></div>'
    '<div class="BUTTON" badresse="0a000048001f00" tovalue="0">Funktion löschen</div></div>'
)


def _function(section: str, html: str) -> list[tuple[object, ...]]:
    return [(v.point, v.label, v.value, v.section) for v in menu.parse_function_page(html, section)]


def test_function_outputs_have_the_label_before_the_value() -> None:
    assert _function("outputs", FUNCTION_OUTPUTS) == [
        ("o1", "Regelsollwert", "60.0 °C", None),
        ("o2", "Mischer Auf/Zu", "OFF", None),
    ]


def test_function_inputs_are_numbered_by_their_page() -> None:
    assert _function("inputs", FUNCTION_INPUTS) == [
        ("i1", "Freigabe", "ON", None),
        ("i2", "Istwert", "17.7 °C", None),
    ]


def test_function_parameters_keep_their_address_and_section() -> None:
    assert _function("parameters", FUNCTION_PARAMETERS) == [
        ("p2811", "Modus", "Normal", None),
        (None, "Sollwert", "60.0 °C", "Regelsollwert"),
        ("p2810", "Regelgeschw.", "100.0 %", "Mischer"),
        (None, "Bezeichnung", "-----", "Bezeichnung"),
    ]


@pytest.mark.parametrize(
    ("point", "read", "write"),
    [
        # all confirmed by pages of the TA-Designer on real systems
        ("o1", "1052D010487", None),
        ("o5", "1052D090487", None),
        ("i1", "1052B050487", "1054B040487"),
        ("i2", "1052B0B0487", "1054B0A0487"),
        ("i6", "1052B230487", "1054B220487"),
        ("p2838", "10528380487", "10548380487"),
    ],
)
def test_function_addresses(point: str, read: str, write: str | None) -> None:
    obj = addressing.PageObject.from_dict(
        {
            "node": 4,
            "object_class": "function",
            "instance": 6,
            "point": point,
            "description": "x",
            "writable": write is not None,
        }
    )
    assert obj.read_address == read
    assert obj.write_address == write
    assert obj.key == f"n4_fn6_{point}"


@pytest.mark.parametrize(
    "point", ["value", "o0", "i0", "i86", "o300", "p2800", "p2B00", "p28", "d2800"]
)
def test_function_rejects_invalid_points(point: str) -> None:
    with pytest.raises(ValueError, match="unknown"):
        addressing.function_data_point(point)


def test_writing_a_function_output_is_refused() -> None:
    with pytest.raises(ValueError, match="cannot be changed"):
        addressing.PageObject.from_dict(
            {
                "node": 4,
                "object_class": "function",
                "instance": 6,
                "point": "o1",
                "writable": True,
            }
        )


def test_coverage_of_all_function_types() -> None:
    """Keep the numbers on real pages of every function type, so that nothing drops out unseen."""
    with gzip.open(pathlib.Path(__file__).parent / "fixtures" / "function_pages.json.gz") as file:
        pages = json.load(file)
    parsed = Counter()
    exportable = Counter()
    schedules = []
    for code, html in pages.items():
        page_type = code[4:]
        section = {"5c03": "inputs", "5c05": "parameters", "5c07": "outputs"}.get(page_type)
        if section is None and page_type.startswith("5c1"):
            section = f"sub:{page_type}"
        if section is None:
            continue
        schedule = menu.parse_schedule_page(html)
        if schedule:
            schedules.append(schedule)
            continue
        key = "sub" if section.startswith("sub:") else section
        values = menu.parse_function_page(html, section)
        parsed[key] += len(values)
        exportable[key] += sum(1 for value in values if value.point)
        for value in values:
            if value.point:
                addressing.function_data_point(value.point)
    actions = [
        action
        for code, html in pages.items()
        if code.endswith("5c05")
        for action in menu.parse_function_actions(html)
    ]
    # all buttons of the parameter pages; "Funktion löschen" is on the general page
    assert len(actions) == 39
    assert all(addressing.function_data_point(a.point).action_index for a in actions)
    assert {a.point for a in actions if a.label == "Jalousie auf"} == {"t4F01v1"}
    assert parsed == {"inputs": 350, "parameters": 280, "outputs": 386, "sub": 170}
    assert exportable == {"inputs": 350, "parameters": 228, "outputs": 386, "sub": 162}
    assert len(schedules) == 7
    assert {len(s.programs) for s in schedules} == {7}
    assert {len(s.days) for s in schedules} == {7}
    assert {len(s.windows) for s in schedules} == {5}


def test_links_of_all_function_types_are_sections() -> None:
    with gzip.open(pathlib.Path(__file__).parent / "fixtures" / "function_pages.json.gz") as file:
        pages = json.load(file)
    links = [
        link
        for code, html in pages.items()
        if code.endswith("5c05")
        for link in menu.parse_function_links(html)
    ]
    assert links
    assert all(addressing.function_section_page(section) for section, _ in links)
    assert ("sub:5c11", "Zeitprogramm") in links


SCHEDULE = (
    '<div id="ZEITF">\n<div class="ZEITP"><div class="SEL" fadresse="0a025c11">1</div>'
    '<div class="" fadresse="0a025c12">2</div></div>\n<div class="WEEKDAY">'
    '<div class="AKT" badresse="0a00024818b000">Mo</div><div  badresse="0a00024819b000">Di</div>'
    '</div>\n<div class="ZEITF"><div class="VALUE_C TIME" adresse="10248480a87">05:30</div>'
    '<span>-</span><div class="VALUE_C TIME" adresse="102486b0a87">23:00</div></div></div>'
)


def test_parse_schedule_page() -> None:
    schedule = menu.parse_schedule_page(SCHEDULE)
    assert schedule.programs == (
        menu.ScheduleProgram("sub:5c11", "1", True),
        menu.ScheduleProgram("sub:5c12", "2", False),
    )
    assert schedule.days == (
        menu.ScheduleDay("d2818", "Mo", True),
        menu.ScheduleDay("d2819", "Di", False),
    )
    assert schedule.windows == (
        (menu.ScheduleTime("p2848", "05:30"), menu.ScheduleTime("p286B", "23:00")),
    )
    assert menu.parse_schedule_page(FUNCTION_PARAMETERS) is None


def _day(writable: bool) -> object:
    return addressing.PageObject(10, "function", 3, "d2817", "HK P1 So", writable)


def _rendered(source: bytes, value: str) -> str:
    return "\r\n".join(
        value if line.startswith("c o c") else line[2:]
        for line in source.decode().split("\r\n")
        if line != "."
    )


def test_day_of_a_time_program_is_a_button() -> None:
    assert _day(False).read_address == "20228170A87"
    assert _day(True).write_address == "0A00024817B100"
    assert _day(False).write_address is None


def test_generated_day_is_parsed_as_a_switch() -> None:
    entry = parser.parse_page(_rendered(page_builder.build_page([_day(True)]), "visible1"))[0]
    assert (entry.short_name, entry.description, entry.value) == (
        "n10_fn3_d2817",
        "HK P1 So",
        True,
    )
    assert entry.address == "0A00024817B100"
    assert parser.CmiEntry(entry).platform == "switch"


def test_read_only_day_becomes_a_binary_sensor() -> None:
    entry = parser.parse_page(_rendered(page_builder.build_page([_day(False)]), "visible0"))[0]
    assert entry.value is False
    assert parser.CmiEntry(entry).platform == "binary_sensor"


def test_input_without_a_link_follows_the_row_before() -> None:
    html = (
        '<div class="VALUE"><div class="VALUE_LINK L0" fadresse="0a015c21">A</div>'
        '<div class="VALUE_B">1</div></div><div class="VALUE"><div class="VALUE_LINK L2">B</div>'
        '<div class="VALUE_B">2</div></div><div class="VALUE"><div class="VALUE_LINK L0" '
        'fadresse="0a015c2d">C</div><div class="VALUE_B">3</div></div>'
    )
    assert [v.point for v in menu.parse_function_page(html, "inputs")] == ["i2", "i3", "i14"]


def test_parameter_without_a_label_continues_the_row_before() -> None:
    html = (
        '<div class="VALUE"><div class="VALUE_B">Betrieb</div><div class="VALUE_C" '
        'adresse="10b483b0a87">Zeit/Auto</div></div><div class="VALUE"><div class="VALUE_B"></div>'
        '<div class="VALUE_NC">Normal(1)</div></div>'
    )
    assert [(v.label, v.value) for v in menu.parse_function_page(html, "parameters")] == [
        ("Betrieb", "Zeit/Auto"),
        ("Betrieb", "Normal(1)"),
    ]
    sole = (
        '<div class="VALUE"><div class="VALUE_C_FULL" adresse="10948100a87">unbenutzt</div></div>'
    )
    assert menu.parse_function_page(sole, "sub:5c11", fallback_label="Quelle")[0].label == "Quelle"


def test_action_of_a_function_is_generated_and_parsed() -> None:
    action = addressing.PageObject(10, "function", 41, "a4812v3", "Kalibrierung")
    assert action.write_address == "0A00284812" + "1F00"
    pulse = addressing.PageObject(10, "function", 14, "t4F01v1", "Auf")
    source = page_builder.build_page([action, pulse])
    entries = parser.parse_page(_rendered(source, ""))
    assert [(e.short_name, e.description, e.action_value, e.action_pulse) for e in entries] == [
        ("n10_fn41_a4812v3", "Kalibrierung", "3", False),
        ("n10_fn14_t4F01v1", "Auf", "1", True),
    ]
    assert parser.CmiEntry(entries[0]).platform == "button"
    assert parser.CmiEntry(entries[0]).write_address == "0A00284812" + "1F00"


def test_deleting_a_function_is_not_an_action() -> None:
    html = '<div class="BUTTON" badresse="0a000048001f00" tovalue="0">Funktion löschen</div>'
    assert menu.parse_function_actions(html) == []
    with pytest.raises(ValueError, match="unknown"):
        addressing.function_data_point("a4800v0")


def test_action_rows_without_address_or_value_are_left_out() -> None:
    assert menu.parse_function_actions('<div class="BUTTON">x</div>') == []
    html = '<div class="TASTER" badresse="0a000d4f011f00" tovalue="1">Auf</div>'
    assert [(a.point, a.label) for a in menu.parse_function_actions(html)] == [("t4F01v1", "Auf")]


@pytest.mark.parametrize(
    ("group", "position", "point"),
    [
        (1, 0, "s2490"),  # Reglerstart
        (1, 1, "s2491"),  # Sensorfehler Eingänge
        (1, 5, "s2495"),  # Netzwerkfehler DL
        (1, 6, "s2497"),  # CAN-Knoten, after the field the menu leaves out
        (1, 8, "s2499"),  # Meldung
        (1, 15, "s24A0"),  # Handbetrieb DL
        (2, 7, "s2497"),  # Uhrzeit
        (3, 9, "s2499"),  # Wochenimpuls
        (4, 12, "s249C"),  # Sonnenuntergang (Richtung)
        (1, 16, None),
        (2, 8, None),
        (9, 0, None),
    ],
)
def test_system_points_follow_the_menu(group: int, position: int, point: str | None) -> None:
    assert addressing.system_point(group, position) == point


def test_system_value_address_has_its_group_as_sub_index() -> None:
    obj = addressing.PageObject(10, "system", 2, "s2497", "Uhrzeit")
    assert obj.read_address == "10124970A87"
    assert obj.write_address is None
    assert obj.key == "n10_sys2_s2497"
    for bad in ("s2000", "s24B0", "2490"):
        with pytest.raises(ValueError, match="unknown"):
            addressing.system_data_point(bad)


def _bus_input(**kwargs: object) -> object:
    data = {
        "node": 10,
        "object_class": "can_analog_input",
        "instance": 1,
        "point": "value",
        "description": "Aussen",
    }
    return addressing.PageObject.from_dict({**data, **kwargs})


def test_behaviour_on_an_error_is_only_for_bus_inputs() -> None:
    assert _bus_input().error_mode == "unavailable"
    assert _bus_input(on_error="status").error_mode == "status"
    assert _output_mode().error_mode is None
    with pytest.raises(ValueError, match="behaviour"):
        _bus_input(on_error="nope")
    with pytest.raises(ValueError, match="behaviour"):
        _output_mode(on_error="status")
    assert "on_error" not in _bus_input().as_dict()
    assert _bus_input(on_error="status").as_dict()["on_error"] == "status"


def test_substitute_value_is_only_read_where_the_value_stays_empty() -> None:
    plain = page_builder.build_page([_bus_input()]).decode()
    assert "__sub" not in plain
    substitute = page_builder.build_page([_bus_input(on_error="substitute")]).decode()
    assert "t n10_canai1_value__sub x: " in substitute
    assert "c o c 10022200A87" in substitute
    digital = _bus_input(object_class="can_digital_input", on_error="substitute")
    assert digital.substitute_address is None


def test_section_of_a_function() -> None:
    assert addressing.function_section_page("outputs") == 0x5C07
    assert addressing.function_section_page("sub:5c11") == 0x5C11
    for bad in ("nope", "sub:5c01", "sub:5c20", "sub:xyz"):
        assert addressing.function_section_page(bad) is None


# Pages of CORA device 3 (TDI5) and 1 (RAS-CT4) of the lab UVR610, shortened.
CORA_LIST = (
    ' <div class="HEADLINE">CORA-Geräte</div><div class="BOX BOX_FKT"><div class="bez">1: -----'
    '</div><div class="plus" fadresse="0a805c06"></div></div>\n<div class="BOX BOX_FKT">'
    '<div class="bez">2: Wohnzimmer</div><div class="plus" fadresse="0a815c06"></div></div>\n'
)
CORA_OUTPUTS = (
    '<div id="centerf"><div id="fmenu"><div class="FLINK"fadresse="0a825c01"><div class="tabfkt">'
    '</div></div></div><div id="INHALT"> <div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_LINK L2" adresse="1824d000a87">Timeout</div><div class="VALUE_B">Yes</div>'
    '</div><div class="VALUE"><div class="VALUE_LINK L2" fadresse="0a825c19">Digitaleingang</div>'
    '<div class="VALUE_B">OFF</div></div><div class="VALUE"><div class="VALUE_LINK L2"'
    ' fadresse="0a825c1a">T.Raum 7</div><div class="VALUE_B">0.0 °C</div></div></div></div>'
)
CORA_INPUTS = (
    '<div id="centerf"><div id="INHALT"> <div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_LINK L0" fadresse="0a805c2c">Außentemperatur</div><div class="VALUE_B">0'
    '</div></div><div class="VALUE"><div class="VALUE_LINK L0" fadresse="0a805c2d">Ausgang</div>'
    '<div class="VALUE_B">OFF</div></div></div></div>'
)
CORA_PARAMETERS = (
    '<div id="centerf"><div id="INHALT"> <div class="HEADLINE">-----</div><div class="VALUE">'
    '<div class="VALUE_B">Koppelstatus</div><div class="VALUE_NC">nicht verbunden</div></div>'
    '<div class="LINK" fadresse="0a805c11">Geräteinformation</div><div class="VALUE FGAP">'
    '<div class="VALUE_B">Helligkeit</div><div class="VALUE_C" adresse="18048500a87">50.0 %</div>'
    '</div><div class="BUTTON" badresse="0a008048001f00" tovalue="0">CORA-Gerät löschen</div>'
)
CORA = addressing.OBJECT_CLASSES["cora"]


def _cora_page(html: str, section: str) -> list[tuple[str | None, str, str]]:
    values = menu.parse_function_page(
        html, section, input_page=CORA.input_page, first_output_page=CORA.first_output_page
    )
    return [(value.point, value.label, value.value) for value in values]


def test_cora_list_is_read_like_the_functions() -> None:
    rows = menu.parse_list_page(CORA_LIST)
    assert [(row.number, row.name) for row in rows] == [(1, "-----"), (2, "Wohnzimmer")]


def test_cora_outputs_without_an_address_are_numbered_by_their_page() -> None:
    assert _cora_page(CORA_OUTPUTS, "outputs") == [
        ("o1", "Timeout", "Yes"),
        ("o2", "Digitaleingang", "OFF"),
        ("o3", "T.Raum 7", "0.0 °C"),
    ]
    # a function has no pages of its own for its outputs: such rows stay without a value
    assert [v.point for v in menu.parse_function_page(CORA_OUTPUTS, "outputs")] == [
        "o1",
        None,
        None,
    ]


def test_cora_inputs_start_at_their_own_page() -> None:
    assert _cora_page(CORA_INPUTS, "inputs") == [
        ("i1", "Außentemperatur", "0"),
        ("i2", "Ausgang", "OFF"),
    ]


def test_cora_parameters_and_links_are_those_of_a_function() -> None:
    assert _cora_page(CORA_PARAMETERS, "parameters") == [
        (None, "Koppelstatus", "nicht verbunden"),
        ("p2850", "Helligkeit", "50.0 %"),
    ]
    assert menu.parse_function_links(CORA_PARAMETERS) == [("sub:5c11", "Geräteinformation")]
    # "CORA-Gerät löschen" uses the index of "Funktion löschen"
    assert menu.parse_function_actions(CORA_PARAMETERS) == []


@pytest.mark.parametrize(
    ("point", "read", "write"),
    [
        # read on the lab UVR610 through a test page: one block of 10 fields per output
        ("o1", "1822D010A87", None),
        ("o2", "1822D0B0A87", None),
        ("o3", "1822D150A87", None),
        ("i1", "1822B050A87", "1824B040A87"),
        ("p2850", "1822850", "1824850"),
    ],
)
def test_addresses_of_a_cora_device(point: str, read: str, write: str | None) -> None:
    obj = addressing.PageObject.from_dict(
        {
            "node": 10,
            "object_class": "cora",
            "instance": 3,
            "point": point,
            "description": "x",
            "writable": write is not None,
        }
    )
    assert obj.read_address.startswith(read)
    assert obj.write_address is None if write is None else obj.write_address.startswith(write)
    assert obj.key == f"n10_cora3_{point}"


def test_cora_devices_fit_into_the_sub_index() -> None:
    obj = {"node": 10, "object_class": "cora", "point": "o1", "description": "x"}
    assert addressing.PageObject.from_dict({**obj, "instance": 128}).read_address[1:3] == "FF"
    with pytest.raises(ValueError, match="out of range"):
        addressing.PageObject.from_dict({**obj, "instance": 129})


def test_list_row_keeps_its_target() -> None:
    rows = menu.parse_list_page(
        '<div class="HEADLINE">CAN-Bus</div><div class="BOX BOX_BUS" fadresse="0A005A85">'
        '<div class="bez">CAN-Einstellungen</div></div>'
        '<div class="BOX BOX_BUS_IN" fadresse="0a205800"><div class="bez">Analog</div></div>'
    )
    assert [(r.number, r.name, r.target) for r in rows] == [
        (None, "CAN-Einstellungen", "0a005a85"),
        (None, "Analog", "0a205800"),
    ]


@pytest.mark.parametrize(
    ("object_class", "point", "read", "write"),
    [
        ("fixed_value", "value", "10024140A87", "10044140A87"),
        ("dl_input", "value", "10021500A87", None),
        ("can_analog_input", "value", "10022500A87", None),
        ("can_digital_input", "value", "10023500A87", None),
        ("modbus_input", "value", "10027500A87", None),
        ("dl_output", "value", "10021D50A87", None),
        ("can_analog_output", "value", "10022D50A87", None),
        ("can_digital_output", "value", "10023D50A87", None),
        ("modbus_output", "value", "10027D50A87", None),
        ("dl_output", "mode", "10021920A87", "10041920A87"),
        ("can_analog_output", "mode", "10022930A87", "10042930A87"),
        ("can_digital_output", "mode", "10023930A87", "10043930A87"),
        ("modbus_output", "mode", "100279C0A87", "100479C0A87"),
    ],
)
def test_addresses_of_the_object_classes(
    object_class: str, point: str, read: str, write: str | None
) -> None:
    obj = addressing.PageObject.from_dict(
        {
            "node": 10,
            "object_class": object_class,
            "instance": 1,
            "point": point,
            "description": "x",
            "writable": write is not None,
        }
    )
    assert obj.read_address == read
    assert obj.write_address == write


def test_object_names_are_unique_and_fit_a_page_line() -> None:
    shorts = [cls.short for cls in addressing.OBJECT_CLASSES.values()]
    assert len(set(shorts)) == len(shorts)


def test_parse_nodes() -> None:
    assert menu.parse_nodes("10,UVR610,UVR610;\n11,CANIO45,CAN-I/O 45;") == [
        menu.NodeInfo(10, "UVR610"),
        menu.NodeInfo(11, "CAN-I/O 45"),
    ]
    assert menu.parse_nodes("") == []


def test_has_device_menu() -> None:
    assert menu.has_device_menu('<a href="menupagex.cgi?nodex2=0A005800"></a>')
    assert not menu.has_device_menu('<a href="menupage.cgi?node=3"></a>')


def test_parse_main_menu() -> None:
    entries = menu.parse_main_menu(MAIN_MENU)
    assert [(e.code, e.label, e.menu) for e in entries] == [
        ("0a025800", "Eingänge", 0x02),
        ("0a045800", "Ausgänge", 0x04),
        ("0a035a85", "Grundeinstellungen", None),
    ]


def test_parse_list_page_inputs_detects_unused_by_missing_value() -> None:
    rows = menu.parse_list_page(INPUTS)
    assert [(r.number, r.name, r.values, r.used) for r in rows] == [
        (1, "T.Vorlauf", ["17.8 °C"], True),
        (3, "unbenutzt", [], False),
        (5, "Digital", ["OFF"], True),
    ]


def test_parse_list_page_outputs_with_pair_and_gap() -> None:
    rows = menu.parse_list_page(OUTPUTS)
    assert [r.number for r in rows] == [1, 3, 10]
    assert rows[0].is_pair
    assert not rows[2].is_pair
    assert rows[0].values == ["Auto", "OFF"]
    assert rows[2].values == ["Auto", "0.00 V"]


def test_error_mark_of_a_list_row() -> None:
    rows = menu.parse_list_page(
        '<div class="HEADLINE">CAN-Bus</div><div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">'
        '1: Aussen</div><div class="val"><div>0</div></div></div><div class="BOX BOX_BUS_IN">'
        '<div class="bez">2: Innen</div><div class="val"><div>21.0 °C</div></div></div>'
        '<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">3: unbenutzt</div></div>'
    )
    assert [(r.number, r.has_error, r.used) for r in rows] == [
        (1, True, True),
        (2, False, True),
        # the mark does not make a row without a value a used one
        (3, True, False),
    ]


def test_login_page_detected() -> None:
    assert menu.is_login_page(LOGIN_PAGE)
    assert not menu.is_login_page(INPUTS)
    assert not menu.is_login_page(MAIN_MENU)


@pytest.mark.parametrize(
    ("answer", "token"),
    [
        ("20A75EFAA\n", "20A75EFAA"),
        ("200000000", None),  # the answer to a wrong password
        ("000000000", None),
        ("", None),
        ("<html>", None),
    ],
)
def test_parse_login_response(answer: str, token: str | None) -> None:
    assert menu.parse_login_response(answer) == token


def test_parse_version_page() -> None:
    info = menu.parse_version_page(VERSION)
    assert info.version == "1.48"
    assert info.serial == "UVR610-000000 S"
    changed = menu.parse_version_page(VERSION.replace("a.dat", "b.dat"))
    assert changed.fingerprint != info.fingerprint
    assert menu.parse_version_page(LOGIN_PAGE) is None


def test_parse_detail_page() -> None:
    rows = menu.parse_detail_page(COUNTERS)
    assert [(r.section, r.label, r.value) for r in rows] == [
        (None, "Seit", "01.01.2024"),
        ("Stunden", "Gesamt", "40m 06s"),
        ("Stunden", "Unterbrechung", "Ja"),
    ]


def test_parse_sd_listing() -> None:
    html = (
        '<a href="?dir=SD/schematic_files/./" class="dir">.</a>'
        '<a href="SD/schematic_files/1.CGI">1.CGI</a>'
        '<a href="SD/schematic_files/CONFIG.TAS">CONFIG.TAS</a>'
    )
    assert menu.parse_sd_listing(html, "schematic_files") == ["1.CGI", "CONFIG.TAS"]


def test_parse_sd_sizes() -> None:
    # rows of the listing of the lab C.M.I.
    html = (
        '<tr align=center><td>23.</td><td align=left><a href="SD/schematic_files/1023.CGI">'
        "1023.CGI</a></td><td align=right>320</td><td>06.11.2026 - 22:24</td></tr>"
        '<tr align=center><td>24.</td><td align=left><a href="SD/schematic_files/WT0AOV00.CGI">'
        "WT0AOV00.CGI</a></td><td align=right>3.356</td><td>09.11.2026 - 14:56</td></tr>"
    )
    assert menu.parse_sd_sizes(html, "schematic_files") == {"1023.CGI": 320, "WT0AOV00.CGI": 3356}


def test_addresses_match_the_verified_examples() -> None:
    assert addressing.menu_code(10, 0x02) == "0a025800"
    assert addressing.page_code(10, 9, 0x5848) == "0a095848"
    assert addressing.page_address(10, 1, 0x2050) == "10020500A87"
    assert addressing.page_address(10, 10, 0x40DA) == "10940DA0A87"


def _output_mode(**kwargs: object) -> object:
    data = {
        "node": 10,
        "object_class": "output",
        "instance": 10,
        "point": "mode",
        "description": "Betrieb",
    }
    return addressing.PageObject.from_dict({**data, **kwargs})


def test_page_object_addresses_and_writable_opt_in() -> None:
    obj = _output_mode()
    assert obj.key == "n10_out10_mode"
    assert obj.read_address == "10920DA0A87"
    assert obj.write_address is None
    assert _output_mode(writable=True).write_address == "10940DA0A87"


def test_page_object_key_ignores_description() -> None:
    assert _output_mode(description="Neu").key == _output_mode().key


@pytest.mark.parametrize(
    "bad",
    [
        {"object_class": "nope"},
        {"point": "nope"},
        {"node": 0},
        {"node": 63},
        {"instance": 0},
        {"object_class": "input", "point": "value", "writable": True},
        {"object_class": "function", "point": "value"},  # not implemented yet
        {"object_class": "can_bus", "point": "value"},  # a folder has no values
    ],
)
def test_page_object_rejects_invalid(bad: dict[str, object]) -> None:
    with pytest.raises((KeyError, ValueError, StopIteration)):
        _output_mode(**bad)


def test_round_trip() -> None:
    obj = _output_mode(writable=True)
    assert addressing.PageObject.from_dict(obj.as_dict()) == obj


def test_build_page_format() -> None:
    source = page_builder.build_page(
        [
            addressing.PageObject(10, "input", 1, "value", "Wärme & Größe"),
            _output_mode(writable=True),
        ]
    )
    assert source.decode().split("\r\n") == [
        "t <!-- ta_cmi_pages managed -->",
        't <div id="pos0">',
        "t n10_in1_value Wärme &amp; Größe: ",
        "c o c 10020500A87",
        "t </div>",
        't <div id="pos1" class="changex2" adresse="10940DA0A87">',
        "t n10_out10_mode Betrieb: ",
        "c o c 10920DA0A87",
        "t </div>",
        ".",
    ]


@pytest.mark.parametrize("text", ["X" * 500, "Ä" * 500, "&" * 500])
def test_build_page_never_exceeds_the_line_limit(text: str) -> None:
    source = page_builder.build_page([addressing.PageObject(10, "input", 1, "value", text)])
    for line in source.split(b"\r\n"):
        assert len(line) <= page_builder.MAX_LINE_BYTES
        line.decode()  # no multi-byte character was cut


def test_build_page_output_is_parsed_by_the_api_page_parser() -> None:
    objects = [
        addressing.PageObject(10, "input", 1, "value", "T: Vorlauf <neu>\nx"),
        _output_mode(writable=True),
    ]
    source = page_builder.build_page(objects).decode()
    # what the C.M.I. renders: the "t " prefixes go away, "c o c" lines become the value
    values = iter(["17.8 °C", "Auto"])
    rendered = "\r\n".join(
        next(values) if line.startswith("c o c") else line[2:]
        for line in source.split("\r\n")
        if line != "."
    )
    assert page_builder.has_managed_marker(rendered)
    entries = parser.parse_page(rendered)
    assert [(e.short_name, e.description, e.value, e.unit) for e in entries] == [
        ("n10_in1_value", "T - Vorlauf <neu> x", 17.8, "°C"),
        ("n10_out10_mode", "Betrieb", "Auto", None),
    ]
    assert entries[1].address == "10940DA0A87"


def test_empty_description_falls_back_to_the_key() -> None:
    assert page_builder.sanitize_description("n10_in1_value", " \n ") == "n10_in1_value"


def test_designer_page_has_no_marker() -> None:
    assert not page_builder.has_managed_marker('<div id="pos0">hk1_tvl Vorlauf: 17.8 °C</div>')


def test_time_value_is_found_before_a_line_break() -> None:
    entry = parser.parse_page('<div id="p" class="changex2" adresse="1">a b: \r\n05:30\r\n</div>')[
        0
    ]
    assert (entry.description, entry.value) == ("b", 330)


def test_changer_current_value() -> None:
    selected = (
        '<input type="hidden" value="0A000040121101" name="changeadrx2" id="changeadr">'
        '<select id="changeto" name="changetox2"><option value="0">KTY</option>'
        '<option selected="selected" value="1">PT 1000</option></select>'
    )
    assert parser.parse_changer_page(selected, "x").current == "PT 1000"
    number = (
        '<input type="hidden" value="1" name="changeadrx2" id="changeadr">'
        '<input id="changeto" type="number" name="changetox2" min="0" max="5" value="2.5">'
    )
    assert parser.parse_changer_page(number, "x").current == "2.5"
    read_only = '<input type="hidden" value="0A000040500000" name="changeadrx2" id="changeadr">'
    assert parser.parse_changer_page(read_only, "x") is None


# the page "Meldungen" of the lab UVR610, whose bus inputs have no source
MESSAGES = (
    ' <div class="HEADLINE">Meldungen</div><div class="HEADLINE_M">CAN-Analogeingänge</div>'
    '<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">1: Überschuß PV</div><div class="val">'
    '<div>0</div></div></div>\n<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">2: T.Außen'
    '</div><div class="val"><div>0</div></div></div>\n'
    '<div class="HEADLINE_M">CAN-Digitaleingänge</div>'
    '<div class="BOX BOX_BUS_IN BOX_ERR"><div class="bez">1: Freigabe 1</div><div class="val">'
    "<div>OFF</div></div></div>\n"
)


def test_parse_message_page() -> None:
    messages = menu.parse_message_page(MESSAGES)
    assert [(m.group, m.number, m.name, m.value) for m in messages] == [
        ("CAN-Analogeingänge", 1, "Überschuß PV", "0"),
        ("CAN-Analogeingänge", 2, "T.Außen", "0"),
        ("CAN-Digitaleingänge", 1, "Freigabe 1", "OFF"),
    ]
    assert str(messages[0]) == "CAN-Analogeingänge 1: Überschuß PV"
    assert menu.parse_message_page(' <div class="HEADLINE">Meldungen</div>') == []


def test_switch_of_an_action_is_written_like_the_ta_designer_does() -> None:
    # a page of the TA-Designer: class "buttonx2" with c o c 2222F000A91, adresse 0A00224F00B100
    obj = addressing.PageObject.from_dict(
        {
            "node": 10,
            "object_class": "function",
            "instance": 35,
            "point": "b4F00",
            "description": "Start-Stop",
            "writable": True,
        }
    )
    assert obj.read_address == "2222F000A87"
    assert obj.write_address == "0A00224F00B100"
    assert 'class="buttonx2' in page_builder.build_page([obj]).decode()


@pytest.mark.parametrize(
    ("action", "toggle"),
    [("a4F00v1", "b4F00"), ("a4F00v0", "b4F00"), ("t4F01v1", None), ("a4F00v3", None)],
)
def test_toggle_point_of_an_action(action: str, toggle: str | None) -> None:
    # held while pressed, or another value than on/off, stays an action
    assert addressing.function_toggle_point(action) == toggle


def test_switch_of_deleting_a_function_is_refused() -> None:
    with pytest.raises(ValueError, match="unknown action"):
        addressing.function_data_point("b4800")
