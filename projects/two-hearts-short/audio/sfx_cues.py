"""Sound-effect cue sheet for "Could 2 Hearts Make You Superhuman?".

Every time comes from a narrated word, a scene start or a beat formula, using the same formulas as the scene
animation (compositions/<scene>.html, mirrored in cues.py), so sound and picture stay locked when the voice changes:
heartbeats follow the hearts on screen (the hook's 72 -> 104 bpm keys, the two-rhythm hospital monitor), ECG beeps
land on the traces' R waves, bottles clink as they pop in, footsteps follow the walk cycle, valves click as the calf
contracts. All sounds are synthesised from noise and sine waves (sound_effects.py plus the recipes below).
Nothing new starts after the last word (the picture holds still from there). Writes ../assets/sfx_dry.wav.
"""
from pathlib import Path

import numpy as np
from scipy import signal

import cues
import sound_effects as fx
from cues import FILM, a, s, end

HERE = Path(__file__).resolve().parent
SR = fx.SR
m = fx.Mix(FILM)
STILL = cues.VO_END                       # the picture holds from here: no new sounds start after it


def add(sound, t, gain_db=0.0, pan=0.0):
    if t >= STILL + 0.02:
        return
    if t < 0:                              # Mix.add cannot place a sound before 0 s; trim its head instead
        sound = sound[int(-t * SR):]
        t = 0.0
    if len(sound):
        m.add(sound, t, gain_db, pan)


def put_in(out, y, i):
    j = min(len(out), i + len(y))
    if j > i:
        out[i:j] += y[: j - i]


def fade_io(x, fin, fout):
    x = np.array(x, float)
    a_, b_ = int(fin * SR), int(fout * SR)
    if a_:
        x[:a_] *= np.linspace(0, 1, a_)
    if b_:
        x[-b_:] *= np.linspace(1, 0, b_)
    return x


def pop_word(t, n_words=1, stagger=0.14, base=520.0, gain=-14, pan=0.0):
    """Sound for kit.show() on a tag/pill: one pop per word, 0.06 s after show(), `stagger` apart (kit.js)."""
    for k in range(n_words):
        add(fx.pop(base * (1.12 ** k), seed=int(t * 1000) + k), t + 0.06 + k * stagger, gain, pan)


# ---------------------------------------------------------------- recipes for this film
def lub(f=58.0, seed=0, size=1.0):
    """The first heart sound: a soft low thump (valves closing as the ventricles squeeze)."""
    return fx.thump(f, 0.24 * size, drop=1.5, tau=0.05 * size, click=0.04, seed=seed)


def dub(f=72.0, seed=0, size=1.0):
    """The second heart sound: shorter and a little higher."""
    return fx.thump(f, 0.18 * size, drop=1.4, tau=0.035 * size, click=0.05, seed=seed)


def heartbeat_at(t, period, gain=-14, pan=0.0, seed=0, f=58.0, size=1.0):
    """lub at the start of the ventricles' squeeze, dub ~0.32 of a cycle later (capped for fast hearts)."""
    add(lub(f, seed, size), t, gain, pan)
    add(dub(f * 1.24, seed + 1, size), t + min(0.3, 0.34 * period), gain - 3.5, pan)


def beep(f=1000.0, dur=0.09):
    t = fx.time_axis(dur)
    return fx.edge_fade(np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 2 * f * t)), 5)


def tone(f, dur):
    t = fx.time_axis(dur)
    return fx.edge_fade(np.sin(2 * np.pi * f * t) * 0.8, 20)


def stamp(seed=0):
    """A rubber stamp landing: a dull thud with a papery slap."""
    y = fx.thump(110, 0.25, drop=1.2, tau=0.05, click=0.3, seed=seed)
    put_in(y, fx.bandpass(fx.noise(0.08, seed + 1), 800, 4000) * fx.decay(fx.n_samples(0.08), 0.015) * 0.8, 0)
    return fx.normalise(y, 0.9)


def poof(seed=0):
    """Something vanishing: an airy puff and a little sparkle."""
    y = fx.bandpass(fx.noise(0.45, seed), 600, 5000) * fx.swell(fx.n_samples(0.45), 0.15, 1.2)
    put_in(y, fx.sparkle(0.5, count=4, base=2600, seed=seed + 1) * 0.5, int(0.05 * SR))
    return fx.edge_fade(fx.normalise(y, 0.8), 4)


def sneeze_in(dur, seed=0):
    """The breath before a sneeze: two rising "ah" gasps through vowel-like bands."""
    t = fx.time_axis(dur)
    src = fx.noise(dur, seed)
    y = fx.bandpass(src, 500, 1700) * 0.6 + fx.bandpass(src, 1800, 3200) * 0.3
    gasp = np.zeros(len(t))
    for c, w in [(0.32, 0.22), (0.78, 0.28)]:
        gasp += np.exp(-(((t / dur) - c) / w * 2.2) ** 2) * (0.5 + c)
    return fx.edge_fade(fx.normalise(y * gasp, 0.7), 20)


