"""Mapping of the unit strings shown by the C.M.I. to Home Assistant units.

The C.M.I. API page renders values like ``21.5 °C``. We use a curated table.
All strings are plain values of the corresponding Home Assistant constants, so
this module does not need to import Home Assistant.
"""

from __future__ import annotations

from dataclasses import dataclass

# The OHM SIGN (U+2126, sent by the C.M.I.) and the Greek capital OMEGA (U+03A9, expected by
# Home Assistant) look identical and Unicode NFC folds the former into the latter. They are
# written as escapes on purpose, so editors/tools cannot silently turn one into the other.
_OHM_SIGN = "\u2126"
_OMEGA = "\u03a9"

# state class strings (SensorStateClass values)
MEASUREMENT = "measurement"


@dataclass(frozen=True, slots=True)
class UnitInfo:
    """Home Assistant representation of a C.M.I. unit."""

    unit: str | None
    device_class: str | None = None
    state_class: str | None = MEASUREMENT


# Device classes whose state class is left unset on purpose: energy / volume
# counters may be total or per-period values and monetary only supports
# 'total'. Leaving it unset is safe and avoids bogus long-term statistics.
_NO_STATE_CLASS = None

_UNITS: dict[str, UnitInfo] = {
    # temperature
    "°C": UnitInfo("°C", "temperature"),
    "K": UnitInfo("K", "temperature"),
    # relative values
    "%": UnitInfo("%"),
    "ppm": UnitInfo("ppm"),
    # power / energy
    "W": UnitInfo("W", "power"),
    "kW": UnitInfo("kW", "power"),
    "kWh": UnitInfo("kWh", "energy", _NO_STATE_CLASS),
    "MWh": UnitInfo("MWh", "energy", _NO_STATE_CLASS),
    "W/m²": UnitInfo("W/m²", "irradiance"),
    # electrical
    "V": UnitInfo("V", "voltage"),
    "A": UnitInfo("A", "current"),
    "mA": UnitInfo("mA", "current"),
    "Hz": UnitInfo("Hz", "frequency"),
    _OMEGA: UnitInfo(_OMEGA),
    f"k{_OMEGA}": UnitInfo(f"k{_OMEGA}"),
    # pressure
    "bar": UnitInfo("bar", "pressure"),
    "mbar": UnitInfo("mbar", "pressure"),
    "Pa": UnitInfo("Pa", "pressure"),
    # speed
    "km/h": UnitInfo("km/h", "speed"),
    "m/s": UnitInfo("m/s", "speed"),
    "mm/h": UnitInfo("mm/h", "precipitation_intensity"),
    "mm/min": UnitInfo("mm/min"),
    "mm/d": UnitInfo("mm/d"),
    # flow rates
    "l/h": UnitInfo("L/h", "volume_flow_rate"),
    "l/min": UnitInfo("L/min", "volume_flow_rate"),
    "l/d": UnitInfo("l/d"),
    "m³/h": UnitInfo("m³/h", "volume_flow_rate"),
    "m³/min": UnitInfo("m³/min", "volume_flow_rate"),
    "m³/d": UnitInfo("m³/d"),
    # volume
    "l": UnitInfo("L", "volume", _NO_STATE_CLASS),
    "m³": UnitInfo("m³", "volume", _NO_STATE_CLASS),
    # length
    "mm": UnitInfo("mm", "distance"),
    "cm": UnitInfo("cm", "distance"),
    "m": UnitInfo("m", "distance"),
    "km": UnitInfo("km", "distance"),
    # mass
    "g": UnitInfo("g", "weight"),
    "kg": UnitInfo("kg", "weight"),
    "t": UnitInfo("t"),
    # misc
    "lx": UnitInfo("lx", "illuminance"),
    "g/m³": UnitInfo("g/m³"),
    "Bq/m³": UnitInfo("Bq/m³"),
    "°": UnitInfo("°"),
    "ct/kWh": UnitInfo("ct/kWh"),
    "Imp": UnitInfo(None),  # pulse counter, no meaningful unit
    # time (numeric value + unit; "1d 2h" style durations are handled separately)
    "s": UnitInfo("s", "duration"),
    "sec": UnitInfo("s", "duration"),
    "min": UnitInfo("min", "duration"),
    "h": UnitInfo("h", "duration"),
    "hr": UnitInfo("h", "duration"),
    "d": UnitInfo("d", "duration"),
    "Days": UnitInfo("d", "duration"),
    # currencies
    "€": UnitInfo("EUR", "monetary", _NO_STATE_CLASS),
    "$": UnitInfo("USD", "monetary", _NO_STATE_CLASS),
}


def normalize_unit(unit: str) -> str:
    """Normalise a unit string as sent by the C.M.I."""
    # U+2126 is the 'real' OHM sign, but libraries expect the Greek Omega U+03A9
    return unit.strip().replace(_OHM_SIGN, _OMEGA)


def get_unit_info(unit: str | None) -> UnitInfo:
    """Return the Home Assistant info for a C.M.I. unit string.

    Unknown units are passed through as plain unit strings without device class.
    """
    if unit is None:
        return UnitInfo(None)
    return _UNITS.get(unit) or UnitInfo(unit)
