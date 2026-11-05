# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Home Assistant custom integration `ta_cmi_pages` (HACS). It is a port of the "Schema API Page" feature of the
openHAB TA C.M.I. binding: it polls a C.M.I. "API page", parses it into entities
(sensor, binary_sensor, number, select, switch, time) and writes changeable values back.
See `README.md` for user-facing behaviour and the mapping table.

## Terminology

- Use **"pages"** / **"API page"** (a page built in the TA-Designer, polled via `schematic_files/<id>.cgi`).
- Do not use "schema" for this concept. Remaining "schema" hits are intentional: the openHAB original
  (`TACmiSchemaHandler`, "Schema API Page"), the C.M.I. URL `schema.html` Referer, and voluptuous
  `vol.Schema` / `data_schema`.
- Out of scope: CoE and the JSON API (covered by the DeerMaximum integrations). Do not add them.

## Language rules (important)

- **All code comments, docstrings, log messages, commit messages, `README.md` and this file are written
  in English**, regardless of the language used in the chat.
- Chat replies follow the user's language (the user may write German); files in the repo do not.
- Translations live in `custom_components/ta_cmi_pages/translations/` (`en.json` is the source of
  truth, `de.json` is the German translation). Keep both in sync when changing strings.

## Layout

```
custom_components/ta_cmi_pages/
  __init__.py       setup/unload of the config entry
  api.py            HTTP client for the C.M.I. (CmiClient, CmiAuthError, CmiConnectionError)
  coordinator.py    DataUpdateCoordinator: polling, changer cache, optimistic updates
  parser.py         pure HTML parsing (API page + changerx2 form) - NO Home Assistant imports
  commands.py       pure helpers to build values to send - NO Home Assistant imports
  units.py          pure unit normalisation - NO Home Assistant imports
  config_flow.py    config + options flow, reauth
  entity.py         shared base entity
  <platform>.py     binary_sensor, number, select, sensor, switch, time
  const.py          constants
tests/
  test_parser.py        standalone tests of the pure modules (no HA needed)
  test_integration.py   integration tests (pytest-homeassistant-custom-component)
```

## Architecture rules

- Keep `parser.py`, `commands.py` and `units.py` free of Home Assistant imports so they stay testable
  standalone (`tests/test_parser.py` relies on this).
- All network I/O is async and goes through `CmiClient` using Home Assistant's shared aiohttp session.
  Never block the event loop (no `requests`, no `time.sleep`, no sync file I/O).
- Entities never talk to the client directly; they read from `CmiCoordinator.data` and write through
  `CmiCoordinator.async_send_value`.
- Translate client errors at the coordinator boundary: `CmiAuthError` -> `ConfigEntryAuthFailed` /
  reauth, `CmiConnectionError` -> `UpdateFailed` / `HomeAssistantError`.
- Use `entry.runtime_data` (typed via `CmiConfigEntry`, a `CmiRuntime`), not `hass.data[DOMAIN]`.
- Structure: one config entry = one C.M.I. connection (host, user, password). Every API page is a config
  **subentry** of type `page` (`page_id`, `scan_interval`, title = device name) with its own
  `CmiCoordinator` and its own device. One `CmiClient` per entry is shared by all page coordinators; it
  serialises requests with a lock. Entities are added with `config_subentry_id`, unique id
  `<subentry_id>_<object name>`.
- Entry changes (subentry add/remove/reconfigure, credentials) reload the entry through an update
  listener; therefore flows use `async_update_and_abort`, never `async_update_reload_and_abort`.
- License is MIT (`LICENSE`). Do not add third-party code with an incompatible license.

## Coding conventions

- Python 3.14+ (Home Assistant 2026.10.4 requires >= 3.14.2), `from __future__ import annotations`, full type hints, `StrEnum`/`dataclass(slots=True)`
  where it fits. Follow Home Assistant's developer guidelines and the quality scale.
