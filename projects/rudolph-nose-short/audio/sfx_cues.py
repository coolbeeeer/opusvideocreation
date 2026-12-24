"""Sound design for "Rudolph's Nose Really Does Glow": every sound is a cut from a real recording.

Sources: the 14 sound-effect recordings in rec/, all found and downloaded through the Openverse audio API
(https://openverse.org), Freesound uploads licensed CC0 1.0 or CC BY 4.0 (title, creator, licence and link
of each in rec/CREDITS.md). Every cut point comes from rec/SEGMENTS.md (bed windows = the steadiest measured 10-20 s;
hits = the measured event start / end / loudest point) or from a measurement noted beside it. Nothing is synthesised:
no oscillators and no generated noise.

What plays what:
  label (pill) pops      pop.wav: 15 wet mouth pops (cbenci, same session as the sun film's dry pops, a different
                         recording) in a fixed rotation, resampled 0.85-1.25x
  card flips             card_flip.wav takes (trundlefly)
  the cold low bed       rumble.wav (deep rumbling drone, xkeril): low-passed at 250 Hz, very quiet, under the
                         treadmill lab hum, the thermal reveal and the ultraviolet twist
  snowy night wind       snow_wind.wav (snowing in Dresden-Heide, krnd): its steadiest 20 s window
                         (49.5-69.5 s, std 0.71 dB) runs under the hook and landing exteriors at -44 dB RMS
  blood flow             boil.wav (boiling water, bolkmar): its steadiest window bubbles under the vessel close-up;
                         whoosh_deep.wav swells as the camera dives into the nose
  big beats              boom.wav (large low boom, duckduckpony): its one clean event starts at 1.16 s, loudest
                         0.16 s later; 40 Hz high-pass
  swells                 cymbal.wav (Cymbal Swell 2, rubberduckie): event 1 (1.02-8.30 s) cut so its loudest point
                         (2.893 s, measured) lands on the cue's target time
  whooshes               whoosh.wav swishes (Tiger_v15), loudest point on the target time; slowed for long moves,
                         reversed for the breath flowing out and cooling; whoosh_deep.wav (Kinoton) for the long
                         dives (into the nose, into ultraviolet)
  chimes / sparkles      chime.wav wine-glass dings (cabled_mess): chords = one ding at several speeds (rolled);
                         sparkles = glasspings.wav pings (chipfork71) spread over the sparkle's length
  camera beep            cam_beep.wav (Nikon D5100 focus beep, louis0118): the 0.17-0.67 s beep only, the
                         shutter click after it is not used; the beep lands on the NOSE pill
  breath                 breath_out.wav (breathe out (8), FreqMan): the one clean exhale (0.30-2.37 s),
                         its loudest point on "breath" in the steam scene
  beds                   rumble, boil, treadmill, snow_wind (each window inside the recording, no loops)
Processing only: trimming, fades, gain, high/low-pass EQ, speed change by resampling (0.6-1.6x; low-passed first
when sped up), reversing, layering, panning and the algorithmic room reverb (room / inspace, which use fx.reverb).
From sound_effects.py only fx.reverb is used.

Every cue time comes from the same word times and formulas the scenes use (compositions/*.html), so a sound lands on
the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: rumble, boil (ducked a little)
Also writes sfx_cues.log (every labelled cue) and sfx_levels.txt (the peak of each cue in the written file).

Nothing is missing any more: all five items from the original missing list (treadmill belt + jogging
rhythm, snowy night wind bed, thermal camera beep, breath in/out, and the second colder music track in
music.py) were sourced in the rework once the Openverse API cleared briefly on 2026-12-25 about 01:00 IST.
"""
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d

import cues
import sound_effects as fx
from cues import FILM, SCENE

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "assets"
SR = fx.SR
N = int(round(FILM * SR))
S0 = {k: v["start"] for k, v in SCENE.items()}
DUR = {k: v["dur"] for k, v in SCENE.items()}
FXB = np.zeros((N, 2))
AMB = np.zeros((N, 2))
LOG = []
USED = {}          # recording -> labels it plays under (printed at the end)


# ---------------------------------------------------------------- timing (twins of K.t and the scenes' formulas)
def at(scene, word, n=1):
    return cues.w(word, n, S0[scene])


