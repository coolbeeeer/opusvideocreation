"""Sound-effect cue sheet for "Why Do You Forget What You Were About to Say?".

Every time comes from a narrated word, a scene start or a beat formula, using the same formulas as the scene animation
(compositions/<scene>.html, mirrored in cues.py), so sound and picture stay locked when the voice changes. The funny
beats get their sounds: the cricket in the awkward silence, the ball's bounces (louder for harder hits), the bonk of the
fifth thought, the bark and the sneeze, the stop system's klaxon and big red button, a squealing brake for "the harder it
braked", the lion's growl, the scissors cutting the flat into film frames, and the cricket again at the end. All sounds
are synthesised from noise and sine waves (sound_effects.py plus the recipes below). Nothing new starts after the last
word (the picture holds still from there). Writes ../assets/sfx_dry.wav.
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
mtof = lambda mm: 440.0 * 2 ** ((mm - 69) / 12)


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


def pop_word(t, n_words=1, stagger=0.14, base=520.0, gain=-15, pan=0.0):
    """kit.show() on a pill: one pop per word, 0.06 s after show(), `stagger` apart (kit.js)."""
    for k in range(n_words):
        add(fx.pop(base * (1.12 ** k), seed=int(t * 1000) + k), t + 0.06 + k * stagger, gain, pan)


# ---------------------------------------------------------------- recipes (small, synthesised)
def ding(f=1760.0, dur=0.6):
    t = fx.time_axis(dur)
    y = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.05)) * np.exp(-t / 0.2)
    return fx.edge_fade(fx.normalise(y, 0.6), 2)


def chirp(seed=0, f0=3200.0):
    """A small bird outside."""
    r = np.random.default_rng(seed)
    out = np.zeros(fx.n_samples(0.5))
    for k in range(2 + int(r.random() * 2)):
        d = 0.06 + r.random() * 0.04
        t = fx.time_axis(d)
        fr = f0 * (1.25 - 0.4 * t / d) * (1 + 0.03 * np.sin(2 * np.pi * 40 * t))
        put_in(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / d) ** 2, int(k * 0.11 * SR))
    return fx.edge_fade(fx.normalise(out, 0.6), 3)


def day_room(dur, seed=0):
    """A sunny room: soft air and the odd bird outside the window."""
    air = fx.lowpass(fx.noise(dur, seed), 700, 2) * 0.5
    out, r = fx.normalise(air, 0.5), np.random.default_rng(seed)
    for k in range(int(dur * 0.7)):
        put_in(out, chirp(seed + k, 2800 + 1600 * r.random()) * 0.16, int(r.random() * max(0.1, dur - 0.6) * SR))
    return fx.edge_fade(fx.normalise(out, 0.6), 300)


def mind_bed(dur, seed=0):
    """Inside the head: two low sines beating slowly over a soft breath."""
    t = fx.time_axis(dur)
    y = 0.4 * np.sin(2 * np.pi * 65 * t) + 0.3 * np.sin(2 * np.pi * 65.7 * t) + 0.15 * np.sin(2 * np.pi * 130.4 * t)
    y += 0.35 * fx.lowpass(fx.noise(dur, seed), 400, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t))
    return fx.edge_fade(fx.normalise(y, 0.6), 300)


def city(dur, seed=0):
    """The street around the block of flats: distant traffic and birds."""
    t = fx.time_axis(dur)
    out = fx.normalise(fx.lowpass(fx.noise(dur, seed), 350, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.1 * t)), 0.5)
    r = np.random.default_rng(seed)
    for k in range(int(dur * 1.4)):
        put_in(out, chirp(seed + k, 3000 + 1500 * r.random()) * 0.22, int(r.random() * max(0.1, dur - 0.6) * SR))
    return fx.edge_fade(fx.normalise(out, 0.6), 300)


def savanna_bed(dur, seed=0):
    """Evening savanna: warm wind and insects ticking in the grass."""
    t = fx.time_axis(dur)
    wind = fx.lowpass(fx.noise(dur, seed), 600, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t + 1))
    bugs = fx.bandpass(fx.noise(dur, seed + 1), 4200, 6500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t))) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t)) * 0.35
    return fx.edge_fade(fx.normalise(wind + bugs, 0.6), 300)


def cloud_snd(seed=0):
    """The branded cut: the frame folds into a thought cloud, a soft airy whoosh with a bubbly bloop as it shuts."""
    y = fx.lowpass(fx.whoosh(0.34, peak=0.6, lo=(200, 700), hi=(700, 2600), seed=seed), 2600, 2)
    put_in(y, fx.bubble(240, 0.16, seed=seed + 1) * 0.8, int(0.24 * SR))
    put_in(y, fx.bubble(330, 0.12, seed=seed + 2) * 0.5, int(0.29 * SR))
    return fx.normalise(y, 0.75)


def cricket(dur, seed=0, f=4400.0):
    """The awkward-silence cricket: three quick pulses of a high tone, every ~0.42 s."""
    out, r, t0 = np.zeros(fx.n_samples(dur)), np.random.default_rng(seed), 0.0
    while t0 < dur - 0.15:
        for k in range(3):
            d = 0.022
            tt = fx.time_axis(d)
            put_in(out, np.sin(2 * np.pi * f * (1 + 0.01 * r.random()) * tt) * np.sin(np.pi * tt / d) ** 2, int((t0 + k * 0.036) * SR))
        t0 += 0.42 + 0.04 * r.random()
    return fx.normalise(out, 0.5)


def slurp(seed=0):
    d = 0.5
    n, t, src = fx.n_samples(d), fx.time_axis(d), fx.noise(d, seed)
    out = np.zeros(n)
    for k, (lo, hi) in enumerate([(300, 900), (600, 1600), (900, 2400)]):
        out += fx.bandpass(src, lo, hi) * np.clip(1 - np.abs(np.linspace(0, 2, n) - k), 0, 1)
    out *= (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t))) * fx.swell(n, 0.4, 1.0)
    return fx.edge_fade(fx.normalise(out, 0.6), 10)


def ball_bounce(k=1.0, seed=0):
    """A rubber ball hitting the floor; k (0..1) is how hard."""
    y = fx.thump(150, 0.2, drop=1.3, tau=0.03, click=0.08, seed=seed) * 0.9
    put_in(y, fx.boing(0.2, 260 + 220 * (1 - k), seed=seed + 1) * 0.5 * k, 0)
    return fx.normalise(y, 0.8)


def roll(dur, seed=0):
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 120, 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 14 * t * (1 - 0.6 * t / dur)))
    return fx.edge_fade(fx.normalise(y * np.exp(-t / (dur * 0.45)), 0.6), 20)


def jingle(seed=0):
    out, r = np.zeros(fx.n_samples(0.5)), np.random.default_rng(seed)
    for k in range(4):
        put_in(out, fx.clink(3200 + 900 * r.random(), 0.2, seed=seed + k) * (0.9 - 0.15 * k), int((0.04 * k + 0.01 * r.random()) * SR))
    return fx.normalise(out, 0.6)


def dog_hm(seed=0):
    """A curious "hm?" from the dog."""
    d = 0.35
    t = fx.time_axis(d)
    fr = 520 * (1 + 0.6 * (t / d) ** 1.5) * (1 + 0.02 * np.sin(2 * np.pi * 9 * t))
    ph = np.cumsum(fr) / SR
    y = np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)
    return fx.edge_fade(fx.normalise(fx.lowpass(y, 2500, 2) * fx.swell(len(t), 0.3, 1.0), 0.5), 15)


def bark(seed=0):
    """A cartoon "WOOF": a buzzy pitched burst falling in pitch, through a mouth-like band, with a breathy attack."""
    d = 0.26
    t = fx.time_axis(d)
    ph = np.cumsum(430 * (1 - 0.35 * t / d)) / SR
    y = fx.bandpass(signal.sawtooth(2 * np.pi * ph, 0.3), 300, 2200, 2) * np.exp(-t / 0.09) * np.minimum(1, t / 0.008)
    y += 0.5 * fx.bandpass(fx.noise(d, seed), 500, 3000) * np.exp(-t / 0.03)
    return fx.edge_fade(fx.normalise(np.tanh(2 * y), 0.85), 4)


def sneeze(seed=0, pre=0.3):
    """"Ah-" (a rising breath) and "CHOO" (a bright burst) at `pre` seconds in."""
    out = np.zeros(fx.n_samples(pre + 0.36))
    t = fx.time_axis(pre)
    inh = fx.bandpass(fx.noise(pre, seed), 400, 1800) * (t / pre) ** 2 * 0.35 + 0.25 * np.sin(2 * np.pi * np.cumsum(260 + 180 * t / pre) / SR) * (t / pre) ** 2
    put_in(out, inh, 0)
    d = 0.32
    tc = fx.time_axis(d)
    choo = fx.bandpass(fx.noise(d, seed + 1), 1800, 7000) * np.exp(-tc / 0.08) * np.minimum(1, tc / 0.004) + 0.4 * fx.lowpass(fx.noise(d, seed + 2), 700, 2) * np.exp(-tc / 0.12)
    put_in(out, choo, int(pre * SR))
    return fx.edge_fade(fx.normalise(out, 0.85), 5)


def phone_buzz(dur=0.7, seed=0):
    """A phone vibrating on wood: a low buzz in pulses with a table rattle."""
    t = fx.time_axis(dur)
    y = signal.square(2 * np.pi * 170 * t) * 0.5 + 0.3 * np.sin(2 * np.pi * 340 * t)
    gate = fx.lowpass(((t % 0.35) < 0.25).astype(float), 40, 2)
    rat = (np.random.default_rng(seed).random(len(t)) > 0.6)
    y = fx.lowpass(y, 1200, 2) * gate + 0.25 * fx.bandpass(fx.noise(dur, seed), 1500, 4000) * gate * rat
    return fx.edge_fade(fx.normalise(y, 0.6), 5)


def freeze_snd(seed=0):
    """Freeze frame: a fast swell into a hard stop and a glassy ring."""
    d, pre = 0.6, 0.12
    n, out = fx.n_samples(d), np.zeros(fx.n_samples(d))
    tp = fx.time_axis(pre)
    put_in(out, fx.bandpass(fx.noise(pre, seed), 2000, 9000) * (tp / pre) ** 3, 0)
    t = fx.time_axis(d - pre)
    ring = (np.sin(2 * np.pi * 2637 * t) + 0.6 * np.sin(2 * np.pi * 3951 * t) + 0.4 * np.sin(2 * np.pi * 5274 * t)) * np.exp(-t / 0.25) * 0.35
    put_in(out, ring, int(pre * SR))
    put_in(out, fx.snap(0.05, seed=seed + 1) * 0.8, int(pre * SR))
    return fx.edge_fade(fx.normalise(out, 0.75), 4)


def muffle(dur, seed=0):
    """Into the ear: a deep, slow rumble that swells."""
    t = fx.time_axis(dur)
    y = fx.lowpass(fx.noise(dur, seed), 160, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) + 0.3 * np.sin(2 * np.pi * 48 * t)
    return fx.edge_fade(fx.normalise(y, 0.8), 60)


def zap_line(dur=0.5, f0=400.0, f1=1600.0, seed=0):
    """A nerve signal: a buzzy zip with a crackle."""
    t = fx.time_axis(dur)
    fr = f0 * (f1 / f0) ** (t / dur)
    y = signal.square(2 * np.pi * np.cumsum(fr) / SR) * 0.3 + 0.5 * fx.bandpass(fx.noise(dur, seed), 2000, 7000) * (np.random.default_rng(seed).random(len(t)) > 0.92)
    return fx.edge_fade(fx.normalise(fx.bandpass(y, 200, 6000) * fx.swell(len(t), 0.5, 0.7), 0.6), 8)


def klaxon(dur=1.8, seed=0):
    """The stop system's alarm: a two-tone horn."""
    t = fx.time_axis(dur)
    fr = np.where((t % 0.6) < 0.3, 640.0, 480.0)
    ph = np.cumsum(fr) / SR
    y = signal.square(2 * np.pi * ph) * 0.5 + 0.3 * signal.sawtooth(4 * np.pi * ph)
    y = fx.bandpass(y, 350, 3000) * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.25)
    return fx.edge_fade(fx.normalise(y, 0.55), 10)