- Format and lint with Ruff (`.ruff.toml`, line length 100): `ruff check . && ruff format .` must be clean.
  CI (`.github/workflows/`): hassfest + HACS validation, Ruff, pytest. Dev requirements: `requirements_dev.txt`.
- Comments explain *why*, not *what*. Do not leave commented-out code.
- Never log credentials (password) or full URLs containing them.
- Only add dependencies to `manifest.json` `requirements` when really needed; currently none.
- Unknown/invalid device data must degrade gracefully (entity read-only or unknown, warning/debug
  log) and must never abort the whole poll.

## Testing

```bash
python -m pytest tests/test_parser.py   # pure modules, no HA required
uv venv --python 3.14 --managed-python .venv && source .venv/bin/activate
uv pip install homeassistant==2026.10.4 pytest-homeassistant-custom-component==0.13.375 pytest-asyncio aioresponses
python -m pytest                        # full suite
```

- Add or update tests with every behaviour change; parser changes need a case in `test_parser.py`.
- Tests use synthetic HTML fixtures; do not commit real credentials, hostnames or IPs from a user's
  C.M.I.
- Run the tests before committing and report failures honestly.

## Manual testing with a real Home Assistant

A parallel directory `../ha-dev/` (not part of this repo) runs Home Assistant 2026.10.4 with this
component symlinked in, plus a fake C.M.I. See `../ha-dev/README.md`. Restart HA after code changes.

## Test configuration

- `test_config.local.json` (git-ignored, **never commit**, never print the password) holds the host,
  credentials and page ID of a real C.M.I. *test* instance. Template: `test_config.example.json`.
- `tests/live_config.py` loads it; if the file is missing the fake C.M.I. defaults of `../ha-dev` are used.
- `tests/test_live.py` only reads (GET page + changer forms) and is skipped without the file. Never write
  values to the device from automated tests.

## README conventions

- English only. Section order: title + badges, intro, Features, Requirements, Installation, Configuration,
  Preparing the API page, Supported objects, Scope, Troubleshooting, Development, License, Disclaimer.
- The AI-assistance disclaimer stays the last section.
- The integration is not in the default HACS/Marketplace catalog yet (manual "custom repository" install
  guide). Once it is listed: add the "Open your Home Assistant instance" badge
  (`my.home-assistant.io/redirect/hacs_repository/?owner=marvkis&repository=ha-tacmi-pages&category=integration`),
  a release badge, and switch the HACS badge from "Custom" to "Default".

## HACS / brand

- `hacs.json` only uses documented keys (`name`, `homeassistant`, ...). `brand/icon.png` (+ `logo.png`) lives in
  the integration folder; it is the TA logo copied from the Home Assistant brands repo (see README).
- Platforms set `PARALLEL_UPDATES` (0 read-only, 1 for platforms that write to the C.M.I.).

## Git / workflow

- Remote: https://github.com/marvkis/ha-tacmi-pages (code owner `@marvkis`).
- Commit identity: `Christian Niessner <marvkis@users.noreply.github.com>` (repo-local git config).
- Every commit made with Claude ends with the trailer
  `Co-Authored-By: Claude <model> <noreply@anthropic.com>`; keep it on all future commits.

- **Never commit or push directly to `main`.** Always work on a separate branch (e.g. `fix/<topic>`,
  `feat/<topic>`) and push that branch only when asked. The user reviews every change before it goes to
  `main`; merging into `main` is done by the user (or only on their explicit request).
- Small, focused commits with imperative English messages (e.g. "Fix duration step for changeable
  fields"). Do not commit or push unless asked; do not open PRs unless asked.
- Do not commit secrets, `.env` files or HA config dumps.
- When changing user-visible behaviour, update `README.md` (English) and both translation files.
- Bump `version` in `manifest.json` for releases only.

## Known open points

- Only read access and a single value change have been verified against a real C.M.I. test instance;
  the rest is based on the Java sources and the fake C.M.I. in `../ha-dev`.
