"""Original score for "Could 2 Hearts Make You Superhuman?", synthesised in code (no samples, no reference audio).

96 BPM, D major with B minor for doubt. The motif is a five-note "hero" call (D A D F# E). It is played softly under
the title, as a bright fanfare on "superhuman", in minor and slowed on "So no", and whole again on "the two you've
got". Scene by scene: a night pad with a heartbeat sub-pulse; bouncy underwater plucks that stop when the octopus's
heart stops and come back as a slow crawl; warm hospital chords that resolve on "rescue"; a rising question that
deflates on "probably not", then an arpeggio that doubles its speed when the blood is pumped faster and hits a low
"limit" chord; an open sea for the Bajau; a stadium stomp for training with a fanfare on "forty"; a "twist" sting,
a walking pluck on every step and an upward run on every calf squeeze; and the ending: minor, a build, the full
fanfare, a comic bounce for the friend, and a warm D chord on the last word that rings into the end card.
Nothing starts after the last word. Writes ../assets/music_dry.wav (stereo, not ducked).
"""
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

import cues
import sound_effects as fx
from cues import FILM, a, s, end

HERE = Path(__file__).resolve().parent
SR = fx.SR
rng = np.random.default_rng(29)
BEAT = 60 / 96
H = BEAT / 2
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
N = fx.n_samples(FILM)
STILL = cues.VO_END

bus = {k: np.zeros((N, 2)) for k in ["pad", "bell", "bass", "perc"]}


def put(name, x, at, gain_db=0.0, pan=0.0):
    if at >= STILL + 0.02:                        # the picture holds still from the last word: nothing new starts
        return
    x = np.asarray(x, float)
    if x.ndim == 1:
        th = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    i = int(round(at * SR))
    if i < 0:
        x, i = x[-i:], 0
    if i >= N or not len(x):
        return
    j = min(N, i + len(x))
    bus[name][i:j] += x[: j - i] * 10 ** (gain_db / 20)


def env_ar(n, a_s, r_s):
    e = np.ones(n)
    na, nr = min(n, int(a_s * SR)), min(n, int(r_s * SR))
    if na:
        e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def pad(notes, dur, cutoff=1400.0, a_s=0.8, r_s=1.0, det=0.08):
    """Detuned saws through a low-pass; `cutoff` may be a (start, end) pair for a slow filter sweep."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    L, R = np.zeros(n), np.zeros(n)
    for mm in notes:
        fr = mtof(mm)
        for d in (-det, 0.0, det):
            p0 = rng.random()
            L += signal.sawtooth(2 * np.pi * (fr * 2 ** (d / 12) * t + p0))
            R += signal.sawtooth(2 * np.pi * (fr * 2 ** ((d + 0.03) / 12) * t + p0 * 0.5))
    e = env_ar(n, a_s, r_s) / (3 * len(notes))
    if isinstance(cutoff, tuple):
        cs = np.geomspace(cutoff[0], cutoff[1], 5)
        u = np.linspace(0, 4, n)
        out = np.zeros((n, 2))
        for k in range(5):
            wk = np.clip(1 - np.abs(u - k), 0, 1)
            if wk.any():
                out += np.stack([fx.lowpass(L, cs[k], 2), fx.lowpass(R, cs[k], 2)], 1) * wk[:, None]
        return out * e[:, None]
    return np.stack([fx.lowpass(L, cutoff, 2) * e, fx.lowpass(R, cutoff, 2) * e], 1)


def bell(mm, dur=1.6, bright=1.0):
    """Celesta-like: inharmonic partials with fast high decays."""
    fr, t = mtof(mm), fx.time_axis(dur)
    y = sum(amp * np.sin(2 * np.pi * fr * k * t) * np.exp(-t / (dec * (1 if k == 1 else 0.5)))
            for k, amp, dec in [(1, 1.0, 0.8), (2.0, 0.3 * bright, 0.4), (3.01, 0.14 * bright, 0.25), (4.17, 0.06 * bright, 0.15)] if fr * k < 12000)
    return fx.edge_fade(y, 2)


def pluck(mm, dur=0.5, decay_s=0.18):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = sum((0.6 ** (k - 1)) / k * np.sin(2 * np.pi * fr * k * t) * np.exp(-t / (decay_s / k ** 0.7)) for k in range(1, 6))
    return fx.edge_fade(y, 1)


def marimba(mm, dur=0.5):
    """A soft wooden mallet: fundamental plus a 4x partial that dies fast (the underwater plucks)."""
    fr, t = mtof(mm), fx.time_axis(dur)
    y = np.sin(2 * np.pi * fr * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * fr * 3.93 * t) * np.exp(-t / 0.03)
    return fx.edge_fade(y, 1)


def brass(notes, dur, gain=1.0, cutoff=(700, 3200)):
    """A synth-brass stab for the fanfares: saws with a fast filter opening."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    y = np.zeros(n)
    for mm in notes:
        for d in (-0.06, 0.06):
            y += signal.sawtooth(2 * np.pi * mtof(mm) * 2 ** (d / 12) * t + rng.random() * 6)
    lo, hi = fx.lowpass(y, cutoff[0], 2), fx.lowpass(y, cutoff[1], 2)
    k = np.exp(-t / 0.18)
    y = (lo * (1 - k) + hi * k) * env_ar(n, 0.02, min(0.5, dur * 0.6)) / (2 * len(notes))
    return y * gain


