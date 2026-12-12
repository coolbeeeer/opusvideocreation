"""Sound design for "Could We Survive on a Rogue Planet With No Sun?".

Real recordings first: CC0 field and foley recordings in rec/ (Freesound and BigSoundBank; licences and links in
rec/CREDITS.md, measured cut points in rec/SEGMENTS.md): a real snowstorm and a wind machine, frozen-lake booms and an
ice-field rumble, icicles, hydrophones under lake ice, a fumarole and a hot spring, bubbles, an old freight lift, a
nuclear-plant pump room, a crowd in a reverberant hall, cave drips, a sprinkler. Synthesis only adds what recordings
can't: the label pops, the counter flips, the sub-bass weight under the big beats, sweeps for things that move through
space, and the near-silence of space itself.

Every cue time comes from the same word times and the same formulas the scenes use (compositions/*.html), so a sound
lands on the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: space tone, wind, water, cave, machines (ducked a little under the voice)
Also writes sfx_cues.log (every labelled cue) and sfx_levels.txt (the peak of each cue in the written file).
"""
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d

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


# ---------------------------------------------------------------- timing (twins of K.t and the scenes' formulas)
def at(scene, word, n=1):
    return cues.w(word, n, S0[scene])


def we(scene, word, n=1):
    """film time a word ends"""
    key, k = "".join(c for c in word.lower() if c.isalnum()), 0
    for wk, t, e in cues.T["words"]:
        if t >= S0[scene] and wk == key:
            k += 1
            if k == n:
                return e
    raise KeyError(word)


def loc(scene, word, n=1):
    """scene-local time of a word, like the scenes' at()"""
    return at(scene, word, n) - S0[scene]


def sm(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


# ---------------------------------------------------------------- signal helpers
def tax(d):
    return np.arange(int(round(d * SR))) / SR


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
    n = int(len(x) / rate) - 1
    pos = np.arange(n) * rate
    i = pos.astype(int)
    fr = pos - i
    return gmul(x[i], 1 - fr) + gmul(x[i + 1], fr)


def expand(x, thr_db, ratio=3.0, rel=0.05):
    """downward expander: keeps hits, pushes the recording's background down between them"""
    m = np.max(np.abs(x), axis=1) if x.ndim == 2 else np.abs(x)
    e = uniform_filter1d(maximum_filter1d(m, int(0.006 * SR)), int(rel * SR))
    edb = 20 * np.log10(e + 1e-9)
    return gmul(x, np.where(edb < thr_db, 10 ** ((edb - thr_db) * (ratio - 1) / 20), 1.0))


def seg(name, a0, a1, fi=0.004, fo=0.04, hp=None, lp=None, peak=None, rate=1.0, gate=None):
    x = R(name)[int(a0 * SR):int(a1 * SR)]
    if rate != 1.0:
        x = resample(x, rate)
    x = filt(x, hp, lp)
    if gate is not None:
        x = expand(x, pk(x) + gate)
    x = fade(x, fi, fo)
    return to_peak(x, peak) if peak is not None else x


def room(x, tail, mix, damp=4000, seed=1):
    """the space a sound happens in (decorrelated left/right tails)"""
    x = stereo(x)
    return np.stack([fx.reverb(x[:, 0], tail, mix, seed, damp), fx.reverb(x[:, 1], tail, mix, seed + 7, damp)], 1)


SPACE = {  # tail s, wet mix, damping Hz
    "ui": (0.35, 0.18, 6000),       # the labels: a little air, no room
    "space": (2.6, 0.32, 3000),     # big, soft, dark
    "snow": (0.5, 0.10, 2500),      # open snowfield: snow soaks up reflections
    "water": (1.2, 0.35, 1200),     # under water: muffled, long
    "cave": (2.2, 0.34, 2800),      # the cavern
    "shaft": (0.7, 0.30, 2200),     # the lift shaft
}


def inspace(x, space, seed=1):
    tail, mix, damp = SPACE[space]
    return room(x, tail, mix, damp, seed)


def put(buf, x, t, gain_db=0.0, pan=0.0, label=None):
    x = np.asarray(x, float)
    th = (pan + 1) * np.pi / 4
    if x.ndim == 1:
        x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    elif pan:
        x = x * np.array([np.cos(th), np.sin(th)]) * np.sqrt(2)
    i = int(round(t * SR))
    if i < 0:
        x, i = x[-i:], 0
    j = min(N, i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * 10 ** (gain_db / 20)
    if label:
        LOG.append((round(t, 3), label))


def hit(x, t, gain_db=0.0, pan=0.0, label=None):
    put(FXB, x, t, gain_db, pan, label)


@lru_cache(maxsize=None)
def bed_gain(name, offset, lp, hp, target):
    x = filt(R(name)[int(offset * SR):int((offset + min(FILM, 30)) * SR)], hp, lp)
    return target - rms_db(x)


def bed(name, offset, t0, t1, rms, lp=None, hp=None, fi=0.3, fo=0.3, pan=0.0, buf=None, env=None, label=None):
    """a piece of a continuous background: source time = offset + (film time - t0); env(t) shapes it over film time"""
    x = R(name)
    i0, n = int(offset * SR), int((t1 - t0) * SR)
    y = np.concatenate([x] * (1 + (i0 + n) // len(x)))[i0:i0 + n]
    y = fade(filt(y, hp, lp), fi, fo) * 10 ** (bed_gain(name, offset, lp, hp, rms) / 20)
    if env is not None:
        y = gmul(y, env(t0 + np.arange(len(y)) / SR))
    put(AMB if buf is None else buf, y, t0, 0.0, pan, label)


def ramp(t, a, b):
    return sm((np.asarray(t) - a) / (b - a)) if b > a else (np.asarray(t) >= a) * 1.0


# ---------------------------------------------------------------- synthesised layers
def pill_pop(f=620.0, seed=1):
    """a label popping in: a rounded bloop that bends up, its octave, a tiny click"""
    t = tax(0.2)
    fr = f * (0.72 + 0.5 * (1 - np.exp(-t / 0.02)))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.05)
    y += 0.3 * np.sin(2 * np.pi * np.cumsum(fr * 2) / SR) * np.exp(-t / 0.022)
    y += fx.bandpass(fx.noise(0.2, seed), 2200, 7000) * np.exp(-t / 0.003) * 0.3
    return inspace(fade(y, 0.0008, 0.05), "ui", seed)


def flip_tick(f=1500.0, seed=2):
    """a counter card flipping over"""
    t = tax(0.09)
    y = fx.bandpass(fx.noise(0.09, seed), 1500, 6500) * np.exp(-t / 0.004) * 0.8
    y += np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) * 0.5 + np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t / 0.02) * 0.3
    return inspace(fade(y, 0.0004, 0.02), "ui", seed)


def sub_boom(f0=62.0, f1=34.0, dur=2.4, tau=0.7, seed=3, knock=0.6):
    """weight under a big beat: a falling sine with a soft noise thud"""
    t = tax(dur)
    f = f1 + (f0 - f1) * np.exp(-t / 0.12)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)
    y += fx.lowpass(fx.noise(dur, seed), 400, 2) * np.exp(-t / 0.05) * knock
    return fade(np.tanh(1.3 * y), 0.001, 0.4)


