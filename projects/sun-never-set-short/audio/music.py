"""Original score for "What If the Sun Never Set?", synthesised in code (no samples, no reference audio): soft
detuned-saw pads, celesta- and marimba-like FM plucks, a warm sub bass and a little percussion.

The story sets the harmony (D major home key, warm, the colour of a sunset):
  the hook                 D major 9 at sunset, the four-note motif on celesta; it stops on "never" and hangs on a
                           G/A suspension on "set" (a question)
  the turn                 a fast marimba arpeggio while Earth spins, slowing with it, locking into A then D on "year"
  day and night            A major, bright, on "day"; B minor 7, dark, on "night"
  the oceans               a flowing E minor 7 arpeggio as the water runs to the poles; a swell into G on "continent"
  the baking day side      a hot A sus4 drone that never resolves, glinting high celesta
  the wind                 B minor 7 with a pulsing bass; down to G minor for the cold wind
  the night side           D minor, sparse and cold
  the plants               playful G major marimba; E minor 7 at night with the timer; G major 7 and a celesta run as
                           the bud opens; a backwards swell for "no night", then G minor 6: no flower
  sleep                    E minor, restless, then a lullaby in D major on "dark"
  the twilight ring        B minor, G, D as the ring lights; a swell for the dive; a gentle groove in D on the ground;
                           G major 7 on "too cold", A on "horizon"
  always setting           D add9 and the motif; B minor to G on "always" (bittersweet)
  Proxima                  F# minor and E, wide and far; D/F# on "Proxima b"; an open fifth on "might be one"
  the share                D, G, A, D; the motif returns
Every change sits on a narrated word (cues.py). Writes ../assets/music_dry.wav (stereo, not ducked; mix.py ducks it).
"""
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

import cues
import sound_effects as fx
from cues import FILM, a, s

HERE = Path(__file__).resolve().parent
SR = fx.SR
N = int(round(FILM * SR))
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(5)
PAD = np.zeros((N, 2))
PLK = np.zeros((N, 2))
BAS = np.zeros((N, 2))
PER = np.zeros((N, 2))
LOG = []


def place(buf, x, t, gain_db=0.0, pan=0.0):
    x = np.asarray(x, float)
    if x.ndim == 1:
        th = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(th), x * np.sin(th)], 1) * np.sqrt(2)
    i = int(round(t * SR))
    if i < 0:
        x, i = x[-i:], 0
    j = min(N, i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * 10 ** (gain_db / 20)


def tax(d):
    return np.arange(max(1, int(round(d * SR)))) / SR


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "lowpass", fs=SR, output="sos"), x, axis=0)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "highpass", fs=SR, output="sos"), x, axis=0)


def adsr(n, att, rel, total):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(att, 1e-3))
    e = e * np.clip((total - t) / max(rel, 1e-3), 0, 1)
    return np.clip(e, 0, 1) ** 1.6


# ---------------------------------------------------------------- voices
def saw(f, t, ph=0.0):
    return 2.0 * ((f * t + ph) % 1.0) - 1.0


def pad(t0, t1, notes, gain_db=-12, att=1.4, rel=1.8, cutoff=1600, bright=0.0, detune=7.0, air=0.0, seed=1, label=None):
    """detuned-saw chord, low-passed, with slow attack and release; held from t0 to t1, then released"""
    total = (t1 - t0) + rel
    t = tax(total)
    out = np.zeros((len(t), 2))
    r = np.random.default_rng(seed)
    for m in notes:
        f = mtof(m)
        for ch in (0, 1):
            for c in (-detune, 0.0, detune):
                cents = c + r.uniform(-2, 2) + (2.5 if ch else -2.5)
                out[:, ch] += saw(f * 2 ** (cents / 1200), t, r.uniform(0, 1)) / 3
        out += np.sin(2 * np.pi * f * 0.5 * t + r.uniform(0, 6.28))[:, None] * 0.05   # a little body an octave down
    out /= max(1, len(notes)) ** 0.7
    # a slowly breathing filter: opens a little after the attack
    k = np.clip(t / (att + 0.6), 0, 1)
    lo, hi = lp(out, cutoff, 4), lp(out, cutoff * (2.2 + bright), 4)
    out = lo * (1 - 0.35 * k)[:, None] + hi * (0.35 * k)[:, None]
    if air:
        out += lp(hp(np.stack([r.standard_normal(len(t)), r.standard_normal(len(t))], 1), 3000), 9000) * 0.04 * air
    out *= adsr(len(t), att, rel, total)[:, None]
    place(PAD, out, t0, gain_db)
    if label:
        LOG.append((round(t0, 2), label))


