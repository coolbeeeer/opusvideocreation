"""Independent check of the four Wondenza rules on the finished MP4 (does not trust finish.py's own report).

  python review/verify_rules.py renders/two-hearts-final.mp4 renders/two-hearts-clean.mp4
Writes the findings to stdout (saved as review/verify-rules-final.txt).
"""
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent.parent
PACK = HERE.parent.parent / "tools" / "wondenza-audio"
sys.path.insert(0, str(PACK))
import config as C  # noqa: E402

FINAL, CLEAN = Path(sys.argv[1]), Path(sys.argv[2])
REP = json.loads(Path(str(FINAL) + ".report.json").read_text())
ET = REP["endcard_times"]
W, H = 1080, 1920
ok_all = True


def say(ok, msg):
    global ok_all
    ok_all &= bool(ok)
    print(("PASS " if ok else "FAIL ") + msg)


def frame(video, t=None, n=None):
    """One RGB frame as an array, by time (accurate seek) or by frame index."""
    vf = f"select=eq(n\\,{n})" if n is not None else "null"
    cmd = ["ffmpeg", "-v", "error"] + (["-ss", f"{t:.3f}"] if t is not None else []) + ["-i", str(video), "-vf", vf, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.int16)


def probe(video):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate,channels,sample_rate",
                        "-of", "json", str(video)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


# ------------------------------------------------------------------ format and length
p = probe(FINAL)
v = next(s for s in p["streams"] if s["codec_type"] == "video"); a = next(s for s in p["streams"] if s["codec_type"] == "audio")
dur = float(p["format"]["duration"])
print(f"file {FINAL.name}: {v['width']}x{v['height']} {v['r_frame_rate']} fps, audio {a['sample_rate']} Hz x{a['channels']}, {dur:.2f} s")
say(v["width"] == 1080 and v["height"] == 1920 and v["r_frame_rate"] == "30/1", "1080x1920 at 30 fps (the film's own rate kept)")
say(50 <= dur <= 110, f"length {dur:.2f} s is inside the user's 50 s - 1:50 range")
say(dur <= 90, f"length {dur:.2f} s is under the 90 s reviewer cap")

# ------------------------------------------------------------------ rule 1: the title from frame 0, fading out at ~3.5-4 s
TB = (slice(830, 1185), slice(100, 892))                       # the title's box (checker: x 108-884, y 843-1172)
white = lambda img: int(((img[TB] > 238).all(axis=2)).sum())
navy = lambda img: int((np.abs(img[TB] - np.array([20, 32, 77])).sum(axis=2) < 40).sum())
f0 = frame(FINAL, n=0)
w0, n0 = white(f0), navy(f0)
print(f"title box at frame 0: {w0} white-outline px, {n0} navy-fill px")
say(w0 > 40000 and n0 > 25000, "rule 1: the title is in frame 0 (thick white outline and navy fill in the middle third)")
rows = np.where(((f0[:, 100:892] > 238).all(axis=2)).sum(axis=1) > 60)[0]
rows = rows[(rows > 640) & (rows < 1280)]
cols = np.where(((f0[830:1185] > 238).all(axis=2)).sum(axis=0) > 3)[0]
print(f"white-outline extent at frame 0: y {rows.min()}-{rows.max()}, x {cols.min()}-{cols.max()} (middle third is y 640-1280; Shorts box x 48-888)")
say(640 <= rows.min() and rows.max() <= 1280, "rule 1: the title sits in the middle third of the screen")
say(cols.min() >= 48 and cols.max() <= 888, "rule 1: the title is inside the YouTube Shorts safe box (x 48-888)")
# three lines: the white outline (pure white is rare in this night scene) clusters into one band of rows per line
M = (f0 > 238).all(axis=2)
cnt = M[640:1280, 60:960].sum(axis=1) > 30
runs = np.diff(np.concatenate([[0], cnt.astype(int), [0]]))
bands = [(int(s_) + 640, int(e_) + 640) for s_, e_ in zip(np.where(runs == 1)[0], np.where(runs == -1)[0]) if e_ - s_ > 40]
centres = []
for s_, e_ in bands:
    xs = np.where(M[s_:e_, :].sum(axis=0) > 2)[0]
    centres.append(round((int(xs.min()) + int(xs.max())) / 2))
print("title line bands (white outline rows):", bands, "centres x:", centres)
say(len(bands) == 3 and max(centres) - min(centres) <= 12, "rule 1: three lines, centred on one axis")
# the fade: estimate the title's opacity from the brightness of its outline pixels (mask from frame 0), with the
# scene behind it measured once the title has gone (4.3 s); opacity = (now - behind) / (frame 0 - behind)
lum = lambda img: img[..., :3].mean(axis=2)
L0, LB = lum(f0)[M].mean(), lum(frame(FINAL, 4.3))[M].mean()
fade = []
for t in [0.0, 1.0, 2.0, 3.0, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9, 3.95, 4.0]:
    fade.append((t, round(float((lum(frame(FINAL, t))[M].mean() - LB) / (L0 - LB)), 2)))
