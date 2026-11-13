"""Addresses and the catalog of object classes of x2 devices.

Pure module without Home Assistant imports. ``OBJECT_CLASSES`` is the extension point of the
panel: a class without data points is shown in the tree, but cannot be opened yet.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

# Device type in a page address. The C.M.I. menus use 87 for every x2 device, and the addresses of
# the panel come from those menus. The real codes (DEVICE line of a .dat file) are known for a few
# devices only: UVR16x2 87, RSM610 88, CAN-MTx2 8C, UVR610 91. On the UVR610, 87 and 91 give the
# same values, so 87 needs no table and works for a device not in it.
DEVICE_TYPE_CODE = "87"

# what the entity of a bus input does while the controller reports an error for it
ON_ERROR_UNAVAILABLE = "unavailable"
ON_ERROR_SUBSTITUTE = "substitute"
ON_ERROR_STATUS = "status"
ON_ERROR_MODES = (ON_ERROR_UNAVAILABLE, ON_ERROR_SUBSTITUTE, ON_ERROR_STATUS)
# name of the extra object on a page that reads a substitute value
SUBSTITUTE_SUFFIX = "__sub"

_PAGE_TYPE_MENU = 0x5800
MENU_MAIN = 0x00
MENU_VERSION = 0x0B
# the page "Meldungen": what the controller reports at the moment
MENU_MESSAGES = 0x06


@dataclass(frozen=True, slots=True)
class SummaryField:
    """A setting of an object, shown in its summary."""

    key: str
    read_index: int


@dataclass(frozen=True, slots=True)
class DataPoint:
    """A value of an object that can be put on an API page."""

    key: str
    read_index: int
    write_index: int | None = None
    # where the panel finds the current value without an API page: the position in the value
    # column of the list page or the row on the counters page
    list_value: int | None = None
    counter_row: int | None = None
    # an on/off value that a page shows and changes as a button, like the days of a time program
    button: bool = False
    # an action of a function, which has no value: what to send, and whether it is only held
    # while pressed
    action_index: int | None = None
    action_value: str | None = None
    action_pulse: bool = False


@dataclass(frozen=True, slots=True)
class ObjectClass:
    """A main menu entry of a device and what is known about its objects."""

    key: str
    short: str
    menu: int
    settings_page_type: int | None = None
    counters_page_type: int | None = None
    summary: tuple[SummaryField, ...] = ()
    points: tuple[DataPoint, ...] = ()
    # a menu of further list pages instead of a list of objects
    is_folder: bool = False
    parent: str | None = None
    # the values depend on the object, see function_data_point
    has_dynamic_points: bool = False
    # a list of values without objects; the group of the system values it shows
    system_group: int | None = None
    # a bus input: the setting for its value on a timeout, whose option 0 keeps the last value
    substitute_setting: int | None = None
    # the substitute value, for a class whose page stays empty on an error instead of showing it
    substitute_value: int | None = None
    # A class with the pages of a function (has_dynamic_points): the sub-index of its object n is
    # instance_offset + n - 1, the page of input k is input_page + k - 1, and the value of output k
    # is at 2D01 + output_stride * (k - 1).
    instance_offset: int = 0
    input_page: int = 0x5C20
    output_stride: int = 2
    # where the list of outputs links to a page of its own instead of naming the address: output k
    # has the page first_output_page + k - 1 (the first output has an address)
    first_output_page: int | None = None

    @property
    def implemented(self) -> bool:
        """Return True if this entry can be opened in the panel."""
        return self.is_folder or self.has_objects or self.system_group is not None

    @property
    def has_objects(self) -> bool:
        """Return True if this entry is a list of objects with values."""
        return self.has_dynamic_points or bool(self.points)


def _bus_input(
    key: str,
    short: str,
    menu: int,
    parent: str,
    page: int,
    block: int,
    substitute_setting: int,
    substitute_value: int | None = None,
) -> ObjectClass:
    """Build a bus input: its value is at block + 0x50, like that of a physical input.

    Confirmed on real pages for the DL inputs (2150) and CAN analog inputs (2250). On unused
    instances, the fields of the CAN digital (2350) and Modbus inputs (2750) answer the same way.
    """
    summary_key = "source_node" if parent == "can_bus" else "type"
    return ObjectClass(
        key=key,
        short=short,
        menu=menu,
        parent=parent,
        settings_page_type=page,
        summary=(SummaryField(summary_key, block + 0x10),),
        points=(DataPoint("value", block + 0x50, list_value=0),),
        substitute_setting=substitute_setting,
        substitute_value=substitute_value,
    )


def _bus_output(
    key: str, short: str, menu: int, parent: str, page: int, block: int, mode: int
) -> ObjectClass:
    """Build a bus output: block + 0x50/0x51 is its source and block + 0x55 its value.

    The list page shows the mode and then the value. Value and mode are confirmed against the
    menu on all four kinds of output; the mode has no common offset from the block.
    """
    return ObjectClass(
        key=key,
        short=short,
        menu=menu,
        parent=parent,
        settings_page_type=page,
        summary=(
            SummaryField("source", block + 0x50),
            SummaryField("source_object", block + 0x51),
        ),
        points=(
            DataPoint("mode", mode, write_index=mode + 0x2000, list_value=0),
            DataPoint("value", block + 0x55, list_value=1),
        ),
    )


OBJECT_CLASSES: dict[str, ObjectClass] = {
    cls.key: cls
    for cls in (
        ObjectClass(
            key="input",
            short="in",
            menu=0x02,
            settings_page_type=0x5805,
            summary=(
                SummaryField("type", 0x2010),
                SummaryField("variable", 0x2011),
                SummaryField("sensor", 0x2012),
            ),
            points=(DataPoint("value", 0x2050, list_value=0),),
        ),
        ObjectClass(
            key="fixed_value",
            short="fix",
            menu=0x03,
            settings_page_type=0x5A05,
            summary=(
                SummaryField("type", 0x2410),
                SummaryField("quantity", 0x2413),
                SummaryField("minimum", 0x2415),
                SummaryField("maximum", 0x2416),
                SummaryField("changeable_by", 0x2411),
            ),
            points=(DataPoint("value", 0x2414, write_index=0x4414, list_value=0),),
        ),
        ObjectClass(
            key="output",
            short="out",
            menu=0x04,
            settings_page_type=0x5845,
            counters_page_type=0x5848,
            summary=(
                SummaryField("type", 0x2090),
                SummaryField("manual_by", 0x209D),
            ),
            points=(
                DataPoint("mode", 0x20DA, write_index=0x40DA, list_value=0),
                DataPoint("state", 0x20D0),
                DataPoint("value", 0x20D1, list_value=1),
                DataPoint("hours_total", 0x20D2, counter_row=1),
                DataPoint("hours_today", 0x20D4, counter_row=3),
            ),
        ),
        ObjectClass(key="function", short="fn", menu=0x05, has_dynamic_points=True),
        # CORA devices (radio sensors and room units) have the pages of a function. Confirmed on
        # the lab UVR610 with all 11 types: the output k is a block of 10 fields from 2D00 +
        # 0x0A * (k - 1) (+1 value, +6 name, +8 value on a timeout), the first one is "Timeout".
        ObjectClass(
            key="cora",
            short="cora",
            menu=0x13,
            has_dynamic_points=True,
            instance_offset=0x80,
            input_page=0x5C2C,
            output_stride=0x0A,
            first_output_page=0x5C18,
        ),
        ObjectClass(key="can_bus", short="can", menu=0x07, is_folder=True),
        _bus_input("can_analog_input", "canai", 0x20, "can_bus", 0x5905, 0x2200, 0x221F, 0x2220),
        _bus_input("can_digital_input", "candi", 0x21, "can_bus", 0x5985, 0x2300, 0x2315),
        _bus_output("can_analog_output", "canao", 0x22, "can_bus", 0x5945, 0x2280, 0x2293),
        _bus_output("can_digital_output", "cando", 0x23, "can_bus", 0x59C5, 0x2380, 0x2393),
        ObjectClass(key="dl_bus", short="dl", menu=0x08, is_folder=True),
        _bus_input("dl_input", "dli", 0x30, "dl_bus", 0x5885, 0x2100, 0x2114),
        _bus_output("dl_output", "dlo", 0x31, "dl_bus", 0x58C5, 0x2180, 0x2192),
        ObjectClass(key="modbus", short="mb", menu=0x12, is_folder=True),
        ObjectClass(key="system", short="sys", menu=0x0E, is_folder=True),
        ObjectClass(key="system_1", short="sys1", menu=0xC4, parent="system", system_group=1),
        ObjectClass(key="system_2", short="sys2", menu=0xC5, parent="system", system_group=2),
        ObjectClass(key="system_3", short="sys3", menu=0xC6, parent="system", system_group=3),
        ObjectClass(key="system_4", short="sys4", menu=0xC7, parent="system", system_group=4),
        _bus_input("modbus_input", "mbi", 0x37, "modbus", 0x5B85, 0x2700, 0x2725),
        _bus_output("modbus_output", "mbo", 0x38, "modbus", 0x5BC5, 0x2780, 0x279C),
    )
}


# The sections of a function: which values exist depends on its type, so they are read from these
# menu pages. Inputs and parameters are only shown with a user level.
FUNCTION_SECTION_PAGES = {"inputs": 0x5C03, "parameters": 0x5C05, "outputs": 0x5C07}
# further pages that the parameter page links to, named "sub:<page type>" as sections
FUNCTION_SUB_PAGES = range(0x5C10, 0x5C20)
FUNCTION_SUB_PREFIX = "sub:"
FUNCTION_TYPE_INDEX = 0x2800
FUNCTION_GENERAL_PAGE = 0x5C01
FUNCTION_UNNAMED = "-----"
# the class of the functions; others with their pages (CORA devices) have has_dynamic_points
FUNCTION_CLASS = "function"

_FUNCTION_OUTPUT_READ = 0x2D01
_FUNCTION_OUTPUT_LINK = 0x4D00
_FUNCTION_INPUT_READ = 0x2B05
_FUNCTION_INPUT_WRITE = 0x4B04
_FUNCTION_PARAMETERS = range(0x2810, 0x2B00)
_FUNCTION_POINT_RE = re.compile(r"([io])([1-9][0-9]{0,2})|([pd])([0-9A-F]{4})")
# the switch of an action with a state, named by the index of the action
_FUNCTION_TOGGLE_RE = re.compile(r"b([0-9A-F]{4})")
# Function types whose actions keep a state until they are sent again with 0: the menu then offers
# the opposite ("Profil starten" -> "Profil stoppen", "Ein" -> "Aus"), and the TA-Designer offers
# them as an on/off element. A plain trigger looks the same until it is pressed, so this is a list
# of the type numbers (field 2800), which do not depend on the language. The actions of all 45 types
# were pressed on a real UVR610, apart from deactivated ones (types 2, 24 and 45 there); the other
# types only have triggers (counters, history, operating hours, calibration, the blind's buttons):
# their state stays 0.
TOGGLE_FUNCTION_TYPES = frozenset(
    {
        2,  # Anforderung Heizung: "Einmaliges Laden", as 3 and 29 (deactivated when tested)
        3,  # Anforderung Warmwasser: "Einmaliges Laden starten"
        13,  # Wartungsfunktion: "Funktion starten"
        14,  # Timerfunktion: on while the timer runs, so with a pulse time of 0 s it is off at once
        22,  # Profilfunktion: "Profil starten"
        29,  # Anforderung Kühlung: "Einmaliges Laden starten"
        30,  # Start-Stop: "Ein"
        36,  # Legionellenschutzfunktion: "Dekontamination starten"
    }
)
_FUNCTION_ACTION_RE = re.compile(r"([at])([0-9A-F]{4})v([0-9]{1,3})")
# "Funktion löschen" is at 4800: it takes the function off the controller and is not an action
_FUNCTION_ACTIONS = (range(0x4810, 0x4B00), range(0x4F00, 0x5000))
_ACTION_FORMAT = "1F00"

# System values: the group is the sub-index and the position in the menu gives the field.
SYSTEM_OBJECT_CLASS = "system"
_SYSTEM_FIRST_FIELD = 0x2490
# the general group has a field between the network errors and the CAN node the menu does not show
_SYSTEM_GENERAL_GAP = 6
_SYSTEM_GROUP_SIZES = {1: 16, 2: 8, 3: 10, 4: 13}
_SYSTEM_POINT_RE = re.compile(r"s([0-9A-F]{4})")


def system_point(group: int, position: int) -> str | None:
    """Return the data point at a 0-based position of a list of system values."""
    if position >= _SYSTEM_GROUP_SIZES.get(group, 0):
        return None
    gap = 1 if group == 1 and position >= _SYSTEM_GENERAL_GAP else 0
    return f"s{_SYSTEM_FIRST_FIELD + position + gap:04X}"


def system_data_point(point: str) -> DataPoint:
    """Return a system value; raises ValueError if the name is not valid."""
    match = _SYSTEM_POINT_RE.fullmatch(point)
    index = int(match.group(1), 16) if match else 0
    if not _SYSTEM_FIRST_FIELD <= index <= _SYSTEM_FIRST_FIELD + 0x10:
        raise ValueError(f"unknown system value: {point}")
    return DataPoint(point, index)


def function_action_point(write_index: int, value: str, *, pulse: bool) -> str | None:
    """Return the data point of an action by the index and value the menu sends."""
    if not value.isdecimal() or not any(write_index in actions for actions in _FUNCTION_ACTIONS):
        return None
    return f"{'t' if pulse else 'a'}{write_index:04X}v{value}"


def function_section_page(section: str) -> int | None:
    """Return the menu page type of a section of a function, None if there is no such section."""
    if section.startswith(FUNCTION_SUB_PREFIX):
        try:
            page_type = int(section.removeprefix(FUNCTION_SUB_PREFIX), 16)
        except ValueError:
            return None
        return page_type if page_type in FUNCTION_SUB_PAGES else None
    return FUNCTION_SECTION_PAGES.get(section)


def function_output_point(link_index: int) -> str | None:
    """Return the data point of an output by the even index of its link in the menu."""
    number = link_index - _FUNCTION_OUTPUT_LINK
    return f"o{number // 2 + 1}" if 0 <= number < 0x200 and not number % 2 else None


def function_input_point(page_type: int, first_page: int = 0x5C20) -> str | None:
    """Return the data point of an input by the type of the menu page of this input."""
    number = page_type - first_page
    return f"i{number + 1}" if 0 <= number < 0x55 else None


def function_parameter_point(write_index: int) -> str | None:
    """Return the data point of a parameter by the index the menu changes it with."""
    read_index = write_index - 0x2000
    return f"p{read_index:04X}" if read_index in _FUNCTION_PARAMETERS else None


def function_day_point(write_index: int) -> str | None:
    """Return the data point of a day of a time program by the index the menu changes it with."""
    read_index = write_index - 0x2000
    return f"d{read_index:04X}" if read_index in _FUNCTION_PARAMETERS else None


def function_toggle_point(action_point: str) -> str | None:
    """Return the switch of an action that is not held while pressed, None for any other."""
    action = _FUNCTION_ACTION_RE.fullmatch(action_point)
    if action is None or action.group(1) != "a" or action.group(3) not in ("0", "1"):
        return None
    return f"b{action.group(2)}"


def function_data_point(point: str, output_stride: int = 2) -> DataPoint:
    """Return a value of a function; raises ValueError if the name is not valid.

    The read index of an output is the one after its link in the menu, and an input has its value
    6 fields per input from 2B05. Both are confirmed by pages of the TA-Designer on real systems.
    The outputs of a CORA device are further apart (``output_stride``).
    """
    action = _FUNCTION_ACTION_RE.fullmatch(point)
    if action is not None:
        kind, index, value = action.groups()
        if not any(int(index, 16) in actions for actions in _FUNCTION_ACTIONS):
            raise ValueError(f"unknown action of a function: {point}")
        return DataPoint(
            point, 0, action_index=int(index, 16), action_value=value, action_pulse=kind == "t"
        )
    toggle = _FUNCTION_TOGGLE_RE.fullmatch(point)
    if toggle is not None:
        index = int(toggle.group(1), 16)
        if not any(index in actions for actions in _FUNCTION_ACTIONS):
            raise ValueError(f"unknown action of a function: {point}")
        # its state is at the read twin, written like a day of a time program
        return DataPoint(point, index - 0x2000, write_index=index, button=True)
    match = _FUNCTION_POINT_RE.fullmatch(point)
    if match is None:
        raise ValueError(f"unknown value of a function: {point}")
    kind, number, address_kind, address = match.groups()
    if address:
        read_index = int(address, 16)
        if read_index not in _FUNCTION_PARAMETERS:
            raise ValueError(f"unknown parameter of a function: {point}")
        return DataPoint(
            point, read_index, write_index=read_index + 0x2000, button=address_kind == "d"
        )
    position = int(number) - 1
    if kind == "o" and output_stride * position < 0x200:
        return DataPoint(point, _FUNCTION_OUTPUT_READ + output_stride * position)
    if kind == "i" and position < 0x55:
        return DataPoint(
            point,
            _FUNCTION_INPUT_READ + 6 * position,
            write_index=_FUNCTION_INPUT_WRITE + 6 * position,
        )
    raise ValueError(f"unknown value of a function: {point}")


def page_code(node: int, instance: int, page_type: int) -> str:
    """Return the menu page code of a device."""
    return f"{node:02x}{instance:02x}{page_type:04x}"


def menu_code(node: int, menu: int) -> str:
    """Return the page code of a main menu entry."""
    return page_code(node, menu, _PAGE_TYPE_MENU)


def page_address(node: int, instance: int, index: int, *, output_format: int = 1) -> str:
    """Return the API page address of a field of the 1-based instance, by default with unit."""
    return f"{output_format:X}{instance - 1:02X}{index:04X}{node:02X}{DEVICE_TYPE_CODE}"


@dataclass(frozen=True, slots=True)
class PageObject:
    """A value on a generated API page."""

    node: int
    object_class: str
    instance: int
    point: str
    description: str
    writable: bool = False
    on_error: str | None = None

    @property
    def _sub_index(self) -> int:
        """Return the 1-based instance as the device numbers it, for page_address."""
        return self.instance + OBJECT_CLASSES[self.object_class].instance_offset

    @property
    def error_mode(self) -> str | None:
        """Return what the entity does on an error, None for an object that has no such choice."""
        if OBJECT_CLASSES[self.object_class].substitute_setting is None:
            return None
        return self.on_error or ON_ERROR_UNAVAILABLE

    @property
    def substitute_address(self) -> str | None:
        """Return where a page reads a substitute value that the value itself does not show."""
        index = OBJECT_CLASSES[self.object_class].substitute_value
        if index is None or self.error_mode != ON_ERROR_SUBSTITUTE:
            return None
        return page_address(self.node, self._sub_index, index)

    @property
    def data_point(self) -> DataPoint:
        """Return the catalog entry; raises KeyError or ValueError if it does not exist."""
        cls = OBJECT_CLASSES[self.object_class]
        if cls.has_dynamic_points:
            return function_data_point(self.point, cls.output_stride)
        if self.object_class == SYSTEM_OBJECT_CLASS:
            return system_data_point(self.point)
        return next(
            point for point in OBJECT_CLASSES[self.object_class].points if point.key == self.point
        )

    @property
    def key(self) -> str:
        """Return the object name on the page.

        Built from the address and not from the description, so that an entity keeps its id
        when the object is renamed on the controller.
        """
        short = OBJECT_CLASSES[self.object_class].short
        return f"n{self.node}_{short}{self.instance}_{self.point}"

    @property
    def read_address(self) -> str:
        """Return the address the page reads the value from."""
        point = self.data_point
        # format 2 renders "visible0" or "visible1", which a button takes as its CSS class
        output_format = 2 if point.button else 1
        return page_address(
            self.node, self._sub_index, point.read_index, output_format=output_format
        )

    @property
    def write_address(self) -> str | None:
        """Return the address for changes, or None if the object stays read-only."""
        point = self.data_point
        if point.action_index is not None:
            # the internal address that change.cgi takes, as the menu sends it
            slot = self._sub_index - 1
            return f"{self.node:02X}00{slot:02X}{point.action_index:04X}{_ACTION_FORMAT}"
        write_index = point.write_index
        if not self.writable or write_index is None:
            return None
        if point.button:
            # the internal address that change.cgi takes, as the TA-Designer writes it for a button
            return f"{self.node:02X}00{self._sub_index - 1:02X}{write_index:04X}B100"
        return page_address(self.node, self._sub_index, write_index)

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON form stored in the subentry and the drafts."""
        data = {
            "node": self.node,
            "object_class": self.object_class,
            "instance": self.instance,
            "point": self.point,
            "description": self.description,
            "writable": self.writable,
        }
        if self.on_error:
            data["on_error"] = self.on_error
        return data

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> PageObject:
        """Build and validate an object; raises KeyError/StopIteration/ValueError if invalid."""
        obj = cls(
            node=int(data["node"]),
            object_class=str(data["object_class"]),
            instance=int(data["instance"]),
            point=str(data["point"]),
            description=str(data.get("description") or ""),
            writable=bool(data.get("writable")),
            on_error=data.get("on_error"),
        )
        if obj.on_error is not None and (
            obj.on_error not in ON_ERROR_MODES
            or OBJECT_CLASSES[obj.object_class].substitute_setting is None
        ):
            raise ValueError(f"{obj.key} cannot have this behaviour on an error")
        if not 1 <= obj.node <= 62 or not 1 <= obj._sub_index <= 256:
            raise ValueError("node or instance out of range")
        if obj.writable and obj.data_point.write_index is None:
            raise ValueError(f"{obj.key} cannot be changed")
        _ = obj.data_point  # raises for an unknown class or point
        return obj
