"""Parsers for the TA C.M.I. 'API page' and the 'changerx2' form page.

This module deliberately has no Home Assistant imports so it can be unit tested
standalone. Platform names are plain strings ("sensor", "switch", ...).
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from enum import StrEnum
from html.parser import HTMLParser

from .units import normalize_unit

_LOGGER = logging.getLogger(__name__)

# the classes of an action on a generated page, not used by pages of the TA-Designer
CLASS_ACTION = "cmi_action"
CLASS_ACTION_PULSE = "cmi_action_pulse"

_TIME_RE = re.compile(r"[0-9]{2}:[0-9]{2}")
_CLOCK_RE = re.compile(r"([0-9]{1,2}):([0-9]{2})")
_NUMBER_RE = re.compile(r"[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)")
_DURATION_RE = re.compile(r"(?:[0-9.]{1,4}[dhms] ?)+")


class FieldType(StrEnum):
    """Kind of HTML element on the API page."""

    READ_ONLY = "read_only"
    FORM_VALUE = "form_value"
    BUTTON = "button"
    ACTION = "action"
    IGNORE = "ignore"


class ValueKind(StrEnum):
    """Kind of value carried by an entry."""

    SWITCH = "switch"
    NUMBER = "number"
    TIME = "time"  # time of day; value is minutes since midnight (0..1440)
    DURATION = "duration"  # value is seconds
    TEXT = "text"


class OptionType(StrEnum):
    """Kind of input offered by the changerx2 form."""

    NUMBER = "number"
    SELECT = "select"
    TIME = "time"


@dataclass(frozen=True, slots=True)
class ParsedEntry:
    """One object of the API page."""

    short_name: str
    description: str
    field_type: FieldType
    kind: ValueKind
    value: bool | float | int | str | None
    unit: str | None
    # value of the 'adresse' attribute of the div (used for buttons)
    address: str | None
    # an action of a generated page: the value to send, and whether it is only held while pressed
    action_value: str | None = None
    action_pulse: bool = False


@dataclass(frozen=True, slots=True)
class ChangerX2:
    """Data parsed from the changerx2 form of a changeable object."""

    address_field_name: str
    address: str
    option_field_name: str
    option_type: OptionType
    # SELECT: option label -> option id (we have to map from the shown value to the id)
    options: dict[str, str] = field(default_factory=dict)
    number_min: str | None = None
    number_max: str | None = None
    number_step: str | None = None
    # which input fields a time input offers: d, h, m, s, z (tenth of a second)
    time_parts: str = ""
    # text of the selected option or value of the number input
    current: str | None = None


@dataclass(frozen=True, slots=True)
class CmiEntry:
    """A parsed entry together with its (optional) changer information."""

    parsed: ParsedEntry
    changer: ChangerX2 | None = None

    @property
    def write_address(self) -> str | None:
        """Address to use for change.cgi, or None if the entry is read-only."""
        if self.parsed.field_type in (FieldType.BUTTON, FieldType.ACTION):
            return self.parsed.address
        if self.changer is not None:
            return self.changer.address
        return None

    @property
    def platform(self) -> str:
        """Home Assistant platform that represents this entry."""
        p = self.parsed
        c = self.changer
        if p.field_type is FieldType.ACTION:
            return "button"
        if p.kind is ValueKind.SWITCH:
            if p.field_type is FieldType.BUTTON and p.address:
                return "switch"
            if p.field_type is FieldType.FORM_VALUE and c is not None:
                return "switch"
            return "binary_sensor"
        if p.field_type is FieldType.FORM_VALUE and c is not None:
            if p.kind is ValueKind.NUMBER and c.option_type is OptionType.NUMBER:
                return "number"
            if p.kind is ValueKind.DURATION and c.option_type is OptionType.TIME:
                return "number"
            if p.kind is ValueKind.TIME and c.option_type is OptionType.TIME:
                return "time"
            if p.kind is ValueKind.TEXT and c.option_type is OptionType.SELECT and c.options:
                return "select"
        return "sensor"


# --------------------------------------------------------------------------
# value classification
# --------------------------------------------------------------------------


_YES_NO = {"Yes": True, "Ja": True, "No": False, "Nein": False}


def classify_value(
    text: str,
) -> tuple[ValueKind, bool | float | int | str, str | None]:
    """Classify the value text of a read-only / form entry.

    Returns (kind, value, unit).
    """
    # The C.M.I. mixes up languages for on/off
    is_on = text in ("ON", "EIN")
    if is_on or text in ("OFF", "AUS"):
        return ValueKind.SWITCH, is_on, None

    # numeric value, with or without unit. Older (pre-X2) devices use a comma
    # as decimal separator, X2 devices a dot.
    parts = text.split(" ")
    token = parts[0].replace(",", ".")
    if _NUMBER_RE.fullmatch(token):
        value = float(token)
        if len(parts) == 2:
            return ValueKind.NUMBER, value, normalize_unit(parts[1])
        return ValueKind.NUMBER, value, None

    # time of day (minutes since midnight; the C.M.I. also knows 24:00)
    clock = _CLOCK_RE.fullmatch(text)
    if clock:
        hours, minutes = int(clock.group(1)), int(clock.group(2))
        if hours <= 24 and minutes < 60 and (hours < 24 or minutes == 0):
            return ValueKind.TIME, hours * 60 + minutes, None

    # durations are a set of '000d 00h 00m 00.0s' fields
    if _DURATION_RE.fullmatch(text):
        try:
            seconds = 0.0
            for part in text.split():
                factor = {"d": 86400, "h": 3600, "m": 60, "s": 1}[part[-1]]
                seconds += float(part[:-1]) * factor
        except ValueError, KeyError:
            pass
        else:
            return ValueKind.DURATION, seconds, None

    return ValueKind.TEXT, text, None


# --------------------------------------------------------------------------
# API page
# --------------------------------------------------------------------------


@dataclass(slots=True)
class _RawEntry:
    element_id: str | None
    address: str | None
    field_type: FieldType
    button_on: bool | None = None
    action_value: str | None = None
    action_pulse: bool = False
    text: list[str] = field(default_factory=list)


class _PageParser(HTMLParser):
    """Collect the top-level <div> objects of the API page."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.entries: list[_RawEntry] = []
        self._cur: _RawEntry | None = None
        self._depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self._cur is None:
            if tag == "div":
                self._start_entry(dict(attrs))
        elif tag == "div":
            self._depth += 1

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        # self-closing tags (<br/>, <input/>) never open an entry
        return

    def handle_endtag(self, tag: str) -> None:
        if self._cur is None or tag != "div":
            return
        self._depth -= 1
        if self._depth <= 0:
            self.entries.append(self._cur)
            self._cur = None

    def handle_data(self, data: str) -> None:
        if self._cur is not None:
            self._cur.text.append(data)

    def _start_entry(self, attrs: dict[str, str | None]) -> None:
        field_type = FieldType.READ_ONLY
        button_on: bool | None = None
        action_pulse = False
        for flag in (attrs.get("class") or "").split():
            if flag in (CLASS_ACTION, CLASS_ACTION_PULSE):
                field_type = FieldType.ACTION
                action_pulse = flag == CLASS_ACTION_PULSE
            elif flag == "changex2":
                field_type = FieldType.FORM_VALUE
            elif flag in ("buttonx2", "taster"):
                field_type = FieldType.BUTTON
            elif flag == "visible0":
                button_on = False
            elif flag == "visible1":
                button_on = True
            elif flag == "durchsichtig":  # link
                field_type = FieldType.IGNORE
            elif flag == "bord":  # special button style - not of our interest
                continue
            else:
                _LOGGER.debug("Unhandled class in %s: '%s'", attrs.get("id"), flag)
        self._cur = _RawEntry(
            element_id=attrs.get("id"),
            address=attrs.get("adresse"),
            field_type=field_type,
            button_on=button_on,
            action_value=attrs.get("tovalue"),
            action_pulse=action_pulse,
        )
        self._depth = 1


