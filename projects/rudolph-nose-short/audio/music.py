"""Music for "Rudolph's Nose Really Does Glow": two Openverse recordings, edited. Nothing is synthesised.

Tracks (found and downloaded through the Openverse audio API; details in rec/CREDITS.md):
  MAIN BED     rec/music_a.wav  "Plathe (Beatless Ambient Mix)" by POA, CC BY 3.0
               https://www.jamendo.com/track/596719 (Openverse id 2aaad52a-b164-4331-8f5c-c98ec62e131a)
               Its steadiest section from 2.0 s (best 75 s window 2-77 s, std 0.82 LU in rec/SEGMENTS.md):
               film time t plays source 2.0 + t, continuously under the whole film (source 2.0-55.9 s).
               Beatless and dreamy, no vocals (VAD 0 s), L/R 0.88: a quiet wintry night that stays out of the
               voice's way. It carries the hook, treadmill, vessels, air, steam and landing; it fades out
               under the colder track for the thermal reveal and the ultraviolet twist.
  COLD BED     rec/music_b.wav  "Prélude" by Ehma, CC BY 3.0
               https://www.jamendo.com/track/1687390 (Openverse id 94fd1ed1-b1a8-4f0d-b170-5fed84038d07)
               Sparse piano and strings, neoclassical/newage, no vocals (VAD 0 s), narrow bandwidth
               (8.7 kHz): colder and barer than the main bed. Its best 20 s window is source 16-36 s
               (mean -23.5 LUFS, std 0.39 LU): the thermal stretch plays source 16.0-21.5 s, the twist
               stretch source 22.0-29.4 s, each crossfaded 1.0 s in and out. Level-matched to the main
               bed's window and then 2 dB under it: the piano's midrange is hotter above 150 Hz, and
               level-matched it left the thermal scene at the 6.0 dB voice-margin floor.

Edits (gain only, on these two recordings; music_cues.log lists each with film and source times):
  1. fade-in       1.0 s raised-cosine fade-in from film 0
  2. dip           about 6 dB down for 0.6 s from the steam scene's "never" (film 32.84 s) so the line reads:
                   80 ms down, held, 80 ms back up, ending at 33.44 s
  3. dip           about 3 dB down for 0.6 s from the twist's "twist" (film 38.66 s), so the deep swell and the
                   boom own the flip: 80 ms down, held, 80 ms back up, ending at 39.26 s (applied to the cold
                   bed, which is playing then; the main bed is faded out under it)
  4. crossfades    1.0 s raised-cosine crossfades between the main bed and the cold bed at the thermal cut
                   (11.74 s) and back (17.22 s), and at the twist cut (37.32 s) and back (44.685 s)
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

MAIN, MAIN_AT = "music_a", 2.0            # film t -> source 2.0 + t
COLD, COLD_THERMAL_AT, COLD_TWIST_AT = "music_b", 16.0, 22.0   # cold bed windows inside its best 20 s (16-36 s)
COLD_XFADE = 1.0                         # raised-cosine crossfade at each end of the cold stretches
COLD_GAIN_DB = -2.0                      # the cold bed sits 2 dB under the main bed's level: its piano midrange
                                         # is hotter above 150 Hz, and level-matched it left the thermal scene
                                         # at the 6.0 dB voice-margin floor
FADE_IN, DIP1_DB, DIP1_LEN, DIP_RAMP = 1.0, -6.0, 0.6, 0.08
DIP2_DB, DIP2_LEN = -3.0, 0.6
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
T_NEVER = a("steam", "never")
T_TWIST = a("twist", "twist")
T_THERMAL, T_VESSELS = s("thermal"), s("vessels")
T_TWIST_SC, T_LANDING = s("twist"), s("landing")
fade_end = FILM - END_GAP
fade_start = fade_end - FADE_OUT

# ---------------------------------------------------------------- the one window
main_raw = load(MAIN)
main = window(main_raw, MAIN_AT, 0.0, FILM)
L_main = lufs(main_raw[int(MAIN_AT * SR):int((MAIN_AT + FILM) * SR)])
LOG.append((0.0, f"main bed: Plathe (Beatless Ambient Mix) by POA, CC BY 3.0; film t plays source "
                 f"{MAIN_AT:.1f} + t (source {MAIN_AT:.1f}-{MAIN_AT + FILM:.1f} s, {L_main:.2f} LUFS); "
                 f"best 75 s window 2-77 s, std 0.82 LU"))

# ---------------------------------------------------------------- 1/2/3/4. fade-in, the dips, the fade-out
g = rc(t / FADE_IN)
LOG.append((0.0, f"main bed starts: Plathe source {MAIN_AT:.1f} s at film 0; {FADE_IN:.1f} s raised-cosine "
                 f"fade-in, film 0.000-{FADE_IN:.3f} s (source {MAIN_AT:.3f}-{MAIN_AT + FADE_IN:.3f} s)"))
d0, d1 = T_NEVER, T_NEVER + DIP1_LEN
dip = rc((t - d0) / DIP_RAMP) * (1 - rc((t - (d1 - DIP_RAMP)) / DIP_RAMP))
g = g * 10 ** (DIP1_DB * dip / 20)
LOG.append((d0, f"dip {DIP1_DB:.0f} dB on 'never': film {d0:.3f}-{d1:.3f} s ({DIP_RAMP * 1000:.0f} ms down, held "
                f"{d0 + DIP_RAMP:.3f}-{d1 - DIP_RAMP:.3f} s, {DIP_RAMP * 1000:.0f} ms up; main source "
                f"{MAIN_AT + d0:.3f}-{MAIN_AT + d1:.3f} s)"))
e0, e1 = T_TWIST, T_TWIST + DIP2_LEN
dip2 = rc((t - e0) / DIP_RAMP) * (1 - rc((t - (e1 - DIP_RAMP)) / DIP_RAMP))
g = g * 10 ** (DIP2_DB * dip2 / 20)
LOG.append((e0, f"dip {DIP2_DB:.0f} dB on 'twist': film {e0:.3f}-{e1:.3f} s ({DIP_RAMP * 1000:.0f} ms down, held "
                f"{e0 + DIP_RAMP:.3f}-{e1 - DIP_RAMP:.3f} s, {DIP_RAMP * 1000:.0f} ms up; applied to the cold bed, "
                f"which is playing then: cold source {COLD_TWIST_AT + (e0 - T_TWIST_SC):.3f}-"
                f"{COLD_TWIST_AT + (e1 - T_TWIST_SC):.3f} s)"))
# ---------------------------------------------------------------- the cold bed: thermal + twist stretches
cold_raw = load(COLD)
cold = window(cold_raw, COLD_THERMAL_AT, T_THERMAL, T_VESSELS) \
    + window(cold_raw, COLD_TWIST_AT, T_TWIST_SC, T_LANDING)
L_cold = lufs(cold_raw[int(COLD_THERMAL_AT * SR):int((COLD_THERMAL_AT + 20.0) * SR)])
cold = cold * 10 ** ((L_main - L_cold + COLD_GAIN_DB) / 20)   # level-match to the main bed's window, then the
                                                            # -2 dB cold offset (see COLD_GAIN_DB)
LOG.append((T_THERMAL, f"cold bed: Prélude by Ehma, CC BY 3.0; thermal stretch film {T_THERMAL:.3f}-{T_VESSELS:.3f} s "
                       f"plays source {COLD_THERMAL_AT:.1f}-{COLD_THERMAL_AT + (T_VESSELS - T_THERMAL):.1f} s, "
                       f"twist stretch film {T_TWIST_SC:.3f}-{T_LANDING:.3f} s plays source {COLD_TWIST_AT:.1f}-"
                       f"{COLD_TWIST_AT + (T_LANDING - T_TWIST_SC):.1f} s (best 20 s window 16-36 s, "
                       f"{L_cold:.2f} LUFS, level-matched +{L_main - L_cold:.1f} dB to the main bed, "
                       f"then {COLD_GAIN_DB:.1f} dB)"))


def xfade_env(a, b, xf=COLD_XFADE):
    """0 outside [a, b], raised-cosine ramps in over [a, a+xf] and out over [b-xf, b]"""
    e = np.zeros(N)
    e[(t >= a) & (t <= b)] = 1.0
    m = (t >= a) & (t < a + xf)
    e[m] = rc((t[m] - a) / xf)
    m = (t > b - xf) & (t <= b)
    e[m] = 1 - rc((t[m] - (b - xf)) / xf)
    return e


cold_env = xfade_env(T_THERMAL, T_VESSELS) + xfade_env(T_TWIST_SC, T_LANDING)
LOG.append((T_THERMAL, f"crossfade {COLD_XFADE:.1f} s raised-cosine main -> cold at the thermal cut "
                       f"{T_THERMAL:.3f} s, back at {T_VESSELS:.3f} s"))
LOG.append((T_TWIST_SC, f"crossfade {COLD_XFADE:.1f} s raised-cosine main -> cold at the twist cut "
                        f"{T_TWIST_SC:.3f} s, back at {T_LANDING:.3f} s"))
# the main bed fades out where the cold bed plays; the cold bed takes the "twist" dip (the main is out then)
# 5. fade-out: 1.5 s raised-cosine to silence, ending 0.6 s before the film ends; applied to BOTH beds
#    (the cold bed is already out by the landing, so this bites the main bed; the factor is applied to cold_g
#    too so any cold tail would fade the same way). Previously fade_start/fade_end were computed but never
#    applied to any gain envelope, so the music hard-cut at full level at 53.9 s.
fadeout = 1 - rc((t - fade_start) / FADE_OUT)
main_g = g * (1 - cold_env) * fadeout
cold_g = cold_env * 10 ** (DIP2_DB * dip2 / 20) * fadeout
LOG.append((fade_start, f"fade-out {FADE_OUT:.1f} s raised-cosine: film {fade_start:.3f}-{fade_end:.3f} s, "
                       f"silence after {fade_end:.3f} s (ends {END_GAP:.1f} s before the film ends); "
                       f"applied to both beds"))
mix = main * main_g[:, None] + cold * cold_g[:, None]

# ---------------------------------------------------------------- write
out = HERE.parent / "assets" / "music_dry.wav"
y = mix / (np.max(np.abs(mix)) + 1e-12) * 10 ** (-1.0 / 20)
wavfile.write(out, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
(HERE / "music_cues.log").write_text(
    "# film s  edit (music_dry.wav = Plathe (Beatless Ambient Mix) by POA, CC BY 3.0 + "
    "Prélude by Ehma, CC BY 3.0, under the thermal and twist stretches)\n"
    + "\n".join(f"{tt:7.3f}  {txt}" for tt, txt in sorted(LOG, key=lambda e: e[0])) + "\n")
print(f"wrote {out} ({FILM} s); main {L_main:.2f} LUFS; cold {L_cold:.2f} LUFS; {len(LOG)} edits logged")
for tt, txt in sorted(LOG, key=lambda e: e[0]):
    print(f"  {tt:7.3f}  {txt}")
