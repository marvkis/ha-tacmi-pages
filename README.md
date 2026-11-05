# TA C.M.I. Pages

[![License: MIT][license-shield]][license]
[![HACS Custom][hacs-shield]][hacs]

Home Assistant integration that turns **API pages** of a [Technische Alternative](https://www.ta.co.at/)
C.M.I. into entities. An API page is a page you build in the TA-Designer purely as an interface: every
object on it becomes a sensor, switch, number, select or time entity, and changeable values can be written
back from Home Assistant.

The integration polls your C.M.I. locally (`local_polling`); it only talks to the C.M.I. in your network.
It is not affiliated with or endorsed by Technische Alternative.

## Features

- Creates an entity for every object of an API page automatically, with the type derived from the value
  (sensor, binary sensor, number, select, switch, time).
- Writes changeable values back to the C.M.I.
- Picks up new and removed objects at the next polling cycle, no reconfiguration needed.
- Connect a C.M.I. once, then add as many API pages as you like. Every page becomes its own device
  with its own polling interval (default 10 s).
- Several C.M.I. devices, each as its own entry.
- Central re-authentication and reconfiguration of the connection, English and German UI.

## Requirements

- A C.M.I. that Home Assistant can reach over the network, and a C.M.I. user name and password.
- An API page published on the C.M.I. (see [Preparing the API page](#preparing-the-api-page-in-the-ta-designer)).
- Home Assistant 2026.10.4 or newer.

## Installation

This integration is **not yet listed in the default HACS / Home Assistant Marketplace catalog**, so it is
added as a custom repository (public GitHub repository `marvkis/ha-tacmi-pages`).

### Home Assistant 2026.11 or newer (Marketplace)

Starting with Home Assistant 2026.11, HACS is built in as the **Marketplace**.

1. Go to **Settings → Marketplace**. Custom repositories need a connected GitHub account; the Marketplace
   asks you to connect it when you add the repository.
2. In the upper-right corner, select **Add from link**.
3. Under **GitHub link**, enter `marvkis/ha-tacmi-pages` (or `https://github.com/marvkis/ha-tacmi-pages`)
   and select **Add**. If asked for a type, choose **Integration**.
4. Open the repository from the list, then select **Install**.
5. Restart Home Assistant.

### Home Assistant 2026.10 (HACS)

1. Open **HACS**, select the three-dot menu in the upper-right corner and choose **Custom repositories**.
2. Enter `https://github.com/marvkis/ha-tacmi-pages`, select the type **Integration** and select **Add**.
3. Search for "TA C.M.I. Pages" in HACS and select **Download**.
4. Restart Home Assistant.

### Manual installation

1. Download this repository (or a release, once available).
2. Copy the folder `custom_components/ta_cmi_pages` to `<config>/custom_components/ta_cmi_pages`.
3. Restart Home Assistant.

## Configuration

The C.M.I. is connected once; the API pages are added to that connection afterwards.

**1. Connect the C.M.I.** Go to **Settings → Devices & services → Add integration**, search for
**TA C.M.I. Pages** and enter:

| Field | Description |
|---|---|
| Host | Host name or IP address of the C.M.I. |
| Username / Password | Credentials of a C.M.I. user |

**2. Add pages.** On the integration card of the C.M.I. select **Add page** and enter:

| Field | Description |
|---|---|
| API page ID | The number in parentheses in the page overview of the TA-Designer (1-256) |
| Name | Optional, used as the device name (default `Page <ID>`) |
| Poll interval | Seconds between two polls of this page (default 10 s, 1-300 s) |

Every page becomes its own device. Name, API page ID and poll interval can be changed later via the three-dot menu of the
page (**Reconfigure**); the page can be removed there as well. If you change the API page ID, objects that
do not exist on the new page become *unavailable* and their entities stay until you delete them. Host and credentials are changed once for
all pages via **Reconfigure** of the C.M.I. entry itself. All requests to one C.M.I. are sent one at a
time, so several pages do not overload it.

> **Note**
> Earlier development builds had one entry per page. If you used one, remove the old entry and set up the C.M.I.
> again; entity IDs change because the entities now belong to the page devices.

## Preparing the API page in the TA-Designer

TA's manual (TA-Designer 1.22) calls these pages "page", "online schematic" or "online diagram". They are
usually used to visualise hydraulic schematics; here an API page is simply a page whose objects are read
and set by Home Assistant (`schematic_files/<id>.cgi` and `INCLUDE/change.cgi` on the C.M.I.).

The page must be published on the C.M.I., but it must not be linked from other pages. The *pre-text* of
every object must be structured like this:

```
<name> <description>:
```

- The first word (`tempCollector`) is the unique name; the rest up to the last `:` is the description
  (it becomes the entity name).
- The trailing colon is mandatory; it separates the label from the value.
- Duplicate names and objects without a name or description are skipped (a hint is written to the log).

## Supported objects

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

New objects on the API page appear as new entities on the next polling cycle. If an object disappears,
its entity becomes *unavailable*.

## Scope and other integrations

This integration only implements the API page feature. It deliberately does **not** cover:

- the C.M.I. **JSON API**: use [DeerMaximum/Technische-Alternative-CMI](https://github.com/DeerMaximum/Technische-Alternative-CMI) (domain `ta_cmi`)
- **CoE** (CAN over Ethernet): use [DeerMaximum/Technische-Alternative-CoE](https://github.com/DeerMaximum/Technische-Alternative-CoE) (domain `ta_coe`)

The integrations use different domains (`ta_cmi_pages`, `ta_cmi`, `ta_coe`) and can be installed side by side.

## Troubleshooting

So far the integration has only been tested against a single C.M.I. test instance. If a page is not
detected as expected, enable debug logging in `configuration.yaml`, reload, and
[open an issue](https://github.com/marvkis/ha-tacmi-pages/issues) with the relevant log lines and the
object's pre-text (without credentials):

```yaml
logger:
  default: warning
  logs:
    custom_components.ta_cmi_pages: debug
```

## Development

```bash
# parser only, without Home Assistant
python -m pytest tests/test_parser.py

# full suite
uv venv --python 3.14 --managed-python .venv && source .venv/bin/activate
uv pip install -r requirements_dev.txt
python -m pytest
```

The tests run against **synthetic** HTML pages. To also run a read-only smoke test against a real C.M.I.
test instance, copy `test_config.example.json` to `test_config.local.json` (git-ignored) and fill in host,
credentials and page ID; without that file the live test is skipped.

## License

[MIT](LICENSE) © Christian Niessner

### Trademarks

The icon in `custom_components/ta_cmi_pages/brand/` is the Technische Alternative logo, taken from the
[Home Assistant brands repository](https://github.com/home-assistant/brands/tree/master/custom_integrations/ta_cmi).
It is a trademark of Technische Alternative RT GmbH and only identifies the supported device. This project is
not affiliated with or endorsed by Technische Alternative.

### Origin

The idea and the parsing/handling logic are based on the "Schema API Page" feature of the
[openHAB TA C.M.I. binding](https://github.com/marvkis/openhab-addons/tree/ta-improvements/bundles/org.openhab.binding.tacmi),
which was originally written by the same author. This project is independent of openHAB.

## Disclaimer

Development is AI-assisted; the published integration has no AI runtime and no AI-service data path.

[license]: https://github.com/marvkis/ha-tacmi-pages/blob/main/LICENSE
[license-shield]: https://img.shields.io/github/license/marvkis/ha-tacmi-pages.svg?style=for-the-badge
[hacs]: https://www.hacs.xyz/docs/faq/custom_repositories/
[hacs-shield]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge
