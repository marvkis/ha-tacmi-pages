"""Parsers for the device menu and the SD card listing of the C.M.I.

Pure module without Home Assistant imports. Menu texts come in the language of the device, so
nothing here may depend on them: an unused object is recognised by its missing value and not by
its name.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass, field
from html.parser import HTMLParser

from .addressing import (
    FUNCTION_SUB_PREFIX,
    function_action_point,
    function_day_point,
    function_input_point,
    function_output_point,
    function_parameter_point,
    function_section_page,
)

FUNCTION_INPUT_PAGE = 0x5C20

_ROW_NAME_RE = re.compile(r"(\d+):\s*(.*)", re.DOTALL)
_LOGIN_MARKER = 'uadresse="'
_LOGIN_RESPONSE_RE = re.compile(r"([0-9])([0-9A-Fa-f]+)")


def _clean(text: str) -> str:
    """Remove soft hyphens and surrounding/duplicate whitespace of a menu text."""
    return " ".join(text.replace("\xad", "").replace("\xa0", " ").split())


@dataclass(frozen=True, slots=True)
class NodeInfo:
    """A device on the CAN bus."""

    node: int
    type_name: str


def parse_nodes(text: str) -> list[NodeInfo]:
    """Parse datenv-nodes.cgi: ``node,image,name;`` per device."""
    nodes: list[NodeInfo] = []
    for item in text.strip().split(";"):
        parts = item.strip().split(",")
        if len(parts) >= 2 and parts[0].isdecimal():
            nodes.append(NodeInfo(int(parts[0]), parts[-1].strip()))
    return nodes


def has_device_menu(tile_html: str) -> bool:
    """Return True if the tile of can_knoten.cgi links to the x2 device menu."""
    return "nodex2=" in tile_html


def is_login_page(html: str) -> bool:
    """Return True if the device answered with its login dialog instead of the page."""
    return _LOGIN_MARKER in html


def parse_login_response(text: str) -> str | None:
    """Return the session token of a login answer, or None if it was rejected.

    A wrong password is answered with HTTP 200 as well, and with the requested level
    (``200000000``), so only the token tells the outcome.
    """
    match = _LOGIN_RESPONSE_RE.fullmatch(text.strip())
    if match is None or match.group(1) == "0" or not match.group(2).strip("0"):
        return None
    return text.strip()


class _ClassTreeParser(HTMLParser):
    """Base parser keeping the classes of the open elements (the markup is not balanced)."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[list[str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag not in ("br", "img", "input"):
            self.stack.append((dict(attrs).get("class") or "").split())

    def handle_endtag(self, tag: str) -> None:
        if tag not in ("br", "img", "input") and self.stack:
            self.stack.pop()

    def has_open(self, name: str) -> bool:
        """Return True if an open element has this class."""
        return any(name in classes for classes in self.stack)


@dataclass(frozen=True, slots=True)
class MenuEntry:
    """A button of the main menu."""

    code: str
    label: str

    @property
    def menu(self) -> int | None:
        """Return the menu number of a plain list page, None for other targets."""
        if len(self.code) == 8 and self.code.endswith("5800"):
            return int(self.code[2:4], 16)
        return None


class _MainMenuParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.entries: list[MenuEntry] = []
        self._code: str | None = None
        self._text: list[str] = []
        self._in_label = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        super().handle_starttag(tag, attrs)
        values = dict(attrs)
        if "menubutton" in (values.get("class") or "").split():
            self._flush()
            self._code = (values.get("fadresse") or "").lower()
        elif tag == "span" and self._code:
            self._in_label = True

    def handle_endtag(self, tag: str) -> None:
        super().handle_endtag(tag)
        if tag == "span":
            self._in_label = False

    def handle_data(self, data: str) -> None:
        if self._in_label:
            self._text.append(data)

    def _flush(self) -> None:
        if self._code:
            self.entries.append(MenuEntry(self._code, _clean("".join(self._text))))
        self._code = None
        self._text = []

    def close(self) -> None:
        super().close()
        self._flush()


def parse_main_menu(html: str) -> list[MenuEntry]:
    """Parse the main menu of a device."""
    parser = _MainMenuParser()
    parser.feed(html)
    parser.close()
    return parser.entries


