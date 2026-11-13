# TA C.M.I. Pages

[![License: MIT][license-shield]][license]
[![HACS Custom][hacs-shield]][hacs]

Home Assistant integration that turns **API pages** of a [Technische Alternative](https://www.ta.co.at/)
C.M.I. into entities. An API page is a page that serves purely as an interface: every object on it becomes a
sensor, switch, number, select or time entity, and changeable values can be written back from Home Assistant.
You either generate API pages from a panel in Home Assistant or build them in the TA-Designer.

The integration polls your C.M.I. locally (`local_polling`); it only talks to the C.M.I. in your network.
It is not affiliated with or endorsed by Technische Alternative.

## Features

- A panel in the sidebar shows your C.M.I.s and their CAN devices and generates API pages from the values you
  select, no TA-Designer needed: inputs, outputs, fixed values, functions, CORA devices and the CAN, DL and Modbus lists.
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
- An API page, generated with [the panel](#generating-api-pages-with-the-panel) or built in the
  [TA-Designer](#preparing-the-api-page-in-the-ta-designer).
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
| API page ID | The number in parentheses in the page overview of the TA-Designer (1-1024) |
| Name | Optional, used as the device name (default `Page <ID>`) |
| Poll interval | Seconds between two polls of this page (default 10 s, 1-300 s) |
| Poll interval as an entity | Adds a number entity *Poll interval* to the device of the page, e.g. to poll faster from an automation while something is going on. A change applies at once, without reloading the integration, and is kept. Also on the page card of the panel |

Every page becomes its own device. Name, API page ID and poll interval can be changed later via the three-dot menu of the
page (**Reconfigure**); the page can be removed there as well. If you change the API page ID, objects that
do not exist on the new page become *unavailable* and their entities stay until you delete them. Host and credentials are changed once for
all pages via **Reconfigure** of the C.M.I. entry itself. All requests to one C.M.I. are sent one at a
time, so several pages do not overload it.

> **Note**
> Earlier development builds had one entry per page. If you used one, remove the old entry and set up the C.M.I.
> again; entity IDs change because the entities now belong to the page devices.

## Generating API pages with the panel

Open **TA C.M.I. Pages** in the sidebar (administrators only).

1. Under **Devices**, open a C.M.I., a device (CAN ID, type, version, serial number), then a menu entry: inputs,
   fixed values, outputs, functions, CORA devices, or the input and output lists of the CAN, DL and Modbus buses. A function
   has its inputs, parameters and outputs as a further level, and so has a CORA device (radio sensor or room unit).
2. Select an object to see its summary and current values. Use the export icon on a value and choose an API page or
   create a new one; repeat this to put the value on further pages, and use **−** to take it off a page again. A value
   on a page is read-only in Home Assistant until you tick **Changeable** next to it.
   The name a value has in Home Assistant is shown next to the page: select it to edit it. The lines of a time program stand for
   several values, so their names are edited under **API pages**.
3. Under **API pages**, adjust names and the poll interval, then select **Publish**. This uploads the page to the
   SD card of the C.M.I. and creates its device and entities. Until then, your selection stays a draft.

Good to know:

- **Open device** on a page under **API pages** leads to its device in Home Assistant, once the page is published.
- **Your pages are safe.** A page without the marker of a generated page, such as a page from the TA-Designer, is
  never overwritten and is read-only in the panel. Generated pages take the highest free page ID, starting at 1024.
- **Reading a controller is slow**, so the structure of a device is cached in Home Assistant, and only what you open
  is read. Lists show their last known state right away and update when the current values arrive. The list of functions
  shows no values, so it stays until you read the device again; a function renamed on the controller appears then. The cache is dropped when the version page of the device changes (firmware, function data). Changes made
  directly on the controller may go unnoticed: use **Read device again** on the device, or **Read again** on an object.
  Renaming an object is detected when its list is opened.
- **Optional passwords per device:** the inputs and parameters of a function need the Fachmann or Experte password of
  the controller, and with it the panel also shows the full settings of an object. Everything else works without them.
  They are stored unencrypted in Home Assistant, in the same way as the C.M.I. credentials.
- **Messages of a device:** in the details of a device, **Monitor the messages of this device** reads its page
  *Meldungen* every minute. A device *<type> CAN <ID>* appears in Home Assistant with three entities: *Messages present*
  (problem), *Number of messages*, and *Messages* with a summary as its state and the full list (group, number, name, value)
  in the attribute `messages`. On the test controller the page lists the bus inputs whose source is missing. Acknowledging a
  message is not supported yet. Turning it off removes the device.
- The serial number of a device is only shown as a tooltip (on the device in the tree and on its version), so that it does
  not end up in screenshots.
- The parameters of many functions have further pages, such as a heating curve, shown below **Parameters** in the tree.
- A **time program** (function type *Schaltuhr*) has one line per group of values: the days of the week as switches and each time
  window as a begin and end time, or the whole program. Home Assistant cannot show the time 24:00, so such an entity is
  `unknown` with the attribute `cmi_value: "24:00"`, and it cannot set this time.
- A **blue dot** in the tree marks what is exported, on the value and everything above it, including unpublished changes.
- **Errors of bus inputs:** the controller marks a CAN, DL or Modbus input with an error, for example if its source does not
  answer, while its value still looks like a reading. The panel shows this in red. For each exported input you choose what its
  entity does then: **Unavailable** (the default without a substitute value), **Substitute value** (the default if the controller
  has one set; only offered then) or **Value + status** (a separate problem entity beside the value). All but the substitute
  value need the lists of the device menu, read once a minute only for such inputs. So an error shows up to a minute late, on top
  of the timeout on the controller.
- **CORA devices** work like functions: a device without a designation is named by its type (e.g. RAS-CT4), and its outputs,
  such as room temperature, humidity or CO2, can be exported. Checked on a controller with one device of each type, none of
  them connected, so only the units were compared, not the values.
- **System values** (general, time, date, sun) can be exported as well. The messages of a controller are among the general ones.
- The **actions** of a function, such as starting a timer, can be exported as buttons. The panel asks before exporting one, and
  a press in Home Assistant then carries it out **without asking again**, including those that cannot be undone, such as deleting
  counters. For an action the menu only holds while pressed, such as moving a blind, a press holds it for one second.
- Some actions have a state that stays until it is switched off again, as the on/off element of the TA-Designer: *Start-Stop*,
  *Profilfunktion*, *Timerfunktion* (on while the timer runs), *Legionellenschutzfunktion*, *Wartungsfunktion* and the
  one-time loading of *Anforderung Heizung/Warmwasser/Kühlung*. The panel shows them with their state and exports them as a
  `switch`. As a plain trigger looks the same
  until it is pressed, this is a list of function types (`TOGGLE_FUNCTION_TYPES`); all others stay buttons. Pages exported
  before keep their buttons.
- A value of a function that has no address in the menu is shown, but cannot be exported. Total counters are among the outputs
  of a function. An input of a function can
  only be changed while it has a fixed value and does not come from a sensor.
- **Entity IDs are stable.** Renaming a value or the object on the controller keeps the entity. Removing a value
  from a page removes its entity at the next publish, and so does changing **Changeable**, because that changes the
  entity type.
- **Unpublished changes** show as a number next to the **API pages** tab, and **Publish** next to it publishes all of them
  from wherever you are.
- **Helper page:** to name many functions, the panel reads all their types at once through a short-lived page on the SD card
  of the C.M.I., deleted right after: seconds instead of about a minute with many functions. This happens only when a device
  is first read or its configuration changed. Turn it off in the options of the C.M.I. on its integration card if nothing should
  be written to the SD card while browsing; the types are then read one by one, faster with a stored password.
- Only objects in use are listed, and reading a list with 64 entries takes a few seconds. If the C.M.I. cannot deliver a
  value, Publish names it.
- Deleting a generated page through the integration card leaves its file on the SD card. Delete it in the panel to
  remove the file as well.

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
| ON/OFF (`ON`/`EIN`/`OFF`/`AUS`) or Yes/No (`Yes`/`Ja`/`No`/`Nein`), read-only | `binary_sensor` |
| ON/OFF, changeable, and push buttons | `switch` |
| Selection field (e.g. operating mode), changeable | `select` |
| Time of day, read-only | `sensor` (text `HH:MM`) |
| Time of day, changeable | `time` |
| Duration (`1d 2h 3m`), read-only | `sensor` (duration in seconds) |
| Duration, changeable | `number` (seconds; step depends on the C.M.I. field: 0.1 s / 1 s / 1 min) |
| Any other text | `sensor` |

New objects on the API page appear as new entities on the next polling cycle. If an object disappears,
its entity becomes *unavailable*.

A changeable Yes/No field stays a `select`. Read-only Yes/No values were text sensors in earlier versions:
on a generated page, publishing it again removes the old sensor; on a page of the TA-Designer the old sensor stays
*unavailable* and can be deleted.

## Scope and other integrations

This integration only implements the API page feature. It deliberately does **not** cover:

- the C.M.I. **JSON API**: use [DeerMaximum/Technische-Alternative-CMI](https://github.com/DeerMaximum/Technische-Alternative-CMI) (domain `ta_cmi`)
- **CoE** (CAN over Ethernet): use [DeerMaximum/Technische-Alternative-CoE](https://github.com/DeerMaximum/Technische-Alternative-CoE) (domain `ta_coe`)

The integrations use different domains (`ta_cmi_pages`, `ta_cmi`, `ta_coe`) and can be installed side by side.

## Security

- **Panel for administrators only:** the sidebar panel and all of its commands (device tree, values, passwords, generating and
  deleting pages) are refused for users who are not administrators of Home Assistant.
- **Changeable entities are for every user:** Home Assistant has no permissions per entity. Every user who can log in can change
  a value marked **Changeable** and press an exported action. Only export as changeable what every user may change.
- **No encryption towards the C.M.I.:** the C.M.I. only speaks HTTP, so its user name and password and the Fachmann/Experte
  passwords go over the network unencrypted. Keep the C.M.I. and Home Assistant in a network you trust (e.g. a separate VLAN).
- **Passwords are stored in plain text** in Home Assistant's `.storage` folder, as by every integration, and therefore in its
  backups. Encrypt backups that leave the machine.
- Give Home Assistant a C.M.I. user of its own, so that its access can be changed or revoked without touching other users.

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

The code has three parts: the integration at the top of `custom_components/ta_cmi_pages/` (polling, entities,
config flow), `cmi/` with everything about the C.M.I. itself (HTTP client, page formats, addresses; no Home Assistant
imports) and `panel/` for the sidebar panel (device tree, generating API pages). `tests/test_structure.py` checks which
part may import which.

```bash
# library only, without Home Assistant
python -m pytest tests/test_parser.py tests/test_menu.py

# full suite
uv venv --python 3.14 --managed-python .venv && source .venv/bin/activate
uv pip install -r requirements_dev.txt
python -m pytest
```

The tests run against **synthetic** HTML pages. To also run a read-only smoke test against a real C.M.I.
test instance, copy `test_config.example.json` to `test_config.local.json` (git-ignored) and fill in host,
credentials and page ID; without that file the live test is skipped.

The panel lives in `frontend/` (Lit, TypeScript). The bundle in `custom_components/ta_cmi_pages/panel/frontend/` is checked
in, because an installation has no build step; rebuild it with every change to the sources:

```bash
cd frontend
corepack enable        # pnpm in the version of package.json; Node 25+: npm install -g corepack first
pnpm install --frozen-lockfile
pnpm check             # types
pnpm build             # writes the bundle
```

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
