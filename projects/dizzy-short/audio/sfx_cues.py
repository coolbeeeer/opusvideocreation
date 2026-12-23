"""Sound-effect cue sheet for "Why Do You Get Dizzy When You Stand Up Too Fast?".

Every time comes from a narrated word, a scene start or a beat formula, using the same formulas as the scene animation
(compositions/<scene>.html, mirrored in cues.py), so sound and picture stay locked when the voice changes. The head
rush is heard as well as seen: when you stand up the room goes muffled, a thin ringing rises and your pulse thumps in
your ears, then it all clears as line 2 starts. All sounds are synthesised from noise and sine waves (sound_effects.py
plus the recipes below). Nothing new starts after the last word (the picture holds still from there).
Writes ../assets/sfx_dry.wav.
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
STILL = cues.VO_END


def add(sound, t, gain_db=0.0, pan=0.0):
    if t >= STILL + 0.02:
        return
    if t < 0:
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
    """kit.show() on a pill: one pop per word, 0.06 s after show(), `stagger` apart (kit.js)."""
    for k in range(n_words):
        add(fx.pop(base * (1.12 ** k), seed=int(t * 1000) + k), t + 0.06 + k * stagger, gain, pan)


# ---------------------------------------------------------------- recipes
def lub(f=58.0, seed=0, size=1.0):
    return fx.thump(f, 0.24 * size, drop=1.5, tau=0.05 * size, click=0.04, seed=seed)


def heartbeat_at(t, period, gain=-14, pan=0.0, seed=0, f=58.0, size=1.0):
    add(lub(f, seed, size), t, gain, pan)
    add(fx.thump(f * 1.24, 0.18 * size, drop=1.4, tau=0.035 * size, click=0.05, seed=seed + 1), t + min(0.3, 0.34 * period), gain - 3.5, pan)


def tone(f, dur, attack=0.02):
    t = fx.time_axis(dur)
    return fx.edge_fade(np.sin(2 * np.pi * f * t) * 0.8, attack * 1000)


def beep(f=1000.0, dur=0.09):
    t = fx.time_axis(dur)
    return fx.edge_fade(np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 2 * f * t)), 5)


def ding(f=1760.0, dur=0.6):
    t = fx.time_axis(dur)
    y = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)) * np.exp(-t / 0.2)
    return fx.edge_fade(fx.normalise(y, 0.6), 2)


def stamp(seed=0):
    y = fx.thump(110, 0.25, drop=1.2, tau=0.05, click=0.3, seed=seed)
    put_in(y, fx.bandpass(fx.noise(0.08, seed + 1), 800, 4000) * fx.decay(fx.n_samples(0.08), 0.015) * 0.8, 0)
    return fx.normalise(y, 0.9)


def room_amb(dur, seed=0, hum=0.15):
    """A quiet room at night: soft air, a faint fridge-like hum."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 500, 2) + hum * np.sin(2 * np.pi * 100 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t))
    return fx.edge_fade(fx.normalise(y, 0.6), 300)


def scroll_tick(seed=0):
    """A thumb flicking a phone screen: a tiny soft tick."""
    t = fx.time_axis(0.03)
    y = fx.highpass(fx.noise(0.03, seed), 3000) * np.exp(-t / 0.004)
    return fx.edge_fade(fx.normalise(y, 0.5), 1)


def cushion(seed=0, dur=0.35, f=90.0):
    """A body leaving or landing on a couch cushion: a soft low thump in a puff of fabric."""
    y = fx.thump(f, dur, drop=1.3, tau=0.07, click=0.03, seed=seed) * 0.9
    put_in(y, fx.bandpass(fx.noise(dur, seed + 1), 300, 2500) * fx.swell(fx.n_samples(dur), 0.15, 1.5) * 0.5, 0)
    return fx.edge_fade(fx.normalise(y, 0.8), 4)