def sneeze_out(seed=0):
    """"CHOO": a hard, bright burst of breath that falls off fast."""
    d = 0.42
    t = fx.time_axis(d)
    y = fx.bandpass(fx.noise(d, seed), 1500, 7500) * np.exp(-t / 0.09) + 0.5 * fx.bandpass(fx.noise(d, seed + 1), 300, 1200) * np.exp(-t / 0.06)
    return fx.edge_fade(fx.normalise(y, 0.95), 2)


def counter(dur, n=26, seed=0):
    """Digits rolling up: quick ticks that speed up and rise."""
    out = np.zeros(fx.n_samples(dur + 0.1))
    for k in range(n):
        u = k / (n - 1)
        tt = dur * (u ** 0.6)
        put_in(out, fx.clink(2400 + 1200 * u, 0.04, seed + k) * 0.5, int(tt * SR))
    return fx.normalise(out, 0.6)


def water_amb(dur, seed=0, cutoff=380.0):
    """Underwater: low moving noise with slow swells."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), cutoff, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * t + 1.3))
    return fx.edge_fade(fx.normalise(y, 0.7), 300)


def bubbles(dur, rate=6.0, seed=0, f0=380.0):
    r = np.random.default_rng(seed)
    out = np.zeros(fx.n_samples(dur))
    for k in range(int(dur * rate)):
        put_in(out, fx.bubble(f0 * (0.7 + 0.9 * r.random()), 0.1 + 0.08 * r.random(), seed=seed + k) * (0.4 + 0.6 * r.random()), int(r.random() * (dur - 0.2) * SR))
    return fx.normalise(out, 0.6)


def jet(dur=0.6, seed=0):
    """An octopus jetting: a gush of water through a narrowing band, with bubbles."""
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 150, 1400) * fx.swell(len(t), 0.2, 0.8)
    y = y + 0.5 * bubbles(dur, 30, seed + 1, 520)
    return fx.edge_fade(fx.normalise(y, 0.85), 8)


def squelch(seed=0):
    """A sucker letting go of the sand."""
    t = fx.time_axis(0.12)
    y = np.sin(2 * np.pi * np.cumsum(500 * np.exp(-t * 18) + 180) / SR) * np.exp(-t / 0.03) + 0.3 * fx.bandpass(fx.noise(0.12, seed), 600, 2400) * np.exp(-t / 0.02)
    return fx.edge_fade(fx.normalise(y, 0.6), 2)


def hum(dur, f=60.0, seed=0, level=0.25):
    """A room's mains hum under soft air noise (the hospital)."""
    t = fx.time_axis(dur)
    y = level * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t)) + fx.lowpass(fx.noise(dur, seed), 900, 2) * 0.7
    return fx.edge_fade(fx.normalise(y, 0.6), 200)


def lightbox_on(seed=0):
    """A fluorescent lightbox: two ticks and a flicker of buzz."""
    out = np.zeros(fx.n_samples(0.5))
    for k, d in enumerate([0.0, 0.07, 0.15]):
        put_in(out, fx.clink(1800 + 300 * k, 0.05, seed + k) * 0.6, int(d * SR))
    t = fx.time_axis(0.35)
    buzz = signal.square(2 * np.pi * 120 * t) * 0.25 * np.exp(-t / 0.12)
    put_in(out, fx.bandpass(buzz, 200, 3000), int(0.12 * SR))
    return fx.normalise(out, 0.7)


def slash(seed=0):
    """A marker striking a word out."""
    t = fx.time_axis(0.22)
    y = fx.bandpass(fx.noise(0.22, seed), 1500, 7000) * np.sin(np.pi * t / 0.22) ** 2
    return fx.edge_fade(fx.normalise(y, 0.7), 3)


def breath(dur, seed=0, period=3.6):
    """Slow breathing inside the chest: soft noise swelling in and out."""
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 250, 1800) * (0.15 + 0.85 * np.sin(np.pi * ((t / period) % 1)) ** 2)
    return fx.edge_fade(fx.normalise(y, 0.6), 200)


def creak_boat(seed=0):
    return fx.edge_fade(fx.normalise(fx.creak(1.0, 85, seed) * 0.8, 0.6), 30)


def swish(seed=0, dur=0.3):
    """A kick through water."""
    y = fx.lowpass(fx.whoosh(dur, peak=0.5, lo=(100, 400), hi=(400, 1500), seed=seed), 1800, 2)
    return fx.edge_fade(fx.normalise(y, 0.6), 3)