def button_slam(seed=0):
    y = fx.thump(80, 0.45, drop=1.6, tau=0.09, click=0.35, seed=seed)
    put_in(y, fx.clunk(0.35, seed=seed + 1) * 0.7, 0)
    put_in(y, fx.boing(0.3, 180, seed=seed + 2) * 0.35, int(0.05 * SR))
    return fx.normalise(y, 0.9)


def ice_freeze(dur=0.7, seed=0):
    n, out, r = fx.n_samples(dur), np.zeros(fx.n_samples(dur)), np.random.default_rng(seed)
    for k in range(40):
        c = fx.highpass(fx.noise(0.01, seed + k), 4000) * np.exp(-fx.time_axis(0.01) / 0.002)
        put_in(out, c * (0.3 + 0.7 * r.random()), int(r.random() ** 0.7 * (n - 2000)))
    t = fx.time_axis(dur)
    out += 0.25 * np.sin(2 * np.pi * np.cumsum(2000 + 2000 * t / dur) / SR) * np.exp(-t / 0.3)
    return fx.edge_fade(fx.normalise(out, 0.6), 5)


def brake_squeal(dur=0.8, seed=0):
    """'The harder it braked': a squealing brake with a tyre hiss."""
    t = fx.time_axis(dur)
    ph = np.cumsum(2900 * (1 - 0.08 * t / dur) * (1 + 0.006 * np.sin(2 * np.pi * 31 * t))) / SR
    y = (np.sin(2 * np.pi * ph) + 0.45 * np.sin(4 * np.pi * ph) + 0.2 * np.sin(6 * np.pi * ph)) * 0.5 + 0.35 * fx.bandpass(fx.noise(dur, seed), 1500, 6000)
    y *= np.minimum(1, t / 0.04) * np.minimum(1, (dur - t) / 0.15)
    return fx.edge_fade(fx.normalise(y, 0.55), 8)