def step_floor(seed=0):
    y = fx.thump(140, 0.12, drop=1.3, tau=0.025, click=0.15, seed=seed)
    put_in(y, fx.bandpass(fx.noise(0.06, seed + 1), 600, 3000) * fx.decay(fx.n_samples(0.06), 0.012) * 0.4, 0)
    return fx.normalise(y, 0.8)


def tinnitus(dur, f=6200.0):
    """The ringing in the ears of a head rush: a thin high tone that beats slowly."""
    t = fx.time_axis(dur)
    y = np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 3.1 * t)) + 0.4 * np.sin(2 * np.pi * (f * 1.006) * t)
    return fx.edge_fade(fx.normalise(y, 0.5), 30)


def muffle(dur, seed=0):
    """Hearing goes underwater: a deep, slow rumble that swells."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 160, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) + 0.3 * np.sin(2 * np.pi * 48 * t)
    return fx.edge_fade(fx.normalise(y, 0.8), 60)


def slide_whistle(dur, f0, f1, seed=0):
    t = fx.time_axis(dur)
    fr = f0 * (f1 / f0) ** ((t / dur) ** 0.8) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.15 * fx.bandpass(fx.noise(dur, seed), 2000, 6000)
    return fx.edge_fade(fx.normalise(y * fx.swell(len(t), 0.2, 0.8), 0.6), 15)


def bubbles(dur, rate=10.0, seed=0, f0=380.0):
    r = np.random.default_rng(seed)
    out = np.zeros(fx.n_samples(dur))
    for k in range(int(dur * rate)):
        put_in(out, fx.bubble(f0 * (0.7 + 0.9 * r.random()), 0.1 + 0.08 * r.random(), seed=seed + k) * (0.4 + 0.6 * r.random()), int(r.random() * max(0.01, dur - 0.2) * SR))
    return fx.normalise(out, 0.6)


def scratch(seed=0):
    """A record scratch: a fast back-and-forth band sweep."""
    d = 0.35
    t = fx.time_axis(d)
    src = fx.noise(d, seed)
    out = np.zeros(len(t))
    for k, (lo, hi) in enumerate([(800, 2000), (1500, 4000), (600, 1600)]):
        wk = np.clip(1 - np.abs(np.linspace(0, 2, len(t)) - k), 0, 1)
        out += fx.bandpass(src, lo, hi) * wk
    out *= fx.swell(len(t), 0.3, 1.2)
    return fx.edge_fade(fx.normalise(out, 0.8), 3)


def drain(dur, seed=0):
    """A plughole: a falling gurgle with bubbles."""
    t = fx.time_axis(dur)
    fr = 700 * np.exp(-t / dur * 1.6) + 120
    y = np.sin(2 * np.pi * np.cumsum(fr * (1 + 0.15 * np.sin(2 * np.pi * 14 * t))) / SR) * fx.swell(len(t), 0.3, 1.0) * 0.6
    y += 0.7 * bubbles(dur, 16, seed, 300)[: len(y)]
    return fx.edge_fade(fx.normalise(y, 0.8), 20)


def pour(dur, seed=0):
    """Liquid filling a jug: band noise whose pitch rises as it fills."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    src = fx.noise(dur, seed)
    out = np.zeros(n)
    for k, (lo, hi) in enumerate([(300, 900), (450, 1300), (650, 1800), (900, 2500)]):
        wk = np.clip(1 - np.abs(np.linspace(0, 3, n) - k), 0, 1)
        out += fx.bandpass(src, lo, hi) * wk
    out = out * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)) * fx.swell(n, 0.1, 0.6)
    return fx.edge_fade(fx.normalise(out, 0.7), 80)


def whoom(f0=180.0, f1=60.0, dur=0.6):
    """Something heavy sinking: a falling sine with a breath of noise."""
    y = fx.sine_sweep(dur, f0, f1) * fx.swell(fx.n_samples(dur), 0.15, 1.0) + 0.2 * fx.lowpass(fx.noise(dur, 3), 400, 2) * fx.decay(fx.n_samples(dur), 0.2)
    return fx.edge_fade(fx.normalise(y, 0.8), 15)