def fm_pluck(m, dur=1.6, ratio=3.5, index=2.2, idx_tau=0.18, amp_tau=0.55, bright=7000):
    """FM bell/mallet: ratio 3.5 + fast index decay = celesta-like; ratio 1 + low index = marimba-like"""
    t = tax(dur)
    f = mtof(m)
    mod = np.sin(2 * np.pi * f * ratio * t) * index * np.exp(-t / idx_tau)
    y = np.sin(2 * np.pi * f * t + mod) * np.exp(-t / amp_tau)
    y += 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / (amp_tau * 0.4))
    att = np.minimum(1, t / 0.003)
    return lp(y * att, bright)


def celesta(t0, m, gain_db=-14, pan=0.0, dur=1.8):
    place(PLK, fm_pluck(m, dur, 3.5, 2.0, 0.12, 0.6, 8000), t0, gain_db, pan)


def marimba(t0, m, gain_db=-14, pan=0.0, dur=1.0):
    place(PLK, fm_pluck(m, dur, 1.0, 1.4, 0.05, 0.32, 5000), t0, gain_db, pan)


def sub(t0, t1, m, gain_db=-14, att=0.4, rel=0.8):
    total = (t1 - t0) + rel
    t = tax(total)
    f = mtof(m)
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    place(BAS, y * adsr(len(t), att, rel, total), t0, gain_db)


def pluck_bass(t0, m, gain_db=-14, dur=0.6):
    t = tax(dur)
    f = mtof(m)
    y = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.5 * np.sin(2 * np.pi * f * t))) * np.exp(-t / 0.22)
    place(BAS, lp(y * np.minimum(1, t / 0.004), 1200), t0, gain_db)


def kick(t0, gain_db=-16):
    t = tax(0.45)
    f = 44 + 90 * np.exp(-t / 0.03)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    place(PER, y, t0, gain_db)


def shaker(t0, gain_db=-30, pan=0.15):
    t = tax(0.09)
    y = hp(rng.standard_normal(len(t)), 5000) * np.exp(-t / 0.018) * np.minimum(1, t / 0.006)
    place(PER, y, t0, gain_db, pan)


def heartbeat(t0, gain_db=-18):
    for dt, g in ((0.0, 0.0), (0.24, -4.0)):
        t = tax(0.35)
        f = 40 + 40 * np.exp(-t / 0.04)
        place(PER, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12), t0 + dt, gain_db + g)


def arp(t0, t1, chords, step, voice, pattern=(0, 1, 2, 3, 2, 1), gain_db=-15, pan_w=0.35, oct_shift=0, humanise=0.006, accent=None):
    """an arpeggio from t0 to t1 on a grid of `step` s; chords = [(t, [notes]), ...] (the latest one at or before each step)"""
    k, t = 0, t0
    while t < t1 - 1e-6:
        ch = [c for (tc, c) in chords if tc <= t + 1e-6]
        notes = ch[-1] if ch else chords[0][1]
        m = notes[pattern[k % len(pattern)] % len(notes)] + 12 * oct_shift
        g = gain_db + (2.0 if accent and k % accent == 0 else 0.0) - 1.5 * rng.random()
        voice(t + rng.uniform(-humanise, humanise), m, g, pan_w * np.sin(k * 1.7))
        k += 1
        t = t0 + k * step


def swell_rise(t0, t1, notes, gain_db=-16, seed=9):
    """a string-like crescendo into a moment (the pad's attack spans the whole rise, cut at t1)"""
    total = t1 - t0
    t = tax(total)
    r = np.random.default_rng(seed)
    y = np.zeros((len(t), 2))
    for m in notes:
        for ch in (0, 1):
            for c in (-6, 0, 6):
                y[:, ch] += saw(mtof(m) * 2 ** ((c + (3 if ch else -3)) / 1200), t, r.uniform(0, 1))
    y = lp(y / (3 * len(notes) ** 0.7), 1400, 4) * ((t / total) ** 2.2)[:, None]
    y[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))[:, None]
    place(PAD, y, t0, gain_db)


