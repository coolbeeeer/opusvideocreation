"""Sound design for "Could We Live Inside a Hollowed-Out Asteroid?".

Real recordings first: CC0 recordings in rec/ (Freesound and BigSoundBank; licences and links in rec/CREDITS.md,
measured cut points in rec/SEGMENTS.md): a Geiger counter, breathing inside a mask (the spacesuit helmet), gravel
pours and impacts, rockfalls, cracking concrete and stone, a real ball pit, compressed-air bursts (thrusters), a motor
spinning up, a small servo, a bedsheet snapping and a rope creaking (the bag), a metal latch, paper being thrown, cave
drips, bubbles, a server-room air conditioner, a park and a stream. Synthesis only adds what recordings can't: the label
pops, the sub-bass weight under the big beats, the scan, zaps for the cosmic rays, sweeps, and the near-silence of space.

Every cue time comes from the same word times and the same formulas the scenes use (compositions/*.html), so a sound
lands on the frame its picture event happens. Two outputs, mixed by mix.py into the one SFX stem:
  ../assets/sfx_fx_dry.wav   hits, foley, pops (never ducked)
  ../assets/sfx_amb_dry.wav  beds: space tone, room tone, the Geiger counter, breathing, rumbles, the park (ducked a little)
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
SPACE.update({"suit": (0.16, 0.22, 3200), "dome": (0.55, 0.16, 4500), "cave2": (1.1, 0.26, 3000)})
rng = np.random.default_rng(7)

# ---------------- beds: the near-silence of space under the space shots
sp = space_tone(S0["share"] + 0.4, seed=6)
put(AMB, sp * 10 ** ((-52 - rms_db(sp)) / 20), 0.0, label="space tone (every space shot)")

# ---------------- HOOK: a big asteroid in the dark; the title; a window opens on a home inside it
tSafe, tHomeH = at("hook", "safest"), at("hook", "home")
hit(stereo(fx.whoosh(3.6, peak=0.25, lo=(50, 260), hi=(260, 1200), seed=11)), 0.0, -15, label="the film opens: a big asteroid hangs in the dark")
hit(stereo(swell(1.3, 120, 1800, seed=12)), at("hook", "asteroid") - 1.0, -24, label="a swell into the title's last word")
grind = fx.lowpass(fx.noise(0.8, 13), 520, 2) * np.sin(np.pi * np.clip(tax(0.8) / 0.8, 0, 1))
hit(inspace(stereo(grind), "space", 13), tSafe - 0.35, -16, label="SAFEST: a window opens in the rock (stone)")
hit(inspace(seg("rock_crack2", 0.30, 1.6, fo=0.3, lp=3000, peak=-20), "space", 14), tSafe - 0.3, -6)
hit(stereo(sub_boom(48, 32, 2.0, 0.7, seed=15, knock=0.2)), tSafe - 0.05, -18)
hit(pill_pop(560, 16), tSafe - 0.06 + 0.03, -13, label="SAFEST HOME IN SPACE? pill")
bed("room_hum", 58.5, tSafe - 0.1, S0["shield"] + 0.2, -50, lp=900, hp=60, fi=0.4, fo=0.3, label="the warm cave's air (server-room air conditioning, muffled)")
hit(inspace(fx.chime((659.25, 987.77, 1318.5), 1.6, gap=0.07, seed=17), "dome", 17), tHomeH - 0.1, -26, label="HOME: a little chime as they wave")

# ---------------- SHIELD: cosmic rays streak in and stop on the rock; inside, a safe cave
sd = S0["shield"]
tSh, tRad = at("shield", "shield"), at("shield", "radiation")
bed("geiger", 4.0, sd - 0.1, tSh + 0.25, -30, hp=400, fi=0.15, fo=0.25, label="a Geiger counter racing (open space)")
bed("geiger2", 2.0, tSh + 0.2, S0["stuff"], -38, hp=300, fi=0.3, fo=0.2, label="inside the rock: only a click now and then")
for k in range(12):
    tz = sd + 0.15 + k * (tSh + 0.2 - sd - 0.3) / 12 + rng.uniform(-0.05, 0.05)
    z = sweep_tone(0.09, 3200 + rng.uniform(-600, 600), 900, seed=30 + k, harm=(1.0, 0.4), tau=0.025)
    hit(inspace(z, "space", 30 + k), tz, -27, pan=rng.uniform(-0.6, 0.6), label="cosmic rays hit the rock (zaps)" if k == 0 else None)
hit(stereo(sub_boom(56, 36, 1.6, 0.5, seed=22, knock=0.35)), tSh - 0.02, -15, label="SHIELD: the rock takes it (thud)")
hit(pill_pop(600, 23), tSh - 0.06 + 0.03, -13, label="ROCK SHIELD pill")
hit(pill_pop(520, 24), tRad - 0.06 + 0.03, -13, label="COSMIC RAYS pill")
bed("room_hum", 70.0, tSh + 0.1, S0["stuff"] + 0.2, -50, lp=900, hp=60, fi=0.5, fo=0.3, label="the cave's air")

# ---------------- STUFF: metal grains glint; water droplets rise out of the clay
tMet, tWat = at("stuff", "metal"), at("stuff", "water")
for k in range(5):
    hit(inspace(fx.clink(2400 + 260 * k, 0.5, seed=40 + k), "space", 40 + k), tMet + k * 0.13, -22 - k, pan=-0.35 + 0.05 * k,
        label="METAL: the grains glint (clinks)" if k == 0 else None)
hit(sparkle(0.6, 6, 3200, seed=46), tMet + 0.05, -24)
hit(pill_pop(640, 47), tMet - 0.06 + 0.03, -13, label="METAL pill")
hit(inspace(seg("drips2", 43.0, 45.5, fi=0.05, fo=0.4, hp=300, peak=-16), "cave", 48), tWat - 0.12, -6, pan=0.35, label="WATER: drips")
hit(inspace(seg("bubbles", 4.26, 4.91, fo=0.15, lp=2500, peak=-18), "water", 49), tWat + 0.1, -10, pan=0.4)
hit(inspace(seg("bubbles", 5.86, 6.28, fo=0.12, lp=2500, peak=-18), "water", 50), tWat + 0.55, -12, pan=0.3)
hit(pill_pop(560, 51), tWat - 0.06 + 0.03, -13, label="WATER pill")

# ---------------- HOP: on Bennu in a spacesuit; a gentle hop sends you off into space
hp0 = S0["hop"]
tCat, tBen, tHop = at("hop", "catch"), at("hop", "bennu"), at("hop", "hop")
bed("breath_mask", 18.0, hp0 - 0.1, S0["spin"] + 0.1, -34, lp=5000, hp=120, fi=0.4, fo=0.3, label="breathing inside the helmet (gas-mask recording)")
hit(inspace(sweep_tone(0.9, 300, 620, seed=52, harm=(1.0, 0.3)), "space", 52), tCat + 0.1, -28, label="'almost no gravity': a floaty rise")
hit(pill_pop(600, 53), tCat - 0.06 + 0.03, -13, label="ALMOST NO GRAVITY pill")
hit(pill_pop(520, 54), tBen - 0.06 + 0.03, -13, label="ASTEROID BENNU pill")
hit(inspace(seg("gravel_pour", 2.35, 2.91, fo=0.1, lp=2200, peak=-16), "suit", 55), tHop - 0.3, -10, label="weight shifts on the gravel (felt through the boots)")
hit(inspace(seg("gravel_pour", 0.01, 1.24, fo=0.4, lp=2600, peak=-12), "suit", 56), tHop - 0.02, -8, label="HOP: the push-off")
hit(inspace(seg("gravel_pour", 4.74, 5.97, fo=0.5, lp=3000, peak=-20), "space", 57), tHop + 0.1, -10, label="kicked-up pebbles trickle")
hit(stereo(fx.whoosh(2.6, peak=0.3, lo=(90, 400), hi=(400, 1600), seed=58))[::-1], tHop + 0.05, -18, label="rising away, slowly")

# ---------------- SPIN: the asteroid spins up; they drift to the wall and land on it; the wall becomes the floor
spn = S0["spin"]
tSpn, tWall, tFloor = at("spin", "spin"), at("spin", "wall"), at("spin", "floor")
land = tWall - 0.08
bed("room_hum", 80.0, spn - 0.1, S0["crack"] + 0.2, -48, lp=800, hp=60, fi=0.3, fo=0.3, label="inside the cave")
mot = seg("motor_spinup", 0.16, 2.6, fi=0.05, fo=0.6, peak=-14, rate=0.5)
hit(inspace(mot, "cave2", 60), tSpn - 0.05, -14, label="SPIN: the asteroid spins up (a motor at half speed)")
rum = fx.lowpass(fx.noise(S0["crack"] - tSpn, 61), 140, 2)
rum = stereo(rum * ramp(tSpn + tax(len(rum) / SR), tSpn, tSpn + 0.8))
put(AMB, fade(rum, 0.3, 0.4) * 10 ** ((-44 - rms_db(rum)) / 20), tSpn, label="the rock rumbling as it turns")
hit(inspace(seg("gravel_pour", 6.86, 8.28, fo=0.3, lp=1800, peak=-16), "cave2", 62), land - 0.02, -12, label="landing feet first on the wall")
hit(stereo(sub_boom(90, 55, 0.5, 0.12, seed=63, knock=0.5)), land, -22)
hit(sparkle(0.8, 7, 2200, seed=64), tFloor - 0.4, -24, label="FLOOR: grass spreads round the wall")
bed("park_ambience", 84.5, tFloor - 0.4, S0["crack"] + 0.15, -48, lp=8000, hp=200, fi=0.6, fo=0.2, label="birds: the wall becomes a home")
hit(pill_pop(620, 65), tFloor - 0.5 + 0.03, -13, label="SPIN = GRAVITY pill")

# ---------------- CRACK: a solid asteroid spun faster and faster cracks and bursts apart
ck = S0["crack"]
tFast, tBrk = at("crack", "fast"), at("crack", "breaks")
tB = tBrk - 0.02
whine = seg("motor_spinup", 25.2, 25.2 + (tB - (ck + 0.1)) * 0.75, fi=0.3, fo=0.01, rate=0.75, peak=-14)
hit(inspace(whine, "space", 70), ck + 0.1, -13, label="spinning faster and faster (a motor ramp, cut dead at the break)")
grw = fx.lowpass(fx.noise(tB - ck, 71), 180, 2)
grw = stereo(grw * ramp(ck + tax(len(grw) / SR), ck, tB) ** 1.5)
put(FXB, fade(grw, 0.2, 0.01) * 10 ** ((-28 - rms_db(grw)) / 20), ck, label="the rock groans")
for k, (a0, a1) in enumerate([(1.36, 2.64), (3.19, 4.4), (6.15, 7.2)]):
    hit(inspace(seg("rock_crack", a0, a1, fo=0.25, peak=-12), "space", 72 + k), tFast - 0.05 + k * 0.28, -6 - 2 * k, pan=[-0.3, 0.3, 0.0][k],
        label="FAST: cracks run through the rock" if k == 0 else None)
hit(inspace(seg("rockfall2", 0.0, 1.23, fo=0.4, peak=-6), "space", 75), tB, -2, label="BREAKS: it bursts apart")
hit(inspace(seg("rockfall", 20.07, 23.54, fo=1.0, peak=-10), "space", 76), tB + 0.05, -6, label="debris tumbling away")
hit(stereo(sub_boom(46, 28, 2.6, 0.9, seed=77, knock=0.9)), tB, -4)
hit(stereo(fx.whoosh(1.0, peak=0.8, lo=(150, 700), hi=(700, 4000), seed=78))[::-1], tB, -14)
hit(pill_pop(460, 79), tFast - 0.06 + 0.03, -12, label="ROCK IS TOO WEAK pill")

# ---------------- RUBBLE: it looks solid; a scan shows loose rubble inside
tSol, tLoo, tRub = at("rubble", "solid"), at("rubble", "loose"), at("rubble", "rubble")
s0, s1 = tSol + 0.25, tRub - 0.05
hit(pill_pop(560, 80), tSol - 0.06 + 0.03, -13, label="SOLID? pill")
scan = sweep_tone(s1 - s0 + 0.2, 700, 1300, seed=81, harm=(1.0, 0.5, 0.2))
scan = scan * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * tax(len(scan) / SR)))
hit(inspace(scan, "ui", 81), s0 - 0.1, -26, label="the scan sweeps across it")
bed("gravel_pour2", 10.5, s0, S0["pit"] + 0.2, -38, lp=2500, hp=150, fi=0.6, fo=0.3, env=lambda t: ramp(t, s0, s1), label="loose gravel shifting (what it really is)")
hit(stereo(fx.whoosh(0.3, peak=0.6, lo=(1000, 3000), hi=(3000, 9000), seed=82)), tLoo - 0.2, -22, label="LOOSE: SOLID? struck out")
hit(pill_pop(520, 83), tRub - 0.06 + 0.03, -13, label="RUBBLE PILE pill")

# ---------------- PIT: the probe touches Bennu, sinks in, backs away; the ball-pit gag
pt = S0["pit"]
tPrb, tTch, tSnk, tBal = at("pit", "probe"), at("pit", "touched"), at("pit", "sank"), at("pit", "ball")
tAway = tSnk + 0.45
hit(inspace(seg("servo2", 35.16, 37.56, fo=0.3, hp=100, peak=-16), "ui", 84), pt + 0.2, -16, pan=0.1, label="the probe's arm motor")
for k, tt in enumerate([pt + 0.5, pt + 1.0]):
    hit(inspace(seg("air_burst2", [1.68, 17.88][k], [2.10, 18.63][k], fo=0.15, lp=9000, peak=-16), "space", 85 + k), tt, -16, pan=0.2 * (-1) ** k,
        label="small thruster puffs as it lines up" if k == 0 else None)
hit(pill_pop(560, 87), tPrb - 0.06 + 0.03, -13, label="OSIRIS-REx pill")
hit(inspace(seg("gravel_pour", 0.01, 1.24, fo=0.4, peak=-10), "space", 88), tTch - 0.02, -6, label="TOUCHED: the head hits the rubble")
hit(inspace(seg("ball_pit", 0.0, 2.0, fi=0.01, fo=0.5, peak=-12), "space", 89), tTch, -8, label="pebbles spray up and out")
hit(stereo(sub_boom(70, 42, 0.8, 0.2, seed=90, knock=0.6)), tTch, -18)
hit(inspace(seg("gravel_pour2", 6.0, 7.6, fi=0.1, fo=0.4, hp=150, peak=-14), "space", 91), tSnk - 0.15, -8, label="SANK: it keeps sinking")
hit(pill_pop(700, 92), tSnk - 0.06 + 0.03, -13, label="SANK ~50 CM pill")
tLike = at("pit", "like")
hit(inspace(seg("air_burst2", 65.21, 67.11, fo=0.4, lp=9000, peak=-12), "space", 93), tAway - 0.1, -10, label="thrusters fire: backing away")
bed("ball_pit", 2.0, tBal - 0.15, S0["bag"] + 0.1, -32, fi=0.15, fo=0.3, label="BALL PIT: plastic balls rustling")
hit(inspace(fx.boing(0.45, 320, seed=94), "ui", 94), tBal + 0.05, -20, label="a boing for the gag")
hit(pill_pop(620, 95), tLike - 0.06 + 0.03, -13, label="LIKE A BALL PIT pill")

# ---------------- BAG: wrapped, spun up, the rubble flies out, the bag catches it, the shield, the city
bgs = S0["bag"]
tIdea, tWrap, tBagW, tFib, tSpB = (at("bag", w) for w in ("idea", "wrap", "bag", "fibres", "spin"))
tFly, tCatB, tShB, tCity = (at("bag", w) for w in ("flies", "catches", "shield", "city"))
t0b, tC = tFly - 0.25, tCatB + 0.05
hit(pill_pop(560, 100), tIdea - 0.06 + 0.03, -13, label="2022 STUDY pill")
hit(inspace(fx.zip_(tBagW + 0.25 - (tWrap - 0.1), 300, 900, seed=101), "space", 101), tWrap - 0.1, -24, label="WRAP: the bag wraps round it")
hit(inspace(seg("fabric_snap", 8.86, 9.53, fo=0.3, peak=-16), "space", 102), tWrap - 0.05, -14)
hit(inspace(seg("fabric_snap", 2.61, 2.84, fo=0.1, peak=-14), "space", 103), tBagW + 0.25, -12, label="the bag closes")
hit(pill_pop(430, 104), tFib - 0.25, -14, label="the magnifier pops up")
hit(sparkle(0.6, 6, 2800, seed=105), tFib - 0.1, -24)
hit(pill_pop(620, 106), tFib - 0.06 + 0.03, -13, label="CARBON NANOFIBRE pill")
for k, a0 in enumerate([0.02, 1.97, 4.01, 5.90]):
    hit(inspace(seg("metal_clunk2", a0, a0 + 0.5, fo=0.15, peak=-16), "space", 107 + k), tFib + 0.35 + k * 0.12, -16, pan=[-0.5, 0.3, 0.5, -0.3][k],
        label="the thrusters clamp on" if k == 0 else None)
for k, (a0, a1) in enumerate([(65.21, 67.11), (29.36, 30.90)]):
    hit(inspace(seg("air_burst2", a0, a1, fi=0.05, fo=0.4, lp=8000, peak=-12), "space", 111 + k), tSpB - 0.05 + k * 0.35, -9, pan=[-0.4, 0.4][k],
        label="SPIN: the thrusters fire" if k == 0 else None)
turn = fx.lowpass(fx.noise(bgs + DUR["bag"] - tSpB, 113), 150, 2)
turn = stereo(turn * ramp(tSpB + tax(len(turn) / SR), tSpB, tSpB + 1.3))
put(AMB, fade(turn, 0.3, 0.5) * 10 ** ((-46 - rms_db(turn)) / 20), tSpB, label="the bagged rubble turning")
hit(inspace(seg("rockfall", 28.06, 31.03, fo=0.8, peak=-12), "space", 114), t0b, -7, label="FLIES OUT: the rubble flies outward")
hit(stereo(fx.whoosh(tC - t0b + 0.2, peak=0.85, lo=(120, 600), hi=(600, 3500), seed=115)), t0b - 0.1, -14)
hit(inspace(seg("fabric_snap2", 11.10, 13.98, fo=0.4, peak=-16), "space", 116), t0b + 0.5, -12, label="the bag stretches (rope creak)")
hit(inspace(seg("fabric_snap", 24.07, 24.7, fo=0.3, peak=-6), "space", 117), tC - 0.02, -3, label="CATCHES: the bag snaps taut")
hit(stereo(sub_boom(52, 30, 2.2, 0.8, seed=118, knock=0.8)), tC - 0.01, -6)
hit(inspace(seg("gravel_pour2", 12.0, 13.4, fi=0.05, fo=0.6, hp=150, peak=-14), "space", 119), tC + 0.05, -10, label="the rubble settles against it")
bed("geiger", 6.0, tShB - 0.3, bgs + DUR["bag"] - 0.6, -34, hp=400, fi=0.2, fo=0.4, label="SHIELD: rays strike the rubble ring")
hit(pill_pop(600, 120), tShB - 0.06 + 0.03, -13, label="RUBBLE SHIELD pill")
for k in range(8):
    hit(pill_pop(880 + 60 * k, 121 + k) * 0.5, tC + 0.4 + k * (tShB + 0.6 - tC - 0.4) / 8, -24, pan=-0.6 + 0.17 * k, label="houses and trees pop up" if k == 0 else None)
bed("park_ambience", 90.0, tShB - 0.1, S0["manhattan"] + 0.3, -44, lp=9000, hp=200, fi=0.8, fo=0.3, label="the city inside: birds, distant children")
bed("stream", 10.5, tShB + 0.2, S0["manhattan"] + 0.3, -52, fi=0.8, fo=0.3, pan=-0.3, label="a stream")
hit(inspace(fx.chime((587.33, 880.0, 1174.66), 2.0, gap=0.08, seed=129), "space", 129), tCity - 0.45, -22, label="CITY: the lights come on")

# ---------------- MANHATTAN: Bennu to scale; the camera pulls back; the floor unrolls; Manhattan beside it
tBenM, tBec, tHomeM, tMan = (at("manhattan", w) for w in ("bennu", "become", "home", "manhattan"))
hit(pill_pop(700, 130), S0["manhattan"] + 0.15 + 0.03, -13, label="0.5 KM WIDE pill")
hit(stereo(fx.whoosh(tHomeM - tBec + 0.5, peak=0.8, lo=(80, 400), hi=(400, 2400), seed=131)), tBec - 0.25, -14, label="BECOME: pulling all the way back")
hit(pill_pop(820, 136), tHomeM + 0.2 + 0.03, -14, label="BENNU pill (and the ring round the speck)")
hit(inspace(seg("paper_throw", 11.20, 12.6, fo=0.4, lp=6000, peak=-14), "space", 132), tHomeM + 0.05, -12, label="HOME: the floor unrolls like a carpet")
hit(pill_pop(640, 133), (tHomeM + 0.1 + tMan + 0.1) / 2 + 0.03, -13, label="56 KM2 pill (as the roll passes the middle)")
hit(pill_pop(560, 134), tMan - 0.06 + 0.03, -12, label="MANHATTAN pill")
hit(inspace(fx.chime((523.25, 783.99, 1046.5), 1.8, gap=0.06, seed=135), "space", 135), tMan - 0.05, -22, label="the same size: a ding")
bed("crowd", 47.5, tMan - 0.1, S0["myth"] + 0.1, -50, lp=2500, hp=200, fi=0.3, fo=0.4, label="a far-off city murmur")

# ---------------- MYTH: the movie asteroid field, cut on "forget"; the real gaps
my = S0["myth"]
tFor, tReal, tMil = at("myth", "forget"), at("myth", "real"), at("myth", "million")
mv_end = tFor + 0.05
hit(stereo(fx.whoosh(1.2, peak=0.9, lo=(200, 1200), hi=(1200, 7000), seed=140)), my + 0.1, -12, pan=-0.4, label="MOVIES: a ship weaves through the rocks")
hit(stereo(fx.whoosh(0.9, peak=0.9, lo=(200, 1200), hi=(1200, 7000), seed=141))[: int((mv_end - my - 0.6) * SR)], my + 0.6, -13, pan=0.3)
hit(inspace(seg("rockfall2", 1.55, 2.2, fo=0.2, peak=-14), "space", 142), my + 0.3, -12, pan=0.4, label="rocks clatter (movie physics)")
drone = fx.lowpass(fx.noise(mv_end - my, 144), 120, 2)
put(FXB, fade(stereo(drone), 0.2, 0.02) * 10 ** ((-30 - rms_db(drone)) / 20), my, label="a big movie rumble")
hit(stereo(fx.power_down(0.5, 600, seed=145)), tFor - 0.05, -14, label="FORGET: tape stop")
hit(pill_pop(560, 146), my + 0.1 + 0.03, -13, label="IN THE MOVIES pill")
hit(stereo(fx.whoosh(0.3, peak=0.6, lo=(1000, 3000), hi=(3000, 9000), seed=147)), tFor - 0.15, -22, label="struck out")
hit(stereo(fx.whoosh(2.0, peak=0.35, lo=(60, 300), hi=(300, 1200), seed=148))[::-1], tReal - 0.1, -20, label="REAL: the long pull back into empty space")
tAbt = at("myth", "about")
hit(inspace(fx.zip_(0.6, 500, 1400, seed=149), "space", 149), tAbt - 0.1, -26, label="the distance line draws")
hit(pill_pop(700, 150), tAbt - 0.06 + 0.03, -12, label="~1,000,000 KM pill")
hit(inspace(sweep_tone(2.2, 1318.5, 1318.5, seed=151, harm=(1.0, 0.0, 0.25), tau=0.8), "space", 151), tMil + 0.4, -28, label="a lonely ping")

# ---------------- SHARE: in the dome, send the plane to the friend a million km away; a wave and a heart
sh = S0["share"]
tSend, tFr, tLov = at("share", "send"), at("share", "friend"), at("share", "love")
FLY = 1.5
bed("room_hum", 100.0, sh - 0.15, FILM, -50, lp=1200, hp=60, fi=0.3, fo=1.0, label="inside the dome")
bed("park_ambience", 120.0, sh - 0.15, FILM, -47, lp=9000, hp=250, fi=0.4, fo=1.0, label="birds in the dome")
tap = np.concatenate([fx.bandpass(fx.noise(0.02, 160), 2000, 7000) * np.exp(-tax(0.02) / 0.003), np.zeros(int(0.05 * SR))])
hit(inspace(tap, "dome", 160), tSend - 0.02, -20, label="SEND: a tap on the phone")
hit(inspace(seg("paper_throw", 0.80, 2.0, fo=0.4, peak=-16), "dome", 161), tSend + 0.04, -12, label="the paper plane takes off")
hit(stereo(fx.whoosh(FLY, peak=0.5, lo=(500, 2000), hi=(2000, 8000), seed=162))[::-1], tSend + 0.06, -20, label="it flies off, far away")
hit(pill_pop(430, 163), tFr - 0.25, -14, label="the magnifier opens on the friend")
hit(pill_pop(900, 164), tSend + 0.06 + FLY, -20, label="the plane arrives")
hit(inspace(fx.chime((783.99, 1046.5, 1318.5), 1.8, gap=0.07, seed=165), "space", 165), tLov - 0.05, -22, label="LOVE: the friend waves, a heart pops")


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
