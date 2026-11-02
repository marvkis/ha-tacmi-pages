# TA C.M.I. Pages for Home Assistant

Home Assistant integration (`ta_cmi_pages`) that turns **API pages** of a Technische Alternative C.M.I.
into entities. 

## Concept: the API page

TA's manual (TA-Designer 1.22) calls these pages "page", "online schematic" or "online diagram" and uses
them to visualise hydraulic schematics. Here they are used differently: an **API page** is a page you
build in the TA-Designer purely as an interface to read and set values. Every object on the page whose
*pre-text* has the form `<name> <description>:` becomes an entity.

The integration polls the page (`schematic_files/<id>.cgi` on the C.M.I.), creates an entity for every
object automatically, and writes changeable values back via `INCLUDE/change.cgi`.

## Installation

1. Install via HACS as a custom repository (category *Integration*), or copy the folder `custom_components/ta_cmi_pages` to `<config>/custom_components/`
2. Restart Home Assistant.
3. *Settings → Devices & services → Add integration → "TA C.M.I. Pages"*.

Configuration: host/IP of the C.M.I., user name, password and the **API page ID** (the number in
parentheses in the page overview of the TA-Designer). The polling interval (default 10 s) can be changed
afterwards in the options. Multiple pages or multiple C.M.I. devices are supported as separate entries.

## API page in the TA-Designer

The page must be published on the C.M.I., but it must not be linked from other pages.
The *pre-text* of every object must be structured like this:

```
<name> <description>:
```

- The first word (`tempCollector`) is the unique name; the rest up to the last `:` is the description
  (it becomes the entity name).
- The trailing colon is mandatory; it separates the label from the value.
- Duplicate names and objects without a name or description are skipped (a hint is written to the log).

## Mapping of objects to entities

| Object on the API page | Entity |
|---|---|
| Number (with/without unit), read-only | `sensor` (device class derived from the unit, e.g. °C, kWh, bar) |
| Number, changeable | `number` (min/max/step taken from the C.M.I.) |
| ON/OFF (`ON`/`EIN`/`OFF`/`AUS`), read-only | `binary_sensor` |
| ON/OFF, changeable, and push buttons | `switch` |
| Selection field (e.g. operating mode), changeable | `select` |
| Time of day, read-only | `sensor` (text `HH:MM`) |
| Time of day, changeable | `time` |
| Duration (`1d 2h 3m`), read-only | `sensor` (duration in seconds) |
| Duration, changeable | `number` (seconds; step depends on the C.M.I. field: 0.1 s / 1 s / 1 min) |
| Any other text | `sensor` |

New objects on the API page appear as new entities on the next polling cycle. If an object
disappears, its entity becomes *unavailable*.

## Scope and other integrations

This integration only implements the API page feature. It deliberately does **not** cover:

- the C.M.I. **JSON API**: use [DeerMaximum/Technische-Alternative-CMI](https://github.com/DeerMaximum/Technische-Alternative-CMI) (domain `ta_cmi`)
- **CoE** (CAN over Ethernet): use [DeerMaximum/Technische-Alternative-CoE](https://github.com/DeerMaximum/Technische-Alternative-CoE) (domain `ta_coe`)

The integrations use different domains (`ta_cmi_pages`, `ta_cmi`, `ta_coe`) and can be installed side by side.

## Tests

```bash
# parser only, without Home Assistant
python -m pytest tests/test_parser.py

# full suite (installs the Home Assistant test framework)
uv venv --python 3.14 --managed-python .venv && source .venv/bin/activate
uv pip install homeassistant==2026.10.4 pytest-homeassistant-custom-component==0.13.375 pytest-asyncio aioresponses
python -m pytest
```

To also run a read-only smoke test against a real C.M.I. test instance, copy
`test_config.example.json` to `test_config.local.json` (git-ignored) and fill in host, credentials and
page ID. Without that file the live test is skipped and the dev setup uses the local fake C.M.I.

The tests run against **synthetic** HTML pages that follow the structure expected by the Java code.
The port has not yet been verified against a real C.M.I.; please test with
`logger: custom_components.ta_cmi_pages: debug` and report pages that deviate.

## License

[MIT](LICENSE) © Christian Niessner

## Trademarks

The icon in `custom_components/ta_cmi_pages/brand/` is the Technische Alternative logo, taken from the
[Home Assistant brands repository](https://github.com/home-assistant/brands/tree/master/custom_integrations/ta_cmi).
It is a trademark of Technische Alternative RT GmbH and only identifies the supported device. This project is
not affiliated with or endorsed by Technische Alternative.

## Origin

The idea and the parsing/handling logic are based on the "Schema API Page" feature of the
[openHAB TA C.M.I. binding](https://github.com/marvkis/openhab-addons/tree/ta-improvements/bundles/org.openhab.binding.tacmi),
which was originally written by the same author. This project is independent of openHAB and is not
affiliated with Technische Alternative.