def _split_value_entry(text: str) -> tuple[str, str, str] | None:
    """Split '<name> <description>: <value>' into its three parts."""
    sb = text.strip()
    lids = sb.rfind(":")
    if lids > 0 and len(sb) - lids == 3:
        # the value might be a time ('12:30'), so the separator is the colon before it
        lids2 = sb.rfind(":", 0, lids)
        if lids2 > 0 and 3 <= lids - lids2 <= 7:
            candidate = sb[lids2 + 1 :].strip()
            if len(candidate) == 5 and _TIME_RE.fullmatch(candidate):
                lids = lids2
    space = re.search(r"\s", sb)
    if space is None or lids < 0 or space.start() > lids:
        return None
    return (
        sb[: space.start()].strip(),
        sb[space.start() + 1 : lids].strip(),
        sb[lids + 1 :].strip(),
    )


def parse_page(html: str) -> list[ParsedEntry]:
    """Parse the API page into entries."""
    parser = _PageParser()
    parser.feed(html)
    parser.close()

    entries: list[ParsedEntry] = []
    seen: set[str] = set()

    for raw in parser.entries:
        text = "".join(raw.text)
        if raw.field_type is FieldType.IGNORE:
            continue

        if raw.field_type in (FieldType.BUTTON, FieldType.ACTION):
            flat = re.sub(r"[\r\n ]+", " ", text.strip())
            space = flat.find(" ")
            if space < 0:
                _LOGGER.debug("Invalid format for button %s: %s", raw.element_id, flat)
                continue
            short_name, description = flat[:space].strip(), flat[space + 1 :].strip()
            if not _register(seen, short_name, raw):
                continue
            entries.append(
                ParsedEntry(
                    short_name=short_name,
                    description=description,
                    field_type=raw.field_type,
                    kind=ValueKind.SWITCH,
                    value=raw.button_on is True,
                    unit=None,
                    address=raw.address,
                    action_value=raw.action_value,
                    action_pulse=raw.action_pulse,
                )
            )
            continue

        parts = _split_value_entry(text)
        if parts is None:
            _LOGGER.debug(
                "Invalid format for setting %s [%s]: %s",
                raw.element_id,
                raw.field_type,
                text,
            )
            continue
        short_name, description, value_text = parts
        if not _register(seen, short_name, raw):
            continue
        if "can_busy" in value_text:
            # special state to indicate the value currently cannot be retrieved
            continue
        kind, value, unit = classify_value(value_text)
        if raw.field_type is FieldType.READ_ONLY and value_text.strip() in _YES_NO:
            # a state like "Timeout" of a CORA device; a changeable one stays a selection, as its
            # options are not known to be 0 and 1
            kind, value = ValueKind.SWITCH, _YES_NO[value_text.strip()]
        entries.append(
            ParsedEntry(
                short_name=short_name,
                description=description,
                field_type=raw.field_type,
                kind=kind,
                value=value,
                unit=unit,
                address=raw.address,
            )
        )
    return entries


