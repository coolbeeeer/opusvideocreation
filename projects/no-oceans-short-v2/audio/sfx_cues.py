"""Sound design for "What If the World Had No Oceans?": every sound is a cut from a real recording.

Sources: the 15 recordings in rec/, all found and downloaded through the Openverse audio API
(https://openverse.org), Freesound uploads licensed CC0 1.0 or CC BY 3.0, plus two Jamendo music tracks
(title, creator, licence and link of each in rec/CREDITS.md). Every cut point comes from rec/SEGMENTS.md
(bed windows = the steadiest measured 10-20 s; hits = the measured event start / end / loudest point) or
from a measurement noted beside it. Nothing is synthesised: no oscillators and no generated noise.

What plays what:
  label (pill) pops      pop.wav: dry mouth pops (events 1-8, 10, 11, 15 in SEGMENTS.md), resampled
                         0.85-1.25x by pitch
  card flips             card_flip.wav takes (events 9, 11, 12, 14, 17, 4 from SEGMENTS.md)
  swells                 cymbal.wav cut so its loudest point (2.88 s, measured: event 1.02-8.30 s,
                         rise 1.86 s) lands on the cue's target time
  whooshes               whoosh.wav: one long swish (event 0.22-2.45 s, loudest at 0.63 s); slowed for long
                         moves, reversed for the paper plane flying off
  chimes / sparkles      ding.wav glass dings (events 1, 2, 4: 0.57-2.76, 7.30-9.49, 13.46-16.65 s):
                         chords = one ding at several speeds (rolled); sparkles = several short dings
                         spread over the sparkle's length
  big boom               thunder.wav (the big peal 4.33-6.86 s, loudest -10.7 dB), low-passed at 400 Hz:
                         the weather going wild, and a quiet one for "all gone"
  beds                   waves (the beach, hook and share), birds (day land: hook, rain, myth),
                         rumble (space: cover, dryearth), underwater (oxygen), wind (heat + desert,
                         cities), seagulls (cities), crickets (dusk share)
                         (each window inside the recording, no loops; bed windows = the steadiest
                         measured 10-20 s in SEGMENTS.md: waves 6.0 / 80.0, birds 0.0 / 68.0 / 102.5,
                         rumble 4.0 / 9.5, underwater 47.0, wind 52.5 / 87.0, seagulls 36.5,
                         crickets 113.0)
Processing only: trimming, fades, gain, high/low-pass EQ (high-passes against the hum SEGMENTS.md lists:
crickets 150 Hz for its 120 Hz peak, ding 250 Hz, cymbal 120 Hz, card_flip 150 Hz), speed change by
resampling (0.6-1.6x; low-passed first when sped up), reversing, layering, panning and the algorithmic
room reverb (room / inspace, which use fx.reverb). From sound_effects.py only fx.reverb is used.

Every cue time comes from the same word times and formulas the scenes use (compositions/*.html), so a sound lands on
the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds (ducked a little)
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
    "field": (0.6, 0.12, 6000),
    "room": (0.35, 0.14, 5000),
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
    env(t) shapes it over film time. The window must lie inside the recording (no loops)."""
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
POPS = [(0.24, 0.39), (1.81, 1.95), (3.53, 3.64), (5.01, 5.14),
        (7.70, 7.82), (10.99, 11.11), (14.84, 14.95), (16.46, 16.58)]   # pop.wav events 1, 2, 3, 4, 6, 8, 10, 11