# ---------------------------------------------------------------- the story's anchors (film times)
BPM = 92.0
BEAT = 60.0 / BPM
T_NEVER, T_SET = a("hook", "never"), a("hook", "set")
TRN, T_TURN, T_YEAR, T_SAME = s("turn"), a("turn", "turn"), a("turn", "year"), a("turn", "same")
HLV, T_DAY, T_NIGHT = s("halves"), a("halves", "day"), a("halves", "night")
OCN, T_SLIDE, T_LEAVE, T_CONT = s("oceans"), a("oceans", "slide"), a("oceans", "leaving"), a("oceans", "continent")
BAK, T_BAKE = s("bake"), a("bake", "bake")
WND, T_RISE, T_COLD = s("wind"), a("wind", "rise"), a("wind", "cold")
NGT, T_WINTER = s("night"), a("night", "winter")
PLN, T_DECIDE, T_NIGHT1, T_WITH, T_NEVER2 = s("plants"), a("plants", "decide"), a("plants", "night"), a("plants", "with"), a("plants", "never")
SLP, T_MEL, T_DARK = s("sleep"), a("sleep", "melatonin"), a("sleep", "dark")
RNG, T_RING, T_THERE, T_HOT, T_COLD2, T_HORIZON = s("ring"), a("ring", "ring"), a("ring", "there"), a("ring", "hot"), a("ring", "cold"), a("ring", "horizon")
STT, T_ALWAYS = s("setting"), a("setting", "always")
PRX, T_EVEN, T_PROX, T_MIGHT = s("proxima"), a("proxima", "even"), a("proxima", "proxima"), a("proxima", "might")
SHR, T_FR, T_WANTS = s("share"), a("share", "friend"), a("share", "wants")
LAST = cues.T["vo_end"]

D9 = [50, 57, 62, 64, 66, 69]
DADD9 = [38, 50, 57, 62, 64, 66, 69, 74]
G7 = [43, 50, 55, 59, 62, 66]
GSUS = [43, 50, 55, 57, 62, 64]
AMAJ = [45, 52, 57, 61, 64, 69]
ASUS = [45, 52, 57, 62, 64]
BM7 = [47, 54, 59, 62, 66]
EM7 = [40, 52, 55, 59, 62]
GM6 = [43, 50, 55, 58, 62, 64]
DM = [38, 50, 57, 62, 65, 69]
FSM = [42, 54, 57, 61, 66]
EADD = [40, 52, 56, 59, 64, 66]
DF = [42, 50, 57, 62, 66, 69]
FIFTH = [38, 45, 50, 57, 62, 69]
MOTIF = [62, 69, 64, 66]          # D A E F#


def steps(t0, t1, step):
    k, out = 0, []
    while t0 + k * step < t1 - 1e-6:
        out.append((k, t0 + k * step))
        k += 1
    return out


# ================================================================ the hook: a sunset, then a question
pad(0.0, T_NEVER, D9, -13, att=0.8, rel=0.5, cutoff=1500, air=1.0, seed=1, label="hook: D major 9 at sunset")
sub(0.0, T_NEVER, 38, -16, att=0.5)
for i, (dt, m) in enumerate([(0.3, 62), (0.62, 69), (0.94, 64), (1.26, 66)]):
    celesta(dt, m + 12, -15, pan=0.25 * np.sin(i * 1.3))
LOG.append((0.3, "the four-note motif (celesta)"))
pad(T_NEVER - 0.02, TRN + 0.3, GSUS, -14, att=0.05, rel=0.9, cutoff=1300, seed=2, label="NEVER: it stops and hangs on G sus (a question)")
sub(T_NEVER, TRN + 0.2, 45, -17, att=0.05)

# ================================================================ the turn: spinning, slowing, locked
pad(TRN, T_YEAR, BM7, -16, att=0.6, rel=0.3, cutoff=1100, seed=3, label="the turn: B minor 7 while it spins")
sub(TRN, T_YEAR, 35, -18)
t, k = TRN + 0.1, 0
while t < T_YEAR + 0.1:
    u = np.clip((t - T_TURN) / (T_YEAR + 0.15 - T_TURN), 0, 1)
    marimba(t, [59, 62, 66, 71, 66, 62][k % 6], -17 - 2 * u, pan=0.3 * np.sin(k * 1.7))
    t += BEAT / 4 * (1 + 3 * u * u)
    k += 1
