"""Music for "What If the World Had No Oceans?": two Openverse recordings, edited. Nothing is synthesised.

Tracks (both found and downloaded through the Openverse audio API; details in rec/CREDITS.md):
  MAIN BED     rec/music_a4.wav  "Plathe (Beatless Ambient Mix)" by POA, CC BY 3.0
               https://www.jamendo.com/track/596719 (Openverse id 2aaad52a-b164-4331-8f5c-c98ec62e131a)
               Its steady section from 2.0 s (best 75 s window 2-77 s, std 0.82 LU in rec/SEGMENTS.md):
               film time t plays source 2.0 + t, continuously under the whole film (source 2.0-79.9 s).
  TENSION BED  rec/music_b1.wav  "Z Asmut - flashbacks" by Z Asmut, CC BY 3.0
               https://www.jamendo.com/track/1192228 (Openverse id e97cf314-dd46-4ac3-a33b-1940484ee329)
               The dry middle (heat + desert + myth + cities, film 28.930-63.840 s):
               the segment plays source 54.0 + (t - segment start), so 54.0 s is heard on the cut
               (its steadiest 20 s window is 54-74 s, std 1.03 dB).

Edits (gain only, on these two recordings; music_cues.log lists each with film and source times):
  1. fade-in       1.0 s raised-cosine fade-in from film 0
  2. dip           about 6 dB down for 0.6 s from the cover's "desert" (film 11.69 s) so the planet turning
                   into a desert reads: 80 ms down, held, 80 ms back up, ending at 12.29 s
  3. level match   the integrated loudness (EBU R128, ffmpeg) of the main window and of the tension window is
                   measured, and the tension bed is gained to the main bed's loudness before the crossfades
  4. crossfades    equal-power (cos / sin) main -> tension over 0.8 s centred on the tension segment's start,
                   tension -> main over 1.0 s centred on the segment's end; the main bed never stops
                   (it only runs at zero gain), so it comes back exactly where source 2.0 + t would be
  5. fade-out      1.5 s raised-cosine fade-out ending 0.6 s before the film ends; silence after (the end card
                   brings its own audio)
No EQ, no time-stretch, no other processing. Writes ../assets/music_dry.wav (stereo, peak -1 dBFS, not ducked;
mix.py levels and ducks it) and music_cues.log.
"""
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile

from cues import FILM, a, s

HERE = Path(__file__).resolve().parent
SR = 48000
N = int(round(FILM * SR))
LOG = []

MAIN, MAIN_AT = "music_a4", 2.0          # film t -> source 2.0 + t
TENS, TENS_AT = "music_b1", 54.0          # each tension segment t -> source 54.0 + (t - segment start)
SEGS = [(s("heat"), s("dryearth"))]        # (28.930, 63.840): the dry middle
X1, X2 = 0.8, 1.0                          # crossfade lengths, s (centred on each segment's start / end)
FADE_IN, DIP_DB, DIP_LEN, DIP_RAMP = 1.0, -6.0, 0.6, 0.08
FADE_OUT, END_GAP = 1.5, 0.6


def load(name):
    sr, x = wavfile.read(HERE / "rec" / f"{name}.wav")
    assert sr == SR, name
    x = x.astype(np.float64) / 32768.0
    return x if x.ndim == 2 else np.stack([x, x], 1)


def window(x, src0, t0, t1):
    """film t0..t1 of a track whose film time t plays source src0 + (t - t0); zeros outside"""
    out = np.zeros((N, 2))
    i0, i1 = int(round(t0 * SR)), int(round(t1 * SR))
    j0 = int(round(src0 * SR))
    assert j0 >= 0 and j0 + (i1 - i0) <= len(x), (src0, t0, t1)
    out[i0:i1] = x[j0:j0 + (i1 - i0)]
    return out


def lufs(x):
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        wavfile.write(f.name, SR, np.clip(x, -1, 1).astype(np.float32))
        r = subprocess.run(["ffmpeg", "-nostats", "-i", f.name, "-af", "ebur128", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])


def rc(u):
    """raised cosine 0 -> 1"""
    u = np.clip(u, 0, 1)
    return 0.5 - 0.5 * np.cos(np.pi * u)


t = np.arange(N) / SR
T_DESERT = a("cover", "desert")
fade_end = FILM - END_GAP
fade_start = fade_end - FADE_OUT

# ---------------------------------------------------------------- the windows
main_raw, tens_raw = load(MAIN), load(TENS)
main = window(main_raw, MAIN_AT, 0.0, FILM)
tens = np.zeros((N, 2))
for (a0, a1) in SEGS:
    tens += window(tens_raw, TENS_AT, a0, a1)   # source 54.0 lands on each segment's start