def snore(dur=1.6, seed=0):
    """A tiny cartoon snore: a low buzzy in-breath, then a soft whistle out."""
    t = fx.time_axis(dur)
    half = dur / 2
    inn = signal.sawtooth(2 * np.pi * 70 * t) * np.sin(np.pi * np.clip(t / half, 0, 1)) ** 2 * (t < half)
    out = np.sin(2 * np.pi * np.cumsum(900 + 300 * (t - half) / half) / SR) * np.sin(np.pi * np.clip((t - half) / half, 0, 1)) ** 2 * (t >= half) * 0.35
    y = fx.lowpass(inn, 700, 2) * 0.8 + out
    return fx.edge_fade(fx.normalise(y, 0.6), 20)


def alarm(dur=0.9, f1=1250.0, f2=940.0):
    """A low-pressure warning: two tones alternating."""
    out = np.zeros(fx.n_samples(dur))
    k = 0
    for t0 in np.arange(0, dur - 0.1, 0.15):
        put_in(out, beep(f1 if k % 2 == 0 else f2, 0.12), int(t0 * SR))
        k += 1
    return fx.normalise(out, 0.6)


def needle_fall(dur=0.5):
    t = fx.time_axis(dur)
    y = fx.sine_sweep(dur, 900, 220) * fx.swell(len(t), 0.05, 1.0) * 0.6 + 0.3 * fx.clink(1800, dur, 5)[: len(t)]
    return fx.edge_fade(fx.normalise(y, 0.7), 10)


def ping(f=2093.0):
    return ding(f, 0.5)


def zap_line(dur=0.5, f0=400.0, f1=1600.0, seed=0):
    """A nerve signal: a buzzy rising zip with a crackle."""
    t = fx.time_axis(dur)
    fr = f0 * (f1 / f0) ** (t / dur)
    y = signal.square(2 * np.pi * np.cumsum(fr) / SR) * 0.3 + 0.5 * fx.bandpass(fx.noise(dur, seed), 2000, 7000) * (np.random.default_rng(seed).random(len(t)) > 0.92)
    return fx.edge_fade(fx.normalise(fx.bandpass(y, 200, 6000) * fx.swell(len(t), 0.5, 0.7), 0.6), 8)


def school_bell(dur=1.1, seed=0):
    """An electric school bell: a metallic tone hammered 25 times a second."""
    t = fx.time_axis(dur)
    tone_ = np.sin(2 * np.pi * 1180 * t) + 0.6 * np.sin(2 * np.pi * 2950 * t) + 0.3 * np.sin(2 * np.pi * 4620 * t)
    ham = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 25 * t))
    y = tone_ * (0.4 + 0.6 * ham) * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.15)
    return fx.edge_fade(fx.normalise(y, 0.55), 5)


def chair_scrape(seed=0):
    d = 0.28
    t = fx.time_axis(d)
    y = fx.bandpass(fx.noise(d, seed), 500, 2500) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 34 * t))) * fx.swell(len(t), 0.3, 1.0)
    return fx.edge_fade(fx.normalise(y, 0.6), 5)


def twinkle(dur=1.4, seed=0, base=2600.0):
    """Cartoon dizzy stars: a little loop of high sparkles."""
    out = np.zeros(fx.n_samples(dur))
    r = np.random.default_rng(seed)
    for k in range(int(dur * 7)):
        put_in(out, fx.chime((base * (1 + 0.3 * r.random()),), 0.25, gap=0, seed=seed + k) * 0.6, int((k / 7 + r.random() * 0.03) * SR))
    return fx.normalise(out, 0.5)


def savanna(dur, seed=0):
    """Evening savanna: warm wind and insects ticking in the grass."""
    t = fx.time_axis(dur)
    wind = fx.lowpass(fx.noise(dur, seed), 600, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t + 1))
    bugs = fx.bandpass(fx.noise(dur, seed + 1), 4200, 6500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t)) * 0.35
    return fx.edge_fade(fx.normalise(wind + bugs, 0.6), 300)