def loc(scene, word, n=1):
    """scene-local time of a word, like the scenes' at()"""
    return at(scene, word, n) - S0[scene]


def sm(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def ramp(t, a, b):
    return sm((np.asarray(t) - a) / (b - a)) if b > a else (np.asarray(t) >= a) * 1.0


# ---------------------------------------------------------------- signal helpers (processing only)
def stereo(x):
    return np.stack([x, x], 1) if x.ndim == 1 else x


def gmul(x, g):
    return x * (g[:, None] if x.ndim == 2 else g)


def sos(kind, f, order=2):
    return signal.butter(order, f, kind, fs=SR, output="sos")


def filt(x, hp=None, lp=None, order=2):
    if hp:
        x = signal.sosfilt(sos("highpass", hp, order), x, axis=0)
    if lp:
        x = signal.sosfilt(sos("lowpass", lp, order), x, axis=0)
    return x


def fade(x, fi=0.005, fo=0.03):
    n = len(x)
    g = np.ones(n)
    a, b = min(n, max(1, int(fi * SR))), min(n, max(1, int(fo * SR)))
    g[:a] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    g[n - b:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, b))
    return gmul(x, g)


def pk(x):
    return 20 * np.log10(np.max(np.abs(x)) + 1e-12)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(np.square(x))) + 1e-12)


def to_peak(x, db):
    return x * 10 ** ((db - pk(x)) / 20)


@lru_cache(maxsize=None)
def R(name):
    sr, x = wavfile.read(HERE / "rec" / f"{name}.wav")
    assert sr == SR, name
    return stereo(x.astype(np.float64) / 32768.0)


def resample(x, rate):
    """play x at `rate` times its speed (pitch moves with it), by linear interpolation; low-passed first when sped up"""
    assert 0.6 <= rate <= 1.6, rate
    if rate > 1.0:
        x = signal.sosfilt(sos("lowpass", 0.45 * SR / rate, 8), x, axis=0)
    n = int((len(x) - 1) / rate) - 1          # keep i + 1 inside x when slowing down (rate < 1)
    pos = np.arange(n) * rate
    i = pos.astype(int)
    fr = pos - i
    return gmul(x[i], 1 - fr) + gmul(x[i + 1], fr)


def seg(name, a0, a1, fi=0.004, fo=0.04, hp=None, lp=None, peak=None, rate=1.0, rev=False):
    """a cut of rec/<name>.wav from a0 to a1 s (source time); optionally reversed, resampled, filtered, faded"""
    x = R(name)
    assert 0 <= a0 < a1 <= len(x) / SR + 1e-6, (name, a0, a1)
    x = x[int(round(a0 * SR)):int(round(a1 * SR))]
    if rev:
        x = x[::-1]
    if rate != 1.0:
        x = resample(x, rate)
    x = fade(filt(x, hp, lp), fi, fo)
    return to_peak(x, peak) if peak is not None else x


def loudest(x, win=0.01):
    """time (s from the start of x) of its loudest `win` s"""
    p = uniform_filter1d(np.mean(np.square(stereo(x)), axis=1), max(1, int(win * SR)))
    return int(np.argmax(p)) / SR


def room(x, tail, mix, damp=4000, seed=1):
    """the space a sound happens in (decorrelated left/right tails)"""
    x = stereo(x)
    return np.stack([fx.reverb(x[:, 0], tail, mix, seed, damp), fx.reverb(x[:, 1], tail, mix, seed + 7, damp)], 1)


SPACE = {  # tail s, wet mix, damping Hz
    "ui": (0.35, 0.18, 6000),       # the labels: a little air, no room
    "space": (2.6, 0.32, 3000),     # big, soft, dark
    "snow": (0.5, 0.10, 2500),      # open snowfield: snow soaks up reflections
    "water": (1.2, 0.35, 1200),     # under water: muffled, long
    "field": (0.6, 0.12, 6000),
    "room": (0.35, 0.14, 5000),
    "shore": (0.9, 0.12, 5000),
}


def inspace(x, space, seed=1):
    tail, mix, damp = SPACE[space]
    return room(x, tail, mix, damp, seed)