# ---------------------------------------------------------------- 3. loudness match (measured on the windows used)
L_main = lufs(main_raw[int(MAIN_AT * SR):int((MAIN_AT + FILM) * SR)])
L_tens = lufs(tens_raw[int(TENS_AT * SR):int((TENS_AT + max(b - a for a, b in SEGS)) * SR)])
g_tens = L_main - L_tens
tens *= 10 ** (g_tens / 20)
LOG.append((0.0, f"level match: main window (source {MAIN_AT:.1f}-{MAIN_AT + FILM:.1f} s) {L_main:.2f} LUFS; "
                 f"tension window (source {TENS_AT:.1f}-{TENS_AT + max(b - a for a, b in SEGS):.1f} s) {L_tens:.2f} LUFS "
                 f"-> tension gained {g_tens:+.2f} dB"))

# ---------------------------------------------------------------- 4. equal-power crossfades (one pair per tension segment)
w_t = np.zeros(N)
for (a0, a1) in SEGS:
    xa0, xa1 = a0 - X1 / 2, a0 + X1 / 2
    xb0, xb1 = a1 - X2 / 2, a1 + X2 / 2
    u1 = (t - xa0) / X1
    u2 = (t - xb0) / X2
    w_t = np.where(t < xa0, w_t, np.where(t < xa1, np.sin(0.5 * np.pi * np.clip(u1, 0, 1)),
                   np.where(t < xb0, 1.0, np.where(t < xb1, np.cos(0.5 * np.pi * np.clip(u2, 0, 1)), w_t))))
    LOG.append((xa0, f"crossfade main -> tension, equal power, {X1:.1f} s centred on {a0:.3f}: film "
                     f"{xa0:.3f}-{xa1:.3f} s (tension source {TENS_AT - X1 / 2:.3f}-{TENS_AT + X1 / 2:.3f} s)"))
    LOG.append((xb0, f"crossfade tension -> main, equal power, {X2:.1f} s centred on {a1:.3f}: film "
                     f"{xb0:.3f}-{xb1:.3f} s (main source {MAIN_AT + xb0:.3f}-{MAIN_AT + xb1:.3f} s, in sync with 2.0 + t)"))
w_m = np.sqrt(np.clip(1.0 - w_t ** 2, 0, 1))

# ---------------------------------------------------------------- 1/2/5. fade-in, the dip on "desert", the fade-out
g = rc(t / FADE_IN)
LOG.append((0.0, f"main bed starts: Plathe (Beatless Ambient Mix) source {MAIN_AT:.1f} s at film 0; {FADE_IN:.1f} s raised-cosine "
                 f"fade-in, film 0.000-{FADE_IN:.3f} s (source {MAIN_AT:.3f}-{MAIN_AT + FADE_IN:.3f} s)"))
d0, d1 = T_DESERT, T_DESERT + DIP_LEN
dip = rc((t - d0) / DIP_RAMP) * (1 - rc((t - (d1 - DIP_RAMP)) / DIP_RAMP))
g = g * 10 ** (DIP_DB * dip / 20)
LOG.append((d0, f"dip {DIP_DB:.0f} dB on 'desert': film {d0:.3f}-{d1:.3f} s ({DIP_RAMP * 1000:.0f} ms down, held "
                f"{d0 + DIP_RAMP:.3f}-{d1 - DIP_RAMP:.3f} s, {DIP_RAMP * 1000:.0f} ms up; main source "
                f"{MAIN_AT + d0:.3f}-{MAIN_AT + d1:.3f} s)"))
g = g * (1 - rc((t - fade_start) / FADE_OUT))
LOG.append((fade_start, f"fade-out {FADE_OUT:.1f} s raised-cosine: film {fade_start:.3f}-{fade_end:.3f} s (main source "
                        f"{MAIN_AT + fade_start:.3f}-{MAIN_AT + fade_end:.3f} s); silent {fade_end:.3f}-{FILM:.3f} s "
                        f"for the end card"))

mix = (main * w_m[:, None] + tens * w_t[:, None]) * g[:, None]

# ---------------------------------------------------------------- write
out = HERE.parent / "assets" / "music_dry.wav"
y = mix / (np.max(np.abs(mix)) + 1e-12) * 10 ** (-1.0 / 20)
wavfile.write(out, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
(HERE / "music_cues.log").write_text(
    "# film s  edit (music_dry.wav = Plathe (Beatless Ambient Mix) by POA, CC BY 3.0 + Z Asmut - flashbacks by Z Asmut, CC BY 3.0)\n"
    + "\n".join(f"{tt:7.3f}  {txt}" for tt, txt in sorted(LOG, key=lambda e: e[0])) + "\n")
print(f"wrote {out} ({FILM} s); main {L_main:.2f} LUFS, tension {L_tens:.2f} LUFS -> tension {g_tens:+.2f} dB; "
      f"{len(LOG)} edits logged")
for tt, txt in sorted(LOG, key=lambda e: e[0]):
    print(f"  {tt:7.3f}  {txt}")