@dataclass(slots=True)
class ListRow:
    """A row of a list page (inputs, outputs, ...)."""

    number: int | None
    name: str
    values: list[str] = field(default_factory=list)
    is_pair: bool = False
    # the controller frames this row in red: its value is probably not a current reading
    has_error: bool = False
    # page code of a row that leads to a further page
    target: str | None = None
    # the heading (HEADLINE_M) above the row, on a page that groups its rows
    group: str | None = None

    @property
    def used(self) -> bool:
        """Return True if the object is in use: unused objects show no value."""
        return bool(self.values)


class _ListParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.rows: list[ListRow] = []
        self._current: ListRow | None = None
        self._capture: list[str] | None = None
        self._capture_depth = 0
        self._capture_kind = "value"
        self._group: str | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        in_value_column = self.has_open("val")
        super().handle_starttag(tag, attrs)
        if tag != "div" or self._capture is not None:
            return
        classes = self.stack[-1]
        if "HEADLINE_M" in classes:
            self._current = None
            self._start_capture("group")
        elif "BOX" in classes:
            self._current = ListRow(
                None,
                "",
                is_pair=any(c.endswith("_MIX") for c in classes),
                has_error="BOX_ERR" in classes,
                target=(dict(attrs).get("fadresse") or "").lower() or None,
                group=self._group,
            )
            self.rows.append(self._current)
        elif self._current is not None and "bez" in classes:
            self._start_capture("name")
        elif self._current is not None and in_value_column:
            self._start_capture("value")

    def _start_capture(self, kind: str) -> None:
        self._capture = []
        self._capture_depth = len(self.stack)
        self._capture_kind = kind

    def handle_endtag(self, tag: str) -> None:
        if self._capture is not None and len(self.stack) == self._capture_depth:
            self._finish_capture()
        super().handle_endtag(tag)

    def handle_data(self, data: str) -> None:
        if self._capture is not None:
            self._capture.append(data)

    def _finish_capture(self) -> None:
        assert self._capture is not None
        text = _clean("".join(self._capture))
        if self._capture_kind == "group":
            self._group = text or None
            self._capture = None
            return
        assert self._current is not None
        if self._capture_kind == "name":
            match = _ROW_NAME_RE.fullmatch(text)
            if match:
                self._current.number = int(match.group(1))
                self._current.name = match.group(2)
            else:
                self._current.name = text
        elif text:
            self._current.values.append(text)
        self._capture = None


def parse_list_page(html: str) -> list[ListRow]:
    """Parse a list page of a device."""
    parser = _ListParser()
    parser.feed(html)
    parser.close()
    return parser.rows


@dataclass(frozen=True, slots=True)
class Message:
    """A row of the page "Meldungen" of a device: an object the controller reports."""

    group: str
    number: int | None
    name: str
    value: str

    def as_dict(self) -> dict[str, str | int | None]:
        """Return it for the attributes of an entity."""
        return {"group": self.group, "number": self.number, "name": self.name, "value": self.value}

    def __str__(self) -> str:
        number = f"{self.number}: " if self.number is not None else ""
        return f"{self.group} {number}{self.name}".strip()


def parse_message_page(html: str) -> list[Message]:
    """Parse the page "Meldungen" (``<NN>065800``): rows of a list page under group headings.

    On the lab controller it shows the bus inputs whose source is missing; without any message only
    its heading is left.
    """
    return [
        Message(row.group or "", row.number, row.name, row.values[0] if row.values else "")
        for row in parse_list_page(html)
        if row.name
    ]


@dataclass(frozen=True, slots=True)
class VersionInfo:
    """Content of the version page of a device."""

    version: str | None
    serial: str | None
    fingerprint: str
    lines: tuple[str, ...]


class _VersionParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.lines: list[str] = []

    def handle_data(self, data: str) -> None:
        text = _clean(data)
        if text and self.has_open("SUBMEN_DT_TEXT"):
            self.lines.append(text)


def _line_value(lines: list[str], position: int) -> str | None:
    if position >= len(lines):
        return None
    _, separator, value = lines[position].partition(":")
    return value.strip() or None if separator else None