def chirp(seed=0, f0=3200.0):
    r = np.random.default_rng(seed)
    out = np.zeros(fx.n_samples(0.5))
    for k in range(2 + int(r.random() * 2)):
        d = 0.06 + r.random() * 0.04
        t = fx.time_axis(d)
        fr = f0 * (1.25 - 0.4 * t / d) * (1 + 0.03 * np.sin(2 * np.pi * 40 * t))
        put_in(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / d) ** 2, int(k * 0.11 * SR))
    return fx.edge_fade(fx.normalise(out, 0.6), 3)


def snap_elastic(seed=0):
    """A sock snapping on: a quick rubbery boing with a slap."""
    y = fx.boing(0.22, 520, seed=seed) * 0.7
    put_in(y, fx.snap(0.05, seed=seed + 1) * 0.8, 0)
    return fx.normalise(y, 0.8)


def paper_plane(dur, seed=0):
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 1500, 7000) * fx.swell(len(t), 0.5, 1.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * t))
    return fx.edge_fade(fx.normalise(y, 0.6), 10)


def tap(seed=0):
    t = fx.time_axis(0.04)
    return fx.edge_fade(fx.normalise(np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.006) + 0.3 * fx.highpass(fx.noise(0.04, seed), 2500) * np.exp(-t / 0.003), 0.5), 1)


def blink_snd(seed=0):
    """The branded cut: eyelids closing over the frame, a soft low whoosh with a muffled tap."""
    y = fx.lowpass(fx.whoosh(0.34, peak=0.55, lo=(120, 500), hi=(500, 1800), seed=seed), 1800, 2)
    put_in(y, fx.thump(85, 0.16, drop=1.2, tau=0.04, click=0.05, seed=seed + 1) * 0.7, int(0.2 * SR))
    return fx.normalise(y, 0.75)


# ===================================================================== the cuts (blinks)
for i, k in enumerate(list(cues.SCENE)[1:]):
    add(blink_snd(10 + i), s(k) - 0.24, -15)

# ===================================================================== hook
H = cues.hook_times()
add(fade_io(room_amb(end("hook") + 0.2, 20), 0.2, 0.3), 0, -30)
for k, tt in enumerate(cues.periodic(0.2, H["tStand"] - 0.1, 0.38, 0.25)):          # scrolling
    add(scroll_tick(30 + k), tt, -27, 0.2)
add(cushion(40, 0.4), H["tStand"] + 0.02, -15)                                          # off the couch
add(fx.whoosh(0.55, peak=0.55, lo=(200, 900), hi=(900, 3500), seed=41), H["tStand"] + 0.1, -17)
add(step_floor(42), H["tSit"] - 0.02, -18, -0.1); add(step_floor(43), H["tSit"] + 0.06, -20, 0.1)
add(fx.whoosh(0.45, peak=0.75, lo=(250, 1200), hi=(1200, 5000), seed=44), H["tLean"], -15)   # up
add(step_floor(45), H["tUp"] + 0.04, -19)
# the head rush, heard: muffled, ringing, a pulse in the ears
hr = H["dz4"] - H["dz0"]
env = lambda x: np.interp(x, [0, H["dz1"] - H["dz0"], H["dz2"] - H["dz0"], H["dz3"] - H["dz0"], hr], [0, 1, 1, 0.12, 0])
tt_ = fx.time_axis(hr)
add(muffle(hr, 50) * env(tt_), H["dz0"], -17)
add(tinnitus(hr, 6200) * env(tt_) ** 1.5, H["dz0"], -31)
for k, tb in enumerate(cues.periodic(H["dz0"] + 0.2, H["dz3"], 0.58, H["dz0"] + 0.2)):
    heartbeat_at(tb, 0.58, -15, 0, seed=60 + k, f=52, size=1.3)