def ratchet(dur, seed=0, f0=900.0, f1=2200.0):
    """The brake meter filling: clicks that rise and speed up."""
    out, tt, k = np.zeros(fx.n_samples(dur)), 0.0, 0
    while tt < dur - 0.02:
        u = tt / dur
        put_in(out, fx.clink(f0 + (f1 - f0) * u, 0.05, seed=seed + k), int(tt * SR))
        tt += 0.07 - 0.04 * u
        k += 1
    return fx.normalise(out, 0.5)


def slide_whistle(dur, f0, f1, seed=0):
    t = fx.time_axis(dur)
    fr = f0 * (f1 / f0) ** ((t / dur) ** 0.8) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.15 * fx.bandpass(fx.noise(dur, seed), 2000, 6000)
    return fx.edge_fade(fx.normalise(y * fx.swell(len(t), 0.2, 0.8), 0.6), 15)


def grass_step(seed=0):
    d = 0.16
    t, r = fx.time_axis(d), np.random.default_rng(seed)
    y = fx.bandpass(fx.noise(d, seed), 1200, 6000) * (r.random(len(t)) > 0.75) * np.exp(-t / 0.05)
    y += 0.4 * fx.thump(110, d, drop=1.2, tau=0.02, click=0.05, seed=seed + 1)[: len(t)]
    return fx.edge_fade(fx.normalise(y, 0.6), 3)


def rustle(dur, amp, seed=0):
    """Grass shaking: crackly band noise; `amp(t)` (seconds from the start) shapes it."""
    t, r = fx.time_axis(dur), np.random.default_rng(seed)
    y = fx.bandpass(fx.noise(dur, seed), 900, 5500) * (r.random(len(t)) > 0.55) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t + r.random())))
    y = fx.lowpass(y, 6000, 2) * np.array([amp(x) for x in t[::48]]).repeat(48)[: len(t)]
    return fx.edge_fade(y / (np.max(np.abs(y)) + 1e-9) * 0.7, 20)