LOG.append((round(T_TURN, 2), "TURN: the arpeggio slows with the spin"))
pad(T_YEAR + 0.1, HLV + 0.2, AMAJ, -13, att=0.15, rel=0.6, cutoff=1800, seed=4, label="YEAR: locked, A major")
sub(T_YEAR + 0.1, HLV + 0.1, 33, -15, att=0.05)
for i, m in enumerate(MOTIF):
    celesta(T_SAME - 0.2 + i * BEAT / 2, m + 7 + 12, -16, pan=0.2)

# ================================================================ endless day, endless night
pad(HLV, T_DAY - 0.2, D9, -15, att=0.4, rel=0.4, cutoff=1300, seed=5)
pad(T_DAY - 0.2, T_NIGHT - 0.25, [57, 64, 69, 73, 76, 81], -14, att=0.3, rel=0.4, cutoff=2400, bright=0.5, air=0.8, seed=6, label="DAY: A major, bright")
pad(T_NIGHT - 0.25, OCN + 0.2, BM7, -14, att=0.3, rel=0.6, cutoff=800, seed=7, label="NIGHT: B minor 7, dark")
sub(T_NIGHT - 0.25, OCN + 0.1, 35, -15)
for k in range(3):
    celesta(T_NIGHT + 0.1 + k * 0.4, [78, 74, 71][k], -20, pan=0.4)

# ================================================================ the oceans slide; the continent rises
pad(OCN, T_SLIDE - 0.1, BM7, -16, att=0.4, rel=0.4, cutoff=1000, seed=8)
pad(T_SLIDE - 0.1, T_CONT - 0.1, EM7, -15, att=0.4, rel=0.4, cutoff=1300, seed=9, label="SLIDE: E minor 7, water flowing")
sub(OCN, T_CONT, 40, -17)
arp(T_SLIDE - 0.1, T_CONT, [(T_SLIDE, [64, 67, 71, 74])], BEAT / 4, marimba, pattern=(3, 2, 1, 0, 1, 2), gain_db=-18)
swell_rise(T_LEAVE - 0.3, T_CONT - 0.02, [55, 59, 62, 67], -15, seed=10)
pad(T_CONT - 0.02, BAK + 0.2, [43, 55, 59, 62, 67, 71], -12, att=0.1, rel=0.6, cutoff=2000, bright=0.3, seed=11, label="CONTINENT: G major, the reveal")
sub(T_CONT, BAK + 0.1, 31, -14, att=0.03)

# ================================================================ the baking day side: a hot drone that never resolves
pad(BAK, WND + 0.15, [45, 57, 62, 64, 69], -15, att=0.3, rel=0.4, cutoff=1700, detune=10, air=0.8, seed=12, label="bake: A sus4, hot and unresolved")
sub(BAK, WND, 33, -17)
for k, t in steps(BAK + 0.3, WND - 0.2, BEAT):
    celesta(t, [88, 86, 88, 93][k % 4], -22, pan=0.4 * np.sin(k))
for k, t in steps(T_BAKE, WND - 0.2, BEAT / 2):
    shaker(t, -34)

# ================================================================ the wind: a loop that never stops
pad(WND, T_COLD - 0.1, BM7, -15, att=0.3, rel=0.4, cutoff=1300, seed=13, label="wind: B minor 7, a pulse")
for k, t in steps(WND + 0.1, NGT - 0.1, BEAT / 2):
    pluck_bass(t, [35, 35, 42, 35][k % 4] if t < T_COLD else [31, 31, 38, 31][k % 4], -15)
swell_rise(T_RISE - 0.6, T_RISE + 0.4, [59, 62, 66, 71], -17, seed=14)
pad(T_COLD - 0.1, NGT + 0.2, GM6, -14, att=0.2, rel=0.5, cutoff=900, seed=15, label="COLD WINDS: G minor 6")

# ================================================================ the night side: cold
pad(NGT, PLN + 0.3, DM, -14, att=0.4, rel=0.8, cutoff=700, seed=16, label="night side: D minor, sparse")
sub(NGT, PLN, 26, -16)
for i, (dt, m) in enumerate([(0.3, 81), (1.2, 77), (2.1, 74), (3.0, 69)]):
    celesta(NGT + dt, m, -19, pan=[-0.4, 0.4, -0.2, 0.2][i], dur=2.4)

# ================================================================ the plants
pad(PLN, T_DECIDE - 0.2, G7, -15, att=0.5, rel=0.4, cutoff=1500, seed=17, label="plants: G major, playful")
for k, t in steps(PLN + 0.2, T_DECIDE - 0.2, BEAT / 2):
    marimba(t, [67, 71, 74, 71][k % 4], -18, pan=0.2 * (-1) ** k)