def parse_version_page(html: str) -> VersionInfo | None:
    """Parse the version page, None if it is not one.

    The rows are identified by their position because their labels are language dependent.
    The fingerprint covers all rows: firmware, serial number, current function data and the
    internal code all point to a configuration that has to be read again.
    """
    parser = _VersionParser()
    parser.feed(html)
    parser.close()
    if not parser.lines:
        return None
    fingerprint = hashlib.sha256("\n".join(parser.lines).encode()).hexdigest()[:16]
    return VersionInfo(
        version=_line_value(parser.lines, 0),
        serial=_line_value(parser.lines, 1),
        fingerprint=fingerprint,
        lines=tuple(parser.lines),
    )


@dataclass(frozen=True, slots=True)
class DetailRow:
    """A row of a settings or counters page."""

    section: str | None
    label: str | None
    value: str


class _DetailParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.rows: list[DetailRow] = []
        self._section: str | None = None
        self._label: str | None = None

    def handle_data(self, data: str) -> None:
        text = _clean(data)
        if not text or not self.stack:
            return
        classes = self.stack[-1]
        if "HEADLINE" in classes:
            self._section = None
        elif "SUBHEADLINE" in classes:
            self._section = text
        elif "VALUE_B" in classes:
            self._label = text
        elif any(c in classes for c in ("VALUE_C", "VALUE_NC", "VALUE_C_FULL")):
            self.rows.append(DetailRow(self._section, self._label, text))
            self._label = None


def parse_detail_page(html: str) -> list[DetailRow]:
    """Parse the rows of a settings or counters page."""
    parser = _DetailParser()
    parser.feed(html)
    parser.close()
    return parser.rows


@dataclass(slots=True)
class _RowItem:
    classes: list[str]
    address: str | None
    target: str | None
    text: list[str] = field(default_factory=list)

    @property
    def value(self) -> str:
        return _clean("".join(self.text))


@dataclass(slots=True)
class _ValueRow:
    section: str | None
    items: list[_RowItem] = field(default_factory=list)


class _ValueRowParser(_ClassTreeParser):
    """Keep the cells of each row with their attributes, which depend on the kind of page."""

    def __init__(self) -> None:
        super().__init__()
        self.rows: list[_ValueRow] = []
        self._section: str | None = None
        self._in_section = False
        self._row: _ValueRow | None = None
        self._item: _RowItem | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        super().handle_starttag(tag, attrs)
        if tag != "div":
            return
        classes = self.stack[-1]
        values = dict(attrs)
        if "SUBHEADLINE" in classes:
            self._section = ""
            self._in_section = True
        elif "VALUE" in classes:
            self._row = _ValueRow(self._section)
            self.rows.append(self._row)
        elif self._row is not None and any(c.startswith("VALUE_") for c in classes):
            self._item = _RowItem(
                classes,
                (values.get("adresse") or "").upper() or None,
                (values.get("fadresse") or "").lower() or None,
            )
            self._row.items.append(self._item)
        else:
            self._row = None

    def handle_endtag(self, tag: str) -> None:
        super().handle_endtag(tag)
        self._in_section = False
        self._item = None

    def handle_data(self, data: str) -> None:
        if self._in_section:
            self._section = _clean(f"{self._section or ''}{data}")
        elif self._item is not None:
            self._item.text.append(data)


@dataclass(frozen=True, slots=True)
class FunctionValue:
    """A value on a page of a function; without a point it can only be shown."""

    point: str | None
    label: str
    value: str
    section: str | None = None
    action: bool = False


def _item_index(item: _RowItem) -> int | None:
    """Return the CAN index of a cell by its address (1 SS IIII NN DD)."""
    return int(item.address[3:7], 16) if item.address and len(item.address) == 11 else None


def _output_point(item: _RowItem, first_output_page: int | None) -> str | None:
    """Return the output of a row by its address, or by the page of its own it links to."""
    index = _item_index(item)
    if index is not None:
        return function_output_point(index)
    if first_output_page is None or not item.target:
        return None
    number = int(item.target[4:], 16) - first_output_page + 1
    return f"o{number}" if 2 <= number <= 0x33 else None


def _function_row(
    section: str, row: _ValueRow, first_output_page: int | None = None
) -> FunctionValue | None:
    if section == "outputs" and len(row.items) >= 2:
        point = _output_point(row.items[0], first_output_page)
        return FunctionValue(point, row.items[0].value, row.items[1].value)
    if section != "parameters" or not row.items:
        return None
    cell = row.items[-1]
    index = _item_index(cell)
    point = function_parameter_point(index) if index is not None else None
    label = row.items[0].value if len(row.items) > 1 else (row.section or "")
    return FunctionValue(point, label, cell.value, row.section)