def growl(dur=0.9, seed=0):
    t = fx.time_axis(dur)
    saw = signal.sawtooth(2 * np.pi * np.cumsum(62 + 8 * np.sin(2 * np.pi * 3 * t)) / SR)
    y = fx.bandpass(saw + 0.6 * fx.noise(dur, seed), 90, 600, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * t)) * fx.swell(len(t), 0.35, 1.0)
    return fx.edge_fade(fx.normalise(np.tanh(1.5 * y), 0.8), 20)


def yelp(seed=0):
    d = 0.2
    t = fx.time_axis(d)
    ph = np.cumsum(700 + 900 * (t / d) ** 0.6) / SR
    y = np.sin(2 * np.pi * ph) + 0.3 * np.sin(4 * np.pi * ph)
    return fx.edge_fade(fx.normalise(fx.lowpass(y, 3500, 2) * np.sin(np.pi * t / d) ** 0.5, 0.5), 5)


def wood_step(seed=0):
    y = fx.thump(140, 0.12, drop=1.3, tau=0.025, click=0.15, seed=seed)
    put_in(y, fx.bandpass(fx.noise(0.06, seed + 1), 600, 3000) * fx.decay(fx.n_samples(0.06), 0.012) * 0.4, 0)
    return fx.normalise(y, 0.8)


def tile_step(seed=0):
    y = fx.thump(190, 0.1, drop=1.2, tau=0.02, click=0.3, seed=seed)
    put_in(y, fx.highpass(fx.noise(0.03, seed + 1), 2500) * fx.decay(fx.n_samples(0.03), 0.006) * 0.6, 0)
    return fx.normalise(y, 0.8)


def snip(seed=0):
    d = 0.09
    t = fx.time_axis(d)
    y = fx.highpass(fx.noise(d, seed), 3000) * np.exp(-t / 0.018) + 0.4 * np.sin(2 * np.pi * 5200 * t) * np.exp(-t / 0.01)
    return fx.edge_fade(fx.normalise(y, 0.7), 2)


def projector(dur, seed=0):
    """A film projector: a soft 24-a-second rattle over a motor hum."""
    t = fx.time_axis(dur)
    clicks = np.zeros(len(t))
    for k in range(int(dur * 24)):
        put_in(clicks, fx.highpass(fx.noise(0.006, seed + k), 1500) * np.exp(-fx.time_axis(0.006) / 0.0015), int(k / 24 * SR))
    hum = 0.25 * np.sin(2 * np.pi * 110 * t) + 0.12 * np.sin(2 * np.pi * 220 * t)
    return fx.edge_fade(fx.normalise(clicks * 0.8 + hum, 0.5), 150)


def frame_click(seed=0):
    """A slide projector changing frames: ka-chunk."""
    y = np.zeros(fx.n_samples(0.3))
    put_in(y, fx.clunk(0.2, seed=seed) * 0.6, 0)
    put_in(y, fx.thump(160, 0.15, drop=1.3, tau=0.03, click=0.4, seed=seed + 1) * 0.8, int(0.09 * SR))
    return fx.normalise(y, 0.8)


def cloth_flop(seed=0):
    y = fx.thump(120, 0.15, drop=1.1, tau=0.025, click=0.0, seed=seed) * 0.6
    put_in(y, fx.bandpass(fx.noise(0.1, seed + 1), 300, 2000) * fx.decay(fx.n_samples(0.1), 0.03) * 0.5, 0)
    return fx.normalise(y, 0.6)


def huh(seed=0):
    """A cartoon "huh?": a note, a tiny gap, a higher note that bends up."""
    d = 0.45
    t = fx.time_axis(d)
    fr = np.where(t < 0.18, 600.0, 600 * 1.33 * (1 + 0.08 * (t - 0.18) / 0.27))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.where((t > 0.16) & (t < 0.2), 0.2, 1.0)
    return fx.edge_fade(fx.normalise(fx.lowpass(y, 3000, 2) * np.minimum(1, (d - t) / 0.08), 0.5), 5)


def scribble(dur, seed=0):
    t, r = fx.time_axis(dur), np.random.default_rng(seed)
    env = fx.lowpass(0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(6 + 3 * np.sin(2 * np.pi * 0.7 * t)) / SR)), 60, 2)
    y = fx.bandpass(fx.noise(dur, seed), 2500, 8000) * env * (0.7 + 0.3 * r.random(len(t)))
    return fx.edge_fade(fx.normalise(y, 0.5), 20)


def flutter(dur, seed=0):
    t = fx.time_axis(dur)
    y = fx.bandpass(fx.noise(dur, seed), 800, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(18 + 6 * np.sin(3 * t)) / SR)) * fx.swell(len(t), 0.3, 1.0)
    return fx.edge_fade(fx.normalise(y, 0.5), 20)


def whoom(f0=180.0, f1=60.0, dur=0.6):
    """Something sinking away: a falling sine with a breath of noise."""
    y = fx.sine_sweep(dur, f0, f1) * fx.swell(fx.n_samples(dur), 0.15, 1.0) + 0.2 * fx.lowpass(fx.noise(dur, 3), 400, 2) * fx.decay(fx.n_samples(dur), 0.2)
    return fx.edge_fade(fx.normalise(y, 0.8), 15)