POP_ORDER = (0, 1, 2, 3, 4, 5, 6, 7)
FLIPS = [(7.48, 7.69), (9.42, 9.60), (11.16, 11.35), (12.80, 12.98), (16.35, 16.62), (1.91, 2.24)]   # card_flip 9, 11, 12, 14, 17, 4
DING_LONG = {1: (0.57, 2.76), 2: (7.30, 9.49), 3: (13.46, 16.65)}     # ding.wav events 1, 2, 4
DING_SHORT = [(0.57, 2.76), (7.30, 9.49), (13.46, 16.65)]
CYM_PEAK = 2.88          # cymbal.wav: event 1.02-8.30 s, rise 1.86 s -> loudest at 2.88 s
WHOOSH_A, WHOOSH_B, WHOOSH_PEAK = 0.22, 2.45, 0.63   # whoosh.wav: the one long swish, loudest 0.41 s in
_n = {"pop": 0}


def pill(f, t, gain_db, label=None):
    """a label pops in: the mouth pop, its pitch from the old label pitch f (420-1000 Hz -> 0.85-1.25x)"""
    k = POP_ORDER[_n["pop"] % len(POPS)]
    _n["pop"] += 1
    a, b = POPS[k]
    rate = float(np.clip(0.85 + 0.40 * (f - 420.0) / 580.0, 0.85, 1.25))
    x = seg("pop", a - 0.01, b + 0.05, fi=0.001, fo=0.03, hp=90, peak=0.0, rate=rate)
    hit_peak(inspace(x, "ui", 300 + k), t, t + 0.008, gain_db, label=label, src="pop")


def flip(k, t, gain_db, label=None):
    """a counter card flipping over"""
    a, b = FLIPS[k % len(FLIPS)]
    x = seg("card_flip", a - 0.02, b + 0.05, fi=0.002, fo=0.03, hp=150, peak=0.0)
    hit_peak(inspace(x, "ui", 320 + k), t, t + 0.01, gain_db, label=label, src="card_flip")


def whoosh(t, dur, peakfrac, gain_db, rate=1.0, rev=False, space=None, lp=None, pan=0.0, label=None):
    """the long swish whose loudest point lands where the old whoosh of length `dur` peaked (t + peakfrac * dur)"""
    x = seg("whoosh", WHOOSH_A, WHOOSH_B, fi=0.01, fo=0.06, hp=80, lp=lp, peak=0.0, rate=rate, rev=rev)
    x = inspace(x, space, 340) if space else stereo(x)
    hit_peak(x, t, t + peakfrac * dur, gain_db, pan, label, src="whoosh")


def cymbal(t, target, pre, gain_db, rate=1.0, tail=0.35, lp=None, label=None, space=None):
    """cymbal.wav cut so its loudest point lands on `target`: `pre` s (film) of the rise before it, `tail` s after"""
    x = seg("cymbal", CYM_PEAK - pre * rate, CYM_PEAK + tail * rate, fi=min(0.3, 0.5 * pre), fo=0.8 * tail,
            hp=120, lp=lp, peak=0.0, rate=rate)
    x = inspace(x, space, 360) if space else stereo(x)
    hit_peak(x, t, target, gain_db, label=label, src="cymbal")


def boom(t, dur, gain_db, rate=1.0, label=None):
    """thunder, low-passed: the big peal starts at 4.33 s, so a 20 ms fade-in; 40 Hz high-pass"""
    x = seg("thunder", 4.33, min(13.64, 4.33 + dur), fi=0.02, fo=min(0.5, 0.35 * dur), hp=40, lp=400, peak=0.0, rate=rate)
    hit(stereo(x), t, gain_db, label=label, src="thunder")


def ding(a, b, rate=1.0, fo=0.15):
    return seg("ding", a - 0.005, b, fi=0.002, fo=fo, hp=250, peak=0.0, rate=rate)


def glass_chord(take, rates, gap, space, seed, gains=None):
    """one glass ding at several speeds, rolled upward: the speed ratios set the chord"""
    a, b = DING_LONG[take]
    parts = [ding(a, b, r, fo=0.4) for r in rates]
    out = np.zeros((max(len(p) + int(k * gap * SR) for k, p in enumerate(parts)), 2))
    for k, p in enumerate(parts):
        i = int(k * gap * SR)
        out[i:i + len(p)] += p * 10 ** ((gains[k] if gains else -1.5 * k) / 20)
    return inspace(out, space, seed)


