"""Compatibility entry point; preserves news and generated outputs."""
import runpy
from radar.config import ROOT
runpy.run_path(str(ROOT/"scripts/prepare_snapshot.py"),run_name="__main__")