def snore(dur=1.6, seed=0):
    t = fx.time_axis(dur)
    half = dur / 2
    inn = signal.sawtooth(2 * np.pi * 70 * t) * np.sin(np.pi * np.clip(t / half, 0, 1)) ** 2 * (t < half)
    out = np.sin(2 * np.pi * np.cumsum(900 + 300 * (t - half) / half) / SR) * np.sin(np.pi * np.clip((t - half) / half, 0, 1)) ** 2 * (t >= half) * 0.35
    return fx.edge_fade(fx.normalise(fx.lowpass(inn, 700, 2) * 0.8 + out, 0.6), 20)


def shuffle(seed=0):
    out, r = np.zeros(fx.n_samples(0.7)), np.random.default_rng(seed)
    for k in range(5):
        d = 0.08 + 0.05 * r.random()
        put_in(out, fx.bandpass(fx.noise(d, seed + k), 1000, 6000) * fx.swell(fx.n_samples(d), 0.3, 1.0), int(k * 0.12 * SR))
    return fx.normalise(out, 0.6)


def sent(seed=0):
    y = fx.whoosh(0.3, peak=0.7, lo=(800, 2000), hi=(2000, 7000), seed=seed)
    put_in(y, fx.pop(900, 0.1, seed=seed + 1) * 0.7, int(0.25 * SR))
    return fx.normalise(y, 0.7)


def notify(seed=0):
    y = np.zeros(fx.n_samples(0.5))
    put_in(y, ding(1568, 0.3), 0)
    put_in(y, ding(2093, 0.35), int(0.11 * SR))
    return fx.normalise(y, 0.6)


def blip(f=1400.0):
    t = fx.time_axis(0.07)
    return fx.edge_fade(fx.normalise(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.02), 0.5), 2)


def tick(seed=0):
    t = fx.time_axis(0.03)
    y = fx.highpass(fx.noise(0.03, seed), 2000) * np.exp(-t / 0.004) + 0.3 * np.sin(2 * np.pi * 3000 * t) * np.exp(-t / 0.005)
    return fx.edge_fade(fx.normalise(y, 0.5), 1)


def bonk(seed=0):
    t = fx.time_axis(0.12)
    tok = (np.sin(2 * np.pi * 820 * t) + 0.5 * np.sin(2 * np.pi * 1650 * t)) * np.exp(-t / 0.025)
    y = np.zeros(fx.n_samples(0.6))
    put_in(y, tok, 0)
    put_in(y, fx.boing(0.45, 260, seed=seed) * 0.6, int(0.02 * SR))
    return fx.normalise(y, 0.85)


def tock(f=1100.0, seed=0):
    t = fx.time_axis(0.08)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.015) + 0.3 * fx.bandpass(fx.noise(0.08, seed), 1500, 4000) * np.exp(-t / 0.004)
    return fx.edge_fade(fx.normalise(y, 0.5), 2)


def lamp_on(seed=0):
    """A stage light switching on: a heavy click and a soft hum."""
    y = np.zeros(fx.n_samples(0.5))
    put_in(y, fx.clunk(0.3, seed=seed) * 0.8, 0)
    t = fx.time_axis(0.45)
    put_in(y, 0.25 * np.sin(2 * np.pi * 120 * t) * fx.swell(len(t), 0.2, 1.0), int(0.03 * SR))
    return fx.normalise(y, 0.7)


def squeak():
    d = 0.09
    t = fx.time_axis(d)
    y = np.sin(2 * np.pi * np.cumsum(2600 + 1200 * np.sin(np.pi * t / d)) / SR) * np.sin(np.pi * t / d)
    return fx.edge_fade(fx.normalise(y, 0.4), 3)


def twinkle(dur=1.4, seed=0, base=2600.0):
    out, r = np.zeros(fx.n_samples(dur)), np.random.default_rng(seed)
    for k in range(int(dur * 7)):
        put_in(out, fx.chime((base * (1 + 0.3 * r.random()),), 0.25, gap=0, seed=seed + k) * 0.6, int((k / 7 + r.random() * 0.03) * SR))
    return fx.normalise(out, 0.5)


# ===================================================================== the cuts (thought clouds)
for i, k in enumerate(list(cues.SCENE)[1:]):
    add(cloud_snd(10 + i), s(k) - 0.3, -15)

# ===================================================================== hook
H = cues.hook_times()
add(fade_io(day_room(end("hook") + 0.3, 20), 0.2, 0.3), 0, -30)
add(fx.whoosh(0.8, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=21), H["tHalf"] - 0.05, -24)    # the push in on you
add(fx.pop(620, 0.12, seed=22), H["tHalf"] + 0.02, -15, -0.3)                                  # the bubble
add(fx.pop(760, 0.1, seed=23), H["tHalf"] + 0.17, -17, -0.35)                                  # the cat
add(fx.pop(860, 0.1, seed=24), H["tSent"] + 0.02, -17, -0.2)                                   # the skateboard
for k in range(4):                                                                               # typing dots
    add(blip(1500 + 120 * k), H["tAnd"] + 0.05 + k * 0.11, -26, -0.2)
add(fx.bubble(500, 0.12, seed=25), H["tGone"], -14, -0.3); add(fx.bubble(420, 0.12, seed=26), H["tGone"] + 0.05, -15, -0.2)   # the pictures pop
for k, td in enumerate(H["dots"]):                                                                # "..." one dot at a time
    add(blip(1200 - 90 * k), td, -20, -0.25)