def crowd(dur, seed=0, excite=0.0):
    """A stadium: a bed of many voices (moving formant noise) with an optional swell."""
    t = fx.time_axis(dur)
    src = fx.noise(dur, seed)
    y = fx.bandpass(src, 300, 1100) * 0.7 + fx.bandpass(src, 1100, 3200) * 0.3
    y *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t + 2) + 0.1 * np.sin(2 * np.pi * 1.7 * t)
    return fx.edge_fade(fx.normalise(y, 0.6), 250)


def cheer(dur=2.5, seed=0):
    """The crowd goes wild: a fast swell of bright voices with whistles, settling."""
    t = fx.time_axis(dur)
    src = fx.noise(dur, seed)
    y = (fx.bandpass(src, 500, 2200) * 0.7 + fx.bandpass(src, 2200, 5000) * 0.3) * np.minimum(1, t / 0.18) * np.exp(-t / 1.6)
    r = np.random.default_rng(seed)
    for k in range(4):                                             # a few whistles
        d, f0, at_ = 0.35 + 0.2 * r.random(), 1800 + 900 * r.random(), 0.15 + r.random() * 1.0
        tt = fx.time_axis(d)
        wv = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.15 * np.sin(np.pi * tt / d))) / SR) * np.sin(np.pi * tt / d) ** 2 * 0.25
        put_in(y, wv, int(at_ * SR))
    return fx.edge_fade(fx.normalise(y, 0.8), 30)


def shutter(seed=0):
    y = np.zeros(fx.n_samples(0.12))
    for k, d in enumerate([0.0, 0.045]):
        put_in(y, fx.highpass(fx.noise(0.03, seed + k), 2500) * fx.decay(fx.n_samples(0.03), 0.006), int(d * SR))
    return fx.normalise(y, 0.7)


def flash_whine(seed=0):
    """A camera flash charging and firing (very short)."""
    t = fx.time_axis(0.18)
    y = np.sin(2 * np.pi * np.cumsum(3000 + 5000 * t / 0.18) / SR) * 0.15 * (t / 0.18)
    put_in(y, shutter(seed) * 0.9, int(0.12 * SR))
    return fx.normalise(y, 0.7)


def ding(f=1760.0, dur=0.6):
    t = fx.time_axis(dur)
    y = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)) * np.exp(-t / 0.2)
    return fx.edge_fade(fx.normalise(y, 0.6), 2)


def chirp(seed=0, f0=3200.0):
    r = np.random.default_rng(seed)
    out = np.zeros(fx.n_samples(0.5))
    for k in range(2 + int(r.random() * 2)):
        d = 0.06 + r.random() * 0.04
        t = fx.time_axis(d)
        f = f0 * (1.25 - 0.4 * t / d) * (1 + 0.03 * np.sin(2 * np.pi * 40 * t))
        put_in(out, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2, int(k * 0.11 * SR))
    return fx.edge_fade(fx.normalise(out, 0.6), 3)


def breeze(dur, seed=0):
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 800, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * t + 1))
    return fx.edge_fade(fx.normalise(y, 0.6), 200)


def step_path(seed=0):
    """A trainer on a gravel path: a soft scuff and a little crunch."""
    y = fx.bandpass(fx.noise(0.14, seed), 250, 3500) * fx.decay(fx.n_samples(0.14), 0.03)
    put_in(y, fx.thump(120, 0.08, drop=1.2, tau=0.02, click=0.1, seed=seed + 1) * 0.5, 0)
    return fx.edge_fade(fx.normalise(y, 0.7), 2)


def shimmer(dur=0.5, seed=0, base=2400.0):
    return fx.sparkle(dur, count=3, base=base, seed=seed)


def body_amb(dur, seed=0):
    """Inside the leg: a low pressure hum with a slow wash."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 260, 2) + 0.25 * np.sin(2 * np.pi * 55 * t)
    return fx.edge_fade(fx.normalise(y * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * t)), 0.6), 250)


def surge(seed=0, dur=0.42):
    """Blood pushed up a vein: a liquid whoosh whose band rises."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    src = fx.noise(dur, seed)
    out = np.zeros(n)
    for k, (lo, hi) in enumerate([(120, 400), (200, 650), (320, 1000), (480, 1500)]):
        wk = np.clip(1 - np.abs(np.linspace(0, 3, n) - k), 0, 1)
        out += fx.bandpass(src, lo, hi) * wk
    out *= fx.swell(n, 0.45, 1.3)
    return fx.edge_fade(fx.normalise(out, 0.8), 5)


def valve(f=900.0, seed=0, soft=False):
    """A one-way valve flapping: a tiny wet click."""
    t = fx.time_axis(0.06)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / (0.006 if soft else 0.01)) + 0.4 * fx.bandpass(fx.noise(0.06, seed), 1200, 5000) * np.exp(-t / 0.004)
    return fx.edge_fade(fx.normalise(y, 0.6), 1)


