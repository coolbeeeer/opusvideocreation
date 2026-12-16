"""Review snapshots of a few scenes at scene-local times (dev loop; the film's index.html is restored after).

  python snap.py hook:0.5,2 test:4,9        -> .snaps/dev/hook@0.5.png ... and .snaps/dev/sheet.jpg (vertical tiles)

Writes a temporary index.html holding only the named scenes (at their real film times, so word timings work),
runs `hyperframes snapshot`, renames the frames by scene and time, then runs build.py to restore index.html.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
T = json.loads((HERE / "assets" / "timing.json").read_text())
want = []
for arg in sys.argv[1:]:
    sid, ts = arg.split(":")
    want.append((sid, [float(x) for x in ts.split(",")]))
src = (HERE / "index.html").read_text()
hosts = [m.group(0) for m in re.finditer(r'      <div id="host-([a-z0-9-]+)"[^\n]*</div>', src)]
keep = [h for h in hosts if any(f'id="host-{sid}"' in h for sid, _ in want)]
body = re.sub(r'(      <div id="host-[^\n]*</div>\n)+', "\n".join(keep) + "\n", src, count=1)
body = re.sub(r'      <audio[^\n]*</audio>\n', "", body)
(HERE / "index.html").write_text(body)
times, names = [], []
for sid, ts in want:
    s0, dur = T["scenes"][sid]["start"], T["scenes"][sid]["dur"]
    for t in ts:
        times.append(round(s0 + min(max(t, 0.0), dur - 0.04), 3))
        names.append(f"{sid}@{t:g}")
out = HERE / ".snaps" / "dev"
shutil.rmtree(out, ignore_errors=True)
try:
    r = subprocess.run(["npx", "--yes", "hyperframes@0.9.56", "snapshot", "--at", ",".join(f"{t:g}" for t in times), "--no-end", "-o", str(out)],
                       cwd=HERE, capture_output=True, text=True, timeout=1500)
    if r.returncode:
        print(r.stdout[-2000:], r.stderr[-2000:])
    frames = sorted(out.glob("frame-*.png"), key=lambda p: int(p.name.split("-")[1]))
    for p, n in zip(frames, names):
        p.rename(out / f"{n}.png")
    files = [out / f"{n}.png" for n in names if (out / f"{n}.png").exists()]
    if files:
        cols = min(len(files), 5)
        inputs = sum((["-i", str(p)] for p in files), [])
        n = len(files)
        TW, TH = (360, 640) if T.get("H", 1080) > T.get("W", 1920) else (640, 360)
        filt = "".join(f"[{i}:v]scale={TW}:{TH}[v{i}];" for i in range(n))
        rows = (n + cols - 1) // cols
        pads = n
        while pads < rows * cols:
            filt += f"color=c=0x101020:s={TW}x{TH}:d=1[v{pads}];"
            pads += 1
        if rows * cols == 1:                      # xstack needs two inputs; one frame is its own sheet
            filt = f"[0:v]scale={TW}:{TH}[o]"
        else:
            filt += "".join(f"[v{i}]" for i in range(rows * cols)) + f"xstack=inputs={rows * cols}:layout=" + "|".join(f"{(i % cols) * (TW + 6)}_{(i // cols) * (TH + 6)}" for i in range(rows * cols)) + ":fill=0x101020[o]"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", filt, "-map", "[o]", "-frames:v", "1", str(out / "sheet.jpg")], check=True)
    for n in names:
        print(out / f"{n}.png")
    # console errors from the page, if the CLI reported any
    for line in (r.stdout + r.stderr).splitlines():
        if "error" in line.lower() and "0 error" not in line.lower():
            print("  !", line[:300])
finally:
    subprocess.run([sys.executable, "build.py"], cwd=HERE, capture_output=True)
