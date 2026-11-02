"""Formatting of values sent to the C.M.I. via change.cgi.

Home Assistant entities use the same unit as the C.M.I. as native unit, so no
unit conversion is needed here
"""

from __future__ import annotations

from datetime import time

from .parser import ChangerX2


def format_switch(is_on: bool) -> str:
    """Format a switch command."""
    return "1" if is_on else "0"


def format_number(value: float) -> str:
    """Format a numeric value (two decimals, dot as separator)."""
    return f"{value:.2f}"


def format_time_of_day(value: time) -> str:
    """Time of day is transferred as minutes since midnight."""
    return str(value.hour * 60 + value.minute)


def duration_step(changer: ChangerX2) -> float:
    """Resolution of a duration input in seconds."""
    parts = changer.time_parts
    if not parts or "z" in parts:
        return 0.1  # tenths of seconds
    if "s" in parts:
        return 1.0  # full seconds
    return 60.0  # minutes


def format_duration(seconds: float, changer: ChangerX2) -> str:
    """Format a duration.

    TA has three different time periods: one is based on tenths of seconds, the
    second on full seconds and the third on minutes. The form fields found in
    the changerx2 page decide which one this is.
    """
    parts = changer.time_parts
    if not parts or "z" in parts:
        return f"{seconds:.1f}"
    if "s" in parts:
        return str(int(seconds))
    return str(int(seconds // 60))


def minutes_to_time(minutes: float | int | None) -> time | None:
    """Convert minutes since midnight to a time. 24:00 has no equivalent."""
    if minutes is None:
        return None
    minutes = int(minutes)
    if not 0 <= minutes < 24 * 60:
        return None
    return time(minutes // 60, minutes % 60)


def format_clock(minutes: float | int) -> str:
    """Format minutes since midnight as HH:MM (24:00 is valid)."""
    minutes = int(minutes)
    return f"{minutes // 60:02d}:{minutes % 60:02d}"