def _register(seen: set[str], short_name: str, raw: _RawEntry) -> bool:
    if short_name in seen:
        _LOGGER.warning(
            "Found duplicate parameter '%s' in element %s, ignoring it",
            short_name,
            raw.element_id,
        )
        return False
    seen.add(short_name)
    return True


# --------------------------------------------------------------------------
# changerx2 page
# --------------------------------------------------------------------------


class _ChangerParser(HTMLParser):
    """Parse the changerx2 form shown when clicking a changeable object."""

    def __init__(self, channel_name: str) -> None:
        super().__init__(convert_charrefs=True)
        self.channel_name = channel_name
        self.address_field: str | None = None
        self.address: str | None = None
        self.option_field: str | None = None
        self.option_type: OptionType | None = None
        self.options: dict[str, str] = {}
        self.number_min: str | None = None
        self.number_max: str | None = None
        self.number_step: str | None = None
        self.time_parts = ""
        self.current: str | None = None
        self._in_select = False
        self._in_option = False
        self._option_selected = False
        self._option_id: str | None = None
        self._option_text: list[str] = []

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        # <input ... /> is a complete element
        self.handle_starttag(tag, attrs)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        element_id = a.get("id")

        if tag == "input" and element_id == "changeadr":
            self.address_field = a.get("name")
            self.address = a.get("value")
        elif tag == "select":
            self._in_select = True
            self.option_field = a.get("name")
        elif tag == "option" and self._in_select:
            self._in_option = True
            self.option_type = OptionType.SELECT
            self._option_selected = "selected" in a
            self._option_id = a.get("value")
            self._option_text = []
        elif tag == "input" and element_id == "changeto":
            self.option_field = a.get("name")
            if a.get("type") == "number":
                self.option_type = OptionType.NUMBER
                self.number_min = a.get("min")
                self.number_max = a.get("max")
                self.number_step = a.get("step")
                self.current = a.get("value")
            else:
                _LOGGER.warning(
                    "Error parsing options for %s: unhandled input field %s",
                    self.channel_name,
                    a,
                )
        elif tag == "input" and element_id and element_id.startswith("changetotime"):
            time_type = element_id[12:13]
            self.option_field = a.get("name")
            if a.get("type") == "number" and time_type in ("d", "h", "m", "s", "z"):
                self.option_type = OptionType.TIME
                self.time_parts += time_type
            else:
                _LOGGER.warning(
                    "Error parsing options for %s: unhandled time input field %s",
                    self.channel_name,
                    a,
                )

    def handle_endtag(self, tag: str) -> None:
        if tag == "select":
            self._in_select = False
        elif tag == "option" and self._in_option:
            self._in_option = False
            value = "".join(self._option_text).strip()
            option_id = self._option_id
            self._option_id = None
            if not value:
                return
            if self._option_selected:
                self.current = value
            if option_id is None or not option_id.strip():
                _LOGGER.debug(
                    "Error parsing options for %s: option with empty 'value': %s",
                    self.channel_name,
                    value,
                )
                return
            # use the shown value as key: we have to map from the value to the id
            self.options[value] = option_id

    def handle_data(self, data: str) -> None:
        if self._in_option:
            self._option_text.append(data)

    def entry(self) -> ChangerX2 | None:
        """Return the parsed entry, or None when the page held no usable form."""
        if (
            self.address is None
            or self.address_field is None
            or self.option_type is None
            or self.option_field is None
        ):
            return None
        return ChangerX2(
            address_field_name=self.address_field,
            address=self.address,
            option_field_name=self.option_field,
            option_type=self.option_type,
            options=dict(self.options),
            number_min=self.number_min,
            number_max=self.number_max,
            number_step=self.number_step,
            time_parts=self.time_parts,
            current=self.current,
        )


def parse_changer_page(html: str, channel_name: str) -> ChangerX2 | None:
    """Parse a changerx2 page."""
    parser = _ChangerParser(channel_name)
    parser.feed(html)
    parser.close()
    return parser.entry()