def bass(mm, dur=1.0, decay_s=0.6):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = np.tanh(1.4 * (np.sin(2 * np.pi * fr * t) + 0.25 * np.sin(4 * np.pi * fr * t)))
    return y * np.exp(-t / decay_s) * env_ar(len(t), 0.01, 0.08)


def sub(mm, dur, a_s=1.0, r_s=1.0):
    t = fx.time_axis(dur)
    return np.sin(2 * np.pi * mtof(mm) * t) * env_ar(len(t), a_s, r_s)


def glide(m0, m1, dur):
    """A string-like glissando: detuned saws sliding from note m0 to m1."""
    t = fx.time_axis(dur)
    f = mtof(m0) * (2 ** ((m1 - m0) / 12)) ** ((t / dur) ** 1.3)
    y = sum(signal.sawtooth(2 * np.pi * np.cumsum(f * 2 ** (d / 12)) / SR) for d in (-0.1, 0, 0.1)) / 3
    return fx.lowpass(y, 2200, 2) * env_ar(len(t), 0.2, 0.25)


def kick(seed=0):
    return fx.thump(55, 0.35, drop=1.8, tau=0.07, click=0.15, seed=seed)


def clap(seed=0):
    y = np.zeros(fx.n_samples(0.2))
    for k, d in enumerate([0.0, 0.012, 0.024]):
        seg = fx.bandpass(fx.noise(0.15, seed + k), 900, 5000) * fx.decay(fx.n_samples(0.15), 0.03)
        i = int(d * SR)
        y[i:i + len(seg)] += seg[: len(y) - i]
    return fx.normalise(y, 0.8)


def chords(seq, cutoff=1300, gain=-8, bass_gain=-11, sub_gain=None, a_s=0.5, r_s=0.9):
    """seq: list of (t0, t1, notes, bass root). Each pad overlaps the next a little."""
    for k, (t0, t1, notes, root) in enumerate(seq):
        c = cutoff[k] if isinstance(cutoff, list) else cutoff
        put("pad", pad(notes, t1 - t0 + 0.8, c, a_s=a_s, r_s=r_s), t0, gain)
        if root is not None:
            put("bass", bass(root, t1 - t0 + 0.3, 0.9), t0, bass_gain)
            if sub_gain is not None:
                put("bass", sub(root - 12 if root > 40 else root, t1 - t0 + 0.6, 0.3, 0.6), t0, sub_gain)


def motif(t0, step, notes, gain=-13, voice=bell, pan=0.3, **kw):
    for i, mm in enumerate(notes):
        put("bell", voice(mm, **kw), t0 + i * step, gain - (1.5 if i % 2 else 0), pan * (1 if i % 2 else -1))


# chord vocabulary (MIDI): D major
Dmaj9 = [50, 54, 57, 61, 64]; Dadd9 = [50, 57, 62, 64, 66]; Bm9 = [47, 50, 54, 57, 61]; Bm = [47, 54, 59, 62]
Gmaj9 = [43, 50, 54, 57, 59]; G6 = [43, 50, 52, 55, 59]; Asus = [45, 52, 57, 59, 62]; A7 = [45, 52, 55, 61, 64]
Em9 = [52, 55, 59, 62, 66]; Fsm7 = [54, 57, 61, 64]; Cmaj7 = [48, 52, 55, 59, 64]
HERO = [74, 69, 74, 78, 76]                                       # D A D F# E: the "hero" call
HERO_MIN = [71, 66, 71, 74, 73]                                   # the same call in B minor