def put(buf, x, t, gain_db=0.0, pan=0.0, label=None, shift=0.0, src=None):
    """add x to a buffer at film time t + shift (log the cue at t, as before)"""
    x = np.asarray(x, float)
    th = (pan + 1) * np.pi / 4
    if x.ndim == 1:
        x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    elif pan:
        x = x * np.array([np.cos(th), np.sin(th)]) * np.sqrt(2)
    i = int(round((t + shift) * SR))
    if i < 0:
        x, i = x[-i:], 0
    j = min(N, i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * 10 ** (gain_db / 20)
    if label:
        LOG.append((round(t, 3), label))
    if src:
        for s in src.split("+"):
            USED.setdefault(s, []).append(label or "(layer)")


def hit(x, t, gain_db=0.0, pan=0.0, label=None, shift=0.0, src=None):
    put(FXB, x, t, gain_db, pan, label, shift, src)


def hit_peak(x, t, target, gain_db=0.0, pan=0.0, label=None, src=None):
    """place x so its loudest point lands on film time `target`; logged at t"""
    hit(x, t, gain_db, pan, label, target - loudest(x) - t, src)


def bed(name, offset, t0, t1, rms, lp=None, hp=None, fi=0.3, fo=0.3, pan=0.0, buf=None, env=None, label=None, rate=1.0):
    """a piece of a continuous background: source time = offset + (film time - t0) * rate, levelled on its own RMS;
    env(t) shapes it over film time. The window must lie inside the recording (no looping)."""
    x = R(name)
    n, i0 = int(round((t1 - t0) * SR)), int(round(offset * SR))
    need = int(n * rate) + 8
    assert i0 + need <= len(x), (name, offset, t1 - t0, len(x) / SR)
    y = x[i0:i0 + need]
    if rate != 1.0:
        y = resample(y, rate)
    y = filt(y, hp, lp)[:n]
    y = fade(y * 10 ** ((rms - rms_db(y)) / 20), fi, fo)
    if env is not None:
        y = gmul(y, env(t0 + np.arange(len(y)) / SR))
    put(AMB if buf is None else buf, y, t0, 0.0, pan, label, src=name)


# ---------------------------------------------------------------- the recordings' takes (rec/SEGMENTS.md)
POPS = [(0.24, 0.79), (1.81, 2.36), (3.53, 4.08), (5.01, 5.56), (6.50, 7.05), (7.70, 8.25), (9.24, 9.79),
        (10.99, 11.54), (12.76, 13.31), (14.84, 15.39), (16.46, 17.01), (18.31, 18.86), (20.42, 20.97),
        (21.86, 22.41), (23.41, 23.96)]
POP_ORDER = (1, 7, 14, 5, 10, 2, 12, 0, 8, 13, 4, 11, 6, 3, 9)      # a fixed shuffle so neighbours differ
FLIPS = [(0.04, 0.68), (0.68, 1.33), (2.08, 2.77), (8.13, 9.08), (10.43, 11.13), (20.50, 20.82), (21.35, 21.81),
         (24.47, 24.96), (28.69, 29.53), (30.49, 31.30)]
SWISH = [(0.10, 0.42), (0.85, 1.12), (1.43, 1.66), (2.08, 2.39), (2.84, 3.11), (3.80, 4.12)]
CHIME_LONG = {1: (0.02, 2.52), 2: (6.16, 8.66), 3: (12.30, 14.80), 4: (18.49, 20.99), 5: (23.86, 26.36),
              6: (30.66, 33.16), 7: (36.64, 39.14), 8: (43.59, 46.09), 9: (49.40, 51.90), 10: (55.33, 57.83)}
CHIME_SHORT = [(0.05, 0.44), (0.70, 1.15), (2.99, 4.35), (4.76, 5.45), (7.09, 7.98)]   # glasspings clean events
CYM_PEAK = 2.893          # cymbal.wav event 1 (1.02-8.30 s): loudest 20 ms (rise from 1.02 s, decay to 8.30 s)
BOOM_ON, BOOM_END = 1.16, 9.93   # boom.wav: its one clean event, loudest 0.16 s after its start
DEEP_ON, DEEP_PEAK = 0.23, 2.703  # whoosh_deep.wav: its one long event, loudest 2.47 s after its start
_n = {"pop": 0}


def pill(f, t, gain_db, label=None):
    """a label pops in: the next mouth pop in rotation, its pitch from the old label pitch f (420-1000 Hz -> 0.85-1.25x)"""
    k = POP_ORDER[_n["pop"] % len(POPS)]
    _n["pop"] += 1
    a, b = POPS[k]
    rate = float(np.clip(0.85 + 0.40 * (f - 420.0) / 580.0, 0.85, 1.25))
    x = seg("pop", a - 0.012, b + 0.06, fi=0.001, fo=0.03, hp=90, peak=0.0, rate=rate)
    hit_peak(inspace(x, "ui", 300 + k), t, t + 0.008, gain_db, label=label, src="pop")


def flip(k, t, gain_db, label=None):
    """a counter card flipping over"""
    a, b = FLIPS[k % len(FLIPS)]
    x = seg("card_flip", a - 0.02, b + 0.05, fi=0.002, fo=0.03, hp=150, peak=0.0)
    hit_peak(inspace(x, "ui", 320 + k), t, t + 0.01, gain_db, label=label, src="card_flip")


def whoosh(k, t, dur, peakfrac, gain_db, rate=1.0, rev=False, space=None, lp=None, pan=0.0, label=None):
    """a swish whose loudest point lands where the move of length `dur` peaked (t + peakfrac * dur)"""
    a, b = SWISH[k]
    x = seg("whoosh", a - 0.05, b + 0.12, fi=0.01, fo=0.06, hp=80, lp=lp, peak=0.0, rate=rate, rev=rev)
    x = inspace(x, space, 340 + k) if space else stereo(x)
    hit_peak(x, t, t + peakfrac * dur, gain_db, pan, label, src="whoosh")


def cymbal(t, target, pre, gain_db, rate=1.0, tail=0.35, lp=None, label=None, space=None):
    """cymbal.wav event 1 cut so its loudest point lands on `target`: `pre` s (film) of the rise before it, `tail` s after"""
    x = seg("cymbal", CYM_PEAK - pre * rate, CYM_PEAK + tail * rate, fi=min(0.3, 0.5 * pre), fo=0.8 * tail,
            hp=120, lp=lp, peak=0.0, rate=rate)
    x = inspace(x, space, 360) if space else stereo(x)
    hit_peak(x, t, target, gain_db, label=label, src="cymbal")


def boom(t, dur, gain_db, rate=1.0, label=None):
    """the large low boom: its event starts at 1.16 s, loudest 0.16 s later; 40 Hz high-pass"""
    x = seg("boom", BOOM_ON, min(BOOM_END, BOOM_ON + dur * rate), fi=0.002, fo=min(0.5, 0.35 * dur), hp=40,
            peak=0.0, rate=rate)
    hit(stereo(x), t, gain_db, label=label, src="boom")


def ding(a, b, rate=1.0, fo=0.15):
    return seg("chime", a - 0.005, b, fi=0.002, fo=fo, hp=250, peak=0.0, rate=rate)


def glass_chord(take, rates, gap, space, seed, gains=None):
    """one wine-glass ding at several speeds, rolled upward: the speed ratios set the chord"""
    a, b = CHIME_LONG[take]
    parts = [ding(a, b, r, fo=0.4) for r in rates]
    out = np.zeros((max(len(p) + int(k * gap * SR) for k, p in enumerate(parts)), 2))
    for k, p in enumerate(parts):
        i = int(k * gap * SR)
        out[i:i + len(p)] += p * 10 ** ((gains[k] if gains else -1.5 * k) / 20)
    return inspace(out, space, seed)


JIT = (0.10, 0.55, 0.30, 0.80, 0.45, 0.65, 0.20)
STEP = (1.0, 1.26, 1.12, 1.5, 1.33, 1.19)


def glints(dur, n, f, seed, space="snow"):
    """n short glass pings spread over `dur` s; takes, speeds and levels follow fixed sequences, the speeds scaled
    by the base pitch f (2200-3200 Hz -> 0.8-1.05)"""
    base = 0.8 + 0.25 * np.clip((f - 2200.0) / 1000.0, 0, 1)
    parts = []
    for k in range(n):
        a, b = CHIME_SHORT[(seed + 5 * k) % len(CHIME_SHORT)]
        x = seg("glasspings", a, b, fi=0.002, fo=0.12, hp=300, peak=0.0,
                rate=float(np.clip(base * STEP[(seed + k) % len(STEP)], 0.6, 1.6)))
        parts.append((int(dur * (k + JIT[(seed + k) % len(JIT)]) / n * SR), x * 10 ** (-(2.0 * ((seed + k) % 3)) / 20)))
    out = np.zeros((max(i + len(x) for i, x in parts), 2))
    for i, x in parts:
        out[i:i + len(x)] += x
    return inspace(out, space, seed)


def deep_swell(t, target, dur=3.0, gain_db=-22, label=None, trim=0.0):
    """whoosh_deep.wav cut so its loudest point (2.47 s into the event) lands on `target`;
    `trim` cuts that many seconds off the event's quiet onset (the peak then sits 2.47 - trim s
    into the cut, so the swell starts later for the same peak time)"""
    x = seg("whoosh_deep", DEEP_ON + trim, DEEP_ON + dur, fi=0.3, fo=0.5, hp=80, peak=0.0)
    hit_peak(inspace(x, "space", 380), t, target, gain_db, label=label, src="whoosh_deep")


# ================================================================ the cues
S = S0


def env_box(t0, t1, fi=0.3, fo=0.3):
    return lambda t: ramp(t, t0 - fi, t0) * (1 - ramp(t, t1, t1 + fo))


# ---------------- HOOK: a reindeer in profile, snow falling, its nose a small warm red dot
tGlow, tTrue = at("hook", "glow"), at("hook", "true")
bed("snow_wind", 49.5, 0.0, S["treadmill"], -44, hp=60, fi=0.5, fo=0.5,
    label="snowy night wind under the opening exterior")
hit(glints(0.6, 4, 2800, 11), 0.30, -28, label="the nose dot appears (a faint sparkle)", src="glasspings")
hit(inspace(ding(*CHIME_LONG[3], fo=0.4), "snow", 12), tGlow - 0.03, -24,
    label="GLOW: the nose lights (a wine-glass ding)", src="chime")
pill(700, tTrue + 0.05, -18, label="TRUE: the song was accidentally true")

# ---------------- TREADMILL: a reindeer jogging in a lab; the scientist points a thermal camera at its nose
tn = S["treadmill"]
bed("rumble", 4.0, tn, S["thermal"], -42, lp=250, hp=30, fi=0.5, fo=0.5,
    label="the lab's low machine hum under the treadmill")
# Council round 1 S2: the treadmill scene was the thinnest (-33.7 dB SFX RMS); the bed was -48 dB,
# effectively absent. Raised to -42 dB, and the real belt + footsteps below now carry the jog.
bed("treadmill", 9.5, tn, S["thermal"], -36, hp=30, fi=0.5, fo=0.5,
    label="the treadmill belt and the jogger's footsteps under the treadmill scene")
whoosh(0, tn - 0.35, 0.9, 0.5, -24, rate=0.85, label="cut: into the lab")
pill(800, at("treadmill", "2012") + 0.05, -18, label="2012: the year")
whoosh(2, at("treadmill", "treadmill") - 0.1, 1.0, 0.5, -20, rate=0.7, label="TREADMILL: the belt runs")
cymbal(at("treadmill", "thermal") - 0.95, at("treadmill", "thermal") + 0.05, 1.0, -26, rate=1.3, tail=0.3,
       label="a swell into the thermal camera")
pill(650, at("treadmill", "nose") + 0.05, -18, label="NOSE: the camera finds it")
# a real Nikon focus beep, recorded, not synthesised: the thermal camera locks on to the nose
x_beep = seg("cam_beep", 0.17, 0.67, fi=0.005, fo=0.05, hp=500, peak=0.0)
hit_peak(inspace(x_beep, "room", 90), at("treadmill", "nose") + 0.05, at("treadmill", "nose") + 0.05, -24,
         label="NOSE: the thermal camera beeps as it locks on", src="cam_beep")

# ---------------- THERMAL: the signature shot, the nose burning red and yellow (silence first, then the boom)
tLit, tBright = at("thermal", "lit"), at("thermal", "bright")
bed("rumble", 11.0, 12.0, S["vessels"], -46, lp=250, hp=30, fi=0.5, fo=0.5,
    label="the cold low bed under the thermal reveal (starts after the silence)")
boom(tLit, 2.4, -20, label="LIT: the nose flares (the big low boom)")
cymbal(tBright - 0.9, tBright + 0.05, 1.0, -24, rate=1.2, tail=0.4, label="BRIGHT: a swell as it lights up")
hit(glints(0.5, 4, 3000, 21), at("thermal", "red") - 0.05, -26, label="RED: heat shimmer glints", src="glasspings")
hit(glints(0.5, 4, 3200, 22), at("thermal", "yellow") - 0.05, -26, label="YELLOW: more glints", src="glasspings")
hit(glass_chord(5, (1.0, 1.26, 1.5), 0.05, "snow", 23), at("thermal", "heat") - 0.02, -26,
    label="HEAT: a glass chord", src="chime")
pill(600, at("thermal", "camera") + 0.05, -18, label="CAMERA: heat, on camera")

# ---------------- VESSELS: zoom through the nostril into the hairpin blood vessels
vs = S["vessels"]
bed("boil", 14.5, vs, S["air"], -42, fi=0.5, fo=0.5, label="blood flow bubbling under the vessel close-up")
deep_swell(vs + 0.3, at("vessels", "vessels") + 0.1, dur=3.0, gain_db=-22,
           label="BLOOD: the flow swells as we dive into the nose")
pill(900, at("vessels", "25") + 0.05, -16, label="25% DENSER pill")
flip(0, at("vessels", "denser") - 0.05, -12, label="flips: denser than yours")
hit(glints(0.5, 3, 2800, 31), at("vessels", "yours") - 0.05, -28, src="glasspings")

# ---------------- AIR: cold air flows in and warms; warm breath flows out and cools
ar = S["air"]
whoosh(3, at("air", "warm") - 0.1, 1.2, 0.5, -20, rate=0.65, space="snow",
       label="WARM: freezing air flows in through the nose")
whoosh(1, at("air", "breath") - 0.1, 1.2, 0.5, -20, rate=0.7, rev=True,
       label="COOL: the breath flows out and cools (reversed swish)")
pill(950, at("air", "70") + 0.05, -16, label="70 DEGREES pill")
flip(1, at("air", "degrees") - 0.05, -12, label="flips: by 70 degrees")

# ---------------- STEAM: a human's breath fogs, the reindeer's does not
st = S["steam"]
hit(inspace(ding(*CHIME_LONG[5], fo=0.4), "snow", 41), at("steam", "never") - 0.03, -26,
    label="NEVER: you never see a reindeer's breath", src="chime")
whoosh(4, at("steam", "breath") - 0.1, 1.0, 0.5, -22, rate=0.8, label="BREATH: the human's breath fogs")
# the real exhale under the fog: one clean breath-out, its loudest point on "breath"
x_breath = seg("breath_out", 0.30, 2.37, fi=0.05, fo=0.3, hp=200, peak=0.0)
hit_peak(inspace(x_breath, "snow", 91), at("steam", "breath"), at("steam", "breath"), -24,
         label="BREATH: the human breathes out and it fogs", src="breath_out")
hit(glints(0.6, 4, 3000, 51), at("steam", "warmth") - 0.05, -26, label="WARMTH: it stays inside", src="glasspings")
pill(600, at("steam", "inside") + 0.05, -18, label="INSIDE: it keeps the warmth inside")

# ---------------- TWIST: the picture flips to ultraviolet vision (silence first, then the deep flip)
tw = S["twist"]
bed("rumble", 20.0, tw, S["landing"], -47, lp=250, hp=30, fi=0.5, fo=0.5,
    label="the cold low bed under the ultraviolet twist")
# Council round 1 S1: the swell used to start at 36.19 s, 0.19 s before "inside" ended and 1.13 s
# before the twist scene, killing the silence before the flip. trim=1.13 cuts the event's quiet
# onset, so the swell starts at the scene start (37.32 s) with its peak still on "twist" (38.66 s).
deep_swell(S["twist"], at("twist", "twist"), dur=4.5, gain_db=-20, trim=1.13,
           label="TWIST: the picture flips to ultraviolet (the long deep swell)")
boom(at("twist", "twist"), 2.0, -22, rate=0.9, label="TWIST: the flip lands")
cymbal(at("twist", "ultraviolet") - 0.9, at("twist", "ultraviolet") + 0.05, 1.0, -24, rate=1.2, tail=0.5,
       label="a violet swell into ultraviolet light")
hit(inspace(ding(*CHIME_LONG[7], fo=0.4), "snow", 61), at("twist", "ultraviolet") - 0.03, -24,
    label="ULTRAVIOLET: a clear ding", src="chime")
hit(glints(0.8, 6, 3200, 62), at("twist", "light") - 0.05, -26, label="LIGHT: the hidden marks light up",
    src="glasspings")

# ---------------- LANDING: back to the opening reindeer, the glow now understood
ld = S["landing"]
bed("snow_wind", 54.5, ld, FILM, -44, hp=60, fi=0.5, fo=0.5,
    label="snowy night wind under the closing exterior")
whoosh(5, ld - 0.35, 0.9, 0.5, -26, rate=0.85, label="cut: back to the opening reindeer")
hit(inspace(ding(*CHIME_LONG[9], fo=0.4), "snow", 71), at("landing", "rudolph") - 0.03, -24,
    label="RUDOLPH: a soft ding", src="chime")
pill(700, at("landing", "real") + 0.05, -18, label="REAL: Rudolph was real in the wrong way")
hit(glints(0.8, 5, 2800, 81), at("landing", "superpower") - 0.05, -26, label="SUPERPOWER: his eyes",
    src="glasspings")
hit(glass_chord(7, (1.0, 1.26, 1.5), 0.05, "snow", 82), at("landing", "eyes") - 0.02, -26,
    label="EYES: a glass chord", src="chime")
t_along = at("landing", "along") - 0.03
x_along = inspace(ding(*CHIME_LONG[10], fo=0.5), "snow", 83)
# the wine glass rings on through the end card; fade it out to silence by 52.5 s
_i0 = int(round((51.9 - t_along) * SR))
_i1 = int(round((52.5 - t_along) * SR))
if 0 <= _i0 < len(x_along):
    x_along[_i0:_i1] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, _i1 - _i0)))[:, None]
    x_along[_i1:] = 0.0
