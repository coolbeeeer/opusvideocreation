"""Sound design for "What If the Sun Was Blue?": every sound is a cut from a real recording.

Sources: the 14 recordings in rec/, all found and downloaded through the Openverse audio API
(https://openverse.org), Freesound uploads licensed CC0 1.0 or CC BY 3.0, plus two Jamendo music tracks
(title, creator, licence and link of each in rec/CREDITS.md). Every cut point comes from rec/SEGMENTS.md
(bed windows = the steadiest measured 10-20 s; hits = the measured event start / end / loudest point) or
from a measurement noted beside it. Nothing is synthesised: no oscillators and no generated noise.

What plays what:
  label (pill) pops      pop.wav: 15 dry mouth pops in a fixed rotation, resampled 0.85-1.25x (the old pitch order)
  card flips             card_flip.wav takes (events 9, 12, 14, 11, 4, 17 from SEGMENTS.md)
  swells                 cymbal.wav cut so its loudest point (5.23 s, measured: event 1.80 s, rise 3.43 s)
                         lands on the cue's target time
  whooshes               whoosh.wav: one deep whoosh (event 0.22-2.45 s, loudest at 0.63 s); slowed for long
                         moves, reversed for the paper plane flying off
  chimes / sparkles      chime.wav wine-glass dings: chords = one ding at several speeds (rolled); sparkles =
                         several short dings spread over the old sparkle's length
  big boom               thunder.wav (event 1.27-9.97 s, loudest at 3.31 s), low-passed at 400 Hz: the supernova
  ticks                  tick.wav: 8 clock ticks (events 1-8 from SEGMENTS.md), the uv timer
  beds                   birds (day park), boil + fire (the boiling sea and burning forests), rumble (space),
                         crickets (dusk share) (each window inside the recording, no loops)
Processing only: trimming, fades, gain, high/low-pass EQ (high-passes against the hum SEGMENTS.md lists:
crickets 150 Hz, chime 250 Hz, cymbal 120 Hz, tick 300 Hz), speed change by resampling (0.6-1.6x;
low-passed first when sped up), reversing, layering, panning and the algorithmic room reverb
(room / inspace, which use fx.reverb). From sound_effects.py only fx.reverb is used.

Every cue time comes from the same word times and formulas the scenes use (compositions/*.html), so a sound lands on
the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: birds, boil, fire, rumble, crickets (ducked a little)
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
CHIME_LONG = {1: (0.57, 2.76), 2: (7.30, 9.49), 5: (14.51, 16.65), 7: (23.03, 24.27), 14: (35.85, 37.21)}
CHIME_SHORT = [(11.90, 12.61), (19.65, 20.52), (26.17, 26.74), (26.74, 27.26), (39.25, 40.08), (42.88, 43.56),
               (44.99, 45.40), (46.82, 47.64), (47.64, 47.99), (49.79, 50.31), (50.47, 50.89), (51.20, 51.50)]
TICKS = [(0.02, 0.17), (0.74, 0.87), (1.49, 1.62), (2.21, 2.32), (2.94, 3.10), (3.68, 3.83), (4.44, 4.59), (5.17, 5.29)]
CYM_PEAK = 5.23          # cymbal.wav: event 1.80-8.56 s, rise 3.43 s -> loudest at 5.23 s
WHOOSH_A, WHOOSH_B, WHOOSH_PEAK = 0.22, 2.45, 0.63   # whoosh.wav: the one deep whoosh, loudest 0.41 s in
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


def whoosh(t, dur, peakfrac, gain_db, rate=1.0, rev=False, space=None, lp=None, pan=0.0, label=None):
    """the deep whoosh whose loudest point lands where the old whoosh of length `dur` peaked (t + peakfrac * dur)"""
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
    """thunder, low-passed: it starts at 1.27 s, so a 20 ms fade-in; 40 Hz high-pass"""
    x = seg("thunder", 1.27, min(9.97, 1.27 + dur), fi=0.02, fo=min(0.5, 0.35 * dur), hp=40, lp=400, peak=0.0, rate=rate)
    hit(stereo(x), t, gain_db, label=label, src="thunder")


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


def tick_take(k):
    a, b = TICKS[k % len(TICKS)]
    return seg("tick", a, b, fi=0.002, fo=0.06, hp=300, peak=0.0)       # the takes peak at -24 to -28 dBFS


# ================================================================ the cues
S = S0


def env_box(t0, t1, fi=0.3, fo=0.3):
    return lambda t: ramp(t, t0 - fi, t0) * (1 - ramp(t, t1, t1 + fo))


# ---------------- the day park: birds under every day scene (hook, temp, swap, uv, glad)
bed("birds", 1.5, 0.0, S["uv"] + DUR["uv"], -46, hp=300, fi=0.05, fo=0.25, label="birds in the park")
bed("birds", 36.0, S["glad"], S["share"], -46, hp=300, fi=0.05, fo=0.25, label="birds again in the glad scene")

# ---------------- HOOK: the title lights word by word; the Sun flickers blue on "blue"
tWhat, tIf, tThe, tSun, tWas, tBlue = (at("hook", w) for w in ("what", "if", "the", "sun", "was", "blue"))
for k, (f, tw) in enumerate([(700, tWhat), (760, tIf), (820, tThe), (880, tSun), (940, tWas)]):
    pill(f, tw, -20, label=f"title word '{('what if the sun was'.split())[k]}'")
pill(1000, tBlue, -18, label="title word 'blue': the Sun flickers blue")
hit(glass_chord(14, (1.0, 1.26, 1.5), 0.05, "field", 300), tBlue, -26, src="chime")

# ---------------- TEMP: the thermometer climbs; the pill flips to OVER 10,000 DEGREES
t5500, tOver = at("temp", "5,500"), at("temp", "over")
pill(660, t5500, -14, label="5,500 DEGREES pill")
flip(0, tOver - 0.05, -12, label="flips to OVER 10,000 DEGREES")
hit(glints(0.6, 5, 2800, 301), tOver, -26, src="chime")

# ---------------- SWAP: the Sun slides gold to blue; 9X BRIGHTER
tSwap, tNine = at("swap", "swap"), at("swap", "nine")
whoosh(tSwap - 0.1, 1.2, 0.5, -20, rate=0.8, label="SWAP: the Sun turns blue")
cymbal(tNine - 0.9, tNine + 0.1, 1.0, -26, rate=1.3, tail=0.3, label="a swell into 'nine'")
pill(700, tNine, -14, label="9X BRIGHTER pill")

# ---------------- UV: violet beams; the timer counts 60 to 30 to UNDER A MINUTE
tUV, tUnder, tShade, tSave = (at("uv", w) for w in ("ultraviolet", "under", "shade", "save"))
whoosh(S["uv"] - 0.35, 0.9, 0.5, -24, rate=0.85, label="cut: into the ultraviolet")
pill(700, tUV, -14, label="30X ULTRAVIOLET pill")
hit(glints(1.0, 6, 2800, 310), tUV, -26, label="the violet beams come down", src="chime")
for k, tf in enumerate([tUnder - 0.6, tUnder, tUnder + 0.6, tUnder + 1.2]):
    hit(stereo(tick_take(k)), tf, -16, label="the timer ticks" if k == 0 else None, shift=-0.02, src="tick")
flip(1, tUnder - 0.66, -12, label="timer flips to 60 SECONDS")
flip(2, tUnder + 0.34, -12, label="timer flips to 30 SECONDS")
flip(3, tUnder + 1.14, -12, label="timer flips to UNDER A MINUTE")
whoosh(tShade - 0.1, 0.8, 0.5, -24, rate=0.9, rev=True, label="SHADE: the beams dip for a beat")
pill(600, tSave - 0.03, -14, label="SAVE: the sunglasses do not save you")

# ---------------- HEAT: the sea boils, the forests burn, the sky turns blinding white
tBoil, tWhite = at("heat", "boil"), at("heat", "white")
whoosh(S["heat"] - 0.2, 0.8, 0.5, -22, rate=0.9, label="cut: into the heat")
bed("boil", 14.5, S["heat"], S["myth"], -33, hp=90, fi=0.5, fo=0.5, label="the sea boils")
bed("fire", 9.5, S["heat"], S["myth"], -40, hp=150, fi=0.5, fo=0.5, label="the forests burn")
cymbal(tWhite - 0.9, tWhite + 0.1, 1.0, -26, rate=1.3, tail=0.3, label="a swell into 'white'")
pill(700, tWhite, -14, label="BLINDING WHITE pill")

# ---------------- MYTH: Superman under the blue sun; we just burn
tSuper, tStronger, tBurnt = (at("myth", w) for w in ("Superman", "stronger", "burnt"))
pill(700, tSuper, -14, label="SUPERMAN pill")
whoosh(tStronger - 0.1, 1.0, 0.5, -20, rate=1.0, label="STRONGER: the cape swishes")
pill(760, tStronger, -14, label="BLUE SUN = STRONGER pill")
pill(500, tBurnt, -18, label="BURNT: we just burn")

# ---------------- SUPERNOVA: the blue star lives fast, dies young, and bursts
tFast, tBillions, tNova = (at("supernova", w) for w in ("fast", "billions", "supernova"))
whoosh(S["supernova"] - 0.35, 0.9, 0.5, -24, rate=0.85, space="space", label="cut: out to space")
bed("rumble", 9.5, S["supernova"], S["glad"], -40, lp=400, hp=30, fi=0.5, fo=0.5, label="the near-silence of space")
pill(700, tFast, -14, label="LIVES FAST, DIES YOUNG pill")
pill(660, tBillions, -14, label="BILLIONS OF YEARS pill")
cymbal(tNova - 1.2, tNova + 0.3, 1.2, -24, rate=1.0, tail=0.8, label="a swell into the supernova")
x = seg("thunder", 1.27, 9.97, fi=0.02, fo=1.0, hp=40, lp=400, peak=0.0)
hit_peak(inspace(x, "space", 340), tNova, tNova + 0.4, -10, label="SUPERNOVA: the star bursts", src="thunder")

# ---------------- GLAD: the gold Sun is back; a warm chord
hit(glass_chord(2, (0.75, 1.125, 1.5), 0.12, "field", 350), at("glad", "glad"), -24,
    label="GLAD: a warm chord as the gold Sun comes back", src="chime")

# ---------------- SHARE: send the plane to the friend under the parasol
tSend, tMinute = at("share", "Send"), at("share", "minute")
bed("crickets", 113.0, S["share"], FILM, -40, hp=150, fi=0.4, fo=1.2, label="crickets at dusk")
whoosh(tSend + 0.06, 1.4, 0.5, -20, rate=0.7, rev=True, space="field", label="SEND: the paper plane flies off")
pill(1000, tMinute, -20, label="MINUTE: a heart pops as the friend waves")
hit(glass_chord(5, (0.9, 1.2, 1.51), 0.07, "field", 360), tMinute - 0.05, -22, src="chime")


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
