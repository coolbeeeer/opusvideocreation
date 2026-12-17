"""Per-scene speech margin of a Wondenza film (measured on the mixed stems).

For every scene in assets/timing.json, over the samples where the narration is speaking (the scene's span
intersected with the line start / end times in timing.json "lines"), compare the voice RMS above 150 Hz with the RMS of
sfx + music above 150 Hz (the stems audio/mix.py wrote: assets/vo.wav, sfx.wav, music.wav). Pass: voice >= 6.0 dB over
the beds in every scene. RMS is averaged over samples and channels, as mix.py does (the mono voice plays on both
channels). Run it after mix.py, from the project folder:

  python tools/scene_levels.py [--json out.json]
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(__file__).resolve().parent.parent          # the film's project folder (this file is in its tools/)
A = P / "assets"
SR = 48000
MIN_MARGIN = 6.0
HP = 150.0


def load(name):
    sr, x = wavfile.read(A / name)
    assert sr == SR, (name, sr)
    x = x.astype(np.float64) / 32768.0
    return x[:, None] if x.ndim == 1 else x


T = json.loads((A / "timing.json").read_text())
vo, sx, mu = load("vo.wav"), load("sfx.wav"), load("music.wav")
n = min(len(vo), len(sx), len(mu))
vo, sx, mu = vo[:n], sx[:n], mu[:n]
sos = signal.butter(4, HP, "highpass", fs=SR, output="sos")
hpf = lambda x: signal.sosfiltfilt(sos, x, axis=0)
vo_h, sx_h, mu_h = hpf(vo), hpf(sx), hpf(mu)
bed_h = sx_h + mu_h


def db(x, m):
    return 10 * np.log10(np.mean(np.square(x[m])) + 1e-15)


t = np.arange(n) / SR
speaking = np.zeros(n, bool)
for ln in T["lines"]:
    speaking |= (t >= ln["start"]) & (t < ln["end"])

rows, ok = [], True
print(f"{'scene':8s} {'start':>7s} {'end':>7s} {'speech s':>8s} {'voice':>7s} {'sfx':>7s} {'music':>7s} {'sfx+mus':>7s} "
      f"{'margin':>7s}  (dB RMS above {HP:.0f} Hz)")
for name, sc in T["scenes"].items():
    m = speaking & (t >= sc["start"]) & (t < sc["end"])
    if not m.any():
        print(f"{name:8s} no narration")
        continue
    v, s_, mm, b = db(vo_h, m), db(sx_h, m), db(mu_h, m), db(bed_h, m)
    margin = v - b
    passed = margin >= MIN_MARGIN
    ok &= passed
    rows.append(dict(scene=name, start=sc["start"], end=sc["end"], speech_s=round(m.sum() / SR, 2), voice=round(v, 2),
                     sfx=round(s_, 2), music=round(mm, 2), beds=round(b, 2), margin=round(margin, 2), passed=bool(passed)))
    print(f"{name:8s} {sc['start']:7.3f} {sc['end']:7.3f} {m.sum() / SR:8.2f} {v:7.1f} {s_:7.1f} {mm:7.1f} {b:7.1f} "
          f"{margin:7.1f}  {'ok' if passed else 'FAIL'}")
m = speaking
print(f"{'ALL':8s} {'':7s} {'':7s} {m.sum() / SR:8.2f} {db(vo_h, m):7.1f} {db(sx_h, m):7.1f} {db(mu_h, m):7.1f} "
      f"{db(bed_h, m):7.1f} {db(vo_h, m) - db(bed_h, m):7.1f}")
print("ALL SCENES PASS" if ok else "SOME SCENES FAIL", f"(minimum {min(r['margin'] for r in rows):.2f} dB, "
      f"needed {MIN_MARGIN:.1f})")
if "--json" in sys.argv:
    Path(sys.argv[sys.argv.index("--json") + 1]).write_text(json.dumps(rows, indent=1))
if not ok:
    sys.exit(1)