add(fx.sparkle(0.9, count=5, base=2600, seed=61), H["dz1"] - 0.3, -24)                    # spots
# line 2: the myth, the stamp, the drain
pop_word(H["tTwist"], 2, base=540)
add(slide_whistle(0.85, 420, 1500, 70), H["tRushed"] + 0.05, -17)                      # "rushed to your head"
add(fade_io(bubbles(H["tOpp"] - H["tHead"] + 0.4, 18, 71, 520), 0.05, 0.15), H["tHead"] - 0.2, -21)   # the head bubbling
add(scratch(72), H["tOpp"] - 0.05, -15)
add(stamp(73), H["tOpp"] + 0.16, -11)
pop_word(H["tDrain"], 3, base=460)
add(drain(1.2, 74), H["tDrain"] + 0.05, -15)
add(slide_whistle(0.9, 1200, 300, 75), H["tDrain"] + 0.05, -22)

# ===================================================================== gravity
G = cues.gravity_times()
add(fade_io(fx.room_tone(end("gravity") - s("gravity") + 0.3, seed=80, color=220), 0.3, 0.3), s("gravity"), -32)
add(fx.whoosh(0.9, peak=0.6, lo=(150, 700), hi=(700, 2600), seed=81), G["tUp"], -16)        # the body tips up
add(fx.thump(70, 0.35, drop=1.2, tau=0.07, click=0.1, seed=82), G["tUp1"] - 0.25, -17)
pop_word(G["tGrav"], 1, base=480)
for k in range(4):                                                                         # gravity arrows
    add(whoom(200 - 15 * k, 70, 0.6), G["tGrav"] + 0.15 + k * 0.45, -22, -0.4 if k % 2 else 0.4)
add(fx.pop(620, 0.12, seed=83), G["tHalf"] - 0.1, -14, -0.4)                               # the half-liter card
add(fade_io(pour(G["tBelly"] + 0.3 - G["tHalf"], 84), 0.15, 0.3), G["tHalf"], -21, -0.4)
add(fade_io(fx.flow(G["tBelly"] + 0.5 - G["tDown"], seed=85), 0.3, 0.3), G["tDown"], -23)      # blood sinking into the legs
add(fx.squish(0.35, 260, seed=86), G["tLegs"] + 0.1, -21); add(fx.squish(0.35, 220, seed=87), G["tBelly"] + 0.1, -21)
pop_word(G["tLess"], 3, base=460)
for k, tb in enumerate(cues.periodic(G["tLess"], G["tPress"], 0.86, G["tLess"] + 0.1)):     # a weaker heartbeat
    heartbeat_at(tb, 0.86, -20 - k, 0, seed=90 + k, f=55, size=0.8)
add(fx.bubble(280, 0.25, seed=95), G["tVess"], -15, -0.4)                                   # the lens opens (left of the body)
add(snore(1.4, 96), G["tVess"] + 0.4, -18, -0.4); add(snore(1.3, 97), G["tVess"] + 1.6, -20, -0.4)
pop_word(G["tVess"] + 0.25, 3, base=400, pan=-0.4)
pop_word(G["tPress"], 2, base=540)
add(fx.pop(560, 0.14, seed=98), G["tPress"] - 0.05, -14, -0.4)
add(needle_fall(0.6), G["tDrops"] + 0.05, -15, -0.4)
add(alarm(0.9), G["tDrops"] + 0.4, -20, -0.4)