add(fade_io(cricket(H["tWorry"] + 0.5 - (H["tGone"] + 0.2), 27), 0.02, 0.1), H["tGone"] + 0.2, -17, -0.1)   # the awkward silence
add(slurp(28), H["tWorry"] + 0.42, -21, 0.4)                                                     # your friend sips
add(fx.whoosh(0.7, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=29), H["tWorry"], -24)         # the pull back
add(fx.pop(700, 0.12, seed=30), H["tPop"] + 0.02, -13, -0.3)                                    # the ball pops out of your head
add(slide_whistle(0.55, 1300, 420, 31), H["tDrop"] + 0.02, -21, -0.3)
for k, (th, v) in enumerate(zip(H["hits"], H["hit_speed"])):                                      # the bounces, softer each time
    if th < end("hook") - 0.1:                                                                   # (the later ones would land after the cut)
        add(ball_bounce(v / H["hit_speed"][0], 32 + k), th, -12 + 20 * np.log10(v / H["hit_speed"][0]), -0.35)
add(jingle(37), H["tHit"] + 0.05, -20, 0.05); add(dog_hm(38), H["tHit"] + 0.25, -19, 0.05)    # the dog wakes up

# ===================================================================== juggle
J = cues.juggle_times()
add(fade_io(mind_bed(end("neurons") - s("juggle") + 0.3, 40), 0.4, 0.4), s("juggle"), -28)
for k in range(5):                                                                                # sparks along the folds
    per, ph = J["signals"][k]
    for tt in cues.periodic(0.3, cues.dur("juggle"), per, per * (0.5 - ph)):
        add(fx.sparkle(0.4, count=2, base=2200 + 260 * k, seed=41 + k + int(tt * 10)), s("juggle") + tt, -31, -0.4 + 0.2 * k)
add(twinkle(1.2, 46, 2400), J["joins"][0] - 1.25, -24)                                          # the first thought floats up
add(fx.whoosh(1.0, peak=0.75, lo=(200, 800), hi=(800, 3000), seed=47), J["joins"][0] - 1.1, -24)
add(fx.whoosh(0.9, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=48), J["tBefore"] + 0.35, -24)   # the camera follows it up
for k, tj in enumerate(J["joins"]):
    if k:
        add(fx.whoosh(0.45, peak=0.7, lo=(300, 1200), hi=(1200, 5000), seed=50 + k), tj - 0.45, -22, [-0.5, 0.5, -0.4][k - 1])
    add(fx.pop(560 + 80 * k, 0.1, seed=55 + k), tj, -16)                                        # caught
    add(lamp_on(60 + k), tj + 0.02, -20, -0.3 + 0.2 * k)                                         # one stage light per thought
for k, (tc, ball) in enumerate(J["catches"]):                                                    # juggling
    add(tock(1050 + 90 * ball, 65 + k), tc, -24, -0.25)
pop_word(J["tWork"], 2, base=520)
add(fx.whoosh(0.8, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=70), J["tTiny"], -24)          # "it's tiny": pull back
add(squeak(), J["tTiny"] + 0.55, -24, 0.2)
add(fx.whoosh(0.7, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=71), J["tJug"] - 0.05, -25)
pop_word(a("juggle", "about") - 0.05, 3, base=560)
add(slide_whistle(0.55, 1500, 500, 72), J["t5"] - 0.55, -19, 0.3)                              # the fifth thought drops in
add(bonk(73), J["t5"], -12, 0.1)

# ===================================================================== neurons
N_ = cues.neurons_times()
pop_word(N_["tLTM"], 2, base=480)
add(fx.whoosh(1.1, peak=0.5, lo=(120, 500), hi=(500, 1800), seed=80), N_["tAnd"], -24)          # glide to the library
add(fx.chime((1046.5, 1318.5, 1568.0), 1.4, gap=0.08, seed=81), N_["tAnd"] + 0.4, -22, -0.3)    # the jars glow
add(fx.whoosh(0.4, peak=0.8, lo=(300, 1200), hi=(1200, 5000), seed=82), N_["tWhip"], -17)       # whip back
add(fx.whoosh(0.55, peak=0.8, lo=(150, 600), hi=(600, 3000), seed=83), N_["tIris"] - 0.05, -18)  # dive into the thought
add(fx.bubble(200, 0.25, seed=84), N_["tIris"] + 0.3, -16)
pop_word(N_["tNerve"], 2, base=520)
for k, (th, cell, rate) in enumerate(N_["hops"]):                                                # the spark reaches each cell
    add(ding(mtof(84 + [0, 2, 4, 7, 9, 12][cell]), 0.5), th, -19 + 4 * min(1.0, rate / 2.4) - 4, -0.6 + 0.24 * cell)
add(fx.power_down(0.9, 520, seed=85), N_["tStop"] + 0.05, -19)                                  # the cells stop
add(tick(86), N_["tSlips"], -16, 0.5)                                                           # the stopwatch starts
for k, tt in enumerate(cues.periodic(N_["tSlips"] + 0.25, N_["swEnd"], 0.25, N_["tSlips"] + 0.25)):    # the stopwatch
    add(tick(87 + k), tt, -23, 0.5)
add(whoom(260, 70, 1.6), N_["tSlips"] + 0.1, -18)                                                # the thought sinks away

