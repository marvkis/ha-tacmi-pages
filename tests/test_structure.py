"""Checks the dependency rules between the parts of the integration (no Home Assistant needed).

- ``cmi/`` imports neither Home Assistant nor anything outside ``cmi/``.
- The integration (top level) imports ``panel/`` only in ``__init__.py``.
- ``panel/`` uses only ``cmi/``, ``const.py`` and ``coordinator.py`` of the rest.
"""

from __future__ import annotations

import ast
import pathlib

import pytest

_PKG_DIR = pathlib.Path(__file__).resolve().parent.parent / "custom_components" / "ta_cmi_pages"
_PACKAGE = "custom_components.ta_cmi_pages"


def _modules(directory: pathlib.Path) -> list[pathlib.Path]:
    return sorted(directory.glob("*.py"))


def _imports(path: pathlib.Path) -> set[str]:
    """Return the absolute names of everything a module imports, also inside functions."""
    package = ".".join((_PACKAGE, *path.parent.relative_to(_PKG_DIR).parts))
    names: set[str] = set()
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Import):
            names.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            if node.level == 0:
                names.add(node.module or "")
                continue
            base = package.split(".")
            base = base[: len(base) - node.level + 1]
            module = ".".join([*base, node.module] if node.module else base)
            if node.module:
                names.add(module)
            else:
                names.update(f"{module}.{alias.name}" for alias in node.names)
    return names


def _internal(names: set[str]) -> set[str]:
    """Return the imported modules of this integration, relative to its package."""
    return {name.removeprefix(f"{_PACKAGE}.") for name in names if name.startswith(f"{_PACKAGE}.")}


@pytest.mark.parametrize("path", _modules(_PKG_DIR / "cmi"), ids=lambda path: path.name)
def test_cmi_is_standalone(path: pathlib.Path) -> None:
    """The library stays free of Home Assistant and of the rest of the integration."""
    names = _imports(path)
    assert not {name for name in names if name.split(".")[0] == "homeassistant"}
    assert all(name.startswith("cmi") for name in _internal(names))


@pytest.mark.parametrize("path", _modules(_PKG_DIR), ids=lambda path: path.name)
def test_integration_uses_panel_only_in_setup(path: pathlib.Path) -> None:
    """Only the setup knows the panel; polling and entities work without it."""
    if path.name == "__init__.py":
        return
    assert not {name for name in _internal(_imports(path)) if name.startswith("panel")}


@pytest.mark.parametrize("path", _modules(_PKG_DIR / "panel"), ids=lambda path: path.name)
def test_panel_dependencies(path: pathlib.Path) -> None:
    """The panel builds on the library and needs only constants and the client of the entry."""
    for name in _internal(_imports(path)):
        assert name.split(".")[0] in {"cmi", "panel", "const", "coordinator"}, name


def test_rules_see_the_imports() -> None:
    """Guard against a test that passes because it finds nothing."""
    assert "cmi.parser" in _internal(_imports(_PKG_DIR / "cmi" / "commands.py"))
    assert "cmi.api" in _internal(_imports(_PKG_DIR / "panel" / "catalog.py"))
    assert "panel.registration" in _internal(_imports(_PKG_DIR / "__init__.py"))
