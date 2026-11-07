"""Read-only smoke test against a real C.M.I. test instance.

Skipped unless ``test_config.local.json`` exists (see ``live_config.py``).
Only GET requests that read the page and the form of each changeable object are
sent; no value is written to the device.
"""

from __future__ import annotations

import pytest
import pytest_socket
from aiohttp import ClientSession

from custom_components.ta_cmi_pages.cmi.api import CmiClient
from custom_components.ta_cmi_pages.cmi.parser import FieldType, parse_changer_page, parse_page
from tests import live_config

pytestmark = [
    pytest.mark.skipif(
        not live_config.has_local_config(),
        reason="no test_config.local.json - live C.M.I. test skipped",
    ),
]


@pytest.fixture(autouse=True)
def _allow_test_instance(socket_enabled):
    """Let the Home Assistant test plugin connect to the configured C.M.I. only."""
    host = live_config.load()["host"].partition(":")[0]
    pytest_socket.socket_allow_hosts(["127.0.0.1", host])
    yield
    pytest_socket.socket_allow_hosts(["127.0.0.1"])


async def test_live_page_is_parsable() -> None:
    cfg = live_config.load()
    async with ClientSession() as session:
        client = CmiClient(session, cfg["host"], cfg["username"], cfg["password"])
        entries = parse_page(await client.async_get_page(cfg["page_id"]))
        assert entries, "the test page returned no usable objects"
        for entry in entries:
            if entry.field_type is FieldType.FORM_VALUE and entry.address:
                html = await client.async_get_changer_page(entry.address)
                # a form may legitimately be missing (object then stays read-only)
                parse_changer_page(html, entry.short_name)