# ===================================================================== surprise
U = cues.surprise_times()
add(fade_io(day_room(U["tIris"] + 0.4 - s("surprise"), 90), 0.3, 0.3), s("surprise"), -30)
add(phone_buzz(0.7, 91), U["tBuzz"], -13, 0.3)
add(bark(92), U["tBark"], -11, -0.1)
add(sneeze(93, 0.3), U["tSneeze"] - 0.3, -11, 0.4)
for k, (tt, pan) in enumerate([(U["tBuzz"] - 0.12, 0.3), (U["tBark"] - 0.12, -0.2), (U["tSneeze"] - 0.12, 0.4)]):   # the camera snaps to each
    add(fx.whoosh(0.24, peak=0.8, lo=(400, 1500), hi=(1500, 6000), seed=94 + k), tt, -21, pan)
add(freeze_snd(97), U["tFreeze"] - 0.12, -13)
add(fx.whoosh(0.45, peak=0.8, lo=(300, 1200), hi=(1200, 5000), seed=98), U["tFreeze"], -19, -0.4)
add(fade_io(muffle(0.9, 99), 0.15, 0.4), U["tFreeze"] + 0.3, -17)                                # into the ear
add(fade_io(mind_bed(cues.dur("surprise") - (U["tIris"] - s("surprise")) + 0.2, 100), 0.4, 0.3), U["tIris"], -28)
for k in range(3):                                                                                # the sound rings in the ear
    add(ding(1568 * (1 + 0.03 * k), 0.6), U["tSur"] + k * 0.14, -21 - 2 * k, -0.4)
add(zap_line(0.55, 500, 2000, 101), U["tSur"] + 0.2, -19)                                       # ... and races inward
add(fx.whoosh(0.9, peak=0.7, lo=(150, 600), hi=(600, 2600), seed=102), U["tSwitch"], -21)       # dive to the stop system
pop_word(U["tStop"], 2, base=480)
add(button_slam(103), U["tOn"] + 0.05, -10)
add(fade_io(klaxon(1.8, 104), 0.02, 0.5), U["tOn"] + 0.1, -22)                                  # three blasts, then the beacon spins on quietly
add(ice_freeze(0.7, 105), U["tSame"] + 0.05, -17, -0.4)                                         # your hand freezes
add(fx.whoosh(0.8, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=106), U["tHarder"] - 0.05, -22)
add(brake_squeal(0.75, 107), U["tSignal"], -17, 0.2)                                            # the brake
add(freeze_snd(108), U["tJFreeze"] - 0.12, -19, 0.2)                                            # the juggler freezes
add(ratchet(U["tForgot"] + 0.2 - (U["tHarder"] + 0.5), 109), U["tHarder"] + 0.5, -24, 0.5)     # the brake meter
pop_word(U["tHarder"], 4, base=460, stagger=0.12)
for k, td in enumerate(U["drops"]):                                                              # the thoughts fall, one by one
    add(slide_whistle(0.45, 1100 - 120 * k, 380, 110 + k), td, -21, 0.25 - 0.15 * k)
    add(fx.bubble(260 - 20 * k, 0.16, seed=115 + k), td + 0.5, -20, 0.2)

# ===================================================================== savanna
V = cues.savanna_times()
add(fade_io(savanna_bed(cues.dur("savanna") + 0.6, 120), 0.4, 0.4), s("savanna") - 0.1, -24)
for k, (ts, foot) in enumerate(V["steps"]):
    add(grass_step(121 + k), ts, -21, -0.3 if foot else -0.2)
pop_word(V["tSurv"], 4, base=480, stagger=0.12)
shake = V["shake"]
rd = end("savanna") - V["tGrass"]
add(rustle(rd, lambda x: shake(V["tGrass"] + x), 125), V["tGrass"], -15, 0.45)
add(fx.snap(0.06, seed=126), V["tRust"] + 0.02, -15, 0.0); add(ding(1760, 0.5), V["tRust"] + 0.02, -18, -0.1)   # the stop ring
add(fx.pop(820, 0.12, seed=127), V["tRust"] + 0.07, -15, -0.1)                                  # "!"
add(fx.bubble(600, 0.16, seed=128), V["tForget"], -13, -0.2); add(fx.sparkle(0.5, count=4, base=2400, seed=129), V["tForget"] + 0.02, -21, -0.2)   # dinner, gone
add(growl(1.0, 130), V["tLion"] - 0.1, -13, 0.4)
add(yelp(131), V["tLion"] + 0.12, -16, -0.2); add(fx.whoosh(0.3, peak=0.8, lo=(300, 1200), hi=(1200, 4000), seed=132), V["tLion"] + 0.1, -21, -0.2)

# ===================================================================== doorway
D = cues.doorway_times()
add(fade_io(day_room(cues.dur("doorway") + 0.5, 140), 0.3, 0.3), s("doorway") - 0.1, -30)
for k, (ts, foot, surf) in enumerate(D["steps"]):
    add((tile_step if surf == "tile" else wood_step)(141 + k), ts, -20, -0.2 + 0.1 * foot)
add(fx.whoosh(1.0, peak=0.5, lo=(120, 500), hi=(500, 1800), seed=150), D["tYour"], -23)         # pull far back
for k, tt in enumerate(D["snips"]):                                                              # the scissors
    add(snip(151 + k), tt, -14, 0.0)