# ===================================================================== hook: night pad + heart pulse; a fanfare on "superhuman"
HK = cues.hook_times()
D0, D1 = 0.0, end("hook")
chords([(0.0, HK["tS"] - 0.05, Bm9, 47)], cutoff=[(500, 1200)], gain=-10, bass_gain=-16, a_s=1.2)
motif(0.95, 0.24, HERO, gain=-19, bright=0.5)                    # under the title, softly
put("bass", sub(38, HK["tS"] + 0.2, 1.0, 0.4), 0.0, -17)
chords([(HK["tS"] - 0.05, HK["tY"] - 0.1, Dmaj9, 50)], cutoff=[(1200, 3200)], gain=-7, bass_gain=-11, sub_gain=-14, a_s=0.08)
put("pad", brass([62, 66, 69, 74], 1.4, 1.0), HK["tS"] - 0.04, -11)
motif(HK["tS"] + 0.12, 0.16, HERO + [81], gain=-12, bright=1.0)
put("perc", fx.thump(48, 0.9, drop=1.6, tau=0.2, click=0.3, seed=1), HK["tS"] - 0.04, -13)
tN, tIn, tC, tM = HK["tN"], HK["tIn"], HK["tC"], HK["tM"]
chords([(HK["tY"] - 0.1, HK["tH"] - 0.1, Gmaj9, 43), (HK["tH"] - 0.1, tIn, Dmaj9, 50)], cutoff=[1200, (1300, 2000)], gain=-9, bass_gain=-13)
t, k = HK["tY"] + 0.2, 0
while t < tIn - 0.05:                                             # a gentle pulse under "your heart beats ..."
    put("bell", pluck([62, 69, 66, 69][k % 4] + 12, 0.35, 0.1), t, -19, 0.3 if k % 2 else -0.3)
    t += H
    k += 1
for i in range(10):                                               # 100,000: a rising run with the counter
    put("bell", bell(74 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i], 0.6, 0.6), HK["tH"] + (HK["tTh"] - HK["tH"]) * (i / 9) ** 0.7, -18, -0.5 + i * 0.1)
put("bell", bell(86, 1.4), HK["tTh"], -15)
# the sneeze: the music holds its breath (nothing from the inhale), then a comic sting for MYTH
put("bass", bass(38, 0.4, 0.15), tM + 0.14, -10); put("bass", bass(37, 0.6, 0.3), tM + 0.42, -12)
put("bell", pluck(74, 0.4, 0.1), tM + 0.14, -15); put("bell", pluck(73, 0.6, 0.15), tM + 0.42, -16)
chords([(tM + 0.5, D1, Bm9, None)], cutoff=900, gain=-13, a_s=0.3)