# ===================================================================== brain
B = cues.brain_times()
add(fade_io(fx.room_tone(B["tDims"] - s("brain") + 0.3, seed=100, color=220), 0.3, 0.3), s("brain"), -32)
add(fx.whoosh(1.2, peak=0.5, lo=(150, 700), hi=(700, 2600), seed=101), B["tBr"], -18)      # the climb to the head
pop_word(B["tBr"], 1, base=600)
add(fx.zip_(0.5, 500, 1800, seed=102), B["tBr"] + 0.2, -22)                                  # the dotted arrow
add(fx.chime((1568.0, 2093.0, 2637.0), 1.0, gap=0.05, seed=103), B["tTop"], -17)            # the crown
add(fx.pop(600, 0.12, seed=104), B["tTwo"] - 0.15, -15)
add(fx.zip_(0.35, 700, 1200, seed=105), B["tTwo"], -22)
add(ding(1318.5, 0.5), B["tTwo"] + 0.5, -21)
add(fx.zip_(0.6, 700, 2000, seed=106), B["tFif"], -20)
add(ding(1760.0, 0.6), B["tFif"] + 0.7, -18)
add(fade_io(fx.flow(B["tSup"] - B["tFif"], seed=107), 0.3, 0.4), B["tFif"], -22)           # blood streaming to the brain
pop_word(B["tSup"], 2, base=440)
add(fx.power_down(0.6, 600, seed=108), B["tDips"], -16)                                      # the supply dips
add(slide_whistle(0.7, 700, 380, 109), B["tDips"] + 0.1, -24)
add(fx.whoosh(0.5, peak=0.8, lo=(150, 600), hi=(600, 3000), seed=110), B["tDims"] - 0.1, -15)  # into the eye
vd = end("brain") - B["tDims"]
add(fade_io(muffle(vd, 111), 0.3, 0.2), B["tDims"], -19)
add(fade_io(tinnitus(vd, 5900), 0.5, 0.2), B["tDims"] + 0.2, -32)
add(twinkle(1.0, 112, 2400), B["tSpots"], -20)
pop_word(B["tSpots"], 1, base=640)

# ===================================================================== reflex
X = cues.reflex_times()
add(fade_io(fx.room_tone(end("reflex") - s("reflex") + 0.3, seed=120, color=220), 0.3, 0.3), s("reflex"), -32)
pop_word(X["tSen"], 2, base=520)
add(fx.whoosh(0.6, peak=0.6, lo=(200, 800), hi=(800, 3000), seed=121), X["tNeck"] - 0.1, -19)
add(ping(1760), X["tNeck"] + 0.1, -17, -0.3); add(ping(1975.5), X["tNeck"] + 0.22, -17, 0.3); add(ping(2349.3), X["tChest"] + 0.15, -17, 0.2)
add(fx.pop(800, 0.12, seed=122), X["tNot"] + 0.02, -14)
add(alarm(0.75, 1480, 1110), X["tNot"] + 0.1, -18)
add(zap_line(0.55, 300, 1500, 123), X["tTell"] - 0.3, -18)                                  # up to the brainstem
add(zap_line(0.5, 1500, 400, 124), X["tTell"] + 0.25, -18)                                  # down to the heart
beats = cues.phase_table([[s("reflex"), 74 / 60], [X["tFast"] - 0.2, 74 / 60], [X["tFast"] + 0.5, 108 / 60], [X["tBack"], 108 / 60], [X["tBack"] + 1.2, 84 / 60], [FILM, 84 / 60]], FILM + 1)
for k, tb in enumerate(cues.crossings(beats, s("reflex") + 0.2, X["tWith"] + 0.2, 0.1)):     # the heart, then faster
    heartbeat_at(tb, 0.7, -17 if tb > X["tFast"] else -20, 0, seed=130 + k, f=58)