def swell(dur, lo=150.0, hi=2500.0, seed=4, curve=2.2):
    """reverse-cymbal-like rise: noise that brightens and grows into a hit at its end"""
    t = tax(dur)
    u = (t / dur) ** curve
    x = fx.noise(dur, seed)
    a = fx.bandpass(x, lo, lo * 4) * (1 - u) + fx.bandpass(x, hi * 0.5, hi * 2.5) * u
    return fade(a * u, 0.01, 0.01)


def sweep_tone(dur, f0, f1, seed=5, harm=(1.0, 0.35, 0.15), tau=None):
    """a gliding tone with a few harmonics (things growing, shrinking, powering up or down)"""
    t = tax(dur)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm))
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 if tau is None else np.exp(-t / tau)
    return fade(y * env, 0.01, 0.05)


def space_tone(dur, seed=6):
    """the 'sound' of empty space: a very low rumble and a faint high air, both barely there"""
    lo = fx.lowpass(fx.noise(dur, seed), 110, 2)
    hi = fx.bandpass(fx.noise(dur, seed + 1), 2500, 7000) * 0.05
    t = tax(dur)
    wob = 1 + 0.25 * np.sin(2 * np.pi * 0.07 * t) * np.sin(2 * np.pi * 0.031 * t + 1)
    y = np.stack([lo * wob + hi, fx.lowpass(fx.noise(dur, seed + 2), 110, 2) * wob + hi[::-1]], 1)
    return fade(y, 0.5, 0.5)


def sparkle(dur=0.9, n=6, base=2600.0, seed=7):
    """a few glassy pings (stars coming out, frost forming, microbes lighting up)"""
    rng = np.random.default_rng(seed)
    out = np.zeros(int(dur * SR) + int(0.8 * SR))
    for k in range(n):
        t0 = rng.uniform(0, dur)
        f = base * rng.choice([1, 1.25, 1.5, 2.0, 2.5])
        t = tax(0.7)
        s = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t / 0.18)
        i = int(t0 * SR)
        out[i:i + len(s)] += s * rng.uniform(0.4, 1.0)
    return inspace(fade(out, 0.002, 0.2), "space", seed)


def buzz_on(dur=1.4, seed=8):
    """grow lamps striking: two ticks, a flicker, then a steady electric hum"""
    t = tax(dur)
    hum = (np.sin(2 * np.pi * 100 * t) + 0.5 * np.sin(2 * np.pi * 200 * t) + 0.25 * np.sign(np.sin(2 * np.pi * 100 * t)) * 0.3)
    fl = np.clip((t - 0.3) / 0.6, 0, 1) * (0.6 + 0.4 * (np.sin(2 * np.pi * 9 * t) > -0.4))
    y = fx.lowpass(hum, 2500, 2) * fl * 0.5
    for t0 in (0.0, 0.16, 0.34):
        i = int(t0 * SR)
        c = fx.bandpass(fx.noise(0.03, seed + int(t0 * 100)), 2000, 8000) * np.exp(-tax(0.03) / 0.003)
        y[i:i + len(c)] += c
    return fade(y, 0.001, 0.3)