add(fade_io(projector(end("doorway") - (D["tCuts"] + 0.3), 158), 0.3, 0.3), D["tCuts"] + 0.3, -29)
pop_word(D["tScenes"], 1, base=500)
add(fx.whoosh(1.0, peak=0.5, lo=(120, 500), hi=(500, 1800), seed=159), D["tStep"] - 0.1, -24)   # push back in
add(frame_click(160), D["tCross"], -16)                                                          # across the cut: the next frame
pop_word(D["tBusy"], 1, base=560)
add(phone_buzz(1.4, 161), D["tBusy"] - 0.25, -16, 0.2)
add(cloth_flop(162), D["tSockLand"], -18, 0.1)
for k, tb in enumerate(D["bumps"]):                                                              # the thought bumps the cut
    add(fx.boing(0.25, 380 - 25 * k, seed=163 + k), tb, -19 - k, -0.25)
add(huh(167), D["tBehind"], -17, 0.3)

# ===================================================================== tips
P = cues.tips_times()
add(fade_io(mind_bed(P["tCut"] - s("tips") + 0.2, 170), 0.3, 0.1), s("tips"), -28)
add(fade_io(day_room(end("tips") - P["tCut"] + 0.3, 171), 0.1, 0.3), P["tCut"], -30)
pop_word(P["tRep"], 4, base=540, stagger=0.12)
for k, tp in enumerate(P["plops"]):                                                              # the other thoughts go in the basket
    add(fx.bubble(300 - 30 * k, 0.15, seed=172 + k), tp, -18, -0.4)
for k, tt in enumerate(P["tosses"]):                                                             # just the one, round and round
    add(tock(1180, 176 + k), tt, -23)
add(ding(1318.5, 0.5), P["tTurn"] - 0.04, -16, 0.4); add(ding(1760, 0.6), P["tTurn"] + 0.08, -17, 0.4)   # your turn: green
add(fx.whoosh(0.25, peak=0.8, lo=(400, 1500), hi=(1500, 6000), seed=180), P["tCut"] - 0.1, -20)  # cut to the room
pop_word(P["tJot"] + 0.2, 3, base=520)
add(scribble(P["tDown"] + 0.15 - (P["tJot"] + 0.1), 181), P["tJot"] + 0.1, -18, -0.3)
add(fx.whoosh(0.7, peak=0.7, lo=(300, 1200), hi=(1200, 5000), seed=182), P["tGone"], -18, 0.3)  # the note blows away
add(flutter(0.9, 183), P["tGone"] + 0.05, -21, 0.4)
pop_word(P["tPict"], 4, base=480, stagger=0.12)
add(fx.sparkle(0.9, count=6, base=2000, seed=184), P["tPict"], -19)                             # the memory picture
add(fx.whoosh(0.9, peak=0.7, lo=(150, 600), hi=(600, 2600), seed=185), P["tSay"], -21)          # into it
add(twinkle(0.7, 186, 2800), P["tThat"] + 0.05, -21)                                             # the thought flies back
add(ding(2093, 0.7), P["tBack"] + 0.02, -14); add(ding(2637, 0.7), P["tBack"] + 0.1, -16)       # the light bulb

# ===================================================================== ending
Q = cues.ending_times()
add(fade_io(day_room(Q["tHap"] - s("ending") + 0.4, 190), 0.2, 0.3), s("ending"), -30)
add(fade_io(city(Q["tSend"] - Q["tHap"] + 0.6, 191), 0.5, 0.4), Q["tHap"], -27)
add(fade_io(day_room(STILL - Q["tSend"] + 0.6, 192), 0.3, 0.3), Q["tSend"] + 0.1, -30)
add(fx.whoosh(1.1, peak=0.5, lo=(120, 500), hi=(500, 1800), seed=193), Q["tHap"] - 0.15, -21)   # pull out to the whole block
pop_word(Q["tEvery"], 1, base=480)
r_ = np.random.default_rng(194)
for k in range(14):                                                                              # everyone's "..."
    add(blip(1100 + 500 * r_.random()), Q["tEvery"] + 0.2 + r_.random() * (Q["tSend"] - Q["tEvery"] - 0.6), -28, -0.6 + 1.2 * r_.random())
add(fx.whoosh(0.6, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=195), Q["tTired"] - 0.05, -24)
pop_word(Q["tTired"], 1, base=440)
add(snore(1.0, 196), Q["tTired"] + 0.2, -20, 0.3)
add(fx.whoosh(0.5, peak=0.6, lo=(150, 600), hi=(600, 2200), seed=197), Q["tStressed"] - 0.05, -24)
pop_word(Q["tStressed"], 1, base=600)
add(shuffle(198), Q["tStressed"] + 0.15, -19, 0.3); add(fx.pop(900, 0.1, seed=199), Q["tStressed"] + 0.3, -18, 0.3)
add(fx.whoosh(0.8, peak=0.7, lo=(150, 600), hi=(600, 2600), seed=200), Q["tSend"] - 0.15, -20)  # back home
add(sent(201), Q["tSend"] + 0.1, -16, -0.2)
add(notify(202), Q["tFriend"], -16, 0.3)
for k, (ts, foot) in enumerate(Q["steps"]):                                                      # a purposeful stride
    add(tile_step(203 + k), ts, -18, 0.3 + 0.05 * foot)
add(huh(207), Q["tWhy"] - 0.1, -15, 0.35)
add(fade_io(cricket(STILL - (Q["tForgets"] + 0.3), 208), 0.02, 0.08), Q["tForgets"] + 0.3, -18, 0.45)   # ... and the cricket

out = HERE.parent / "assets" / "sfx_dry.wav"
m.write(str(out), peak_db=-1.0)
print("wrote", out)
