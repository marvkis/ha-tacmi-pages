"""Constants for the TA C.M.I. Pages integration."""

from __future__ import annotations

from homeassistant.const import Platform

DOMAIN = "ta_cmi_pages"

CONF_PAGE_ID = "page_id"

# config subentry type: one API page of a C.M.I.
SUBENTRY_TYPE_PAGE = "page"

DEFAULT_SCAN_INTERVAL = 10  # seconds
MIN_SCAN_INTERVAL = 1
MAX_SCAN_INTERVAL = 300

REQUEST_TIMEOUT = 10  # seconds
# how long to wait before asking the C.M.I. again for the form of an object
# whose changerx2 page could not be loaded / parsed
CHANGER_RETRY_INTERVAL = 600  # seconds

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
    Platform.TIME,
]