def squish(f0=420.0, seed=9):
    """a microbe wiggling: a soft wet bend"""
    t = tax(0.22)
    f = f0 * (1.2 - 0.5 * t / 0.22) * (1 + 0.15 * np.sin(2 * np.pi * 26 * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.22) ** 1.5
    return inspace(fade(fx.lowpass(y, 1800, 2), 0.002, 0.03), "water", seed)


def wiggle_tick(f=2200.0, seed=10):
    """a tiny blink"""
    t = tax(0.06)
    y = np.sin(2 * np.pi * f * (1 - 0.3 * t / 0.06) * t) * np.exp(-t / 0.012)
    return fade(y, 0.0005, 0.01)


# ================================================================ the cues
Wd = at  # film time of a word in a scene
# ---------------- space tone under every space shot (hook, rogue, fling, shrink, the ending, the hydrogen world)
for t0, t1, lvl in [(0.0, S0["year"] + 0.3, -50), (S0["ending"], FILM, -50), (S0["hydro"], S0["hydro"] + loc("hydro", "under") + 0.2, -50)]:
    x = space_tone(t1 - t0, seed=int(t0) + 6)
    put(AMB, x * 10 ** ((lvl - rms_db(x)) / 20), t0)
LOG.append((0.0, "space tone (hook to week, the hydrogen world's approach, the ending)"))

# ---------------- HOOK: planets drift past; TRILLIONS; a big planet slides in on "drifting"; NO SUN
tTril, tDrift, tNo = Wd("hook", "trillions"), Wd("hook", "drifting"), Wd("hook", "no")
hit(stereo(fx.whoosh(3.6, peak=0.25, lo=(50, 260), hi=(260, 1200), seed=11)), 0.0, -14, label="the film opens: a big planet drifts in (deep, slow)")
hit(pill_pop(560, 13), tTril - 0.06 + 0.03, -12, label="TRILLIONS pill")
hit(pill_pop(500, 14), tNo - 0.02 + 0.03, -12, label="NO SUN pill")

# ---------------- ROGUE: the title lights word by word; a little person pops up and gets hit by the cold
tRog, tPla, tSurv = Wd("rogue", "rogue"), Wd("rogue", "planets"), Wd("rogue", "survive")
hit(stereo(swell(0.9, 200, 3000, seed=15)), tRog - 0.9, -20, label="rise into the title")
hit(stereo(sub_boom(58, 36, 2.6, 0.8, seed=16)), tRog, -11, label="ROGUE: title hit")
hit(inspace(sweep_tone(1.6, 880, 860, seed=17, harm=(1.0, 0.2, 0.08), tau=0.5), "space", 17), tRog, -26, label="title shimmer")
hit(stereo(sub_boom(66, 44, 1.6, 0.5, seed=18, knock=0.3)), tPla, -16, label="PLANETS: second hit")
hit(pill_pop(820, 19), tSurv - 0.05, -14, label="the little person pops up")
hit(inspace(seg("snow_steps2", 10.29, 10.67, fo=0.08, hp=150, peak=-14), "snow", 20), tSurv + 0.12, -6, label="boots land in snow")
bed("wind_cold", 47.5, tSurv - 0.2, S0["fling"] + 0.4, -40, lp=3000, hp=200, fi=0.5, fo=0.5, label="a thin cold wind on the rogue planet")

# ---------------- FLING: a red dwarf swoops in, yanks Earth off its orbit, Earth slingshots away
tPass, tFl = Wd("fling", "passing"), Wd("fling", "flings")
hit(pill_pop(640, 21), tPass - 0.05 + 0.03, -13, label="PASSING STAR pill")
hit(stereo(fx.whoosh(1.9, peak=0.85, lo=(90, 500), hi=(500, 3000), seed=22)), tFl - 1.85, -13, pan=0.3, label="the star swoops in")
hit(stereo(sub_boom(70, 40, 1.8, 0.45, seed=23, knock=0.5)), tFl, -12, label="the yank")
zing = sweep_tone(0.7, 300, 1400, seed=24, harm=(1.0, 0.5, 0.25))
hit(inspace(zing, "space", 24), tFl - 0.05, -22, pan=0.2, label="slingshot zing")
away = stereo(fx.whoosh(2.2, peak=0.25, lo=(300, 1500), hi=(1500, 5000), seed=25))[::-1]   # loud first, then gone
hit(away, tFl + 0.05, -18, pan=0.5, label="Earth flies away (whoosh fading out)")

# ---------------- SHRINK: the Sun dwindles to a point; daylight drains; stars come out
tSh, tStar = Wd("shrink", "shrinks"), at("shrink", "star")
d = (tStar + 0.25) - (tSh - 0.1)
hit(inspace(sweep_tone(d + 0.6, 220, 55, seed=26, harm=(1.0, 0.5, 0.3, 0.15)), "space", 26), tSh - 0.1, -23, label="the Sun's warmth drains away (falling tone)")
hit(stereo(fx.whoosh(d, peak=0.2, lo=(200, 900), hi=(900, 3000), seed=27))[::-1], tSh - 0.1, -23, label="pulling away from the Sun")
hit(sparkle(1.2, 7, 2400, seed=28), tStar - 0.2, -24, label="stars come out")

# ---------------- WEEK: DAY 1, DAY 4, 1 WEEK; ice creeps over the oceans
tWeek, tOce, tOver = Wd("week", "week"), Wd("week", "oceans"), Wd("week", "over")
hit(pill_pop(600, 29), S0["week"] + 0.05 + 0.03, -13, label="DAY 1 pill")
hit(flip_tick(1500, 30), S0["week"] + 0.42, -14, label="flip to DAY 4")
hit(flip_tick(1700, 31), tWeek - 0.04, -13, label="flip to 1 WEEK")
ice_t0, ice_t1 = tOce - 0.2, tOver + 0.5
for k, (a0, a1) in enumerate([(2.81, 4.2), (7.15, 8.61), (9.53, 11.2), (21.72, 23.08)]):
    hit(inspace(seg("ice_crack2", a0, a1, fo=0.2, hp=900, peak=-20 - k), "space", 32 + k), ice_t0 + k * (ice_t1 - ice_t0) / 4, -4, pan=[-0.4, 0.4, -0.2, 0.3][k],
        label="sea ice creeping (crackle)" if k == 0 else None)
hit(inspace(seg("ice_tinkle", 6.5, 7.3, fo=0.2, hp=1500, peak=-22), "space", 36), tOver - 0.1, -4, label="frost tinkle")
bed("wind_cold", 52.0, tOce - 0.4, S0["year"] + 0.8, -46, lp=1800, hp=300, fi=1.2, fo=0.6, label="a cold whistle rising")

# ---------------- YEAR: the town on the snow; -18, -40, -73; windows and the street lamp go dark
yr = S0["year"]
t73 = Wd("year", "73")
hit(pill_pop(520, 37), yr + 0.02 + 0.03, -13, label="-18 C pill")
hit(pill_pop(700, 38), Wd("year", "year") - 0.05 + 0.03, -14, label="1 YEAR pill")
hit(flip_tick(1300, 39), yr + 1.25, -13, label="flip to -40")
hit(flip_tick(1100, 40), t73 - 0.05, -12, label="flip to -73")
hit(inspace(sweep_tone(2.2, 1800, 700, seed=41, harm=(1.0, 0.2), tau=None), "snow", 41), yr + 0.1, -30, label="the thermometer drops (glassy fall)")
for i, ta in enumerate([0.5, 0.85, 1.3, 1.75, 2.25]):
    c = fx.lowpass(np.concatenate([fx.bandpass(fx.noise(0.03, 42 + i), 800, 4000) * np.exp(-tax(0.03) / 0.004), np.zeros(int(0.1 * SR))]), 4000, 2)
    hit(inspace(c, "snow", 42 + i), yr + ta + 0.2, -22 - (2 if i < 2 else 0), pan=[-0.1, 0.25, -0.3, 0.1, 0.4][i], label="a house goes dark" if i == 0 else None)
lamp = fx.bandpass(fx.noise(0.25, 47), 1500, 6000) * (np.random.default_rng(47).random(int(0.25 * SR)) > 0.7) * 0.6
lamp = np.concatenate([lamp, sweep_tone(0.25, 120, 40, seed=48, harm=(1.0, 0.6, 0.3), tau=0.06)])
hit(inspace(lamp, "snow", 48), yr + 1.98, -22, pan=-0.05, label="the street lamp fizzles out")
bed("wind_cold2", 20.0, yr - 0.3, S0["deep"] + 0.3, -34, lp=6000, hp=90, fi=0.8, fo=0.4, label="snowstorm (real Nor'easter)")
bed("wind_cold", 47.5, yr, S0["deep"], -44, lp=2600, hp=400, fi=1.0, fo=0.5, pan=0.3)

# ---------------- FOOD: the chain's labels; the plant dies; the arrows snap; the sheep lies down; the person shivers
fd = S0["food"]
tPl, tDie, tFood, tCh, tCol = (Wd("food", w) for w in ("plants", "die", "food", "chain", "collapses"))
for i, f0 in enumerate([520, 600, 690]):
    hit(pill_pop(f0, 49 + i), fd + 0.05 + i * 0.12 + 0.03, -15, pan=[-0.5, 0, 0.5][i], label="PLANTS / ANIMALS / US" if i == 0 else None)
for i, ta in enumerate([0.35, 0.5]):
    hit(stereo(fx.whoosh(0.3, peak=0.5, lo=(800, 2500), hi=(2500, 8000), seed=52 + i)), fd + ta, -26, pan=[-0.25, 0.3][i], label="arrows draw in" if i == 0 else None)
hit(inspace(seg("ice_tinkle", 10.06, 11.39, fo=0.3, hp=1200, peak=-22), "snow", 54), tPl, -6, pan=-0.5, label="frost grips the plant")
creak = fx.creak(1.1, 140, seed=55)
hit(inspace(fx.lowpass(creak, 2000, 2), "snow", 55), tDie - 0.05, -26, pan=-0.5, label="the stem bends (dry creak)")
hit(pill_pop(470, 56), tFood - 0.05 + 0.03, -13, label="FOOD CHAIN pill")
for k, (tt, pan) in enumerate([(tCh + 0.05, -0.25), (tCol - 0.02, 0.3)]):
    s = seg("ice_crack2", [2.81, 19.41][k], [2.81, 19.41][k] + 0.35, fo=0.12, hp=600, peak=-10)
    hit(inspace(np.concatenate([stereo(fx.snap(0.08, 57 + k)) * 0.8, np.zeros((int(0.02 * SR), 2))]) , "ui", 57 + k), tt, -13, pan, label="arrow snaps" if k == 0 else None)
    hit(inspace(s, "snow", 59 + k), tt, -9, pan)
hit(inspace(seg("snow_steps2", 17.34, 18.08, fi=0.02, fo=0.2, hp=80, lp=2500, peak=-12), "snow", 61), tCh + 0.1 + 0.55, -10, pan=0.0, label="the sheep sinks into the snow")
hit(stereo(sub_boom(80, 50, 0.6, 0.15, seed=62, knock=0.4)), tCh + 0.1 + 0.6, -24, label="its soft weight")
bed("wind_cold2", 26.0, tCol - 0.1, S0["deep"] + 0.2, -36, lp=5000, hp=200, fi=0.3, fo=0.4, pan=0.4, label="a gust as the person shivers")

# ---------------- DEEP: under the sea ice; 1 / 10 / 100 / 1,000 YEARS; fish caught one by one; frozen solid
dp = S0["deep"]
tSol = Wd("deep", "solid")
for i, (ta, f0) in enumerate([(0.05, 0), (0.32, 1500), (loc("deep", "thousand") - 0.02, 1650), (loc("deep", "years") - 0.05, 1800)]):
    hit(pill_pop(560, 63) if f0 == 0 else flip_tick(f0, 63 + i), dp + ta + (0.03 if f0 == 0 else 0), -13, label="year counter" if i == 0 else None)
bed("underwater", 62.5, dp - 0.15, S0["air"] + 0.2, -38, lp=1500, fi=0.25, fo=0.25, label="under the ice (hydrophone)")
bed("underwater2", 46.0, dp, S0["air"], -46, hp=900, lp=6000, fi=0.6, fo=0.3, pan=-0.2)
tEnd = (tSol - dp) + 0.1
def bottom(t):
    u = np.clip((t - 0.2) / (tEnd - 0.2), 0, 1)
    return 430 + (1660 - 430) * (sm(u) * 0.6 + 0.4 * u)
for i, y in enumerate([610, 810, 1040, 1250, 1450]):
    lo, hi = 0.0, DUR["deep"] + 2
    for _ in range(30):
        m = (lo + hi) / 2
        if bottom(m) < y + 24:
            lo = m
        else:
            hi = m
    a0 = [6.5, 10.45, 12.13, 14.04, 6.77][i]
    hit(inspace(seg("ice_tinkle", a0, a0 + 0.45, fo=0.15, hp=1500, peak=-18), "water", 66 + i), dp + hi - 0.05, -8, pan=[-0.4, 0.2, -0.2, 0.4, -0.3][i],
        label="a fish is caught in the ice" if i == 0 else None)
for k, (a0, a1, tt, g) in enumerate([(10.86, 12.6, dp + 0.25 * (tSol - dp), -9), (39.15, 41.0, dp + 0.5 * (tSol - dp), -8), (16.92, 18.55, dp + 0.72 * (tSol - dp), -7)]):
    hit(inspace(seg("ice_crack", a0, a1, fo=0.4, lp=3000, peak=-10), "water", 71 + k), tt, g, pan=[0.3, -0.3, 0.1][k], label="the ice booms as it thickens" if k == 0 else None)
hit(inspace(seg("ice_groan2", 2.24, 2.88, fi=0.05, fo=0.2, lp=900, peak=-12), "water", 74), dp + 0.4 * (tSol - dp), -10, label="ice-field rumble")
hit(inspace(seg("ice_groan2", 3.76, 4.19, fi=0.05, fo=0.2, lp=900, peak=-12), "water", 75), dp + 0.82 * (tSol - dp), -10)
hit(stereo(swell(1.0, 60, 400, seed=76)), tSol - 1.0, -18, label="pressure builds")
hit(inspace(seg("ice_crack", 22.85, 26.0, fo=0.8, lp=2500, peak=-5), "water", 77), tSol - 0.01, -3, label="SOLID: the deepest ice boom")
hit(stereo(sub_boom(52, 30, 3.0, 1.0, seed=78, knock=0.8)), tSol, -6, label="its weight (sub)")

# ---------------- AIR: molecules jiggle, slow down, crystallise and fall as snow; the wind dies into silence
ai = S0["air"]
tAir, tFr, tFalls, tSnow = Wd("air", "air"), Wd("air", "freezes"), Wd("air", "falls"), Wd("air", "snow")
wind_env = lambda t: 1 - 0.97 * ramp(t, tFr - 0.4, tFalls + 0.3)
bed("wind_cold2", 30.0, ai - 0.2, tSnow + 0.6, -36, lp=5000, hp=150, fi=0.5, fo=0.3, env=wind_env, label="wind, dying as the air freezes")
bed("wind_cold", 60.0, ai, tSnow + 0.5, -45, lp=2200, hp=500, fi=0.6, fo=0.3, env=wind_env, pan=-0.3)
jit = fx.fizz(tFr + 1.0 - (ai + 0.1), rate=55.0, seed=79)
jit = fx.bandpass(jit, 1800, 9000) * (1 - 0.9 * ramp(ai + 0.1 + tax(len(jit) / SR), tFr - 0.1, tFr + 0.9))
hit(inspace(fade(jit, 0.3, 0.3), "snow", 79), ai + 0.1, -30, label="molecules jiggling (slowing on 'freezes')")
hit(inspace(seg("ice_tinkle2", 0.02, 2.74, fi=0.05, fo=0.6, hp=2200, peak=-18), "space", 80), tFr, -8, label="the air crystallises")
hit(sparkle(0.6, 8, 3000, seed=81), tFalls - 0.1, -20, label="molecules become flakes")
for k in range(9):
    tt = tFalls - 0.1 + k * 0.06 + 1.1 + (k % 3) * 0.05
    a0 = [6.5, 10.06, 12.13, 6.77, 10.45, 14.04, 6.5, 10.06, 12.13][k]
    hit(inspace(seg("ice_tinkle", a0, a0 + 0.2, fo=0.08, hp=2500, peak=-24), "snow", 82 + k), tt, -10, pan=(k / 4 - 1) * 0.6, label="flakes land" if k == 0 else None)
quiet = stereo(fx.lowpass(fx.noise(S0["core"] - tSnow, 91), 300, 2))
put(AMB, fade(quiet, 0.5, 0.5) * 10 ** ((-70 - rms_db(quiet)) / 20), tSnow, label="near silence (the air is gone)")

# ---------------- CORE: the wedge opens; the core glows; the bars compare; MILLIONS OF YEARS
co = S0["core"]
tDeep, tWarm, tHeat, tThou, tWeak, tBut, tMil = at("core", "deep"), at("core", "warm"), at("core", "heat"), at("core", "thousands"), at("core", "weaker"), at("core", "but", 2), at("core", "millions")
hit(stereo(swell(1.1, 50, 600, seed=92)), tDeep - 0.6, -18, label="rising into the planet")
grind = fx.lowpass(fx.noise(1.1, 93), 500, 2) * np.sin(np.pi * np.clip(tax(1.1) / 1.1, 0, 1)) ** 0.8
hit(inspace(stereo(grind), "space", 93), tDeep - 0.1, -16, label="the wedge slides open (stone)")
hit(stereo(sub_boom(46, 30, 2.4, 0.9, seed=94, knock=0.2)), tDeep + 0.3, -15)
warm = fx.lowpass(fx.noise(DUR["core"] - (tWarm - co) + 0.3, 95), 160, 2)
warm = stereo(warm) * ramp(tWarm - 0.3 + tax(len(warm) / SR), tWarm - 0.3, tWarm + 0.6)[:, None]
put(AMB, fade(warm, 0.05, 1.2) * 10 ** ((-46 - rms_db(warm)) / 20), tWarm - 0.3, label="the deep warm rumble of the core")
bed("fire2", 36.0, tWarm - 0.3, S0["city"] + 0.2, -60, lp=900, hp=60, fi=0.8, fo=0.8, label="magma crackle, far down")
hit(inspace(sweep_tone(1.2, 140, 260, seed=96, harm=(1.0, 0.5, 0.25)), "space", 96), tWarm - 0.3, -24, label="warmth swells")
hit(flip_tick(900, 97), tHeat + 0.02, -18, label="Earth's heat bar (a sliver)")
hit(pill_pop(560, 98), tThou - 0.05 + 0.03, -13, label="~1/3,000 pill")
hit(inspace(sweep_tone(1.0, 300, 900, seed=99, harm=(1.0, 0.3)), "ui", 99), tWeak, -24, label="the sunlight bar grows")
hit(stereo(fx.whoosh(0.5, peak=0.5, lo=(400, 1500), hi=(1500, 6000), seed=100)), tBut - 0.12, -24, label="bars away")
hit(pill_pop(500, 101), tMil - 0.08 + 0.03, -12, label="MILLIONS OF YEARS pill")

# ---------------- CITY: surface, the lift down the shaft, the cavern, the heat pipes, the reactor, the greenhouse
ct = S0["city"]
lift0, lift1 = ct + 0.75, at("city", "homes") - 0.25          # the scene's LIFT0 and LAND
hit(pill_pop(560, 102), ct + 0.05 + 0.03, -13, label="SURFACE pill")
bed("wind_cold2", 24.0, ct - 0.2, lift0 + 0.9, -38, lp=5000, hp=120, fi=0.3, fo=0.9, label="the surface wind")
beep = sweep_tone(0.12, 1760, 1760, seed=103, harm=(1.0, 0.1), tau=0.05)
hit(inspace(beep, "snow", 103), ct + 0.314, -30, pan=0.2, label="antenna beacon")
hit(inspace(seg("lift", 2.17, 2.6, fo=0.12, hp=80, peak=-10), "shaft", 104), lift0 - 0.35, -10, label="lift door shuts")
run = seg("lift", 8.0, 8.0 + (lift1 - lift0) + 0.6, fi=0.35, fo=0.5, hp=60, peak=-12)
hit(inspace(run, "shaft", 105), lift0, -9, label="lift motor, descending")
hit(stereo(fx.whoosh(lift1 - lift0, peak=0.5, lo=(80, 400), hi=(400, 1600), seed=106)), lift0, -16, label="rock rushing past")
for i in range(5):                                                    # the scene's FLIP times
    hit(flip_tick(1300 + 90 * i, 107 + i), lift0 + (lift1 - 0.2 - lift0) * (i + 1) / 5, -15, label="depth counter" if i == 0 else None)
hit(inspace(seg("lift", 30.18, 30.88, fo=0.2, hp=60, peak=-8), "cave", 112), lift1, -8, label="lift lands")
bed("crowd", 47.5, lift1 - 0.3, S0["hydro"] + 0.3, -42, lp=2400, hp=150, fi=1.2, fo=0.6, label="people in the cavern (distant, reverberant)")
bed("drips2", 43.0, lift1, S0["hydro"], -50, hp=300, lp=7000, fi=1.0, fo=0.5, pan=-0.3, label="cave drips")
tHeatC, tNuc, tGrow, tLamps, tPowC = at("city", "heat"), at("city", "nuclear"), at("city", "growing"), at("city", "lamps"), at("city", "powered")
hit(pill_pop(600, 113), tPowC + 0.05 + 0.03, -13, label="GEOTHERMAL HEAT pill")
flow_env = lambda t: ramp(t, tPowC - 0.3, tPowC + 0.4) * (1 - 0.6 * ramp(t, tNuc - 0.2, tNuc + 0.6))
bed("vent_hiss2", 0.5, tPowC - 0.5, S0["hydro"], -42, lp=2500, hp=200, fi=0.3, fo=0.5, env=flow_env, label="hot water rising through the pipes")
hit(stereo(sub_boom(44, 32, 2.0, 0.8, seed=114, knock=0.1)), tHeatC - 0.05, -20, label="deep heat pulse")
hit(pill_pop(660, 115), tNuc - 0.25 + 0.03, -13, label="NUCLEAR POWER pill")
hit(inspace(sweep_tone(0.9, 60, 120, seed=116, harm=(1.0, 0.6, 0.4, 0.2)), "cave", 116), tNuc - 0.2, -18, label="the reactor powers up")
bed("hum_machine", 10.5, tNuc - 0.3, S0["hydro"] + 0.2, -38, lp=4000, hp=50, fi=0.4, fo=0.6,
    env=lambda t: 1 - 0.55 * ramp(t, tGrow - 0.4, tGrow + 0.5), label="reactor pump room hum")
hit(pill_pop(720, 117), tGrow - 0.1 + 0.03, -13, label="GROW LAMPS pill")
hit(inspace(buzz_on(1.6, 118), "cave", 118), tGrow - 0.2, -20, pan=0.4, label="grow lamps strike")
bed("sprinkler", 24.5, tGrow + 0.1, S0["hydro"] + 0.2, -48, lp=6000, hp=300, fi=0.6, fo=0.5, pan=0.4, label="greenhouse misters")
hit(sparkle(0.8, 5, 2200, seed=119), tLamps, -24, label="crops perk up")

# ---------------- HYDRO: the hazy world drifts in; the dive through the hydrogen; the heat and the ocean under it
hy = S0["hydro"]
tBet, tUnder, tHyd, tLiq, tWarmH, tWith = (at("hydro", w) for w in ("better", "under", "hydrogen", "liquid", "warmed", "within"))
hit(stereo(fx.whoosh(3.0, peak=0.5, lo=(70, 350), hi=(350, 1500), seed=120)), hy + 0.0, -14, label="the hazy world drifts in")
hit(sparkle(0.7, 5, 1800, seed=121), tBet - 0.2, -22, label="its inner glow ('better')")
hit(stereo(swell(1.2, 100, 2500, seed=122)), tUnder - 1.2, -12, label="the dive: falling into the haze")
hit(stereo(fx.rush(1.6, seed=123)), tUnder - 0.2, -14, label="through the hydrogen blanket")
under_env = lambda t: ramp(t, tUnder - 0.3, tUnder + 0.6)
bed("wind_cold2", 10.0, tUnder - 0.5, S0["vents"] + 0.3, -38, lp=700, hp=60, fi=0.5, fo=0.5, env=under_env, label="the blanket: a deep, soft roar")
bed("waves2", 2.0, tUnder - 0.2, S0["vents"] + 0.2, -42, lp=1400, hp=80, fi=0.8, fo=0.5, env=under_env, label="the liquid ocean under it")
hit(pill_pop(560, 124), tHyd - 0.06 + 0.03, -13, label="HYDROGEN pill")
hit(pill_pop(640, 125), tLiq - 0.06 + 0.03, -13, label="LIQUID OCEAN pill")
hit(pill_pop(720, 126), tWarmH - 0.06 + 0.03, -13, label="HEAT FROM WITHIN pill")
for k, (a0, a1, tt) in enumerate([(3.57, 5.5, tUnder + 1.0), (8.63, 10.5, tLiq - 1.0), (15.36, 17.4, tWarmH + 0.1), (20.57, 22.2, tWith + 0.4)]):
    hit(inspace(seg("bubbles2", a0, a1, fi=0.02, fo=0.4, lp=1800, peak=-14), "water", 127 + k), tt, -10, pan=[-0.5, 0.0, 0.5, -0.2][k], label="the vents bubble" if k == 0 else None)
heat = fx.lowpass(fx.noise(S0["vents"] - (tUnder + 0.6), 131), 220, 2)
heat = stereo(heat) * (0.5 + 0.5 * ramp(tUnder + 0.6 + tax(len(heat) / SR), tWarmH - 0.2, tWith + 0.3))[:, None]
put(AMB, fade(heat, 1.0, 0.6) * 10 ** ((-48 - rms_db(heat)) / 20), tUnder + 0.6, label="heat rising from the rock (low)")

# ---------------- VENTS: Earth's deep sea floor: black smokers, life in the dark
vn = S0["vents"]
bed("underwater2", 30.0, vn - 0.2, S0["ending"] + 0.3, -36, lp=7000, fi=0.4, fo=0.6, label="deep sea (hydrophone: clicks like shrimp)")
bed("vent_hiss", 46.5, vn - 0.2, S0["ending"] + 0.3, -38, lp=650, hp=40, fi=0.5, fo=0.6, label="the smokers' roar, heard under water")
bed("underwater", 70.0, vn, S0["ending"], -44, lp=900, fi=0.6, fo=0.6, pan=0.2)
for k, (a0, a1, tt) in enumerate([(4.26, 4.91, vn + 0.6), (14.06, 15.63, vn + 2.4), (18.79, 19.46, vn + 4.0), (25.38, 26.07, vn + 5.4)]):
    hit(inspace(seg("bubbles", a0, a1, fo=0.2, lp=2500, peak=-14), "water", 132 + k), tt, -12, pan=[-0.4, 0.3, -0.1, 0.5][k], label="bubbles rising" if k == 0 else None)
sc = fx.scurry(0.7, 22.0, seed=136)
hit(inspace(fx.lowpass(sc, 2500, 2), "water", 136), vn + 3.1, -28, pan=-0.4, label="a crab scuttles")
hit(pill_pop(520, 137), at("vents", "dark") - 0.08 + 0.03, -13, label="NO SUNLIGHT pill")
hit(pill_pop(620, 138), at("vents", "hot") - 0.25 + 0.03, -13, label="HYDROTHERMAL VENTS pill")

# ---------------- ENDING: drifting worlds; the wedge; the magnifier; tiny glowing microbes; "alive"; pull back
en = S0["ending"]
tSome, tMight, tAlive = at("ending", "something"), at("ending", "might"), at("ending", "alive")
hit(stereo(fx.whoosh(3.4, peak=0.5, lo=(60, 300), hi=(300, 1200), seed=139)), en + 0.2, -20, label="gliding toward one world")
hit(stereo(fx.whoosh(2.6, peak=0.5, lo=(50, 250), hi=(250, 900), seed=140)), en + 4.0, -21, pan=-0.5, label="a dark world slides past, close")
grind = fx.lowpass(fx.noise(0.8, 141), 600, 2) * np.sin(np.pi * np.clip(tax(0.8) / 0.8, 0, 1))
hit(inspace(stereo(grind), "space", 141), tSome - 0.35, -18, label="the wedge opens")
hit(stereo(sub_boom(50, 34, 2.0, 0.8, seed=142, knock=0.15)), tSome - 0.05, -18)
hit(pill_pop(430, 143), tMight - 0.2, -11, label="the magnifier pops out")
uw = seg("underwater", 62.5, 62.5 + (FILM - tMight), fi=0.3, fo=1.5, lp=1200)
put(AMB, uw * 10 ** ((-48 - rms_db(uw)) / 20), tMight - 0.1, label="the ocean inside the magnifier")
for k, (tt, f0, pan) in enumerate([(tMight + 0.3, 420, 0.2), (tMight + 0.62, 520, 0.4), (tMight + 0.95, 380, 0.3)]):
    hit(squish(f0, 144 + k), tt, -22, pan, label="microbes wiggle" if k == 0 else None)
hit(sparkle(1.0, 9, 2000, seed=147), we("ending", "alive") - 0.12, -18, label="ALIVE: they light up (blooms as the word ends)")
hit(inspace(sweep_tone(2.4, 523.25, 523.25, seed=148, harm=(1.0, 0.0, 0.3), tau=0.9), "space", 148), we("ending", "alive") - 0.05, -26, label="a glassy ring")
for i in range(3):
    hit(wiggle_tick(2400 + 300 * i, 149 + i), tAlive + 0.33 + i * 0.08, -26, pan=0.2 + 0.1 * i, label="they blink" if i == 0 else None)
hit(stereo(fx.whoosh(3.0, peak=0.35, lo=(80, 400), hi=(400, 1800), seed=152)), tAlive + 0.5, -18, label="pulling back to the field of worlds")


# ---------------------------------------------------------------- write
scale_fx, scale_amb = np.max(np.abs(FXB)), np.max(np.abs(AMB))
common = max(scale_fx, scale_amb)                                            # one scale for both, so their balance holds
for path, x in [(ASSETS / "sfx_fx_dry.wav", FXB), (ASSETS / "sfx_amb_dry.wav", AMB)]:
    y = x / common * 10 ** (-1.0 / 20)
    wavfile.write(path, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))


def _pk(t, d=0.5):
    w = FXB[int(t * SR):int((t + d) * SR)] / common * 10 ** (-1.0 / 20)
    return 20 * np.log10(np.max(np.abs(w)) + 1e-12) if len(w) else -120.0


(HERE / "sfx_cues.log").write_text("\n".join(f"{t:7.3f}  {s}" for t, s in sorted(LOG)) + "\n")
(HERE / "sfx_levels.txt").write_text("\n".join(f"{t:7.3f}  {_pk(t):6.1f} dBFS  {s}" for t, s in sorted(LOG)) + "\n")
print(f"wrote sfx_fx_dry.wav and sfx_amb_dry.wav ({FILM} s); {len(LOG)} labelled cues; "
      f"fx peak {20 * np.log10(scale_fx / common) - 1:.1f} dBFS, amb peak {20 * np.log10(scale_amb / common) - 1:.1f} dBFS")
