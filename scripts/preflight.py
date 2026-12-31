#!/usr/bin/env python3
"""Run the packaged ShipSkeptic preflight from its canonical location."""

from pathlib import Path
import runpy


SCRIPT = (
    Path(__file__).resolve().parents[1]
    / "skills"
    / "shipskeptic"
    / "scripts"
    / "preflight.py"
)

runpy.run_path(str(SCRIPT), run_name="__main__")