pad(T_DECIDE - 0.2, T_NIGHT1 - 0.05, EM7, -15, att=0.5, rel=0.3, cutoff=900, seed=18, label="night falls: E minor 7")
sub(T_DECIDE - 0.2, T_NIGHT1, 40, -17)
for k, t in steps(T_DECIDE + 0.4, T_NIGHT1 - 0.1, BEAT):
    celesta(t, [76, 79][k % 2], -21)
pad(T_NIGHT1 - 0.05, T_WITH - 0.15, [43, 55, 59, 62, 66, 71], -12, att=0.1, rel=0.4, cutoff=2200, bright=0.4, seed=19, label="the bloom: G major 7, a celesta run")
for i in range(7):
    celesta(T_NIGHT1 + i * 0.09, [67, 71, 74, 78, 79, 83, 86][i], -16 - 0.4 * i, pan=0.3 * np.sin(i))
swell_rise(T_WITH - 0.7, T_WITH - 0.1, [67, 71, 74], -18, seed=20)
pad(T_WITH - 0.1, T_NEVER2 - 0.2, ASUS, -15, att=0.2, rel=0.4, cutoff=1300, seed=21, label="no night: A sus4, waiting")
for k, t in steps(T_WITH + 0.3, T_NEVER2 - 0.2, BEAT):
    marimba(t, 69, -21)
pad(T_NEVER2 - 0.2, SLP + 0.2, GM6, -14, att=0.3, rel=0.6, cutoff=1000, seed=22, label="NEVER FLOWER: G minor 6")
sub(T_NEVER2 - 0.2, SLP + 0.1, 31, -16)

# ================================================================ sleep: restless, then a lullaby
pad(SLP, T_DARK - 0.1, EM7, -16, att=0.4, rel=0.4, cutoff=900, seed=23, label="awake in the light: E minor 7")
for k, t in steps(SLP + 0.2, T_DARK - 0.2, BEAT / 2):
    marimba(t, [64, 71, 67, 71][k % 4], -20)
pad(T_DARK - 0.1, RNG + 0.3, D9, -14, att=0.4, rel=0.8, cutoff=1200, seed=24, label="DARK: a lullaby in D")
sub(T_DARK - 0.1, RNG + 0.2, 38, -16)
for i, m in enumerate([74, 69, 66, 62]):
    celesta(T_DARK + 0.1 + i * BEAT * 0.75, m + 12, -17, dur=2.2)

# ================================================================ the twilight ring
pad(RNG, T_RING - 0.1, BM7, -15, att=0.5, rel=0.4, cutoff=1200, seed=25)
pad(T_RING - 0.1, T_THERE - 1.3, [43, 55, 59, 62, 66, 69], -14, att=0.3, rel=0.4, cutoff=1600, seed=26, label="RING: G, warm")
for i in range(6):
    celesta(T_RING + i * 0.2, [74, 78, 81, 86, 81, 78][i], -19, pan=0.3 * np.sin(i))
swell_rise(T_THERE - 1.3, T_THERE - 0.1, [50, 57, 62, 66], -14, seed=27)
ring_ch = [(T_THERE - 0.1, DADD9), (T_COLD2 - 0.1, G7), (T_HORIZON - 0.1, AMAJ)]
for (t0, ch), (t1, _) in zip(ring_ch, ring_ch[1:] + [(STT + 0.05, None)]):
    pad(t0, t1 + 0.1, ch, -13, att=0.3, rel=0.5, cutoff=1800, air=0.6, seed=int(t0 * 3))
    sub(t0, t1, ch[0] - 12 if ch[0] > 40 else ch[0], -16)
LOG.append((round(T_THERE, 2), "the ground in the ring: D add9, a gentle groove; G on 'too cold', A on 'horizon'"))
arp(T_THERE, STT, [(t0, [c + 12 for c in ch[1:5]]) for t0, ch in ring_ch], BEAT / 2, marimba, pattern=(0, 1, 2, 3, 2, 1), gain_db=-18, accent=4)
for k, t in steps(T_THERE + 0.3, STT - 0.1, BEAT):
    shaker(t + BEAT / 2, -34)