JIT = (0.10, 0.55, 0.30, 0.80, 0.45, 0.65, 0.20)
STEP = (1.0, 1.26, 1.12, 1.5, 1.33, 1.19)


def glints(dur, n, f, seed, space="space"):
    """n short glass dings spread over `dur` s; takes, speeds and levels follow fixed sequences,
    the speeds scaled by the old base pitch f (2200-3200 Hz -> 0.8-1.05)"""
    base = 0.8 + 0.25 * np.clip((f - 2200.0) / 1000.0, 0, 1)
    parts = []
    for k in range(n):
        a, b = DING_SHORT[(seed + 5 * k) % len(DING_SHORT)]
        x = ding(a, b, float(np.clip(base * STEP[(seed + k) % len(STEP)], 0.6, 1.6)), fo=0.12)
        parts.append((int(dur * (k + JIT[(seed + k) % len(JIT)]) / n * SR), x * 10 ** (-(2.0 * ((seed + k) % 3)) / 20)))
    out = np.zeros((max(i + len(x) for i, x in parts), 2))
    for i, x in parts:
        out[i:i + len(x)] += x
    return inspace(out, space, seed)


# ================================================================ the cues
S = S0


def env_box(t0, t1, fi=0.3, fo=0.3):
    return lambda t: ramp(t, t0 - fi, t0) * (1 - ramp(t, t1, t1 + fo))


# ---------------- HOOK: the title lights word by word; "oceans" is blue
bed("waves", 6.0, 0.0, S["cover"], -33, hp=120, fi=0.05, fo=0.25, label="waves on the beach")
bed("birds", 0.0, 0.0, S["cover"], -46, hp=300, fi=0.05, fo=0.25, label="birds over the beach")
tWhat, tIf, tThe, tWorld, tHad, tNo, tOceans = (at("hook", w) for w in ("what", "if", "the", "world", "had", "no", "oceans"))
for k, (f, tw) in enumerate([(700, tWhat), (760, tIf), (820, tThe), (880, tWorld), (940, tHad), (970, tNo)]):
    pill(f, tw, -20, label=f"title word '{('what if the world had no'.split())[k]}'")
pill(1000, tOceans, -18, label="title word 'oceans': the sea is blue")
hit(glass_chord(1, (1.0, 1.26, 1.5), 0.05, "field", 300), tOceans, -26, src="ding")

# ---------------- COVER: the Earth, 71% and 97%, then the oceans drain away
bed("rumble", 4.0, S["cover"], S["rain"], -40, lp=400, hp=30, fi=0.5, fo=0.5, label="the near-silence of space")
t71, t97, tTake = at("cover", "71"), at("cover", "97"), at("cover", "take")
pill(660, t71, -14, label="71% OF EARTH pill")
pill(700, t97, -14, label="97% OF ITS WATER pill")
whoosh(tTake - 0.1, 1.2, 0.5, -20, rate=0.8, label="TAKE: the oceans drain away")
cymbal(tTake - 0.9, tTake + 0.1, 1.0, -26, rate=1.3, tail=0.3, label="a swell into the drain")
hit(glints(0.8, 4, 2800, 301), tTake, -26, label="the last water glints", src="ding")

# ---------------- RAIN: the rain stops; the vapour rises and gives up
bed("birds", 68.0, S["rain"], S["oxygen"], -46, hp=300, fi=0.3, fo=0.3, label="birds over the drying land")
tStops, tEvap = at("rain", "stops"), at("rain", "evaporating")
pill(700, tStops, -14, label="THE RAIN STOPS pill")
whoosh(tEvap - 0.1, 0.9, 0.5, -24, rate=0.9, label="EVAPORATING: the vapour rises off the sea")