pop_word(X["tFast"] - 0.2, 3, base=560)
add(fx.whoosh(0.9, peak=0.6, lo=(150, 700), hi=(700, 2600), seed=150), X["tSq"] - 0.1, -17)   # pull back
add(fx.strain(0.6, seed=151), X["tSq"], -18, -0.4)                                           # the muscle cells squeeze (lens on the left)
add(fx.squish(0.4, 340, seed=152), X["tSq"] + 0.2, -16, -0.4)
add(fade_io(fx.rush(1.4, seed=153), 0.2, 0.4), X["tSq"] + 0.3, -20)                          # blood pushed back up
pop_word(X["tSq"], 2, base=600)
add(fx.pop(600, 0.12, seed=154), X["tWith"] + 0.05, -14)                                     # the chart
cu = cues.phase_table([[0, 0], [1, 0]], 2)                                                  # (unused placeholder for symmetry)
dn = X["tBack"] + 0.1 - (X["tWith"] + 0.2)
tt_ = fx.time_axis(dn)
bp = np.array([1 - 0.42 * (sec / 9) ** 6 * np.exp(6 * (1 - sec / 9)) if sec > 0 else 1 for sec in (-1.1 + (20 + 1.1) * (tt_ / dn))])
fr = 520 * bp ** 2                                                                          # the trace's pitch follows the pressure
trace = np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.5
add(fx.edge_fade(trace, 30), X["tWith"] + 0.2, -24)
add(fx.clink(2600, 0.15, seed=155), X["tTw"] + 0.05, -20)
add(ding(1568.0, 0.8), X["tBack"] + 0.1, -16)
add(fx.chime((880.0, 1108.7, 1318.5), 1.2, gap=0.07, seed=156), X["tHR"] + 0.1, -18)
pop_word(X["tHR"], 4, base=500, stagger=0.12)

# ===================================================================== teens
N = cues.teens_times()
add(fade_io(fx.room_tone(end("teens") - s("teens") + 0.2, seed=160, color=600), 0.2, 0.2), s("teens"), -30)
add(school_bell(1.1, 161), N["tBell"], -18, 0.3)
for k, d0 in enumerate(N["d0"]):
    add(chair_scrape(170 + k), N["tUp"] + d0 + 0.05, -24, -0.7 + 0.28 * k)
    add(step_floor(180 + k), N["tUp"] + d0 + 0.42, -24, -0.7 + 0.28 * k)
for k in N["dizzy"]:
    add(twinkle(1.6, 190 + k, 2300 + 200 * k), N["tUp"] + N["d0"][k] + 0.6, -22, -0.7 + 0.28 * k)
pop_word(N["tHalf"], 4, base=520, stagger=0.12)
add(fx.boing(0.6, 220, seed=195), N["tGrow"] + 0.02, -15, 0.5)                               # the growth spurt
add(fx.zip_(0.45, 400, 1400, seed=196), N["tGrow"] + 0.05, -21, 0.6)
pop_word(N["tGrow"], 2, base=600)

# ===================================================================== giraffe
F = cues.giraffe_times()
add(fade_io(savanna(end("giraffe") - s("giraffe") + 0.3, 200), 0.4, 0.4), s("giraffe"), -24)
for i, (dt, p) in enumerate([(0.5, -0.5), (2.6, 0.6), (5.4, -0.3), (7.6, 0.5)]):
    add(chirp(201 + i, 3000 + 300 * i), s("giraffe") + dt, -27, p)
add(fx.whoosh(0.7, peak=0.6, lo=(150, 700), hi=(700, 3000), seed=210), F["tG"] + 0.05, -15)   # the head swings up
add(fx.creak(0.5, 110, seed=211) * 0.6, F["tG"] + 0.1, -24)
pop_word(F["tG"], 1, base=480)
add(fx.zip_(0.6, 300, 900, seed=212), F["tBrain"], -22)                                       # the x-ray switches on
add(fx.zip_(0.55, 500, 1900, seed=213), F["tTwo"], -18)                                       # the 2 m bracket
add(fx.pop(500, 0.12, seed=214), F["tTwo"] + 0.3, -15)
add(fx.whoosh(0.8, peak=0.5, lo=(150, 700), hi=(700, 2600), seed=215), F["tTwo"] + 0.1, -20)  # the climb
add(fx.pop(600, 0.12, seed=216), F["tBP"], -14)
pop_word(F["tBP"], 2, base=560)
add(fade_io(tone(330, 0.7), 0.05, 0.2), F["tBP"] + 0.2, -24)
add(fade_io(fx.sine_sweep(0.5, 330, 660) * 0.6, 0.02, 0.15), F["tDouble"] - 0.1, -21)
add(ding(1760.0, 0.6), F["tDouble"] + 0.2, -17)
add(fx.whoosh(0.7, peak=0.5, lo=(150, 700), hi=(700, 2600), seed=217), F["tTight"], -19)      # down to the legs
for k in range(4):
    add(snap_elastic(220 + k), F["tSocks"] + 0.08 + k * 0.07, -15, -0.5 + k * 0.33)
