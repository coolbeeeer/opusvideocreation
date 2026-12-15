"""Sound design for "What If the Sun Never Set?": every sound is a cut from a real recording.

Sources: the 30 sound-effect recordings in rec/, all found and downloaded through the Openverse audio API
(https://openverse.org), Freesound uploads licensed CC0 1.0, CC BY 3.0 or CC BY 4.0 (title, creator, licence and link
of each in rec/CREDITS.md). Every cut point comes from rec/SEGMENTS.md (bed windows = the steadiest measured 10-20 s;
hits = the measured event start / end / loudest point) or from a measurement noted beside it. Nothing is synthesised:
no oscillators and no generated noise.

What plays what:
  label (pill) pops      pop.wav: 15 dry mouth pops in a fixed rotation, resampled 0.85-1.25x (the old pitch order)
  card flips             card_flip.wav takes
  space shots            space_rumble.wav (quiet distant night-city rumble) low-passed at 400 Hz, very quiet
  big beats              drum_boom.wav (concert bass drum, starts at sample 0: 2 ms fade-in, 40 Hz high-pass);
                         thunder.wav for the long rolls (the storm tower, the land rising)
  swells                 cymbal_swell.wav cut so its loudest point (5.239 s, measured) lands on the cue's target time
  whooshes               whoosh.wav rope swishes, loudest point on the old peak time; slowed for long moves,
                         reversed for the paper plane flying off and the flower's rewind
  chimes / sparkles      chime.wav wine-glass dings: chords = one ding at several speeds (rolled); sparkles = several
                         short dings spread over the old sparkle's length
  boing / clunk / fizz   boing.wav (take 1, 2 ms fade-in), clunk.wav (a heavy latch), fizz.wav (its steady fizz)
  the spinning Earth     spin_down.wav 11.20-16.12 s (a prize wheel slowing, stop click at 15.975 s) sped up so the
                         click lands on the lock; its third spin's last clicks for "no spin"
  ticks / taps           clock_tick.wav (the night timer, the bedroom clock), tap.wav fingernail taps (boosted)
  the old sweep tones    replaced: heat_shimmer.wav crackle under the bake thermometer; soft cymbal swells for the
                         beam, the warming day side and the glowing ring; a slowed swish for the sunset; slowed leaves
                         for the drooping bud; the cymbal's decay, slowed, for the sinking thermometer; slowed
                         space_rumble for the red dwarfs' hum; the one under "night" in the halves is dropped
  beds                   crickets, birds_evening, garden_day, cicadas, desert_wind, snowstorm, wind_whistle, sea_calm,
                         water_rush, room_tone, space_rumble, heat_shimmer (each window inside the recording, no loops)
Processing only: trimming, fades, gain, high/low-pass EQ (high-passes against the hum SEGMENTS.md lists: crickets
150 Hz, room_tone 150 Hz, chime 250 Hz, cymbal_swell 120 Hz, tap 300 Hz, heat_shimmer 1 kHz; the crackle is also
low-passed at 7 kHz to tame its inter-sample peaks), speed change by
resampling (0.6-1.6x; low-passed first when sped up), reversing, layering, panning and the algorithmic room reverb
(room / inspace, which use fx.reverb). From sound_effects.py only fx.reverb is used.

Every cue time comes from the same word times and formulas the scenes use (compositions/*.html), so a sound lands on
the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: space rumble, crickets, wind, water, room tone (ducked a little)
Also writes sfx_cues.log (every labelled cue) and sfx_levels.txt (the peak of each cue in the written file).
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
POPS = [(0.24, 0.39), (1.81, 1.95), (3.53, 3.64), (5.01, 5.14), (6.50, 6.61), (7.70, 7.82), (9.24, 9.38), (10.99, 11.11),
        (12.76, 12.86), (14.84, 14.95), (16.46, 16.58), (18.31, 18.44), (20.42, 20.53), (21.86, 21.99), (23.41, 23.54)]
POP_ORDER = (1, 7, 14, 5, 10, 2, 12, 0, 8, 13, 4, 11, 6, 3, 9)      # a fixed shuffle so neighbours differ
FLIPS = [(7.48, 7.69), (11.16, 11.35), (12.80, 12.98), (9.42, 9.60), (1.91, 2.24), (16.35, 16.62)]   # card_flip 9, 12, 14, 11, 4, 17
SWISH = [(0.11, 0.50), (1.63, 2.04), (3.25, 3.62), (4.67, 5.13), (6.24, 6.69), (7.79, 8.28), (9.44, 9.92), (11.19, 11.69)]
CHIME_LONG = {1: (0.57, 2.76), 2: (7.30, 9.49), 5: (14.51, 16.65), 7: (23.03, 24.27), 14: (35.85, 37.21)}
CHIME_SHORT = [(11.90, 12.61), (19.65, 20.52), (26.17, 26.74), (26.74, 27.26), (39.25, 40.08), (42.88, 43.56),
               (44.99, 45.40), (46.82, 47.64), (47.64, 47.99), (49.79, 50.31), (50.47, 50.89), (51.20, 51.50)]
TAPS = [(0.83, 1.00), (1.15, 1.32), (1.45, 1.62), (1.75, 1.92)]     # tap onsets measured at 0.85, 1.17, 1.47, 1.77 s
CYM_PEAK = 5.239          # cymbal_swell.wav: loudest 20 ms (rise from 1.80 s, decay to 8.56 s)
SPIN_A, SPIN_CLICK, SPIN_B = 11.20, 15.975, 16.12   # spin_down.wav: second spin starts 11.23 s, stop click onset 15.975 s
SPIN3_CLICK = 36.075      # spin_down.wav: third spin's stop click onset (event 19)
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
    """a rope swish whose loudest point lands where the old whoosh of length `dur` peaked (t + peakfrac * dur)"""
    a, b = SWISH[k]
    x = seg("whoosh", a - 0.05, b + 0.12, fi=0.01, fo=0.06, hp=80, lp=lp, peak=0.0, rate=rate, rev=rev)
    x = inspace(x, space, 340 + k) if space else stereo(x)
    hit_peak(x, t, t + peakfrac * dur, gain_db, pan, label, src="whoosh")


def cymbal(t, target, pre, gain_db, rate=1.0, tail=0.35, lp=None, label=None, space=None):
    """cymbal_swell.wav cut so its loudest point lands on `target`: `pre` s (film) of the rise before it, `tail` s after"""
    x = seg("cymbal_swell", CYM_PEAK - pre * rate, CYM_PEAK + tail * rate, fi=min(0.3, 0.5 * pre), fo=0.8 * tail,
            hp=120, lp=lp, peak=0.0, rate=rate)
    x = inspace(x, space, 360) if space else stereo(x)
    hit_peak(x, t, target, gain_db, label=label, src="cymbal_swell")


def boom(t, dur, gain_db, rate=1.0, label=None):
    """the concert bass drum: it starts at sample 0, so a 2 ms fade-in; 40 Hz high-pass"""
    x = seg("drum_boom", 0.0, min(2.40, dur * rate), fi=0.002, fo=min(0.5, 0.35 * dur), hp=40, peak=0.0, rate=rate)
    hit(stereo(x), t, gain_db, label=label, src="drum_boom")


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


def glints(dur, n, f, seed, space="space"):
    """the old sparkle: n short wine-glass dings spread over `dur` s; takes, speeds and levels follow fixed sequences,
    the speeds scaled by the old base pitch f (2200-3200 Hz -> 0.8-1.05)"""
    base = 0.8 + 0.25 * np.clip((f - 2200.0) / 1000.0, 0, 1)
    parts = []
    for k in range(n):
        a, b = CHIME_SHORT[(seed + 5 * k) % len(CHIME_SHORT)]
        x = ding(a, b, float(np.clip(base * STEP[(seed + k) % len(STEP)], 0.6, 1.6)), fo=0.12)
        parts.append((int(dur * (k + JIT[(seed + k) % len(JIT)]) / n * SR), x * 10 ** (-(2.0 * ((seed + k) % 3)) / 20)))
    out = np.zeros((max(i + len(x) for i, x in parts), 2))
    for i, x in parts:
        out[i:i + len(x)] += x
    return inspace(out, space, seed)


def tap_take(k):
    a, b = TAPS[k]
    return seg("tap", a, b, fi=0.002, fo=0.06, hp=300, peak=0.0)       # boosted: the takes peak at -25 to -31 dBFS


# ================================================================ the cues
S = S0


def env_box(t0, t1, fi=0.3, fo=0.3):
    return lambda t: ramp(t, t0 - fi, t0) * (1 - ramp(t, t1, t1 + fo))


# ---------------- the near-silence of space under every space shot (distant rumble, low-passed, very quiet)
for (a0, a1), off in zip([(S["turn"], S["bake"]), (S["wind"], S["night"]), (S["ring"], S["ring"] + loc("ring", "there") - 0.1),
                          (S["proxima"], S["share"])], (71.0, 14.0, 58.0, 95.5)):
    bed("space_rumble", off, a0 - 0.1, a1 + 0.5, -50, lp=400, hp=30, fi=0.5, fo=0.5, label="space tone")
for k, (sc, tk, rate) in enumerate([("turn", 1, 0.85), ("halves", 4, 1.0), ("oceans", 5, 0.9), ("wind", 6, 0.85), ("proxima", 7, 1.0)]):
    whoosh(tk, S[sc] - 0.35, 0.9, 0.5, -22, rate=rate, label=f"cut: {sc}")

# ---------------- HOOK: sunset over the hills; the Sun stops on "never"
tNeverH, tSetH = at("hook", "never"), at("hook", "set")
bed("crickets", 123.0, 0.0, S["turn"] + 0.15, -40, hp=150, fi=0.05, fo=0.25, label="evening crickets")
bed("birds_evening", 51.0, 0.0, S["turn"] + 0.15, -46, hp=300, fi=0.05, fo=0.25, label="the last birds")
cymbal(tNeverH - 0.95, tNeverH + 0.05, 1.0, -26, rate=1.3, tail=0.3, label="a swell into 'never'")
hit(inspace(seg("boing", 0.0, 1.20, fi=0.002, fo=0.3, peak=0.0), "field", 13), tNeverH + 0.02, -18,
    label="NEVER: the Sun stops dead and bobs back up", src="boing")
boom(tNeverH + 0.02, 1.2, -24)
pill(980, tSetH + 0.05, -26, label="SET: their brows go up")

# ---------------- TURN: Earth spins fast, slows, locks with the pin facing the Sun; then orbits, still facing it
tn = S["turn"]
tE, tT, tO, tY, tAlw, tSame = (loc("turn", w) for w in ("earth", "turn", "once", "year", "always", "same"))
t2 = tY + 0.15                                                  # the lock, scene-local
spin_rate = (SPIN_CLICK - 11.23) / t2                           # the wheel's spin from the cut to its stop click = 0 .. t2
spin = seg("spin_down", SPIN_A, SPIN_B, fi=0.3, fo=0.08, hp=150, peak=0.0, rate=spin_rate)
hit(inspace(spin, "space", 120), tn, -19, label="Earth spinning fast (a flutter each turn), slowing down",
    shift=-(11.23 - SPIN_A) / spin_rate, src="spin_down")
x = seg("clunk", 7.74, 8.40, fi=0.003, fo=0.12, hp=60, peak=0.0)                                   # clunk event 15
hit_peak(inspace(x, "space", 121), tn + t2, tn + t2 + 0.01, -16, label="YEAR: it locks, the pin facing the Sun", src="clunk")
hit(glass_chord(14, (1.0, 1.26, 1.5), 0.05, "space", 122), tn + t2 + 0.02, -26, src="chime")
pill(620, tn + tE - 0.03, -14, label="365 SPINS A YEAR pill")
flip(0, tn + tO - 0.05, -12, label="flips to 1 SPIN A YEAR")
cymbal(tn + tSame - 0.3, tn + tSame + 0.5, 1.2, -30, rate=1.0, tail=0.8, lp=6000,
       label="SAME: a warm beam joins the Sun and the pin")
pill(700, tn + tAlw - 0.03, -14, label="SAME FACE TO THE SUN pill")
whoosh(3, tn + t2 + 0.3, 2.2, 0.35, -26, rate=0.65, space="space", label="Earth sweeps on round its orbit")

# ---------------- HALVES: endless day, endless night
tDayH, tNightH = at("halves", "day"), at("halves", "night")
cymbal(tDayH - 0.35, tDayH + 0.35, 0.9, -28, rate=1.2, tail=0.5, lp=8000, label="DAY: the day side warms")
pill(660, tDayH - 0.05, -13, label="ENDLESS DAY pill")
hit(glints(0.8, 7, 2800, 132), tNightH - 0.35, -24, label="NIGHT: frost creeps over the night side", src="chime")
pill(520, tNightH - 0.05, -13, label="ENDLESS NIGHT pill")

# ---------------- OCEANS: the spin stops, the bulge sinks, water runs to the poles, the land rises
oc = S["oceans"]
tNoO, tSpO, tSlO, tPoO, tLeO, tCoO = (at("oceans", w) for w in ("no", "spin", "slide", "poles", "leaving", "continent"))
pill(600, oc + 0.28, -14, label="8 KM WATER BULGE pill")
x = seg("spin_down", 34.40, 36.25, fi=0.15, fo=0.08, hp=150, peak=0.0, rate=1.35)    # the third spin's last clicks
hit(inspace(x, "space", 141), tNoO - 0.05, -26, label="NO SPIN: the spin winds down", src="spin_down")
bed("water_rush", 41.0, tSlO - 0.4, tCoO + 0.9, -33, lp=2600, hp=90, fi=0.5, fo=0.8,
    label="SLIDE: the oceans pour towards the poles (river rapids)")
whoosh(2, tSlO - 0.2, 1.1, 0.6, -20, rate=0.8)
pill(560, tPoO - 0.03, -14, label="TO THE POLES pill")
hit(inspace(seg("thunder", 44.90, 50.10, fi=0.1, fo=1.2, lp=420, peak=-8), "space", 144), tLeO - 0.3, -10,
    label="LEAVING: the land rises out of the sea (a deep rumble)", src="thunder")
boom(tLeO + 0.2, 2.4, -20, rate=0.8)
pill(500, tCoO - 0.03, -13, label="ONE GIANT CONTINENT pill")

# ---------------- BAKE: the baking day side; the clock runs on, the Sun doesn't move
bk = S["bake"]
bed("cicadas", 55.5, bk - 0.05, S["wind"] + 0.1, -34.5, hp=500, fi=0.05, fo=0.2, label="cicadas in the heat")
bed("desert_wind", 8.0, bk - 0.05, S["wind"] + 0.1, -39.5, hp=200, fi=0.05, fo=0.2, label="a dry wind over the cracked ground")
tSunB, tMovB = loc("bake", "sun"), loc("bake", "moves")
pill(760, bk + 0.13, -14, label="12:00 pill")
for k, tf in enumerate([1.2, tSunB - 0.05, tMovB + 0.2]):
    flip(1 + k, bk + tf, -12, label="the clock flips on (the Sun stays put)")
bed("heat_shimmer", 46.5, bk, bk + DUR["bake"], -45, hp=1000, lp=7000, fi=0.3, fo=0.3, buf=FXB,
    env=lambda t: 0.35 + 0.65 * ramp(t, bk, bk + DUR["bake"]), label="the thermometer creeps up")

# ---------------- WIND: hot air rises under the Sun; cold winds rush in from the dark side
wd = S["wind"]
tHotW, tRiseW, tColdW = (at("wind", w) for w in ("hot", "rise", "cold"))
hit(inspace(seg("thunder", 1.90, 7.00, fi=0.25, fo=1.0, lp=900, peak=-10), "space", 160), tHotW - 0.25, -14,
    label="HOT: a storm tower boils up under the Sun", src="thunder")
cymbal(tRiseW - 0.9, tRiseW + 0.1, 1.0, -24, rate=1.3, tail=0.3)
whoosh(4, tRiseW - 0.1, 1.6, 0.6, -20, rate=0.7, space="field", label="RISE: warm air streams up and over")
pill(640, tRiseW - 0.03, -14, label="HOT AIR RISES pill")
bed("snowstorm", 6.5, tColdW - 0.4, S["night"] + 0.3, -34, hp=150, lp=6000, fi=0.5, fo=0.3,
    label="COLD WINDS: they sweep in from the night side (a real snowstorm)")
pill(520, tColdW - 0.03, -14, label="COLD WINDS pill")

# ---------------- NIGHT: the endless winter
nt = S["night"]
tSinkN, tWinN = at("night", "sink"), at("night", "winter")
bed("wind_whistle", 10.5, nt - 0.05, S["plants"] + 0.15, -39, hp=200, fi=0.05, fo=0.25, label="a whistling cold wind")
bed("snowstorm", 20.0, nt - 0.05, S["plants"] + 0.15, -46, hp=150, lp=3000, fi=0.05, fo=0.25, label="the storm, further off")
hit(glints(1.4, 6, 2400, 170), nt + 0.1, -30, label="the aurora", src="chime")
hit(seg("ice_boom", 28.70, 30.40, fi=0.02, fo=0.4, hp=40, peak=-6), tSinkN - 0.1, -13.5, label="SINK: the frozen sea booms",
    src="ice_boom")                                                                               # ice_boom event 18
x = seg("cymbal_swell", CYM_PEAK + 0.05, CYM_PEAK + 0.05 + 0.75 * DUR["night"], fi=0.6, fo=1.0, hp=120, lp=5000, peak=0.0,
        rate=0.75)                                                               # its decay, slowed to 0.75x (lower)
hit(stereo(x), nt, -37, label="the thermometer sinks", src="cymbal_swell")
pill(480, tWinN - 0.03, -13, label="ENDLESS WINTER pill")
hit(glints(0.5, 4, 3200, 173), tWinN - 0.05, -28, src="chime")

# ---------------- PLANTS: the night timer, a bloom; then no night, no flower
pl = S["plants"]
L = {w: loc("plants", w) for w in ("decide", "timing", "with", "never")}
nA, nB, op1, dawn, reset = L["decide"] - 0.2, L["decide"] + 0.4, loc("plants", "night", 1) - 0.05, loc("plants", "night", 1) + 0.25, L["with"] - 0.1
bed("garden_day", 92.5, pl - 0.05, pl + nB, -44, hp=250, fi=0.05, fo=0.5, label="a garden by day")
bed("crickets", 55.0, pl + nA, pl + dawn + 0.3, -38, hp=150, fi=0.5, fo=0.5, label="NIGHT FALLS: crickets")
whoosh(0, pl + nA, 0.9, 0.5, -30, rate=0.65, lp=1800, space="field", label="the Sun goes down")
hit(glints(0.6, 5, 2600, 181), pl + nB - 0.2, -28, label="stars come out", src="chime")
x = seg("clock_tick", 12.45, 12.45 + 1.5 * ((op1 - nB) + 0.05), fo=0.05, hp=300, peak=-18, rate=1.5)   # ticks at 12.5, 13.5, 14.5 s
hit(stereo(x), pl + nB, -8, label="the night timer ticks while it is dark", shift=-0.05 / 1.5, src="clock_tick")
pill(700, pl + L["timing"] - 0.03, -14, label="NIGHT TIMER pill")
hit(glass_chord(7, (0.75, 1.0, 1.26, 1.5), 0.06, "field", 183), pl + op1, -20, label="NIGHT: the bud bursts open", src="chime")
hit(glints(0.6, 6, 3000, 184), pl + op1 + 0.1, -24, src="chime")
hit(seg("leaves", 2.00, 3.13, fi=0.05, fo=0.3, hp=300, peak=-14), pl + op1 - 0.05, -10, src="leaves")
bed("birds_evening", 80.5, pl + dawn, pl + reset + 0.4, -40, hp=300, fi=0.4, fo=0.4, label="dawn: birds")
bed("garden_day", 108.0, pl + dawn + 0.2, S["sleep"] + 0.15, -44, hp=250, fi=0.5, fo=0.2, label="day again, and it stays day")
whoosh(5, pl + reset, 0.55, 0.4, -18, rev=True, label="WITH NO NIGHT: the flower folds back into a bud (rewind)")
hit(seg("leaves", 6.00, 7.13, fi=0.3, fo=0.05, hp=300, peak=-16, rev=True), pl + reset + 0.05, -12, src="leaves")
pill(560, pl + loc("plants", "no") - 0.03, -14, label="NO NIGHT pill")
for k in range(2):
    hit(stereo(tap_take(2 * k)), pl + reset + 0.9 + 0.8 * k, -24, label="the timer waits (nothing)", shift=-0.02, src="tap")
hit(stereo(seg("leaves", 8.00, 8.84, fi=0.25, fo=0.5, hp=200, lp=3000, peak=0.0, rate=0.7)), pl + L["never"] - 0.2, -26,
    label="NEVER: the bud droops", src="leaves")
pill(420, pl + L["never"] - 0.03, -13, label="NO FLOWERS pill")

# ---------------- SLEEP: awake in the sunlight; melatonin fizzles; the curtains close; asleep
slp = S["sleep"]
SL = {w: loc("sleep", w) for w in ("melatonin", "sleep", "only", "dark")}
bed("room_tone", 57.0, slp - 0.05, S["ring"] + 0.1, -50, lp=700, hp=150, fi=0.05, fo=0.2, label="the bedroom's air")
hit(stereo(seg("clock_tick", 22.45, 22.45 + DUR["sleep"] + 0.1, fo=0.2, hp=300, peak=-18)), slp - 0.05, -16,
    label="the bedroom clock", src="clock_tick")                                    # ticks at 22.5, 23.5 ... 27.5 s
bed("garden_day", 131.0, slp - 0.05, slp + SL["dark"] + 0.1, -48, hp=300, lp=5000, fi=0.05, fo=0.4, label="birds outside in the endless day")
for t0, (a0, a1) in [(0.3, (5.08, 6.70)), (2.05, (22.39, 23.95))]:                      # bedsheet events 3 and 7
    hit(seg("bedsheet", a0, a1, fi=0.02, fo=0.3, hp=120, peak=-12), slp + t0, -12, label="tossing and turning", src="bedsheet")
for i, a0 in enumerate((93.0, 95.3, 97.6, 99.9)):                                       # the steady fizz (93-103 s)
    hit(stereo(seg("fizz", a0, a0 + 0.35, fi=0.03, fo=0.15, hp=300, peak=-6.4)), slp + SL["melatonin"] - 0.05 + i * 0.12, -28,
        label="MELATONIN: it tries to form and fizzles in the light" if i == 0 else None, src="fizz")
pill(640, slp + SL["melatonin"] - 0.03, -14, label="MELATONIN pill")
pill(520, slp + SL["sleep"] + 0.23, -14, label="ONLY IN THE DARK pill")
hit(seg("curtain", 11.38, 12.44, fi=0.02, fo=0.2, peak=-12), slp + SL["only"] - 0.2, -10, pan=-0.3,
    label="ONLY: the curtains swish shut", src="curtain")                                 # curtain event 7
hit(seg("curtain", 7.58, 8.61, fi=0.02, fo=0.2, peak=-14), slp + SL["only"] - 0.05, -10, pan=-0.1, src="curtain")   # event 5
hit(glass_chord(2, (0.75, 1.125, 1.5), 0.12, "room", 207), slp + SL["dark"] + 0.05, -24,
    label="DARK: the melatonin gathers, eyes close", src="chime")
hit(glints(0.9, 6, 2200, 208), slp + SL["dark"], -30, src="chime")

# ---------------- RING: the twilight ring lights up; dive in; the ground in the ring
rg = S["ring"]
RGL = {w: loc("ring", w) for w in ("ring", "there", "hot", "cold", "sits")}
dive0, dive1 = RGL["there"] - 1.2, RGL["there"] - 0.1
cymbal(rg + RGL["ring"] - 0.3, rg + RGL["ring"] + 0.4, 1.0, -28, rate=1.0, tail=0.7, lp=7000, label="RING: the twilight band glows")
hit(glints(1.4, 10, 2600, 211), rg + RGL["ring"], -26, label="towns light up along it", src="chime")
pill(600, rg + RGL["ring"] - 0.03, -14, label="TWILIGHT RING pill")
cymbal(rg + dive0 - 0.1, rg + dive1 + 0.1, 1.3, -20, rate=1.0, tail=0.3, label="the dive into the ring")
whoosh(2, rg + dive0 + 0.1, 1.3, 0.7, -18, rate=0.75)
boom(rg + dive1, 1.6, -24, label="we land on the ground there")
# the twilight beds, here, on the shore and back in the share (each in its own window of the recording)
for (a0, a1), (cr, sea, bi, dw) in [((rg + dive1 - 0.3, S["proxima"] + 0.15), (113.0, 55.0, 70.5, 148.5)),
                                    ((S["share"] - 0.1, FILM), (94.0, 32.5, 85.0, 124.0))]:
    fo = 0.3 if a1 < FILM else 1.2
    ev = (lambda t: 1 - 0.25 * ramp(t, S["setting"] - 0.3, S["setting"] + 0.3)) if a1 < FILM else None   # -2.5 dB in setting
    bed("crickets", cr, a0, a1, -40, hp=150, fi=0.4, fo=fo, env=ev, label="twilight: crickets")
    bed("sea_calm", sea, a0, a1, -39, hp=120, fi=0.4, fo=fo, env=ev, label="a calm sea")
    bed("birds_evening", bi, a0, a1, -47, hp=300, fi=0.4, fo=fo, env=ev)
    bed("desert_wind", dw, a0, a1, -46, hp=200, fi=0.4, fo=fo, env=ev)
pill(700, rg + RGL["hot"] - 0.03, -14, label="TOO HOT pill")
whoosh(7, rg + RGL["hot"] - 0.2, 0.6, 0.5, -26, rate=1.2)
pill(520, rg + RGL["cold"] - 0.03, -14, label="TOO COLD pill")
hit(glints(0.5, 4, 3200, 219), rg + RGL["cold"] - 0.05, -28, src="chime")

# ---------------- SETTING: never sets, always setting
st = S["setting"]
whoosh(0, st - 0.3, 0.8, 0.4, -26, rate=0.9, label="cut: closer on the endless sunset")
bed("sea_calm", 84.0, st - 0.1, S["proxima"] + 0.15, -41, hp=120, fi=0.3, fo=0.3, label="the shore, close")
pill(640, at("setting", "never") - 0.03, -14, label="NEVER SETS pill")
flip(4, at("setting", "always") - 0.05, -12, label="flips to ALWAYS SETTING")

# ---------------- PROXIMA: red dwarfs everywhere; fly in to Proxima b
px = S["proxima"]
PXL = {w: loc("proxima", w) for w in ("worlds", "even", "closest", "proxima", "might")}
bed("space_rumble", 63.3, px, px + DUR["proxima"], -47, lp=250, hp=25, fi=0.6, fo=0.6, buf=FXB, rate=0.7,
    label="the red dwarfs' low hum")
pill(600, px + PXL["worlds"] - 0.11, -14, label="MOST STARS ARE RED DWARFS pill")
cymbal(px + PXL["even"] - 0.6, px + PXL["even"] + 0.6, 1.2, -22, rate=1.1, tail=0.35, label="EVEN: we fly in to Proxima")
whoosh(3, px + PXL["even"] - 0.4, 1.8, 0.6, -20, rate=0.65, space="space")
pill(680, px + PXL["even"] + 0.18, -14, label="4.2 LIGHT-YEARS AWAY pill")
pill(560, px + PXL["proxima"] - 0.03, -13, label="PROXIMA b pill")
pill(760, px + PXL["proxima"] - 0.27, -14, label="TIDALLY LOCKED? pill")

# ---------------- SHARE: send the plane to the friend on the day side
sh = S["share"]
tSend, tFr, tWan, tEnd = (at("share", w) for w in ("send", "friend", "wants", "end"))
FLY = 1.3
hit(inspace(tap_take(3), "field", 240), tSend - 0.02, -20, label="SEND: a tap on the phone", shift=-0.02, src="tap")
hit(inspace(seg("paper_throw", 22.90, 23.95, fi=0.03, fo=0.4, peak=-16), "field", 241), tSend + 0.04, -12,
    label="the paper plane takes off", shift=-0.05, src="paper_throw")                   # paper_throw event 14
whoosh(6, tSend + 0.06, FLY, 0.5, -20, rate=0.7, rev=True, space="field", label="it flies off toward the Sun")
pill(430, tFr - 0.3, -14, label="the magnifier opens on the friend (the day side)")
bed("cicadas", 96.0, tFr - 0.3, FILM, -46, hp=600, fi=0.3, fo=1.2, label="cicadas where the friend is")
pill(900, tSend + 0.06 + FLY, -20, label="the plane arrives")
hit(glass_chord(5, (0.9, 1.2, 1.51), 0.07, "field", 245), tWan - 0.05, -22, label="WANTS: the friend waves", src="chime")
pill(1000, tEnd - 0.03, -20, label="END: a heart pops")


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
      f"fx peak {20 * np.log10(scale_fx / common) - 1:.1f} dBFS, amb peak {20 * np.log10(scale_amb / common) - 1:.1f} dBFS; "
      f"spin_down rate {spin_rate:.3f}x")
for name in sorted(USED):
    labs = [s for s in USED[name]]
    print(f"  {name:13s} {len(labs):2d} cues: " + "; ".join(sorted(set(labs), key=labs.index)))