def _function_input_rows(
    rows: list[_ValueRow], first_page: int = FUNCTION_INPUT_PAGE
) -> list[FunctionValue]:
    """Parse the rows of the inputs, which are numbered by the pages they link to.

    The order is not always the numbering. A row without a link follows the one before it,
    confirmed against the values of all such rows.
    """
    values: list[FunctionValue] = []
    number = -1
    for row in rows:
        if len(row.items) < 2:
            continue
        target = row.items[0].target
        number = int(target[4:], 16) - first_page if target else number + 1
        point = function_input_point(first_page + number, first_page)
        values.append(FunctionValue(point, row.items[0].value, row.items[1].value))
    return values


def parse_function_page(
    html: str,
    section: str,
    *,
    fallback_label: str = "",
    input_page: int = FUNCTION_INPUT_PAGE,
    first_output_page: int | None = None,
) -> list[FunctionValue]:
    """Parse the page of a section of a function; a row in an unknown form is left out.

    A row without a label continues the row before it, or has ``fallback_label`` at the start.
    ``input_page`` and ``first_output_page`` come from the class, see ``ObjectClass``.
    """
    parser = _ValueRowParser()
    parser.feed(html)
    parser.close()
    if section == "inputs":
        return [value for value in _function_input_rows(parser.rows, input_page) if value.label]
    kind = "parameters" if section.startswith(FUNCTION_SUB_PREFIX) else section
    values: list[FunctionValue] = []
    previous_label = fallback_label
    for row in parser.rows:
        value = _function_row(kind, row, first_output_page)
        if value is None:
            continue
        label = value.label or previous_label
        if label:
            values.append(FunctionValue(value.point, label, value.value, value.section))
            previous_label = label
    return values


class _LinkParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.links: list[tuple[str, str]] = []
        self._target: str | None = None
        self._text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        super().handle_starttag(tag, attrs)
        if tag == "div" and "LINK" in self.stack[-1]:
            self._target = (dict(attrs).get("fadresse") or "").lower()
            self._text = []

    def handle_data(self, data: str) -> None:
        if self._target is not None:
            self._text.append(data)

    def handle_endtag(self, tag: str) -> None:
        super().handle_endtag(tag)
        if self._target is not None:
            self.links.append((self._target, _clean("".join(self._text))))
            self._target = None


def parse_function_links(html: str) -> list[tuple[str, str]]:
    """Return section and label of the further pages that a parameter page links to."""
    parser = _LinkParser()
    parser.feed(html)
    parser.close()
    links = []
    for target, label in parser.links:
        section = f"{FUNCTION_SUB_PREFIX}{target[4:]}"
        if function_section_page(section) is not None and label:
            links.append((section, label))
    return links


@dataclass(frozen=True, slots=True)
class ScheduleProgram:
    """A program of a time program page, reached as a section of its own."""

    section: str
    label: str
    selected: bool


@dataclass(frozen=True, slots=True)
class ScheduleDay:
    """A day of the week of a program."""

    point: str
    label: str
    active: bool


@dataclass(frozen=True, slots=True)
class ScheduleTime:
    """The begin or end of a time window."""

    point: str
    value: str


@dataclass(frozen=True, slots=True)
class Schedule:
    """A page with a program of a time program."""

    programs: tuple[ScheduleProgram, ...]
    days: tuple[ScheduleDay, ...]
    windows: tuple[tuple[ScheduleTime, ScheduleTime], ...]