pop_word(F["tSocks"], 3, base=600)

# ===================================================================== tips
P = cues.tips_times()
add(fade_io(room_amb(end("tips") - s("tips") + 0.2, 230), 0.3, 0.3), s("tips"), -30)
add(fx.creak(1.0, 90, seed=231) * 0.5, P["tSlow"] + 0.1, -25)                                   # sitting up, slowly
add(cushion(232, 0.5, 80), P["tSlow"] + 0.6, -22)
for k, ti in enumerate([P["tSlow"], P["tDrink"] + 0.15, P["tPump"]]):                         # the checklist
    add(fx.pop(560 + 60 * k, 0.1, seed=240 + k), ti + 0.02, -17, -0.4)
    add(ding(1568 * 2 ** (k / 12), 0.35), ti + 0.4, -21, -0.4)
add(fx.clink(2300, 0.18, seed=245), P["tDrink"] + 0.3, -18, 0.4)                               # the glass
add(fx.gulp(0.35, seed=246), P["tDrink"] + 0.7, -17); add(fx.gulp(0.35, seed=247), P["tDrink"] + 0.95, -18)
add(fx.clink(2000, 0.2, seed=248), P["tDrink"] + 1.3, -18, 0.4)
add(fx.whoosh(0.5, peak=0.5, lo=(150, 700), hi=(700, 2600), seed=249), P["tPump"] + 0.05, -21)  # tilt down
for k, tt in enumerate([P["tPump"] + (j + 0.25) / 2.4 for j in range(3)]):                     # heel taps
    add(step_floor(250 + k), tt + 0.21, -19)
add(fx.sparkle(0.9, count=5, base=2400, seed=255), P["tPump"] + 0.15, -21)
add(fx.chime((1046.5, 1318.5), 0.9, gap=0.08, seed=256), P["tIf"] + 0.05, -18, -0.4)           # see a doctor
add(fx.whoosh(0.9, peak=0.35, lo=(150, 600), hi=(600, 2000), seed=257), P["tIf"] + 0.5, -24)   # standing up, slowly
add(step_floor(258), P["tIf"] + 1.4, -22)

# ===================================================================== ending
Q = cues.ending_times()
add(fade_io(room_amb(Q["still"] - s("ending") + 0.1, 260), 0.3, 0.3), s("ending"), -30)
add(tap(261), Q["tSend"] - 0.05, -18, 0.5); add(tap(262), Q["tSend"] + 0.1, -19, 0.5)
add(paper_plane(Q["tFriend"] - Q["tSend"] + 0.1, 263), Q["tSend"] + 0.05, -16, 0.1)
add(ding(1975.5, 0.5), Q["tFriend"], -15, -0.3); add(ding(2637.0, 0.4), Q["tFriend"] + 0.09, -18, -0.3)   # the notification
add(cushion(264, 0.4), Q["tSees"] + 0.02, -15, -0.3)                                           # too fast
add(fx.whoosh(0.5, peak=0.75, lo=(250, 1200), hi=(1200, 5000), seed=265), Q["tSees"] + 0.25, -15, -0.3)
add(step_floor(266), Q["tSees"] + 0.66, -18, -0.3)
add(twinkle(Q["tOff"] - Q["tStars"] + 0.4, 267, 2500), Q["tStars"], -18, -0.3)
add(fx.boing(0.5, 300, seed=268), Q["tStars"] + 0.25, -20, -0.3)
add(cushion(269, 0.45, 70), Q["tOff"] + 0.45, -14, -0.3)                                       # flop

# ===================================================================== room tone under everything
add(fx.room_tone(FILM, seed=1, color=200), 0, -40)

out = HERE.parent / "assets" / "sfx_dry.wav"
m.write(str(out), peak_db=-1.0)
print("wrote", out)