hit(x_along, t_along, -22, label="ALONG: the last word, then nothing", src="chime")


# ---------------------------------------------------------------- write
scale_fx, scale_amb = np.max(np.abs(FXB)), np.max(np.abs(AMB))
common = max(scale_fx, scale_amb)                                            # one scale for both, so their balance holds
for path, x in [(ASSETS / "sfx_fx_dry.wav", FXB), (ASSETS / "sfx_amb_dry.wav", AMB)]:
    y = x / common * 10 ** (-1.0 / 20)
    wavfile.write(path, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))


def _pk(buf, t, d=0.5):
    w = buf[int(t * SR):int((t + d) * SR)] / common * 10 ** (-1.0 / 20)
    return 20 * np.log10(np.max(np.abs(w)) + 1e-12) if len(w) else -120.0


(HERE / "sfx_cues.log").write_text("\n".join(f"{t:7.3f}  {s}" for t, s in sorted(LOG)) + "\n")
(HERE / "sfx_levels.txt").write_text(
    "# film s, peak of the hits (sfx_fx_dry.wav) and of hits + beds in the 0.5 s from the cue, dBFS, label\n"
    + "\n".join(f"{t:7.3f}  {_pk(FXB, t):6.1f} dBFS  {_pk(FXB + AMB, t):6.1f} dBFS  {s}" for t, s in sorted(LOG)) + "\n")
print(f"wrote sfx_fx_dry.wav and sfx_amb_dry.wav ({FILM} s); {len(LOG)} labelled cues; "
      f"fx peak {20 * np.log10(scale_fx / common) - 1:.1f} dBFS, amb peak {20 * np.log10(scale_amb / common) - 1:.1f} dBFS")
for name in sorted(USED):
    labs = [s for s in USED[name]]
    print(f"  {name:13s} {len(labs):2d} cues: " + "; ".join(sorted(set(labs), key=labs.index)))