def city(dur, seed=0):
    """A city at night from a rooftop: distant traffic rumble, faint wind."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 300, 2) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.11 * t)) + 0.25 * fx.bandpass(fx.noise(dur, seed + 7), 1200, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 2))
    return fx.edge_fade(fx.normalise(y, 0.6), 400)


def cape(seed=0, dur=0.55, reverse=False):
    """A cape flaring out (or folding away): a fabric flap inside a whoosh."""
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 300, 3500) * (0.35 + 0.65 * np.abs(np.sin(np.pi * 16 * t)) ** 2) * fx.swell(len(t), 0.3, 1.0)
    y = y[::-1] if reverse else y
    return fx.edge_fade(fx.normalise(y, 0.75), 6)


def paper_plane(dur, seed=0):
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 1500, 7000) * fx.swell(len(t), 0.5, 1.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * t))
    return fx.edge_fade(fx.normalise(y, 0.6), 10)


def bonk(seed=0):
    t = fx.time_axis(0.2)
    y = np.sin(2 * np.pi * np.cumsum(700 * np.exp(-t * 9) + 260) / SR) * np.exp(-t / 0.05)
    return fx.edge_fade(fx.normalise(y, 0.7), 2)


def wobble(dur=0.5, f0=240.0, rate=7.0):
    """Wobbly legs: a soft sine whose pitch shakes fast."""
    t = fx.time_axis(dur)
    f = f0 * (1 + 0.18 * np.sin(2 * np.pi * rate * t))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * fx.swell(len(t), 0.15, 0.9)
    return fx.edge_fade(fx.normalise(fx.lowpass(y, 1200, 2), 0.6), 30)


def wipe_snd(seed=0):
    """The branded heart-iris cut: a short whoosh with a heartbeat-thump under it."""
    y = fx.whoosh(0.5, peak=0.55, lo=(150, 700), hi=(700, 3000), seed=seed)
    put_in(y, fx.thump(62, 0.3, drop=1.6, tau=0.06, click=0.05, seed=seed + 1) * 0.9, int(0.22 * SR))
    return fx.normalise(y, 0.85)


# ===================================================================== the cuts (heart-shaped wipes)
SCN = list(cues.SCENE)
for i, k in enumerate(SCN[1:]):
    add(wipe_snd(10 + i), s(k) - 0.26, -16)

# ===================================================================== hook (night rooftop, the title, two hearts, 100,000, the sneeze)
H = cues.hook_times()
add(city(end("hook"), 20), 0, -30)
add(fx.whoosh(1.2, peak=0.25, lo=(80, 300), hi=(300, 1200), seed=21), 0, -24)               # the title's soft arrival
for tb in cues.crossings(H["beats"], 0.0, H["D"] - 0.2, 0.1):                               # heart 1, always
    per = 60 / (72 if tb < H["tS"] or tb > H["tY"] + 0.8 else 104)
    heartbeat_at(tb, per, -15 if tb < H["tN"] else -19, 0.0, seed=int(tb * 100))
for tb in cues.crossings(H["beats"], H["t2"] + 0.1, H["tY"] + 0.3, 0.06):                   # heart 2 (a flam: the two hearts)
    heartbeat_at(tb, 0.6, -19, 0.25, seed=500 + int(tb * 100), f=64)
add(fx.pop(600, 0.12, seed=30), H["t2"], -13, 0.2)                                          # the second heart pops in
add(cape(31), H["tS"] - 0.02, -15); add(fx.sparkle(0.9, count=6, base=2200, seed=32), H["tS"] + 0.1, -20)
add(poof(33), H["tY"] + 0.02, -15)                                                           # spare heart and cape vanish
add(counter(H["tTh"] - H["tH"], 28, 40), H["tH"], -21)                                        # 0 -> 100,000
add(ding(1568, 0.7), H["tTh"], -15)
add(fx.zip_(0.25, 600, 1800, seed=41), H["tN"], -22)                                         # the monitor slides in
for tr in cues.crossings(H["beats"], H["tN"] + 0.15, H["D"] - 0.25, 0.09):                   # ECG beeps on the R waves
    add(beep(1046.5), tr, -24, 0.15)
add(sneeze_in(H["tC"] - H["tIn"], 42), H["tIn"], -14)
add(sneeze_out(43), H["tC"], -9); add(fx.pop(420, 0.14, seed=44), H["tC"] + 0.02, -15)
add(stamp(45), H["tM"] + 0.14, -11)                                                          # MYTH lands

# ===================================================================== octopus (three hearts; the main one stops when it swims)
O0, OD = s("octopus"), cues.dur("octopus")
oa = lambda wd: cues.loc("octopus", wd)
tWin, t3, tMain, tStop = oa("octopus") - 0.05, oa("three") - 0.08, oa("main") - 0.1, oa("stops") - 0.1
tSink, tCrawl = oa("so") - 0.45, oa("rather") - 0.2
add(fade_io(water_amb(OD + 0.3, 50), 0.3, 0.4), O0, -24)
add(fade_io(bubbles(OD, 3, 51), 0.3, 0.3), O0, -27, 0.3)
add(fx.bubble(300, 0.22, seed=52), O0 + tWin + 0.1, -15)                                      # the mantle window opens
for k in range(3):
    add(fx.pop(500 + 120 * k, 0.1, seed=53 + k), O0 + t3 + 0.05 + k * 0.1, -14, -0.3 + 0.3 * k)
pop_word(O0 + tMain, 2, base=560)
for k in range(int(np.ceil(tMain + 0.25)), 30):                                               # the main heart's ECG (60 bpm)
    tr = k + 0.09
    if tr > tStop + 0.25:
        break
    if tr > tMain + 0.25:
        add(beep(880.0), O0 + tr, -24, -0.3)
        heartbeat_at(O0 + tr + 0.01, 1.0, -22, -0.3, seed=60 + k, f=52)
add(fade_io(tone(880.0, tSink + 0.25 - tStop - 0.42), 0.04, 0.15), O0 + tStop + 0.42, -28, -0.3)   # flatline
add(jet(0.7, 70), O0 + tStop, -11, 0.2); add(jet(0.5, 71), O0 + tStop + 0.5, -15, 0.3)
add(fx.sine_sweep(0.6, 500, 160) * fx.swell(fx.n_samples(0.6), 0.1, 1.0) * 0.6, O0 + tSink, -22)  # sinking
add(fx.thump(90, 0.3, drop=1.2, tau=0.06, click=0.1, seed=72), O0 + tSink + 0.55, -17)        # onto the sand
for k, tt in enumerate(cues.periodic(tCrawl, OD - 0.3, 0.27, tCrawl + 0.05)):                # crawling suckers
    add(squelch(80 + k), O0 + tt, -21, -0.4 + 0.2 * (k % 5))

# ===================================================================== rescue (an X-ray; a donor heart beside a failing one, 1974)
R0, RD = s("rescue"), cues.dur("rescue")
ra = lambda wd: cues.loc("rescue", wd)
tOn, tTwo, t74, tSur = ra("some") - 0.15, ra("two") - 0.08, ra("since") - 0.05, ra("surgeons") - 0.1
tDon, tFail, tRes, tNot, tUp = ra("donor") - 0.1, ra("failing") - 0.1, ra("rescue") - 0.08, ra("not") - 0.05, ra("upgrade") - 0.05
add(fade_io(hum(RD + 0.3, 60, 90), 0.3, 0.4), R0, -31)
add(lightbox_on(91), R0 + tOn, -16)
add(fx.pop(640, 0.12, seed=92), R0 + tTwo, -13)
add(fx.thump(140, 0.2, drop=1.2, tau=0.04, click=0.2, seed=93), R0 + t74, -14); add(ding(1318.5, 0.5), R0 + t74 + 0.02, -19)
add(fx.whoosh(0.6, peak=0.6, lo=(200, 800), hi=(800, 3000), seed=94), R0 + tSur + 0.05, -18)
add(fx.zip_(0.8, 400, 1300, seed=95), R0 + tSur + 0.75, -23)                                   # vessels join up
pop_word(R0 + tDon, 2, base=560, pan=-0.3); pop_word(R0 + tFail, 2, base=480, pan=0.3)
for tb in cues.periodic(0.3, RD - 0.3, 60 / 84, 0.09 * 60 / 84):                              # the donor heart's trace (84 bpm)
    add(beep(1318.5, 0.07), R0 + tb, -27, -0.2)
for tb in cues.periodic(0.3, RD - 0.3, 60 / 56, 0.09 * 60 / 56 - 0.3):                         # the patient's own (56 bpm)
    add(beep(784.0, 0.09), R0 + tb, -27, 0.2)
pop_word(R0 + tRes, 1, base=600, pan=-0.3); pop_word(R0 + tNot + 0.1, 1, base=500, pan=0.3)
add(slash(96), R0 + tUp + 0.25, -15, 0.3)

# ===================================================================== lungs (super stamina? probably not; transit time)
L0, LD = s("lungs"), cues.dur("lungs")
la = lambda wd: cues.loc("lungs", wd)
tQ, tNo, tDive = la("super") - 0.1, la("probably") - 0.05, la("not") + 0.42
tCut = tDive + 0.5
add(fade_io(breath(tCut + 0.3, 100), 0.3, 0.3), L0, -27)
for tb in cues.periodic(0.0, tDive + 0.2, 0.75, 0.075):                                       # the two hearts in the chest (80 bpm)
    heartbeat_at(L0 + tb, 0.75, -17, -0.15, seed=110 + int(tb * 10))
for tb in cues.periodic(0.0, tDive + 0.2, 0.75, 0.025):
    heartbeat_at(L0 + tb, 0.75, -21, 0.2, seed=210 + int(tb * 10), f=64)
pop_word(L0 + tQ, 2, base=520)
add(stamp(120), L0 + tNo + 0.14, -11)
add(fx.whoosh(tCut - tDive + 0.35, peak=0.85, lo=(120, 600), hi=(600, 4000), seed=121), L0 + tDive, -12)   # the dive into a lung
tBlood, tOx, tLungs, tPump = la("blood") - 0.05, la("oxygen") - 0.05, la("lungs") - 0.05, la("pump") - 0.1
tBest = la("best") - 0.1
flow1 = fade_io(fx.flow(tPump + 0.3 - tCut, seed=130), 0.4, 0.3)
flow2 = fade_io(fx.flow(LD - tPump, seed=131), 0.3, 0.4)
add(flow1, L0 + tCut, -24)
add(flow2, L0 + tPump + 0.1, -21)                                                           # faster blood: a louder rush
add(fade_io(fx.fizz(LD - tCut - 0.3, rate=18, seed=132), 0.5, 0.5), L0 + tCut + 0.2, -29, -0.2)   # oxygen hopping in
pop_word(L0 + tBlood + 0.1, 3, base=520, pan=0.3); pop_word(L0 + tOx, 1, base=640, pan=-0.3)
pop_word(L0 + tLungs, 2, base=560)
add(fx.zip_(0.35, 500, 1600, seed=133), L0 + tLungs + 0.15, -21)                              # the bar fills
add(fx.pop(520, 0.12, seed=134), L0 + tPump, -13, -0.4); add(fx.whoosh(0.6, peak=0.6, lo=(200, 800), hi=(800, 3200), seed=135), L0 + tPump, -17)
add(fx.zip_(0.5, 1500, 450, seed=136), L0 + tPump + 0.15, -20)                               # ... and drops as the cells rush through
pop_word(L0 + tBest, 4, base=480, stagger=0.14)
add(fx.thump(70, 0.35, drop=1.1, tau=0.08, click=0.06, seed=137), L0 + tBest + 0.05, -17)   # the limit

# ===================================================================== bajau (sea nomads: a bigger spleen)
B0, BD = s("bajau"), cues.dur("bajau")
ba = lambda wd: cues.loc("bajau", wd)
tWork, tBaj, tSpl, tFifty, tSq, tDiveB = ba("what") - 0.1, ba("bajau") - 0.1, ba("spleens") - 0.1, ba("fifty") - 0.1, ba("squeeze") - 0.05, ba("dive") - 0.1
add(fade_io(water_amb(BD + 0.3, 140, 320), 0.3, 0.4), B0, -23)
add(creak_boat(141), B0 + 0.4, -26, 0.3)
add(fade_io(bubbles(BD - 0.5, 9, 142, 420), 0.3, 0.3), B0 + 0.3, -25, -0.2)                   # the diver's trail
# bajau.html swings the legs by sin(kickPh(t) * 2.2 pi): one kick per half cycle, i.e. whenever 2.2 * kickPh passes an integer
kick2 = cues.phase_table([[0, 2.2], [tDiveB, 2.2], [tDiveB + 0.4, 2.2 * 2.2], [BD, 2.2 * 2.2]], BD + 1)
for k, tk in enumerate(cues.crossings(kick2, 0.3, BD - 0.3, 0.0)):
    add(swish(150 + k), B0 + tk, -25, -0.3 if k % 2 else -0.1)
pop_word(B0 + tWork, 2, base=560); pop_word(B0 + tBaj, 3, base=520)
add(fx.bubble(260, 0.3, seed=160), B0 + tSpl, -14); add(fx.whoosh(0.4, peak=0.6, lo=(300, 1200), hi=(1200, 5000), seed=161), B0 + tSpl, -20, 0.3)
pop_word(B0 + tSpl + 0.2, 1, base=600, pan=-0.3)
add(fx.boing(0.5, 300, seed=162), B0 + tFifty, -16, 0.3); add(fx.pop(700, 0.12, seed=163), B0 + tFifty + 0.02, -14, 0.3)
add(fx.squish(0.35, 340, seed=164), B0 + tSq, -14, 0.3)
for k in range(10):                                                                           # red cells squeezed into the blood
    add(fx.bubble(500 + 40 * k, 0.1, seed=165 + k), B0 + tSq + 0.3 + k * 0.12, -24, 0.3)
add(fx.whoosh(0.5, peak=0.5, lo=(100, 400), hi=(400, 1600), seed=176), B0 + tDiveB, -20, -0.2)

# ===================================================================== trained (20 vs 40 litres a minute)
TR = cues.trained_times()
T0 = TR["S0"]
add(fade_io(crowd(TR["D"] + 0.3, 180), 0.4, 0.4), T0, -26)
pop_word(T0 + TR["tTrain"], 1, base=600); pop_word(T0 + TR["tU"], 1, base=500, pan=-0.3); pop_word(T0 + TR["tEl"], 2, base=600, pan=0.3)
for k in range(2):                                                                           # the trained heart's warm-up hops land
    add(fx.thump(150, 0.15, drop=1.3, tau=0.03, click=0.1, seed=181 + k), T0 + TR["tTrain"] + 0.1 + 0.4 * (k + 1) - 0.02, -20, 0.3)
for k, tb in enumerate(TR["beatsU"]):                                                         # one minute in four beats
    add(lub(60, 190 + k, 0.8), T0 + tb - 0.04, -18, -0.3)
for k, tb in enumerate(TR["beatsE"]):
    add(lub(50, 200 + k, 1.2), T0 + tb - 0.04, -15, 0.3)
r = np.random.default_rng(5)
for k, tp in enumerate(TR["bottlesU"]):                                                      # a clink per litre
    add(fx.clink(2300 + 500 * r.random(), 0.14, seed=210 + k), T0 + tp, -24, -0.45 + 0.03 * (k % 10))
for k, tp in enumerate(TR["bottlesE"]):
    add(fx.clink(2300 + 500 * r.random(), 0.14, seed=240 + k), T0 + tp, -25, 0.2 + 0.03 * (k % 10))
add(ding(1318.5, 0.6), T0 + TR["tTw"], -16, -0.3)
add(ding(1760.0, 0.8), T0 + TR["tForty"], -14, 0.3)
add(cheer(2.6, 290), T0 + TR["tForty"] + 0.02, -15)
add(fx.whoosh(0.32, peak=0.7, lo=(400, 1600), hi=(1600, 6000), seed=291), T0 + TR["tMedal"], -21, 0.3)
add(fx.chime((1568.0, 2093.0, 2637.0), 1.0, gap=0.04, seed=292), T0 + TR["tMedal"] + 0.2, -18, 0.3)
add(fx.sparkle(0.7, count=5, base=2600, seed=293), T0 + TR["tMedal"] + 0.24, -21, 0.3)
for k, tf in enumerate(TR["press"]):                                                         # the press photographers
    add(flash_whine(300 + k), T0 + tf - 0.12, -21, [-0.6, 0.4, -0.1, 0.7, -0.6, 0.4][k])
for k, tf in enumerate(TR["crowd"]):                                                         # flashes in the stands
    add(shutter(320 + k), T0 + tf, -31, -0.8 + 1.6 * ((k * 7) % 10) / 10)

# ===================================================================== calves (the twist: the calf muscle pump)
CV = cues.calves_times()
C0 = CV["S0"]
add(fade_io(breeze(CV["L1"] + 0.3, 350), 0.3, 0.4), C0, -29)
for i, (t, p) in enumerate([(0.35, -0.5), (1.5, 0.6), (2.6, -0.3), (3.2, 0.5)]):
    add(chirp(351 + i, 3000 + 300 * i), C0 + t, -26, p)
for k, ts in enumerate(CV["steps"]):                                                         # your footsteps on the path
    add(step_path(360 + k), C0 + ts, -18, -0.15 if k % 2 else 0.15)
add(fx.pop(700, 0.12, seed=370), C0 + CV["tTwist"], -13); add(fx.boing(0.35, 520, seed=371), C0 + CV["tTwist"] + 0.04, -19)
add(fx.bubble(320, 0.2, seed=372), C0 + CV["tYou"] + 0.05, -16)                               # the chest window opens
for tb in cues.periodic(CV["tYou"] + 0.15, CV["L1"], 0.8, 0.08):                              # your one heart (75 bpm)
    heartbeat_at(C0 + tb, 0.8, -20, 0.1, seed=380 + int(tb * 10))
pop_word(C0 + CV["tSec"], 2, base=560, pan=-0.3)
add(fx.chime((1318.5, 1760.0, 2349.3), 1.2, gap=0.07, seed=390), C0 + CV["tSec"] + 0.05, -17)  # the calves light up gold
for k, tp in enumerate(CV["pushes"]):
    if tp > CV["tSec"] + 0.2:
        add(shimmer(0.4, 391 + k, 2800), C0 + tp - 0.05, -24)
add(fx.whoosh(CV["Z1"] - CV["Z0"] + 0.2, peak=0.8, lo=(100, 500), hi=(500, 2600), seed=395), C0 + CV["Z0"], -14)
add(fx.chime((880.0, 1318.5), 0.9, gap=0.05, seed=396), C0 + CV["L0"] + 0.1, -21)             # the lens opens
add(fade_io(body_amb(CV["D"] - CV["L0"], 397), 0.4, 0.3), C0 + CV["L0"], -25)
for k, tc in enumerate(CV["TC"]):                                                            # every step: squeeze, surge, valves
    add(fx.squish(0.3, 260, seed=400 + k), C0 + tc, -16)
    add(fx.thump(64, 0.25, drop=1.4, tau=0.05, click=0.04, seed=410 + k), C0 + tc + 0.02, -17)
    add(surge(420 + k), C0 + tc + 0.04, -17)
    add(valve(1100, 430 + k, soft=True), C0 + tc + 0.06, -22, 0.1)
    add(valve(760, 440 + k), C0 + tc + 0.38, -19, 0.1)                                         # they shut: no falling back
pop_word(C0 + CV["tCalves"], 2, base=560, pan=-0.4); pop_word(C0 + CV["tSq"], 3, base=520)
pop_word(C0 + CV["tVeins"], 1, base=480, pan=-0.4)
add(fx.zip_(0.45, 400, 1700, seed=450), C0 + CV["tBack"], -16, 0.4)                          # the arrow: back up to the heart
add(fx.pop(780, 0.12, seed=451), C0 + CV["tBack"] + 0.3, -15, 0.4)
heartbeat_at(C0 + CV["tBack"] + 0.45, 0.8, -18, 0.4, seed=452)

# ===================================================================== ending (back on the rooftop; send it to a friend)
E = cues.ending_times()
E0 = E["S0"]
add(fade_io(city(cues.dur("ending") + 0.2, 500), 0.4, 1.2), E0, -30)
for tb in cues.periodic(0.0, E["TSTILL"] - 0.3, 60 / 72, 0.1 * 60 / 72):                       # your heart
    heartbeat_at(E0 + tb, 60 / 72, -18, 0.0, seed=510 + int(tb * 10))
for tb in cues.periodic(0.0, E["tWont"] + 0.2, 60 / 72, 0.1 * 60 / 72 - 0.04):                # the spare heart (0.04 s ahead), until "won't"
    heartbeat_at(E0 + tb, 60 / 72, -21, 0.25, seed=610 + int(tb * 10), f=64)
add(stamp(520), E0 + E["tNo"] + 0.14, -11)
add(fx.power_down(0.5, 500, seed=521), E0 + E["tWont"], -16, 0.25)                             # the spare heart greys out
add(poof(522), E0 + E["tWont"] + 0.45, -16, 0.25)
add(cape(523, 0.5, reverse=True), E0 + E["tSup"], -17)                                        # the cape folds away
add(fx.snap(0.08, seed=524), E0 + E["tTrain"] + 0.05, -15); add(fx.boing(0.3, 440, seed=525), E0 + E["tTrain"] + 0.1, -21)
pop_word(E0 + E["tTwo2"], 3, base=560)
add(fx.chime((1174.7, 1568.0, 2349.3), 1.2, gap=0.08, seed=526), E0 + E["tTwo2"], -17)
for k in range(3):
    add(fx.pop(820 + 90 * k, 0.1, seed=527 + k), E0 + E["tTwo2"] + 0.08 * k + 0.05, -19, [0, -0.2, 0.2][k])
add(cape(530, 0.6), E0 + E["tGot"], -14); add(fx.sparkle(0.9, count=7, base=2200, seed=531), E0 + E["tGot"] + 0.05, -19)
add(fx.whoosh(0.8, peak=0.6, lo=(120, 500), hi=(500, 2000), seed=532), E0 + E["tPull"], -18)   # the camera pulls back
add(fx.whoosh(0.6, peak=0.4, lo=(300, 1000), hi=(1000, 4000), seed=533), E0 + E["tPull"] + 0.05, -19, 0.6)   # the friend slides in
add(fx.thump(120, 0.15, drop=1.2, tau=0.03, click=0.1, seed=534), E0 + E["tPull"] + 0.62, -19, 0.5)
add(paper_plane(E["tHit"] - E["tThrow"] + 0.05, 535), E0 + E["tThrow"], -17, 0.1)
add(bonk(536), E0 + E["tHit"], -13, 0.5); add(fx.pop(700, 0.12, seed=537), E0 + E["tHit"] + 0.05, -17, 0.5)
add(paper_plane(0.5, 538) * 0.6, E0 + E["tHit"] + 0.08, -24, 0.4)                               # it flutters down
add(wobble(max(0.3, E["TSTILL"] - 0.3 - E["tLeg"]), 230, 7.0), E0 + E["tLeg"], -18, 0.5)        # wobbly legs

# ===================================================================== room tone under everything
add(fx.room_tone(FILM, seed=1, color=200), 0, -40)

out = HERE.parent / "assets" / "sfx_dry.wav"
m.write(str(out), peak_db=-1.0)
print("wrote", out)
