"""Checks the translation files against rules of hassfest, so they fail here and not only in CI."""

from __future__ import annotations

import json
import pathlib
from collections.abc import Iterator

import pytest
from homeassistant.helpers import config_validation as cv

_TRANSLATIONS = (
    pathlib.Path(__file__).resolve().parent.parent
    / "custom_components"
    / "ta_cmi_pages"
    / "translations"
)


def _strings(node: object, path: str = "") -> Iterator[tuple[str, str]]:
    if isinstance(node, dict):
        for key, value in node.items():
            yield from _strings(value, f"{path}.{key}" if path else key)
    elif isinstance(node, str):
        yield path, node


def _load(name: str) -> dict:
    return json.loads((_TRANSLATIONS / name).read_text(encoding="utf-8"))


@pytest.mark.parametrize("name", ["en.json", "de.json"])
def test_strings_pass_hassfest_rules(name: str) -> None:
    """Hassfest rejects anything that looks like an HTML tag (also "<ID>") and outer spaces."""
    for path, value in _strings(_load(name)):
        cv.string_with_no_html(value)
        assert value == value.strip(), f"{name}: leading or trailing space at {path}"


def test_translations_have_the_same_keys() -> None:
    assert {p for p, _ in _strings(_load("de.json"))} == {p for p, _ in _strings(_load("en.json"))}