# ---------------- OXYGEN: underwater; the lungs fill, then thin
whoosh(S["oxygen"] - 0.35, 0.9, 0.5, -24, rate=0.85, label="cut: down underwater")
bed("underwater", 47.0, S["oxygen"], S["heat"], -36, hp=60, fi=0.5, fo=0.5, label="deep sea ambience")
tHalf, tThinner = at("oxygen", "half"), at("oxygen", "thinner")
pill(700, tHalf, -14, label="ABOUT HALF THE OXYGEN pill")
whoosh(tThinner - 0.1, 0.8, 0.5, -24, rate=0.9, rev=True, label="THINNER: the air leaves the lungs")

# ---------------- HEAT: the thermometer climbs, the weather goes wild
bed("wind", 52.5, S["heat"], S["myth"], -30, hp=90, fi=0.5, fo=0.5, label="hot wind over heat and desert")
t90, tColder, tWild = at("heat", "90"), at("heat", "colder"), at("heat", "wild")
pill(700, t90, -14, label="90% OF THE HEAT pill")
flip(0, t90, -12, label="the thermometer climbs past 90")
flip(1, tColder, -14, label="the thermometer drops on 'colder'")
boom(tWild, 2.5, -14, label="distant thunder as the weather goes wild")

# ---------------- DESERT: the sea floor, the biggest desert on Earth
tBiggest = at("desert", "biggest")
pill(700, tBiggest, -14, label="BIGGEST DESERT ON EARTH pill")

# ---------------- MYTH: the trees do not make it; the plankton do
bed("birds", 102.5, S["myth"], S["cities"], -46, hp=300, fi=0.3, fo=0.3, label="birds in the rainforest")
tPlankton, tOceanIs = at("myth", "plankton"), at("myth", "ocean", 2)
pill(700, tPlankton, -14, label="PLANKTON ~50% pill")
hit(glass_chord(2, (0.9, 1.2, 1.51), 0.07, "field", 360), tOceanIs, -22,
    label="THE OCEAN IS: the plankton flare", src="ding")

# ---------------- CITIES: the harbour dries; everything is gone
bed("seagulls", 36.5, S["cities"], S["dryearth"], -46, hp=300, fi=0.3, fo=0.3, label="seagulls over the dry harbour")
bed("wind", 87.0, S["cities"], S["dryearth"], -34, hp=90, fi=0.3, fo=0.3, label="dry wind in the desert towns")
tGone = at("cities", "gone")
pill(700, tGone - 0.5, -14, label="GONE IN ONE GENERATION pill")
boom(tGone, 1.5, -24, label="a low distant rumble as everything is gone")

# ---------------- DRYEARTH: the dry planet, hotter and quieter
whoosh(S["dryearth"] - 0.35, 0.9, 0.5, -24, rate=0.85, space="space", label="cut: back out to space")
bed("rumble", 9.5, S["dryearth"], S["share"], -40, lp=400, hp=30, fi=0.5, fo=0.5, label="the near-silence of space")
tHotter = at("dryearth", "hotter")
cymbal(tHotter - 0.9, tHotter + 0.1, 1.0, -26, rate=1.3, tail=0.3, label="a swell into the warm wash")

# ---------------- SHARE: dusk on the beach; send the plane to the friend
bed("crickets", 113.0, S["share"], FILM, -40, hp=150, fi=0.4, fo=1.2, label="crickets at dusk")
bed("waves", 80.0, S["share"], FILM, -33, hp=120, fi=0.4, fo=1.2, label="the waves come back")
tSend, tMiss = at("share", "Send"), at("share", "miss")
whoosh(tSend + 0.06, 1.4, 0.5, -20, rate=0.7, rev=True, space="field", label="SEND: the paper plane flies off")
pill(1000, tMiss, -20, label="a heart pops as the friend waves")
hit(glass_chord(3, (1.0, 1.26, 1.5), 0.05, "field", 370), tMiss - 0.05, -22, src="ding")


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
