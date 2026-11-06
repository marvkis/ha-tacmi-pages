"""Addresses and the catalog of object classes of x2 devices.

Pure module without Home Assistant imports. ``OBJECT_CLASSES`` is the extension point of the
panel: a class without data points is shown in the tree, but cannot be opened yet.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

# the code the C.M.I. menus use for all x2 devices; a table of the real per-device codes is
# not known, and this one needs none
DEVICE_TYPE_CODE = "87"

_PAGE_TYPE_MENU = 0x5800
MENU_MAIN = 0x00
MENU_VERSION = 0x0B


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
    # list pages of the buses: no used object was available to confirm that it shows a value
    row_may_lack_value: bool = False

    @property
    def implemented(self) -> bool:
        """Return True if this entry can be opened in the panel."""
        return self.is_folder or bool(self.points)


def _bus_input(key: str, short: str, menu: int, parent: str, page: int, block: int) -> ObjectClass:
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
        row_may_lack_value=True,
    )


def _bus_output(key: str, short: str, menu: int, parent: str, page: int, block: int) -> ObjectClass:
    """Build a bus output: block + 0x50 is its source, as selected in the menu.

    The value at block + 0x55 is an assumption from the same layout on the input variables of
    functions (source, status, then the values). No used bus output was available to confirm it.
    """
    return ObjectClass(
        key=key,
        short=short,
        menu=menu,
        parent=parent,
        settings_page_type=page,
        summary=(SummaryField("source", block + 0x50),),
        points=(DataPoint("value", block + 0x55, list_value=0),),
        row_may_lack_value=True,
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
        ObjectClass(key="function", short="fn", menu=0x05),
        ObjectClass(key="can_bus", short="can", menu=0x07, is_folder=True),
        _bus_input("can_analog_input", "canai", 0x20, "can_bus", 0x5905, 0x2200),
        _bus_input("can_digital_input", "candi", 0x21, "can_bus", 0x5985, 0x2300),
        _bus_output("can_analog_output", "canao", 0x22, "can_bus", 0x5945, 0x2280),
        _bus_output("can_digital_output", "cando", 0x23, "can_bus", 0x59C5, 0x2380),
        ObjectClass(key="dl_bus", short="dl", menu=0x08, is_folder=True),
        _bus_input("dl_input", "dli", 0x30, "dl_bus", 0x5885, 0x2100),
        _bus_output("dl_output", "dlo", 0x31, "dl_bus", 0x58C5, 0x2180),
        ObjectClass(key="modbus", short="mb", menu=0x12, is_folder=True),
        _bus_input("modbus_input", "mbi", 0x37, "modbus", 0x5B85, 0x2700),
        _bus_output("modbus_output", "mbo", 0x38, "modbus", 0x5BC5, 0x2780),
    )
}


def page_code(node: int, instance: int, page_type: int) -> str:
    """Return the menu page code of a device."""
    return f"{node:02x}{instance:02x}{page_type:04x}"


def menu_code(node: int, menu: int) -> str:
    """Return the page code of a main menu entry."""
    return page_code(node, menu, _PAGE_TYPE_MENU)


def page_address(node: int, instance: int, index: int) -> str:
    """Return the API page address of a field of the 1-based instance, with unit."""
    return f"1{instance - 1:02X}{index:04X}{node:02X}{DEVICE_TYPE_CODE}"


@dataclass(frozen=True, slots=True)
class PageObject:
    """A value on a generated API page."""

    node: int
    object_class: str
    instance: int
    point: str
    description: str
    writable: bool = False

    @property
    def data_point(self) -> DataPoint:
        """Return the catalog entry; raises KeyError for an unknown class or point."""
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
        return page_address(self.node, self.instance, self.data_point.read_index)

    @property
    def write_address(self) -> str | None:
        """Return the address for changes, or None if the object stays read-only."""
        write_index = self.data_point.write_index
        if not self.writable or write_index is None:
            return None
        return page_address(self.node, self.instance, write_index)

    def as_dict(self) -> dict[str, Any]:
        """Return the JSON form stored in the subentry and the drafts."""
        return {
            "node": self.node,
            "object_class": self.object_class,
            "instance": self.instance,
            "point": self.point,
            "description": self.description,
            "writable": self.writable,
        }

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
        )
        if not 1 <= obj.node <= 62 or not 1 <= obj.instance <= 255:
            raise ValueError("node or instance out of range")
        if obj.writable and obj.data_point.write_index is None:
            raise ValueError(f"{obj.key} cannot be changed")
        _ = obj.data_point  # raises for an unknown class or point
        return obj
