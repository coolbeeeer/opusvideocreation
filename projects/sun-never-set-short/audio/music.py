"""Music for "What If the Sun Never Set?": two Openverse recordings, edited. Nothing is synthesised.

Tracks (both found and downloaded through the Openverse audio API; details in rec/CREDITS.md):
  MAIN BED     rec/music_a4.wav  "Endless Twilight" by Free Sound Lab, CC BY 3.0
               https://www.jamendo.com/track/1927505 (Openverse id 06128af5-9689-4990-a236-e609d2a7788e)
               Its steady section from 147.0 s (best 75 s window 147-222 s, std 0.25 LU in rec/SEGMENTS.md):
               film time t plays source 147.0 + t, continuously under the whole film (source 147.0-221.8 s).
  TENSION BED  rec/music_b1.wav  "Tension Drones" by Vospi, CC0 1.0
               https://freesound.org/people/Vospi/sounds/368146 (Openverse id 05cac72c-78c6-4f8d-88c3-bdb86ddc4124)
               The harsh middle (scenes bake, wind and night: from the bake start to the plants start, film
               20.515-33.740 s): film time t plays source 165.0 + (t - 20.515), so 165.0 s is heard on the bake cut
               (its steadiest 20 s window is 165-185 s, std 0.07 LU).

Edits (gain only, on these two recordings; music_cues.log lists each with film and source times):
  1. fade-in       1.0 s raised-cosine fade-in from film 0
  2. dip           about 6 dB down for 0.6 s from the hook's "never" (film 1.25 s) so the Sun's stop reads:
                   80 ms down, held, 80 ms back up, ending at 1.85 s
  3. level match   the integrated loudness (EBU R128, ffmpeg) of the main window and of the tension window is
                   measured, and the tension bed is gained to the main bed's loudness before the crossfades
  4. crossfade     equal-power (cos / sin) main -> tension over 0.8 s centred on the bake start
  5. crossfade     equal-power tension -> main over 1.0 s centred on the plants start; the main bed never stops
                   (it only runs at zero gain), so it comes back exactly where source 147.0 + t would be
  6. fade-out      1.5 s raised-cosine fade-out ending 0.6 s before the film ends; silence after (the end card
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

MAIN, MAIN_AT = "music_a4", 147.0          # film t -> source 147.0 + t
TENS, TENS_AT = "music_b1", 165.0          # film t -> source 165.0 + (t - bake start)
X1, X2 = 0.8, 1.0                          # crossfade lengths, s (centred on the bake start / the plants start)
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
BAKE, PLANTS = s("bake"), s("plants")
T_NEVER = a("hook", "never")
fade_end = FILM - END_GAP
fade_start = fade_end - FADE_OUT

# ---------------------------------------------------------------- the two windows
main_raw, tens_raw = load(MAIN), load(TENS)
xa0, xa1 = BAKE - X1 / 2, BAKE + X1 / 2                   # main -> tension
xb0, xb1 = PLANTS - X2 / 2, PLANTS + X2 / 2               # tension -> main
main = window(main_raw, MAIN_AT, 0.0, FILM)
tens = window(tens_raw, TENS_AT - (BAKE - xa0), xa0, xb1)  # source 165.0 lands on the bake start

# ---------------------------------------------------------------- 3. loudness match (measured on the windows used)
L_main = lufs(main_raw[int(MAIN_AT * SR):int((MAIN_AT + FILM) * SR)])
L_main_mid = lufs(main_raw[int((MAIN_AT + xa0) * SR):int((MAIN_AT + xb1) * SR)])
L_tens = lufs(tens_raw[int((TENS_AT - (BAKE - xa0)) * SR):int((TENS_AT + (xb1 - BAKE)) * SR)])
g_tens = L_main - L_tens
tens *= 10 ** (g_tens / 20)
LOG.append((xa0, f"level match: main window (source {MAIN_AT:.1f}-{MAIN_AT + FILM:.1f} s) {L_main:.2f} LUFS "
                 f"(its part under the tension, source {MAIN_AT + xa0:.2f}-{MAIN_AT + xb1:.2f} s: {L_main_mid:.2f} LUFS); "
                 f"tension window (source {TENS_AT - (BAKE - xa0):.2f}-{TENS_AT + (xb1 - BAKE):.2f} s) {L_tens:.2f} LUFS "
                 f"-> tension gained {g_tens:+.2f} dB"))

# ---------------------------------------------------------------- 4/5. equal-power crossfades
u1 = (t - xa0) / X1
u2 = (t - xb0) / X2
w_t = np.where(t < xa0, 0.0, np.where(t < xa1, np.sin(0.5 * np.pi * np.clip(u1, 0, 1)),
               np.where(t < xb0, 1.0, np.where(t < xb1, np.cos(0.5 * np.pi * np.clip(u2, 0, 1)), 0.0))))
w_m = np.where(t < xa0, 1.0, np.where(t < xa1, np.cos(0.5 * np.pi * np.clip(u1, 0, 1)),
               np.where(t < xb0, 0.0, np.where(t < xb1, np.sin(0.5 * np.pi * np.clip(u2, 0, 1)), 1.0))))
LOG.append((xa0, f"crossfade main -> tension, equal power, {X1:.1f} s centred on the bake start {BAKE:.3f}: film "
                 f"{xa0:.3f}-{xa1:.3f} s (main source {MAIN_AT + xa0:.3f}-{MAIN_AT + xa1:.3f} s; tension source "
                 f"{TENS_AT - X1 / 2:.3f}-{TENS_AT + X1 / 2:.3f} s)"))
LOG.append((xa1, f"tension bed alone: film {xa1:.3f}-{xb0:.3f} s = Tension Drones source {TENS_AT + X1 / 2:.3f}-"
                 f"{TENS_AT + (xb0 - BAKE):.3f} s (main runs on silently underneath)"))
LOG.append((xb0, f"crossfade tension -> main, equal power, {X2:.1f} s centred on the plants start {PLANTS:.3f}: film "
                 f"{xb0:.3f}-{xb1:.3f} s (tension source {TENS_AT + (xb0 - BAKE):.3f}-{TENS_AT + (xb1 - BAKE):.3f} s; "
                 f"main source {MAIN_AT + xb0:.3f}-{MAIN_AT + xb1:.3f} s, in sync with 147.0 + t)"))

# ---------------------------------------------------------------- 1/2/6. fade-in, the dip on "never", the fade-out
g = rc(t / FADE_IN)
LOG.append((0.0, f"main bed starts: Endless Twilight source {MAIN_AT:.1f} s at film 0; {FADE_IN:.1f} s raised-cosine "
                 f"fade-in, film 0.000-{FADE_IN:.3f} s (source {MAIN_AT:.3f}-{MAIN_AT + FADE_IN:.3f} s)"))
d0, d1 = T_NEVER, T_NEVER + DIP_LEN
dip = rc((t - d0) / DIP_RAMP) * (1 - rc((t - (d1 - DIP_RAMP)) / DIP_RAMP))
g = g * 10 ** (DIP_DB * dip / 20)
LOG.append((d0, f"dip {DIP_DB:.0f} dB on 'never': film {d0:.3f}-{d1:.3f} s ({DIP_RAMP * 1000:.0f} ms down, held "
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
    "# film s  edit (music_dry.wav = Endless Twilight by Free Sound Lab, CC BY 3.0 + Tension Drones by Vospi, CC0)\n"
    + "\n".join(f"{tt:7.3f}  {txt}" for tt, txt in sorted(LOG, key=lambda e: e[0])) + "\n")
print(f"wrote {out} ({FILM} s); main {L_main:.2f} LUFS, tension {L_tens:.2f} LUFS -> tension {g_tens:+.2f} dB; "
      f"{len(LOG)} edits logged")
for tt, txt in sorted(LOG, key=lambda e: e[0]):
    print(f"  {tt:7.3f}  {txt}")
