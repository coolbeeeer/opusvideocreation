"""Sound design for "What If the Sun Never Set?".

Real recordings first: CC0 recordings in rec/ (Freesound and BigSoundBank; licences and links in rec/CREDITS.md,
measured cut points in rec/SEGMENTS.md): evening crickets and birds, waves on a shore, cicadas and a dry wind for the
baking day side, a snowstorm and a whistling cold wind for the night side, lake ice booming, thunder (the storm that
never ends, the land rising), a canal sluice at full flow (the oceans sliding to the poles), a park, a ticking wall
clock, bed sheets, curtains, leaves, a server-room air conditioner (room tone) and paper thrown in the air (the plane).
Synthesis only adds what recordings can't: the label pops, the flips, the spinning Earth's flutter, sub-bass weight,
sweeps, sparkles and the near-silence of space.

Every cue time comes from the same word times and the same formulas the scenes use (compositions/*.html), so a sound
lands on the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: space tone, crickets, wind, water, room tone (ducked a little)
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
    n = int((len(x) - 1) / rate) - 1          # keep i + 1 inside x when slowing down (rate < 1)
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
SPACE.update({"field": (0.6, 0.12, 6000), "room": (0.35, 0.14, 5000), "shore": (0.9, 0.12, 5000)})
S = S0


def env_box(t0, t1, fi=0.3, fo=0.3):
    return lambda t: ramp(t, t0 - fi, t0) * (1 - ramp(t, t1, t1 + fo))


# ---------------- the near-silence of space under every space shot
for a0, a1 in [(S["turn"], S["bake"]), (S["wind"], S["night"]), (S["ring"], S["ring"] + loc("ring", "there") - 0.1), (S["proxima"], S["share"])]:
    sp = space_tone(a1 - a0 + 0.6, seed=int(a0 * 10))
    put(AMB, sp * 10 ** ((-50 - rms_db(sp)) / 20), a0 - 0.1, label="space tone")
for k in ["turn", "halves", "oceans", "wind", "proxima"]:
    hit(stereo(fx.whoosh(0.9, peak=0.5, lo=(120, 600), hi=(600, 3000), seed=int(S[k] * 3))), S[k] - 0.35, -22, label=f"cut: {k}")

# ---------------- HOOK: sunset over the hills; the Sun stops on "never"
tNeverH, tSetH = at("hook", "never"), at("hook", "set")
bed("dusk_crickets", 100.5, 0.0, S["turn"] + 0.15, -40, hp=120, fi=0.05, fo=0.25, label="evening crickets")
bed("birds", 29.5, 0.0, S["turn"] + 0.15, -46, hp=300, fi=0.05, fo=0.25, label="the last birds")
hit(stereo(swell(1.0, 150, 2200, seed=12)), tNeverH - 0.95, -26, label="a swell into 'never'")
hit(inspace(fx.boing(0.5, 300, seed=13), "field", 13), tNeverH + 0.02, -18, label="NEVER: the Sun stops dead and bobs back up")
hit(stereo(sub_boom(56, 36, 1.2, 0.35, seed=14, knock=0.15)), tNeverH + 0.02, -24)
hit(pill_pop(980, 15), tSetH + 0.05, -26, label="SET: their brows go up")

# ---------------- TURN: Earth spins fast, slows, locks with the pin facing the Sun; then orbits, still facing it
tn = S["turn"]
tE, tT, tO, tY, tAlw, tSame = (loc("turn", w) for w in ("earth", "turn", "once", "year", "always", "same"))
W0, t2 = 7.5, tY + 0.15
tt = tax(t2 + 0.5)
w = np.where(tt < tT, W0, np.where(tt < t2, W0 * (1 - (tt - tT) / (t2 - tT)), 0.0))
ph = np.cumsum(w) / SR
flut = fx.bandpass(fx.noise(len(tt) / SR + 0.01, 120)[:len(tt)], 300, 2600) * (0.5 + 0.5 * np.cos(ph)) ** 6 * np.sqrt(w / W0)
hit(inspace(stereo(fade(flut, 0.3, 0.3)), "space", 120), tn, -19, label="Earth spinning fast (a flutter each turn), slowing down")
hit(inspace(fx.clunk(0.35, 121), "space", 121), tn + t2, -16, label="YEAR: it locks, the pin facing the Sun")
hit(inspace(fx.chime((523.25, 783.99, 1046.5), 1.6, gap=0.05, seed=122), "space", 122), tn + t2 + 0.02, -26)
hit(pill_pop(620, 123), tn + tE - 0.03, -14, label="365 SPINS A YEAR pill")
hit(flip_tick(1500, 124), tn + tO - 0.05, -12, label="flips to 1 SPIN A YEAR")
hit(stereo(sweep_tone(1.6, 140, 210, seed=125, harm=(1.0, 0.5, 0.25))), tn + tSame - 0.3, -30, label="SAME: a warm beam joins the Sun and the pin")
hit(pill_pop(700, 126), tn + tAlw - 0.03, -14, label="SAME FACE TO THE SUN pill")
hit(stereo(fx.whoosh(2.2, peak=0.35, lo=(80, 400), hi=(400, 1600), seed=127)), tn + t2 + 0.3, -26, label="Earth sweeps on round its orbit")

# ---------------- HALVES: endless day, endless night
tDayH, tNightH = at("halves", "day"), at("halves", "night")
hit(stereo(sweep_tone(1.4, 220, 330, seed=130, harm=(1.0, 0.45, 0.2))), tDayH - 0.35, -28, label="DAY: the day side warms")
hit(pill_pop(660, 131), tDayH - 0.05, -13, label="ENDLESS DAY pill")
hit(sparkle(0.8, 7, 2800, seed=132), tNightH - 0.35, -24, label="NIGHT: frost creeps over the night side")
hit(stereo(sweep_tone(1.6, 160, 110, seed=133)), tNightH - 0.3, -30)
hit(pill_pop(520, 134), tNightH - 0.05, -13, label="ENDLESS NIGHT pill")

# ---------------- OCEANS: the spin stops, the bulge sinks, water runs to the poles, the land rises
oc = S["oceans"]
tNoO, tSpO, tSlO, tPoO, tLeO, tCoO = (at("oceans", w) for w in ("no", "spin", "slide", "poles", "leaving", "continent"))
hit(pill_pop(600, 140), oc + 0.28, -14, label="8 KM WATER BULGE pill")
hit(stereo(fx.power_down(1.4, 520, seed=141)), tNoO - 0.05, -26, label="NO SPIN: the spin winds down")
bed("water_rush", 3.5, tSlO - 0.4, tCoO + 0.9, -33, lp=2600, hp=90, fi=0.5, fo=0.8, label="SLIDE: the oceans pour towards the poles (a sluice at full flow)")
hit(stereo(fx.whoosh(1.1, peak=0.6, lo=(200, 900), hi=(900, 3500), seed=142)), tSlO - 0.2, -20)
hit(pill_pop(560, 143), tPoO - 0.03, -14, label="TO THE POLES pill")
hit(inspace(seg("thunder2", 14.97, 20.13, fo=1.2, lp=420, peak=-8), "space", 144), tLeO - 0.3, -10, label="LEAVING: the land rises out of the sea (a deep rumble)")
hit(stereo(sub_boom(48, 30, 2.4, 0.9, seed=145, knock=0.3)), tLeO + 0.2, -20)
hit(pill_pop(500, 146), tCoO - 0.03, -13, label="ONE GIANT CONTINENT pill")

# ---------------- BAKE: the baking day side; the clock runs on, the Sun doesn't move
bk = S["bake"]
bed("cicadas", 22.0, bk - 0.05, S["wind"] + 0.1, -33, hp=500, fi=0.05, fo=0.2, label="cicadas in the heat")
bed("desert_wind", 21.5, bk - 0.05, S["wind"] + 0.1, -38, hp=200, fi=0.05, fo=0.2, label="a dry wind over the cracked ground")
tSunB, tMovB = loc("bake", "sun"), loc("bake", "moves")
hit(pill_pop(760, 150), bk + 0.13, -14, label="12:00 pill")
for k, tf in enumerate([1.2, tSunB - 0.05, tMovB + 0.2]):
    hit(flip_tick(1400 + 120 * k, 151 + k), bk + tf, -12, label="the clock flips on (the Sun stays put)")
hit(stereo(sweep_tone(DUR["bake"], 300, 820, seed=155, harm=(1.0, 0.2))), bk, -36, label="the thermometer creeps up")

# ---------------- WIND: hot air rises under the Sun; cold winds rush in from the dark side
wd = S["wind"]
tHotW, tRiseW, tColdW = (at("wind", w) for w in ("hot", "rise", "cold"))
hit(inspace(seg("thunder2", 0.31, 5.36, fo=1.0, lp=900, peak=-10), "space", 160), tHotW - 0.25, -14, label="HOT: a storm tower boils up under the Sun")
hit(stereo(swell(1.0, 200, 3000, seed=161)), tRiseW - 0.9, -24)
hit(stereo(fx.whoosh(1.6, peak=0.6, lo=(300, 1200), hi=(1200, 5000), seed=162)), tRiseW - 0.1, -20, label="RISE: warm air streams up and over")
hit(pill_pop(640, 163), tRiseW - 0.03, -14, label="HOT AIR RISES pill")
bed("wind_cold2", 20.0, tColdW - 0.4, S["night"] + 0.3, -34, hp=150, lp=6000, fi=0.5, fo=0.3, label="COLD WINDS: they sweep in from the night side (a real snowstorm)")
hit(pill_pop(520, 164), tColdW - 0.03, -14, label="COLD WINDS pill")

# ---------------- NIGHT: the endless winter
nt = S["night"]
tSinkN, tWinN = at("night", "sink"), at("night", "winter")
bed("wind_cold", 47.5, nt - 0.05, S["plants"] + 0.15, -38, hp=200, fi=0.05, fo=0.25, label="a whistling cold wind")
bed("wind_cold2", 24.0, nt - 0.05, S["plants"] + 0.15, -45, hp=150, lp=3000, fi=0.05, fo=0.25, label="the storm, further off")
hit(sparkle(1.4, 6, 2400, seed=170), nt + 0.1, -30, label="the aurora")
hit(seg("ice_crack", 10.86, 12.60, fo=0.4, peak=-6), tSinkN - 0.1, -12, label="SINK: the frozen sea booms")
hit(stereo(sweep_tone(DUR["night"], 760, 240, seed=171, harm=(1.0, 0.2))), nt, -36, label="the thermometer sinks")
hit(pill_pop(480, 172), tWinN - 0.03, -13, label="ENDLESS WINTER pill")
hit(sparkle(0.5, 4, 3200, seed=173), tWinN - 0.05, -28)

# ---------------- PLANTS: the night timer, a bloom; then no night, no flower
pl = S["plants"]
L = {w: loc("plants", w) for w in ("decide", "timing", "with", "never")}
nA, nB, op1, dawn, reset = L["decide"] - 0.2, L["decide"] + 0.4, loc("plants", "night", 1) - 0.05, loc("plants", "night", 1) + 0.25, L["with"] - 0.1
bed("park_ambience", 84.5, pl - 0.05, pl + nB, -44, hp=250, fi=0.05, fo=0.5, label="a garden by day")
bed("dusk_crickets", 120.0, pl + nA, pl + dawn + 0.3, -38, hp=120, fi=0.5, fo=0.5, label="NIGHT FALLS: crickets")
hit(stereo(sweep_tone(0.9, 520, 300, seed=180)), pl + nA, -30, label="the Sun goes down")
hit(sparkle(0.6, 5, 2600, seed=181), pl + nB - 0.2, -28, label="stars come out")
ticks = seg("clock_tick", 11.61, 11.61 + (op1 - nB) + 0.05, fo=0.05, hp=300, peak=-18)
hit(stereo(ticks), pl + nB, -8, label="the night timer ticks while it is dark")
hit(pill_pop(700, 182), pl + L["timing"] - 0.03, -14, label="NIGHT TIMER pill")
hit(inspace(fx.chime((659.25, 987.77, 1318.5, 1760.0), 2.0, gap=0.06, seed=183), "field", 183), pl + op1, -20, label="NIGHT: the bud bursts open")
hit(sparkle(0.6, 6, 3000, seed=184), pl + op1 + 0.1, -24)
hit(seg("leaves_rustle", 9.07, 10.2, fo=0.3, hp=300, peak=-14), pl + op1 - 0.05, -10)
bed("birds", 31.0, pl + dawn, pl + reset + 0.4, -40, hp=300, fi=0.4, fo=0.4, label="dawn: birds")
bed("park_ambience", 104.0, pl + dawn + 0.2, S["sleep"] + 0.15, -44, hp=250, fi=0.5, fo=0.2, label="day again, and it stays day")
hit(stereo(fx.whoosh(0.55, peak=0.6, lo=(400, 1600), hi=(1600, 6000), seed=185))[::-1], pl + reset, -18, label="WITH NO NIGHT: the flower folds back into a bud (rewind)")
hit(seg("leaves_rustle", 14.26, 15.4, fo=0.3, hp=300, peak=-16), pl + reset + 0.05, -12)
hit(pill_pop(560, 186), pl + loc("plants", "no") - 0.03, -14, label="NO NIGHT pill")
for k in range(2):
    hit(wiggle_tick(1800, 187 + k), pl + reset + 0.9 + 0.8 * k, -24, label="the timer waits (nothing)")
hit(stereo(sweep_tone(1.2, 480, 260, seed=189, harm=(1.0, 0.3))), pl + L["never"] - 0.2, -26, label="NEVER: the bud droops")
hit(pill_pop(420, 190), pl + L["never"] - 0.03, -13, label="NO FLOWERS pill")

# ---------------- SLEEP: awake in the sunlight; melatonin fizzles; the curtains close; asleep
slp = S["sleep"]
SL = {w: loc("sleep", w) for w in ("melatonin", "sleep", "only", "dark")}
bed("room_hum", 60.0, slp - 0.05, S["ring"] + 0.1, -50, lp=700, hp=60, fi=0.05, fo=0.2, label="the bedroom's air")
hit(stereo(seg("clock_tick", 11.61, 11.61 + DUR["sleep"] + 0.1, fo=0.2, hp=300, peak=-18)), slp - 0.05, -16, label="the bedroom clock")
bed("park_ambience", 140.0, slp - 0.05, slp + SL["dark"] + 0.1, -48, hp=300, lp=5000, fi=0.05, fo=0.4, label="birds outside in the endless day")
for t0, (a0, a1) in [(0.3, (28.90, 30.40)), (2.05, (58.41, 59.80))]:
    hit(seg("bedsheet", a0, a1, fo=0.3, hp=120, peak=-12), slp + t0, -12, label="tossing and turning")
for i in range(4):
    hit(stereo(fx.fizz(0.35, 70, 200 + i) * 0.6), slp + SL["melatonin"] - 0.05 + i * 0.12, -28, label="MELATONIN: it tries to form and fizzles in the light" if i == 0 else None)
hit(pill_pop(640, 205), slp + SL["melatonin"] - 0.03, -14, label="MELATONIN pill")
hit(pill_pop(520, 206), slp + SL["sleep"] + 0.23, -14, label="ONLY IN THE DARK pill")
hit(seg("curtain", 3.71, 4.68, fo=0.2, peak=-12), slp + SL["only"] - 0.2, -10, pan=-0.3, label="ONLY: the curtains swish shut")
hit(seg("curtain", 11.02, 12.30, fo=0.2, peak=-14), slp + SL["only"] - 0.05, -10, pan=-0.1)
hit(inspace(fx.chime((392.0, 587.33, 783.99), 2.4, gap=0.12, seed=207), "room", 207), slp + SL["dark"] + 0.05, -24, label="DARK: the melatonin gathers, eyes close")
hit(sparkle(0.9, 6, 2200, seed=208), slp + SL["dark"], -30)

# ---------------- RING: the twilight ring lights up; dive in; the ground in the ring
rg = S["ring"]
RGL = {w: loc("ring", w) for w in ("ring", "there", "hot", "cold", "sits")}
dive0, dive1 = RGL["there"] - 1.2, RGL["there"] - 0.1
hit(stereo(sweep_tone(1.4, 330, 440, seed=210, harm=(1.0, 0.4, 0.2))), rg + RGL["ring"] - 0.3, -28, label="RING: the twilight band glows")
hit(sparkle(1.4, 10, 2600, seed=211), rg + RGL["ring"], -26, label="towns light up along it")
hit(pill_pop(600, 212), rg + RGL["ring"] - 0.03, -14, label="TWILIGHT RING pill")
hit(stereo(swell(dive1 - dive0 + 0.2, 150, 4000, seed=213)), rg + dive0 - 0.1, -20, label="the dive into the ring")
hit(stereo(fx.whoosh(1.3, peak=0.7, lo=(150, 700), hi=(700, 4000), seed=214)), rg + dive0 + 0.1, -18)
hit(stereo(sub_boom(50, 34, 1.6, 0.5, seed=215, knock=0.15)), rg + dive1, -24, label="we land on the ground there")
# the twilight beds, here, on the shore and back in the share
for a0, a1 in [(rg + dive1 - 0.3, S["proxima"] + 0.15), (S["share"] - 0.1, FILM)]:
    bed("dusk_crickets", 100.5 + (a0 - rg), a0, a1, -40, hp=120, fi=0.4, fo=0.3 if a1 < FILM else 1.2, label="twilight: crickets")
    bed("waves", 30.5 + (a0 - rg) * 0.3, a0, a1, -39, hp=120, fi=0.4, fo=0.3 if a1 < FILM else 1.2, label="a calm sea")
    bed("birds", 20.0 + (a0 - rg) * 0.5, a0, a1, -47, hp=300, fi=0.4, fo=0.3 if a1 < FILM else 1.2)
    bed("desert_wind", 40.0 + (a0 - rg), a0, a1, -46, hp=200, fi=0.4, fo=0.3 if a1 < FILM else 1.2)
hit(pill_pop(700, 216), rg + RGL["hot"] - 0.03, -14, label="TOO HOT pill")
hit(stereo(fx.whoosh(0.6, peak=0.5, lo=(400, 1500), hi=(1500, 6000), seed=217)), rg + RGL["hot"] - 0.2, -26)
hit(pill_pop(520, 218), rg + RGL["cold"] - 0.03, -14, label="TOO COLD pill")
hit(sparkle(0.5, 4, 3200, seed=219), rg + RGL["cold"] - 0.05, -28)

# ---------------- SETTING: never sets, always setting
st = S["setting"]
hit(stereo(fx.whoosh(0.8, peak=0.4, lo=(150, 600), hi=(600, 2500), seed=220)), st - 0.3, -26, label="cut: closer on the endless sunset")
bed("waves", 2.0, st - 0.1, S["proxima"] + 0.15, -39, hp=120, fi=0.3, fo=0.3, label="the shore, close")
hit(pill_pop(640, 221), at("setting", "never") - 0.03, -14, label="NEVER SETS pill")
hit(flip_tick(1300, 222), at("setting", "always") - 0.05, -12, label="flips to ALWAYS SETTING")

# ---------------- PROXIMA: red dwarfs everywhere; fly in to Proxima b
px = S["proxima"]
PXL = {w: loc("proxima", w) for w in ("worlds", "even", "closest", "proxima", "might")}
hit(stereo(sweep_tone(DUR["proxima"], 70, 90, seed=230, harm=(1.0, 0.5, 0.3))), px, -36, label="the red dwarfs' low hum")
hit(pill_pop(600, 231), px + PXL["worlds"] - 0.11, -14, label="MOST STARS ARE RED DWARFS pill")
hit(stereo(swell(1.2, 150, 3500, seed=232)), px + PXL["even"] - 0.6, -22, label="EVEN: we fly in to Proxima")
hit(stereo(fx.whoosh(1.8, peak=0.6, lo=(120, 600), hi=(600, 3000), seed=233)), px + PXL["even"] - 0.4, -20)
hit(pill_pop(680, 234), px + PXL["even"] + 0.18, -14, label="4.2 LIGHT-YEARS AWAY pill")
hit(pill_pop(560, 235), px + PXL["proxima"] - 0.03, -13, label="PROXIMA b pill")
hit(pill_pop(760, 236), px + PXL["proxima"] - 0.27, -14, label="TIDALLY LOCKED? pill")

# ---------------- SHARE: send the plane to the friend on the day side
sh = S["share"]
tSend, tFr, tWan, tEnd = (at("share", w) for w in ("send", "friend", "wants", "end"))
FLY = 1.3
tap = np.concatenate([fx.bandpass(fx.noise(0.02, 240), 2000, 7000) * np.exp(-tax(0.02) / 0.003), np.zeros(int(0.05 * SR))])
hit(inspace(tap, "field", 240), tSend - 0.02, -20, label="SEND: a tap on the phone")
hit(inspace(seg("paper_throw", 0.80, 2.0, fo=0.4, peak=-16), "field", 241), tSend + 0.04, -12, label="the paper plane takes off")
hit(stereo(fx.whoosh(FLY, peak=0.5, lo=(500, 2000), hi=(2000, 8000), seed=242))[::-1], tSend + 0.06, -20, label="it flies off toward the Sun")
hit(pill_pop(430, 243), tFr - 0.3, -14, label="the magnifier opens on the friend (the day side)")
bed("cicadas", 30.0, tFr - 0.3, FILM, -46, hp=600, fi=0.3, fo=1.2, label="cicadas where the friend is")
hit(pill_pop(900, 244), tSend + 0.06 + FLY, -20, label="the plane arrives")
hit(inspace(fx.chime((783.99, 1046.5, 1318.5), 1.8, gap=0.07, seed=245), "field", 245), tWan - 0.05, -22, label="WANTS: the friend waves")
hit(pill_pop(1000, 246), tEnd - 0.03, -20, label="END: a heart pops")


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