# ================================================================ always setting
pad(STT, T_ALWAYS - 0.1, DADD9, -13, att=0.2, rel=0.5, cutoff=1900, air=0.8, seed=28, label="setting: D add9, the motif")
for i, m in enumerate(MOTIF):
    celesta(STT + 0.3 + i * BEAT / 2, m + 12, -15, pan=0.2 * np.sin(i))
pad(T_ALWAYS - 0.1, PRX + 0.3, [47, 54, 59, 62, 66, 71], -13, att=0.3, rel=0.4, cutoff=1500, seed=29, label="ALWAYS: B minor, bittersweet")
pad(T_ALWAYS + 1.0, PRX + 0.4, G7, -14, att=0.6, rel=0.8, cutoff=1500, seed=30)
sub(T_ALWAYS - 0.1, PRX + 0.2, 35, -16)

# ================================================================ Proxima: far away
pad(PRX, T_EVEN, FSM, -15, att=0.4, rel=0.4, cutoff=1100, air=0.6, seed=31, label="red dwarfs: F# minor, wide")
pad(T_EVEN, T_PROX - 0.1, EADD, -15, att=0.4, rel=0.3, cutoff=1300, seed=32)
swell_rise(T_EVEN - 0.3, T_PROX - 0.05, [54, 57, 62, 66], -16, seed=33)
pad(T_PROX - 0.05, T_MIGHT - 0.1, DF, -13, att=0.1, rel=0.4, cutoff=1900, bright=0.3, seed=34, label="PROXIMA b: D over F#")
pad(T_MIGHT - 0.1, SHR + 0.2, FIFTH, -15, att=0.3, rel=0.5, cutoff=1500, detune=4, seed=35, label="'might be one': an open fifth")
sub(PRX, SHR, 30, -17)
for i, (dt, m) in enumerate([(0.2, 78), (1.1, 73), (2.0, 81)]):
    celesta(PRX + dt, m, -19, pan=[-0.4, 0.4, 0][i], dur=2.4)

# ================================================================ the share: the motif returns
sh_ch = [(SHR, D9), (T_FR, G7), (T_WANTS, [45, 52, 57, 61, 64, 69]), (LAST + 0.1, [50, 57, 62, 66, 69, 74])]
for (t0, ch), (t1, _) in zip(sh_ch, sh_ch[1:] + [(FILM - 0.6, None)]):
    pad(t0, t1 + 0.1, ch, -13, att=0.5, rel=1.6 if t1 >= FILM - 0.7 else 0.6, cutoff=1800, air=0.8, seed=int(t0 * 5))
    sub(t0, t1, ch[0] - 12, -15)
LOG.append((round(SHR, 2), "share: D, G, A, D; the motif returns"))
arp(SHR + 0.1, LAST + 0.6, [(t0, [c + 12 for c in ch[1:5]]) for t0, ch in sh_ch], BEAT / 2, marimba, pattern=(0, 1, 2, 3), gain_db=-17)
for i, m in enumerate(MOTIF + [74]):
    celesta(T_WANTS - 0.05 + i * BEAT / 2, m + 12, -14, pan=0.3 * np.sin(i))

# ---------------------------------------------------------------- buses, reverb, master
def verb(x, tail, mix, seed, damp):
    return np.stack([fx.reverb(x[:, ch], tail, mix, seed + ch * 11, damp)[:N] for ch in (0, 1)], 1)


plk = verb(PLK, 3.2, 0.38, 41, 6000)
pd = hp(verb(PAD, 2.6, 0.22, 43, 3500), 70)
per = verb(PER, 1.0, 0.12, 45, 5000)
bas = lp(BAS, 400)
mix = pd * 10 ** (0 / 20) + plk * 10 ** (0 / 20) + bas * 10 ** (-9 / 20) + hp(per, 35) * 10 ** (-5 / 20)
# the end: a short fade so the score hands over cleanly to the end card
nf = int(0.6 * SR)
mix[-nf:] *= np.linspace(1, 0, nf)[:, None] ** 1.5
mix = fx.limit(mix / (np.max(np.abs(mix)) + 1e-9) * 1.2, -1.0, release=0.12)
out = HERE.parent / "assets" / "music_dry.wav"
y = mix / (np.max(np.abs(mix)) + 1e-9) * 10 ** (-1.0 / 20)
wavfile.write(out, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
(HERE / "music_cues.log").write_text("\n".join(f"{t:7.2f}  {s}" for t, s in sorted(LOG)) + "\n")
print("wrote", out, f"({FILM} s); {len(LOG)} labelled cues")
