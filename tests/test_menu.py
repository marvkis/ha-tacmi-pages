"""Standalone tests of the pure menu, addressing and page builder modules."""

from __future__ import annotations

import importlib
import pathlib
import sys
import types

import pytest

# the integration package __init__ imports Home Assistant, the pure modules do not
_PKG_DIR = pathlib.Path(__file__).resolve().parent.parent / "custom_components" / "ta_cmi_pages"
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


@pytest.mark.parametrize("point", ["value", "o0", "i0", "i86", "o300", "p2800", "p2B00", "p28"])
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


def _row(name: str, *values: str) -> object:
    return menu.ListRow(1, name, list(values))


def test_used_rows_by_value() -> None:
    rows = [_row("A", "1"), _row("unbenutzt"), _row("B")]
    assert [r.name for r in menu.used_rows(rows)] == ["A"]


def test_used_rows_tolerates_used_rows_without_a_value() -> None:
    rows = [_row("unbenutzt"), _row("Vorlauf"), _row("unbenutzt"), _row("Puffer", "1 V")]
    assert [r.name for r in menu.used_rows(rows, may_lack_value=True)] == ["Vorlauf", "Puffer"]
    assert menu.used_rows([_row("unbenutzt"), _row("unbenutzt")], may_lack_value=True) == []
    assert menu.used_rows([], may_lack_value=True) == []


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
        ("dl_output", "value", "100 21D5 0A87", None),
        ("can_analog_output", "value", "100 22D5 0A87", None),
        ("can_digital_output", "value", "100 23D5 0A87", None),
        ("modbus_output", "value", "100 27D5 0A87", None),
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
    assert obj.read_address == read.replace(" ", "")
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