print("estimated title opacity over time:", fade)
F = dict(fade)
say(min(F[t] for t in (0.0, 1.0, 2.0, 3.0, 3.4, 3.5)) > 0.9 and 0.15 < F[3.7] < 0.85 and F[3.95] < 0.1 and F[4.0] < 0.1,
    "rule 1: the title holds to 3.5 s, fades, and is gone by ~3.95 s")

# ------------------------------------------------------------------ rule 2: our audio
clips = json.loads((HERE / "assets" / "voice" / "clips.json").read_text())
vt = json.loads((HERE / "assets" / "vo_timing.json").read_text())
speeds = sorted({c.get("speed") for c in clips})
print(f"voice: {len(clips)} clips, speeds {speeds}, vo_timing source {vt.get('source')}, voice id {vt.get('voice')}")
say(vt.get("source") == "fish" and vt.get("voice") == C.FISH_MODEL_ID == "1d866ca2766944489ae05da868809c15" and speeds == [0.85],
    "rule 2: Fish voice model 1d866ca2766944489ae05da868809c15 at speed 0.85 for every clip")
say(C.FISH_ENGINE == "s2.1-pro-free", f"rule 2: engine in the pack config is {C.FISH_ENGINE} (the free engine; voice.py refuses s2.1-pro)")
say(abs(REP["bed_offset_db"] - 8.4) <= 0.3, f"rule 2: music + sfx bed {REP['bed_offset_db']} dB under the voice while speaking (target 8.4)")
r = subprocess.run(["ffmpeg", "-nostats", "-i", str(FINAL), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); TP = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
print(f"loudness measured here (ffmpeg ebur128): {I:.2f} LUFS integrated, true peak {TP:.2f} dBFS")
say(abs(I - (-14.0)) <= 0.5 and TP <= C.MASTER_PEAK_DBFS, "rule 2: master at -14 LUFS (+-0.5) with true peak <= -1.5 dBFS")

# ------------------------------------------------------------------ rule 3: the eye watermark, film only
WB = (slice(C.WATERMARK_Y, C.WATERMARK_Y + C.WATERMARK_WIDTH), slice(C.WATERMARK_X, min(W, C.WATERMARK_X + C.WATERMARK_WIDTH)))
OUT = (slice(600, 1300), slice(100, 800))
rows_wm = []
for t in [2.0, 12.0, 30.0, 45.0, 60.0, 72.0, 74.4]:
    fa, fb = frame(FINAL, t), frame(CLEAN, t)
    d_in, d_out = float(np.abs(fa[WB] - fb[WB]).mean()), float(np.abs(fa[OUT] - fb[OUT]).mean())
    rows_wm.append((t, round(d_in, 2), round(d_out, 2)))
print("film frames, mean |final - clean| inside the watermark box vs elsewhere:", rows_wm)
say(all(di > 3 * max(do, 0.3) for _, di, do in rows_wm), "rule 3: the watermark is present through the film (top-right box differs from the clean cut)")
# its opacity: final = film * (1 - a) + eye * a over the eye's pixels -> fit a against the keyed, scaled icon
eye = subprocess.run(["ffmpeg", "-v", "error", "-i", str(C.EYE_ICON), "-vf", f"scale={C.WATERMARK_WIDTH}:-1,colorkey={C.WATERMARK_COLORKEY},format=rgba",
                      "-f", "rawvideo", "-pix_fmt", "rgba", "-"], capture_output=True, check=True).stdout
eh = len(eye) // (C.WATERMARK_WIDTH * 4)
eye = np.frombuffer(eye, np.uint8).reshape(eh, C.WATERMARK_WIDTH, 4).astype(float)
ws = min(eh, H - C.WATERMARK_Y), min(C.WATERMARK_WIDTH, W - C.WATERMARK_X)
alph = []
for t in [12.0, 45.0, 72.0]:
    fa, fb = frame(FINAL, t).astype(float), frame(CLEAN, t).astype(float)
    A = fa[C.WATERMARK_Y:C.WATERMARK_Y + ws[0], C.WATERMARK_X:C.WATERMARK_X + ws[1]]
    B = fb[C.WATERMARK_Y:C.WATERMARK_Y + ws[0], C.WATERMARK_X:C.WATERMARK_X + ws[1]]
    E = eye[: ws[0], : ws[1]]
    m = (E[..., 3] > 250) & (np.abs(E[..., :3] - B).sum(axis=2) > 120)
    num = ((A - B) * (E[..., :3] - B)).sum(); den = ((E[..., :3] - B) ** 2)[m].sum()
    num = ((A - B)[m] * (E[..., :3] - B)[m]).sum()
    alph.append(round(num / den, 3))
print("fitted watermark opacity at 12 s, 45 s, 72 s:", alph)
say(all(abs(x - 0.25) < 0.05 for x in alph), "rule 3: the watermark is at ~25 % opacity")
cardf = []
for tc in [ET["xfade_end"] + 0.1, ET["xfade_end"] + 0.6, ET["total"] - 0.15]:
    fa = frame(FINAL, tc); fc = frame(C.ENDCARD_VIDEO, tc - ET["xfade_start"])
    cardf.append((round(tc, 2), round(float(np.abs(fa[WB] - fc[WB]).mean()), 2), round(float(np.abs(fa - fc).mean()), 2)))
print("card frames, mean |final - end card| in the watermark box / whole frame:", cardf)
say(all(dw < 2.5 for _, dw, _ in cardf), "rule 3: no watermark on the end card (the corner matches the bundled card)")

# ------------------------------------------------------------------ rule 4: the end card pattern
print("end-card times from the report:", ET)
say(abs(ET["xfade_start"] - ET["hold_start"] - 0.5) < 1e-3 and abs(ET["xfade_end"] - ET["xfade_start"] - 1.5) < 1e-3 and abs(ET["like_at"] - ET["xfade_end"] - 0.2) < 1e-3,
    "rule 4: 0.5 s hold, 1.5 s crossfade, 'Like and subscribe' 0.2 s after the card is fully in")
# stillness: every frame from the last word's aligned end (where the scene freezes) to the crossfade start
import math  # noqa: E402
fps = 30
n_freeze = math.ceil(json.loads((HERE / "assets" / "timing.json").read_text())["vo_end"] * fps)
n_hold, n_x = math.ceil(ET["hold_start"] * fps), math.ceil(ET["xfade_start"] * fps)
fk = lambda k: frame(FINAL, (k - 0.5) / fps)                   # an accurate seek half a frame early lands on frame k
ref = fk(n_hold)
dif = [round(float(np.abs(fk(k) - ref).mean()), 3) for k in range(n_freeze, n_x)]
moving = round(float(np.abs(fk(n_freeze - 60) - fk(n_freeze - 57)).mean()), 3)
nxt = round(float(np.abs(fk(n_x + 3) - ref).mean()), 3)
print(f"frames {n_freeze}-{n_x - 1} ({n_freeze / fps:.3f}-{(n_x - 1) / fps:.3f} s): max change vs frame {n_hold} = {max(dif)} "
      f"(two seconds earlier, 0.1 s apart: {moving}; 0.1 s into the crossfade: {nxt})")
say(max(dif) < 0.3 and n_x - n_hold >= 15, f"rule 4: the picture holds still from the last word through the 0.5 s hold ({n_x - n_hold} frames)")
# speech has really stopped before the hold: voice stem energy after the anchor
with wave.open(str(HERE / "work" / "voice_stem.wav")) as wv:
    sr = wv.getframerate(); x = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(float) / 32768
    x = x.reshape(-1, wv.getnchannels()).mean(axis=1)
seg = x[int(ET["hold_start"] * sr): int(ET["xfade_start"] * sr)]
lvl = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12)
print(f"voice stem RMS inside the hold: {lvl:.1f} dBFS")
say(lvl < -50, "rule 4: the voice is silent during the hold (the anchor is after the last word's acoustic end)")
# the crossfade: halfway through, the frame is a blend of the last film frame and the card
tm = (ET["xfade_start"] + ET["xfade_end"]) / 2
fm, flast, fcard = frame(FINAL, tm).astype(float), frame(FINAL, ET["hold_start"] + 0.1).astype(float), frame(C.ENDCARD_VIDEO, tm - ET["xfade_start"]).astype(float)
k = float(((fm - fcard) * (flast - fcard)).sum() / ((flast - fcard) ** 2).sum())
print(f"mid-crossfade ({tm:.2f} s): the frame is {k:.2f} film + {1 - k:.2f} card")
say(0.35 < k < 0.65, "rule 4: a real crossfade into the card (about half-way at its midpoint)")
# 'Like and subscribe' lands at like_at: cross-correlate the final audio with the locked clip
with wave.open(str(C.LIKE_SUBSCRIBE)) as wv:
    lsr = wv.getframerate(); ls = np.frombuffer(wv.readframes(wv.getnframes()), np.int16).astype(float)
    ls = ls.reshape(-1, wv.getnchannels()).mean(axis=1)
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{ET['xfade_end'] - 0.6:.3f}", "-i", str(FINAL), "-t", "2.2", "-ac", "1", "-ar", str(lsr), "-f", "s16le", "-"], capture_output=True, check=True).stdout
fa = np.frombuffer(raw, np.int16).astype(float)
from scipy import signal as sg  # noqa: E402
cc = sg.correlate(fa, ls, mode="valid", method="fft")
norm = np.sqrt(sg.correlate(fa ** 2, np.ones(len(ls)), mode="valid", method="fft") * (ls ** 2).sum()) + 1e-9
lag = int(np.argmax(cc / norm)); onset = ET["xfade_end"] - 0.6 + lag / lsr
print(f"'Like and subscribe' found at {onset:.3f} s (expected {ET['like_at']:.3f}), match {float((cc / norm)[lag]):.2f}")
say(abs(onset - ET["like_at"]) < 0.03 and float((cc / norm)[lag]) > 0.6, "rule 4: the locked 'Like and subscribe' clip plays 0.2 s after the card is fully visible")
say(abs(dur - ET["total"]) < 0.05, f"rule 4: the film ends with the 3.0 s card (file {dur:.2f} s = xfade start + 3.0 s)")

print("\nALL RULES PASS" if ok_all else "\nSOME CHECKS FAILED")
