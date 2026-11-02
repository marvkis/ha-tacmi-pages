"""Fixtures for the integration tests (need pytest-homeassistant-custom-component)."""

from __future__ import annotations

import pytest


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Allow the tests to load custom_components/ta_cmi_pages."""
    return
