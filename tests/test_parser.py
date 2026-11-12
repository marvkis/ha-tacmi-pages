"""Standalone tests for the pure parser modules (no Home Assistant needed).

The integration package ``__init__`` imports Home Assistant, so we register a
bare namespace package pointing at the directory and import only the pure
modules from it.
"""

from __future__ import annotations

import importlib
import pathlib
import sys
import types
from datetime import time

import pytest

_PKG_DIR = pathlib.Path(__file__).resolve().parents[1] / "custom_components/ta_cmi_pages/cmi"
_pkg = types.ModuleType("cmi_pure")
_pkg.__path__ = [str(_PKG_DIR)]
sys.modules["cmi_pure"] = _pkg

parser = importlib.import_module("cmi_pure.parser")
commands = importlib.import_module("cmi_pure.commands")
units = importlib.import_module("cmi_pure.units")

FT = parser.FieldType
VK = parser.ValueKind

API_PAGE = """
<html><body>
<div id="e1" class="changex2" adresse="1234">tempCollector Collector temp: 65.3 &deg;C</div>
<div id="e2">pumpOn Pump state: ON</div>
<div id="e3" class="changex2" adresse="77">hc1Mode Heating circuit 1 mode: Zeit/Auto</div>
<div id="e4" class="buttonx2 visible1" adresse="9"><span>btnParty</span> Party mode</div>
<div id="e5" class="taster visible0 bord" adresse="10">btnBoost Boost</div>
<div id="e6" class="changex2" adresse="55">solarStart Start time: 06:30</div>
<div id="e7">runtime Runtime: 1d 2h 3m</div>
<div id="e8">oldDevice Old device sensor: 21,5 &deg;C</div>
<div id="e9">busy Busy value: can_busy</div>
<div id="e10" class="durchsichtig">link Some link: x</div>
<div id="e11">sensorR Sensor resistance: 1.5 &#8486;</div>
<div id="e12">pulses Counter: 42 Imp</div>
<div id="e13">price Price: 0.25 &euro;</div>
<div id="e14">tempCollector Duplicate name: 1.0 K</div>
<div id="e15">weird no colon here</div>
<div id="e16">unitless Efficiency: 3.2</div>
<div id="e17" class="changex2" adresse="56">hc1Delay Delay: 000d 00h 05m 30.0s</div>
<div id="e18">noon Noon time: 24:00</div>
<div id="e19">failure Failure: Auto: sensor?</div>
</body></html>
"""


def _by_name(entries):
    return {e.short_name: e for e in entries}


def test_api_page_entries():
    entries = _by_name(parser.parse_page(API_PAGE))

    # skipped: busy, link (ignore), duplicate, invalid format
    assert "busy" not in entries
    assert "link" not in entries
    assert "weird" not in entries

    temp = entries["tempCollector"]
    assert temp.kind is VK.NUMBER
    assert temp.value == 65.3
    assert temp.unit == "°C"
    assert temp.field_type is FT.FORM_VALUE
    assert temp.address == "1234"
    assert temp.description == "Collector temp"  # duplicate did not override

    pump = entries["pumpOn"]
    assert pump.kind is VK.SWITCH
    assert pump.value is True
    assert pump.field_type is FT.READ_ONLY

    mode = entries["hc1Mode"]
    assert mode.kind is VK.TEXT
    assert mode.value == "Zeit/Auto"

    party = entries["btnParty"]
    assert party.field_type is FT.BUTTON
    assert party.kind is VK.SWITCH
    assert party.value is True
    assert party.address == "9"
    assert party.description == "Party mode"

    boost = entries["btnBoost"]
    assert boost.field_type is FT.BUTTON
    assert boost.value is False

    start = entries["solarStart"]
    assert start.kind is VK.TIME
    assert start.value == 6 * 60 + 30
    assert start.description == "Start time"

    runtime = entries["runtime"]
    assert runtime.kind is VK.DURATION
    assert runtime.value == 86400 + 2 * 3600 + 3 * 60

    old = entries["oldDevice"]
    assert old.value == 21.5
    assert old.unit == "°C"

    res = entries["sensorR"]
    assert res.unit == "\u03a9"  # the OHM sign U+2126 is normalised to Greek omega U+03A9

    assert entries["pulses"].unit == "Imp"
    assert entries["price"].unit == "€"

    unitless = entries["unitless"]
    assert unitless.kind is VK.NUMBER
    assert unitless.unit is None
    assert unitless.value == 3.2

    delay = entries["hc1Delay"]
    assert delay.kind is VK.DURATION
    assert delay.value == 5 * 60 + 30

    assert entries["noon"].kind is VK.TIME
    assert entries["noon"].value == 24 * 60

    # like in the openHAB binding the LAST colon separates description and value
    # (only times like 12:30 are special-cased), so earlier colons stay in the description
    failure = entries["failure"]
    assert failure.kind is VK.TEXT
    assert failure.description == "Failure: Auto"
    assert failure.value == "sensor?"


def test_unit_info():
    assert units.get_unit_info("°C").device_class == "temperature"
    assert units.get_unit_info("l/h").unit == "L/h"
    assert units.get_unit_info("€").unit == "EUR"
    assert units.get_unit_info("Imp").unit is None
    unknown = units.get_unit_info("foo/bar")
    assert unknown.unit == "foo/bar"
    assert unknown.device_class is None


SELECT_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="77">
<select name="changetox2">
<option value="0">Zeit/Auto</option>
<option value="1">Normal</option>
<option value="2">Abgesenkt</option>
</select>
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

