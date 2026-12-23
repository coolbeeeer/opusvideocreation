"""Render the cover (1080x1920) from cover/cover-scene.html.

The cover is a still built with the film's own kits: it swaps cover-scene.html in for compositions/rogue.html,
snapshots that scene with snap.py, writes renders/rogue-cover.jpg, and always puts the real rogue scene back.

  python cover/make_cover.py
"""
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
scene = ROOT / "compositions" / "rogue.html"
backup = HERE / ".rogue.backup.html"
shutil.copy(scene, backup)
try:
    shutil.copy(HERE / "cover-scene.html", scene)
    subprocess.run([sys.executable, "build.py"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run([sys.executable, "snap.py", "rogue:2"], cwd=ROOT, check=True)
    png = ROOT / ".snaps" / "dev" / "rogue@2.png"
    out = ROOT / "renders" / "rogue-cover.jpg"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(png), "-q:v", "2", str(out)], check=True)
    print("wrote", out)
finally:
    shutil.copy(backup, scene)
    backup.unlink()
    subprocess.run([sys.executable, "build.py"], cwd=ROOT, check=True, capture_output=True)
    print("restored compositions/rogue.html")