# ===================================================================== octopus: bouncy underwater plucks; they stop with the heart
O0, O1 = s("octopus"), end("octopus")
oa = lambda wd: cues.loc("octopus", wd) + O0
t3, tStop, tSink, tCrawl = oa("three") - 0.08, oa("stops") - 0.1, oa("so") - 0.45, oa("rather") - 0.2
chords([(O0, tStop, Gmaj9, 43), (tStop, tCrawl - 0.1, Em9, 40), (tCrawl - 0.1, O1, G6, 43)], cutoff=[1300, (900, 600), 1100], gain=-10, bass_gain=-13)
t, k = O0 + 0.3, 0
while t < tStop - 0.02:
    put("bell", marimba([67, 71, 74, 71, 76, 74, 71, 74][k % 8], 0.45), t, -14, 0.35 if k % 2 else -0.35)
    if k % 2 == 0:
        put("bass", bass([43, 43, 50, 47][(k // 2) % 4], H * 1.6, 0.18), t, -14)
    t += H
    k += 1
for i, mm in enumerate([79, 83, 86]):                             # three hearts
    put("bell", bell(mm, 1.0, 0.7), t3 + 0.05 + i * 0.1, -14, -0.3 + 0.3 * i)
put("pad", glide(67, 62, 0.7), tStop + 0.1, -15)                 # the heart stops: the tune sags
t, k = tCrawl, 0
while t < O1 - 0.2:                                               # so it would rather crawl: slow and careful
    put("bell", marimba([62, 66, 69, 66][k % 4], 0.6), t, -15, -0.3 if k % 2 else 0.3)
    put("bass", bass([43, 38][k % 2], BEAT * 0.9, 0.25), t, -14)
    t += BEAT
    k += 1

# ===================================================================== rescue: warm hospital chords that resolve on "rescue"
R0, R1 = s("rescue"), end("rescue")
ra = lambda wd: cues.loc("rescue", wd) + R0
t74, tDon, tRes, tNot = ra("since") - 0.05, ra("donor") - 0.1, ra("rescue") - 0.08, ra("not") - 0.05
chords([(R0, t74 - 0.1, Em9, 40), (t74 - 0.1, tDon - 0.1, Cmaj7, 48), (tDon - 0.1, tRes - 0.1, Asus, 45), (tRes - 0.1, R1, Dmaj9, 50)],
       cutoff=[1000, 1200, 1300, (1400, 2200)], gain=-9, bass_gain=-12, sub_gain=-16)
t, k = R0 + 0.3, 0
while t < R1 - 0.2:
    root = 64 if t < t74 else 67 if t < tDon else 69 if t < tRes else 74
    put("bell", pluck(root + [0, 7, 12, 7][k % 4], 0.5, 0.16), t, -19, 0.3 if k % 2 else -0.3)
    t += BEAT
    k += 1
put("bell", bell(81, 1.4, 0.8), t74 + 0.02, -15)
for i, mm in enumerate([74, 78, 81]):
    put("bell", bell(mm, 1.6), tRes + i * 0.07, -14, -0.3 + 0.3 * i)
put("bell", pluck(69, 0.4, 0.12), tNot + 0.15, -17, 0.3); put("bell", pluck(66, 0.5, 0.15), tNot + 0.42, -17, 0.3)   # "not an upgrade"

# ===================================================================== lungs: a question that deflates; an arpeggio that doubles
L0, L1 = s("lungs"), end("lungs")
la = lambda wd: cues.loc("lungs", wd) + L0
tQ, tNo, tDive = la("super") - 0.1, la("probably") - 0.05, la("not") + 0.42
tCut = tDive + 0.5
chords([(L0, tQ - 0.1, Bm9, 47), (tQ - 0.1, tNo - 0.05, Asus, 45)], cutoff=[(800, 1300), (1300, 2400)], gain=-9, bass_gain=-12)
motif(tQ + 0.2, 0.22, HERO[:4], gain=-17, bright=0.6)            # "super stamina?" asks the motif ...
put("pad", glide(69, 57, 0.9), tNo + 0.1, -12)                    # ... "probably not" lets it down
put("bass", bass(45, 0.5, 0.2), tNo + 0.1, -11); put("bass", bass(40, 0.9, 0.4), tNo + 0.45, -12)
riser = fx.highpass(fx.noise(tCut - tDive + 0.2, 7), 1200) * fx.swell(fx.n_samples(tCut - tDive + 0.2), 0.95, 2.2)
put("perc", riser, tDive, -18)
tPump, tBest = la("pump") - 0.1, la("best") - 0.1
chords([(tCut, tPump - 0.1, Fsm7, 42), (tPump - 0.1, tBest - 0.1, Dmaj9, 50), (tBest - 0.1, L1, Bm9, 47)], cutoff=[1200, (1300, 2200), 900], gain=-10, bass_gain=-13, sub_gain=-17)
t, k = tCut + 0.2, 0
NOTES_A, NOTES_B = [66, 69, 73, 76], [62, 66, 69, 74]
while t < L1 - 0.3:                                               # the blood's pace: 16ths, then 32nds once it is pumped faster
    fast = t >= tPump + 0.2
    notes = NOTES_B if t >= tPump - 0.1 else NOTES_A
    put("bell", bell(notes[[0, 2, 1, 3][k % 4]] + 12, 0.35, 0.5), t, -21 if fast else -18, 0.3 if k % 2 else -0.3)
    t += (H / 4 if fast else H / 2)
    if t > tBest - 0.15 and k % 4 == 3:
        break
    k += 1
put("bass", sub(35, L1 - tBest + 0.2, 0.05, 0.8), tBest, -12)     # the limit: a low ceiling
put("pad", brass([47, 54, 59], 1.0, 0.8, (500, 1500)), tBest, -15)

# ===================================================================== bajau: what does work? an open sea
B0, B1 = s("bajau"), end("bajau")
ba = lambda wd: cues.loc("bajau", wd) + B0
tWork, tSpl, tFifty, tSq = ba("what") - 0.1, ba("spleens") - 0.1, ba("fifty") - 0.1, ba("squeeze") - 0.05
chords([(B0, tSpl - 0.1, Dmaj9, 50), (tSpl - 0.1, tFifty - 0.1, Asus, 45), (tFifty - 0.1, tSq - 0.1, Bm9, 47), (tSq - 0.1, B1, Gmaj9, 43)],
       cutoff=[(1200, 2200), 1500, 1400, (1300, 900)], gain=-8, bass_gain=-12, sub_gain=-16, a_s=0.6)
for i, mm in enumerate([74, 78, 81, 83, 81, 78, 76, 74]):        # a slow, open tune as the diver goes down
    put("bell", bell(mm, 2.0, 0.6), B0 + 0.6 + i * BEAT * 1.5, -16, 0.35 if i % 2 else -0.35)
for i, mm in enumerate([81, 85, 88]):                             # +50 %
    put("bell", bell(mm, 1.6), tFifty + 0.05 + i * 0.06, -14, -0.3 + 0.3 * i)
t = tSq + 0.3
while t < B1 - 0.3:                                               # the squeeze: a soft pulse of cells
    put("bell", pluck(86, 0.25, 0.06), t, -21, 0.3)
    t += H

# ===================================================================== trained: a stadium stomp; a fanfare on "forty"
TR = cues.trained_times()
T0, T1 = TR["S0"], end("trained")
tTw, tForty = T0 + TR["tTw"], T0 + TR["tForty"]
chords([(T0, T0 + TR["tU"] - 0.1, Dmaj9, 50), (T0 + TR["tU"] - 0.1, tTw - 0.1, Gmaj9, 43), (tTw - 0.1, T0 + TR["tEl"] - 0.1, Asus, 45),
        (T0 + TR["tEl"] - 0.1, tForty - 0.1, Bm9, 47), (tForty - 0.1, T1, Dmaj9, 50)], cutoff=[1500, 1400, 1300, 1400, (1600, 3000)], gain=-10, bass_gain=-13)
t, k = T0 + 0.3, 0
while t < T1 - 0.3:                                               # stomp, stomp, clap
    if k % 4 in (0, 1):
        put("perc", kick(10 + k), t, -14)
    if k % 4 == 2:
        put("perc", clap(30 + k), t, -18)
    t += BEAT * 0.5
    k += 1
for kk, tb in enumerate(TR["beatsU"]):                            # the cascades: a rising note per beat (per batch of bottles)
    put("bell", bell(74 + [0, 2, 4, 7][kk], 0.5, 0.7), T0 + tb, -17, -0.4)
for kk, tb in enumerate(TR["beatsE"]):
    put("bell", bell(74 + [0, 4, 7, 12][kk], 0.6, 0.9), T0 + tb, -16, 0.4)
put("pad", brass([62, 66, 69], 0.6, 0.8), tTw, -16)
put("pad", brass([62, 66, 69, 74], 1.6, 1.0), tForty, -11)
motif(tForty + 0.1, 0.14, HERO + [81], gain=-12, bright=1.0)
put("perc", fx.thump(46, 0.9, drop=1.6, tau=0.2, click=0.3, seed=60), tForty, -12)

# ===================================================================== calves: the twist; a pluck on every step; an upward run on every squeeze
CV = cues.calves_times()
C0, C1 = CV["S0"], end("calves")
tTw2 = C0 + CV["tTwist"]
chords([(C0, tTw2 - 0.05, Bm9, 47)], cutoff=900, gain=-12, bass_gain=-15)
put("pad", glide(62, 74, 0.5), tTw2 - 0.05, -13)                  # here's the twist ...
chords([(tTw2 + 0.35, C0 + CV["tSec"] - 0.1, Asus, 45), (C0 + CV["tSec"] - 0.1, C0 + CV["L1"], Gmaj9, 43)], cutoff=[1300, (1400, 2400)], gain=-9, bass_gain=-12)
for k, ts in enumerate(CV["steps"]):                              # a pluck on each footstep
    if ts > CV["tTwist"] + 0.3:
        put("bell", pluck([69, 74, 71, 76][k % 4] + 12, 0.35, 0.1), C0 + ts, -18, 0.3 if k % 2 else -0.3)
for i, mm in enumerate([79, 83, 86, 91]):                         # "a second heart": golden bells
    put("bell", bell(mm, 1.8), C0 + CV["tSec"] + 0.05 + i * 0.08, -13, -0.4 + i * 0.27)
put("perc", fx.highpass(fx.noise(CV["L1"] - CV["Z0"], 9), 1500) * fx.swell(fx.n_samples(CV["L1"] - CV["Z0"]), 0.95, 2.0), C0 + CV["Z0"], -20)
chords([(C0 + CV["L1"] - 0.1, C1, Dmaj9, 50)], cutoff=[(1100, 2000)], gain=-10, bass_gain=-13, sub_gain=-17)
for kk, tc in enumerate(CV["TC"]):                                # every squeeze: blood pushed up (a rising four-note run)
    put("bass", bass(38, 0.5, 0.25), C0 + tc, -11)
    for j, d in enumerate([0, 4, 7, 12]):
        put("bell", bell(74 + d + (2 if kk % 2 else 0), 0.6, 0.7), C0 + tc + 0.05 + j * 0.07, -18, -0.3 + 0.2 * j)
for i, mm in enumerate([74, 78, 81, 86, 90]):                     # "back up": to the top
    put("bell", bell(mm, 1.2), C0 + CV["tBack"] + i * 0.07, -15, -0.4 + i * 0.2)

# ===================================================================== ending: minor, a build, the fanfare, a comic bounce, a warm D
E = cues.ending_times()
E0 = E["S0"]
tNoE, tBut, tGot, tPull, tLeg = E0 + E["tNo"], E0 + E["tBut"], E0 + E["tGot"], E0 + E["tPull"], E0 + E["tLeg"]
chords([(E0, tBut - 0.1, Bm, 47)], cutoff=[(1000, 700)], gain=-10, bass_gain=-13)
motif(tNoE + 0.35, 0.3, HERO_MIN, gain=-16, bright=0.5)           # the hero call, in minor and slowed
chords([(tBut - 0.1, E0 + E["tTwo2"] - 0.1, G6, 43), (E0 + E["tTwo2"] - 0.1, tGot - 0.05, A7, 45)], cutoff=[(900, 1600), (1500, 2600)], gain=-9, bass_gain=-12)
put("perc", fx.highpass(fx.noise(tGot - tBut, 11), 1500) * fx.swell(fx.n_samples(tGot - tBut), 0.9, 2.2), tBut, -22)
put("pad", brass([62, 66, 69, 74], 1.5, 1.0), tGot - 0.03, -11)  # "...the two you've got": the fanfare, whole
motif(tGot + 0.08, 0.15, HERO + [81], gain=-12, bright=1.0)
put("perc", fx.thump(46, 0.9, drop=1.6, tau=0.2, click=0.3, seed=70), tGot - 0.03, -12)
chords([(tGot - 0.03, tPull, Dmaj9, 50)], cutoff=[(1800, 2600)], gain=-9, bass_gain=-11, sub_gain=-15, a_s=0.05)
t, k = tPull + 0.1, 0
while t < STILL - 0.25:                                           # the friend: a comic bounce
    put("bell", pluck([74, 78, 81, 78][k % 4], 0.3, 0.08), t, -17, 0.4 if k % 2 else -0.4)
    put("bass", bass([50, 45][k % 2] if t < tLeg else [45, 44, 43, 42][k % 4], H * 0.9, 0.12), t, -13)
    t += H
    k += 1
put("pad", glide(57, 54, 0.6), tLeg + 0.05, -15)                  # leg day: a wobbly slide down
put("pad", pad(Dadd9, FILM - STILL + 1.0, (2400, 1200), a_s=0.04, r_s=2.0), STILL - 0.05, -7)     # the last word: home
put("bass", bass(38, FILM - STILL + 0.5, 2.5), STILL - 0.05, -10)
put("bass", sub(38, FILM - STILL + 0.5, 0.05, 2.0), STILL - 0.05, -13)
for i, mm in enumerate([74, 78, 81, 86]):
    put("bell", bell(mm, 3.0, 0.8), STILL - 0.05 + i * 0.06, -14, -0.4 + i * 0.27)


def stereo_reverb(x, tail, mix, seed):
    return np.stack([fx.reverb(x[:, ch], tail=tail, mix=mix, seed=seed + ch, damp=5000)[: len(x)] for ch in range(2)], 1)


music = stereo_reverb(bus["pad"], 3.0, 0.4, 900) + stereo_reverb(bus["bell"], 2.2, 0.36, 910) * 0.9 + bus["bass"] * 0.8 + stereo_reverb(bus["perc"], 1.0, 0.18, 920) * 0.8
music = fx.highpass(music.T, 28, 2).T
fade = np.ones(N)
fade[-int(1.0 * SR):] = np.linspace(1, 0, int(1.0 * SR)) ** 2
music = fx.normalise(music * fade[:, None], 0.9)
wavfile.write(HERE.parent / "assets" / "music_dry.wav", SR, (music * 32767).astype(np.int16))
print("wrote music_dry.wav", round(N / SR, 2), "s")