TENTH_PAGE = """
<input type="hidden" id="changeadr" name="changeadrx2" value="57">
<input id="changetotimes" name="s" type="number" min="0" max="59">
<input id="changetotimez" name="z" type="number" min="0" max="59.9">
"""


def test_changer_select():
    c = parser.parse_changer_page(SELECT_PAGE, "hc1Mode")
    assert c is not None
    assert c.option_type is parser.OptionType.SELECT
    assert c.address == "77"
    assert c.options == {"Zeit/Auto": "0", "Normal": "1", "Abgesenkt": "2"}


def test_changer_number():
    c = parser.parse_changer_page(NUMBER_PAGE, "tempCollector")
    assert c is not None
    assert c.option_type is parser.OptionType.NUMBER
    assert (c.number_min, c.number_max, c.number_step) == ("5", "90", "0.5")


def test_changer_time_parts_and_formatting():
    c = parser.parse_changer_page(TIME_PAGE, "x")
    assert c is not None
    assert c.option_type is parser.OptionType.TIME
    assert c.time_parts == "hm"

    minutes = parser.parse_changer_page(DURATION_PAGE, "x")
    assert minutes.time_parts == "ms"
    assert commands.duration_step(minutes) == 1.0
    assert commands.format_duration(330, minutes) == "330"

    tenths = parser.parse_changer_page(TENTH_PAGE, "x")
    assert commands.duration_step(tenths) == 0.1
    assert commands.format_duration(5.2, tenths) == "5.2"

    only_minutes = parser.ChangerX2("a", "1", "o", parser.OptionType.TIME, time_parts="hm")
    assert commands.duration_step(only_minutes) == 60.0
    assert commands.format_duration(3600, only_minutes) == "60"


def test_changer_empty_page_is_none():
    assert parser.parse_changer_page("<html><body>nothing</body></html>", "x") is None


def test_platform_selection():
    entries = _by_name(parser.parse_page(API_PAGE))
    number = parser.parse_changer_page(NUMBER_PAGE, "t")
    select = parser.parse_changer_page(SELECT_PAGE, "m")
    clock = parser.parse_changer_page(TIME_PAGE, "s")
    dur = parser.parse_changer_page(DURATION_PAGE, "d")

    P = parser.CmiEntry
    assert P(entries["tempCollector"], number).platform == "number"
    assert P(entries["tempCollector"], None).platform == "sensor"
    assert P(entries["hc1Mode"], select).platform == "select"
    assert P(entries["hc1Mode"], None).platform == "sensor"
    assert P(entries["solarStart"], clock).platform == "time"
    assert P(entries["hc1Delay"], dur).platform == "number"
    assert P(entries["pumpOn"]).platform == "binary_sensor"
    assert P(entries["btnParty"]).platform == "switch"
    assert P(entries["btnParty"]).write_address == "9"
    assert P(entries["tempCollector"], number).write_address == "1234"
    assert P(entries["runtime"]).platform == "sensor"
    # a select changer on a numeric value is not a usable combination
    assert P(entries["tempCollector"], select).platform == "sensor"


def test_command_formatting():
    assert commands.format_switch(True) == "1"
    assert commands.format_switch(False) == "0"
    assert commands.format_number(21.5) == "21.50"
    assert commands.format_time_of_day(time(6, 30)) == "390"
    assert commands.minutes_to_time(390) == time(6, 30)
    assert commands.minutes_to_time(1440) is None
    assert commands.format_clock(1440) == "24:00"
    assert commands.format_clock(65) == "01:05"


if __name__ == "__main__":
    failed = 0
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            try:
                fn()
                print("ok  ", name)
            except Exception as err:
                failed += 1
                print("FAIL", name, repr(err))
    raise SystemExit(1 if failed else 0)


def test_ohm_sign_is_normalised_and_mapped():
    # written as escapes: U+2126 (OHM SIGN, from the C.M.I.) vs U+03A9 (Greek OMEGA)
    assert units.normalize_unit(" k\u2126 ") == "k\u03a9"
    assert units.normalize_unit("\u2126") == "\u03a9"
    assert units.get_unit_info(units.normalize_unit("k\u2126")).unit == "k\u03a9"
    assert units.get_unit_info("\u03a9").unit == "\u03a9"


def test_unit_table_is_nfc_and_uses_known_special_characters():
    import unicodedata

    allowed = {"\u00b0", "\u00b2", "\u00b3", "\u20ac", "\u03a9"}  # degree, 2, 3, euro, omega
    for key, info in units._UNITS.items():
        assert unicodedata.normalize("NFC", key) == key
        assert set(filter(lambda c: ord(c) > 127, key + (info.unit or ""))) <= allowed


@pytest.mark.parametrize(
    ("text", "value"), [("Yes", True), ("Ja", True), ("No", False), ("Nein", False)]
)
def test_read_only_yes_no_is_on_off(text: str, value: bool) -> None:
    # the output "Timeout" of a CORA device
    entry = parser.parse_page(f'<div id="pos0">timeout Timeout: {text}</div>')[0]
    assert (entry.kind, entry.value) == (VK.SWITCH, value)
    assert parser.CmiEntry(entry).platform == "binary_sensor"


def test_changeable_yes_no_stays_text() -> None:
    entry = parser.parse_page('<div id="pos0" class="changex2" adresse="1">auto Auto: Ja</div>')[0]
    assert (entry.kind, entry.value) == (VK.TEXT, "Ja")