class _ScheduleParser(_ClassTreeParser):
    def __init__(self) -> None:
        super().__init__()
        self.programs: list[ScheduleProgram] = []
        self.days: list[ScheduleDay] = []
        self.times: list[list[ScheduleTime]] = []
        self._cell: dict[str, str | bool | None] | None = None
        self._text: list[str] = []
        self._cell_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        parent = self.stack[-1] if self.stack else []
        super().handle_starttag(tag, attrs)
        if tag != "div":
            return
        classes = self.stack[-1]
        values = dict(attrs)
        if "ZEITF" in classes:
            self.times.append([])
        elif "ZEITP" in parent:
            self._open_cell("program", values.get("fadresse"), "SEL" in classes)
        elif "WEEKDAY" in parent:
            self._open_cell("day", values.get("badresse"), "AKT" in classes)
        elif "ZEITF" in parent:
            self._open_cell("time", values.get("adresse"), False)

    def _open_cell(self, kind: str, address: str | None, flag: bool) -> None:
        self._cell = {"kind": kind, "address": (address or "").lower(), "flag": flag}
        self._text = []
        self._cell_depth = len(self.stack)

    def handle_data(self, data: str) -> None:
        if self._cell is not None:
            self._text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if self._cell is not None and len(self.stack) == self._cell_depth:
            self._close_cell()
        super().handle_endtag(tag)

    def _close_cell(self) -> None:
        cell, self._cell = self._cell, None
        assert cell is not None
        text = _clean("".join(self._text))
        address = str(cell["address"])
        if cell["kind"] == "program" and len(address) == 8:
            section = f"{FUNCTION_SUB_PREFIX}{address[4:]}"
            self.programs.append(ScheduleProgram(section, text, bool(cell["flag"])))
        elif cell["kind"] == "day" and len(address) == 14:
            point = function_day_point(int(address[6:10], 16))
            if point:
                self.days.append(ScheduleDay(point, text, bool(cell["flag"])))
        elif cell["kind"] == "time" and len(address) == 11 and self.times:
            point = function_parameter_point(int(address[3:7], 16))
            if point:
                self.times[-1].append(ScheduleTime(point, text))


def parse_schedule_page(html: str) -> Schedule | None:
    """Parse a page of a time program, None if it is another kind of page."""
    parser = _ScheduleParser()
    parser.feed(html)
    parser.close()
    if not parser.programs:
        return None
    windows = tuple((times[0], times[1]) for times in parser.times if len(times) == 2)
    return Schedule(tuple(parser.programs), tuple(parser.days), windows)


class _ActionParser(_ClassTreeParser):
    """Collect the buttons of a page, as (address, value, is held while pressed, label)."""

    def __init__(self) -> None:
        super().__init__()
        self.actions: list[tuple[str, str, bool, str]] = []
        self._cell: tuple[str, str, bool] | None = None
        self._text: list[str] = []
        self._depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        super().handle_starttag(tag, attrs)
        if tag != "div" or self._cell is not None:
            return
        classes = self.stack[-1]
        if not any(c.startswith(("BUTTON", "TASTER")) for c in classes):
            return
        values = dict(attrs)
        address = (values.get("badresse") or "").lower()
        if len(address) == 14 and values.get("tovalue"):
            self._cell = (address, str(values["tovalue"]), "TASTER" in classes)
            self._text = []
            self._depth = len(self.stack)

    def handle_data(self, data: str) -> None:
        if self._cell is not None:
            self._text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if self._cell is not None and len(self.stack) == self._depth:
            self.actions.append((*self._cell, _clean("".join(self._text))))
            self._cell = None
        super().handle_endtag(tag)


def parse_function_actions(html: str) -> list[FunctionValue]:
    """Return the buttons of a parameter page; one that is not known as an action is left out."""
    parser = _ActionParser()
    parser.feed(html)
    parser.close()
    values = []
    for address, value, pulse, label in parser.actions:
        point = function_action_point(int(address[6:10], 16), value, pulse=pulse)
        if point and label:
            values.append(FunctionValue(point, label, "", action=True))
    return values


def parse_sd_listing(html: str, directory: str) -> list[str]:
    """Return the file names of a status_ssd.cgi directory listing."""
    return re.findall(rf'href="SD/{re.escape(directory)}/([^"/]+)"', html)


def parse_sd_sizes(html: str, directory: str) -> dict[str, int]:
    """Return the sizes in bytes of the files of a listing, by upper-case name.

    The size is the cell after the name, with a separator of thousands (``3.356``).
    """
    pattern = rf'href="SD/{re.escape(directory)}/([^"/]+)"[^<]*</a></td><td[^>]*>([0-9.,]+)</td>'
    return {
        name.upper(): int(re.sub(r"[.,]", "", size)) for name, size in re.findall(pattern, html)
    }
