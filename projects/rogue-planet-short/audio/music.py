"""Original score for "Could We Survive on a Rogue Planet With No Sun?", synthesised in code (no samples, no reference
audio). An ambient synth score in the channel's explainer style: soft detuned-saw pads, a celesta-like FM pluck that
carries a four-note motif, a marimba-like FM pluck for the arpeggios, a warm sub bass, and a light pulse when the
underground city appears.

The story sets the harmony:
  space, the fling, the freeze      D minor; thinner and colder scene by scene; it builds under the deepest ice
  "freeze solid" -> the air freezes  the music stops on "solid"; only a high glassy tone while the air falls as snow
  "But deep down, Earth is warm"     F major enters from below; a heartbeat pulse; the arpeggio starts on "heat"
  the underground city               F major with a gentle groove (kick, shaker, bass)
  the hydrogen world                 the same key lifted into a higher, wider register: wonder
  the vents                          back to a low, darker colour (D minor 9), but moving: life
  "something might already be alive" the motif returns, and the score resolves on a wide F major 9 on "alive"
Every change sits on a narrated word (cues.py), so the score follows the picture when the voice changes.
Writes ../assets/music_dry.wav (stereo, not ducked; mix.py ducks it under the voice).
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
BPM = 84.0
BEAT = 60.0 / BPM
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
T_ROGUE, T_SURV = a("rogue", "rogue"), a("rogue", "could")
T_FLING, T_FL = s("fling"), a("fling", "flings")
T_SHRINK, T_WEEK, T_YEAR, T_FOOD, T_DEEP, T_AIR = s("shrink"), s("week"), s("year"), s("food"), s("deep"), s("air")
T_DIE, T_COL = a("food", "die"), a("food", "collapses")
T_SOLID = a("deep", "solid")
T_BUT, T_WARM, T_HEAT, T_WEAK, T_BUT2, T_MIL = a("core", "but"), a("core", "warm"), a("core", "heat"), a("core", "weaker"), a("core", "but", 2), a("core", "millions")
T_CITY = s("city")
T_UND, T_HOMES, T_WROCK, T_POW, T_CHEAT, T_NUC, T_GROW, T_LAMPS = (a("city", w) for w in ("underground", "homes", "warm", "powered", "heat", "nuclear", "growing", "lamps"))
T_HYDRO = s("hydro")
T_BETTER, T_UNDER, T_HYD, T_OCE, T_WARMED, T_WITHIN = (a("hydro", w) for w in ("better", "under", "hydrogen", "oceans", "warmed", "within"))
T_VENTS = s("vents")
T_DARK, T_VTS = a("vents", "dark"), a("vents", "vents")
T_END = s("ending")
T_WORLDS, T_NEVER, T_SOME, T_ALREADY, T_ALIVE = (a("ending", w) for w in ("worlds", "never", "something", "already", "alive"))

D_MOTIF = [62, 69, 74, 76]          # D4 A4 D5 E5
F_MOTIF = [65, 72, 77, 79]          # F4 C5 F5 G5

# ================================================================ 1. SPACE AND THE FREEZE (D minor)
# the opening: an open Dsus2 bed, a sub drone, and the celesta motif drifting in
pad(0.0, T_ROGUE - 0.2, [50, 57, 62, 64, 69], -13, att=2.2, rel=1.4, cutoff=1300, air=1.0, seed=1, label="opening: open D (sus2) bed")
sub(0.0, T_ROGUE - 0.2, 38, -16, att=2.0, rel=1.0)
for i, (dt, m) in enumerate([(0.35, 62), (1.05, 69), (1.75, 74), (2.45, 76), (3.9, 74), (4.6, 69), (5.3, 76), (6.0, 81)]):
    celesta(dt, m, -15 - (i % 2), pan=0.25 * np.sin(i * 1.3))
LOG.append((0.35, "the four-note motif (celesta)"))
# "rogue planets": a low hit on B-flat major 7, then the question on an A suspended chord
pad(T_ROGUE - 0.05, T_SURV - 0.1, [46, 53, 57, 62, 65], -12, att=0.25, rel=1.2, cutoff=1500, seed=2, label="ROGUE: B-flat major 7")
sub(T_ROGUE - 0.05, T_SURV - 0.1, 34, -12, att=0.05, rel=0.8)
celesta(T_ROGUE, 77, -14); celesta(T_ROGUE + 0.36, 74, -16)
pad(T_SURV - 0.1, T_FLING + 0.2, [45, 52, 57, 62, 64], -13, att=0.8, rel=1.0, cutoff=1400, seed=3, label="'Could we survive?': A sus4 (a question)")
sub(T_SURV - 0.1, T_FLING + 0.2, 33, -15)
for i, m in enumerate([76, 74, 69]):
    celesta(T_SURV + 0.2 + i * 0.36, m, -16)
# the fling: a pulsing bass and a rising line into "flings", then the dominant as Earth flies off
for i in range(int((T_FL - T_FLING) / (BEAT / 2))):
    pluck_bass(T_FLING + i * BEAT / 2, 38 if i % 4 != 3 else 45, -15 + (2 if i % 2 == 0 else 0))
pad(T_FLING, T_FL - 0.05, [50, 57, 62, 65], -14, att=0.6, rel=0.5, cutoff=1200, seed=4, label="the fling: pulse on D")
swell_rise(T_FL - 1.6, T_FL - 0.02, [57, 62, 65, 69], -17)
pad(T_FL - 0.02, T_SHRINK + 0.1, [45, 52, 57, 61, 64], -11, att=0.08, rel=1.2, cutoff=1900, seed=5, label="FLINGS: A major (the yank)")
sub(T_FL - 0.02, T_SHRINK + 0.1, 33, -12, att=0.03)
arp(T_FL, T_SHRINK - 0.1, [(T_FL, [69, 73, 76, 81])], BEAT / 4, celesta, pattern=(0, 1, 2, 3), gain_db=-19)
# "The Sun shrinks": D minor, a falling line, thinning out
pad(T_SHRINK, T_WEEK + 0.3, [50, 57, 62, 65], -14, att=0.9, rel=1.4, cutoff=1000, seed=6, label="the Sun shrinks: D minor, falling")
sub(T_SHRINK, T_WEEK, 38, -16)
for i, m in enumerate([81, 79, 77, 76, 74]):
    celesta(T_SHRINK + 0.3 + i * 0.55, m, -15 - i * 0.8)
# the freeze: G minor 9 (week), E-flat major 7 (year), D minor -> B-flat -> A sus (food), sparse icy notes
pad(T_WEEK, T_YEAR + 0.2, [43, 50, 57, 58, 62], -15, att=1.0, rel=1.2, cutoff=900, air=1.4, seed=7, label="the week: G minor 9, cold")
sub(T_WEEK, T_YEAR, 31, -17)
for i, (dt, m) in enumerate([(0.4, 86), (1.5, 81), (2.3, 82), (3.1, 77)]):
    celesta(T_WEEK + dt, m, -19, pan=0.4 * (-1) ** i, dur=2.2)
pad(T_YEAR, T_FOOD + 0.2, [39, 46, 55, 58, 62], -15, att=1.0, rel=1.2, cutoff=800, air=1.6, seed=8, label="the year: E-flat major 7, darker")
sub(T_YEAR, T_FOOD, 27, -17)
for i, (dt, m) in enumerate([(0.6, 79), (1.8, 74), (3.0, 70)]):
    celesta(T_YEAR + dt, m, -19, pan=-0.3 * (-1) ** i, dur=2.4)
pad(T_FOOD, T_DIE + 1.0, [38, 50, 57, 62, 65], -15, att=0.8, rel=1.0, cutoff=850, seed=9, label="the food chain: D minor")
pad(T_DIE + 1.0, T_COL, [46, 53, 58, 62, 65], -15, att=0.6, rel=0.8, cutoff=850, seed=10)
pad(T_COL - 0.05, T_DEEP + 0.3, [45, 52, 57, 62, 64], -15, att=0.3, rel=1.0, cutoff=700, seed=11, label="'collapses': A sus4, dropping away")
for i, m in enumerate([74, 72, 69, 67, 65, 62]):
    marimba(T_COL + i * BEAT / 2, m - 12, -15 - i, pan=-0.2 + 0.08 * i)
# the deep: a low D drone that grows under the thickening ice, a tremolo cluster, a crescendo into "solid", then silence
dd = T_SOLID - T_DEEP
t = tax(dd)
trem = (0.6 + 0.4 * np.sin(2 * np.pi * (3 + 3 * t / dd) * t))
drone = np.zeros((len(t), 2))
for m, g in ((26, 1.0), (38, 0.7), (45, 0.45), (50, 0.35), (51, 0.18)):
    for ch in (0, 1):
        drone[:, ch] += g * saw(mtof(m) * 2 ** ((3 if ch else -3) / 1200), t, 0.3 * ch)
drone = lp(drone, 600) * ((0.25 + 0.75 * (t / dd) ** 1.8) * trem)[:, None]
drone[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))[:, None]
place(PAD, drone / 2.2, T_DEEP, -12)
LOG.append((round(T_DEEP, 2), "the deep: low D drone with tremolo, building to 'solid'"))
swell_rise(T_SOLID - 1.4, T_SOLID - 0.01, [50, 53, 57, 62], -15, seed=12)
# the air freezes: one high glassy tone and a few icy notes, nothing else
pad(T_SOLID + 0.6, T_BUT - 0.4, [93], -27, att=1.5, rel=1.2, cutoff=6000, detune=3, seed=13, label="the air freezes: a single high glassy tone")
for i, (dt, m) in enumerate([(1.4, 88), (2.6, 86), (3.4, 81), (4.4, 84)]):
    celesta(T_AIR + dt, m, -22, pan=0.5 * (-1) ** i, dur=2.6)

# ================================================================ 2. STILL WARM (F major)
pad(T_BUT - 0.1, T_WARM, [41, 48, 53], -16, att=1.6, rel=0.6, cutoff=700, seed=14, label="'But deep down': F rises from below")
sub(T_BUT - 0.1, T_CITY, 29, -13, att=1.5, rel=0.6)
pad(T_WARM - 0.2, T_HEAT, [41, 48, 57, 60, 67], -13, att=0.9, rel=0.8, cutoff=1300, seed=15, label="'still warm': F major add9")
for k in range(int((T_CITY - (T_WARM + 0.4)) / (BEAT * 2))):
    heartbeat(T_WARM + 0.4 + k * BEAT * 2, -19)
LOG.append((round(T_WARM + 0.4, 2), "a heartbeat pulse"))
core_ch = [(T_HEAT, [53, 57, 60, 65]), (T_WEAK, [52, 57, 60, 64]), (T_BUT2, [50, 53, 57, 62]), (T_MIL, [48, 55, 60, 64])]
for (t0, ch), (t1, _) in zip(core_ch, core_ch[1:] + [(T_CITY, None)]):
    pad(t0, t1 + 0.1, [ch[0] - 12] + ch, -14, att=0.7, rel=0.6, cutoff=1500, seed=int(t0))
arp(T_HEAT, T_CITY, core_ch, BEAT / 2, marimba, pattern=(0, 2, 1, 3), gain_db=-16, accent=4)
LOG.append((round(T_HEAT, 2), "the arpeggio starts on 'heat'"))
for i, m in enumerate(F_MOTIF):
    celesta(T_MIL + i * BEAT / 2, m + 12, -17, pan=0.2)

# ================================================================ 3. THE UNDERGROUND CITY (a gentle groove)
city_ch = [(T_CITY, [53, 57, 60, 65]), (T_UND, [50, 57, 60, 65]), (T_HOMES, [46, 53, 57, 62]), (T_WROCK, [48, 55, 60, 64]),
           (T_POW, [53, 57, 60, 65]), (T_CHEAT, [45, 52, 57, 60]), (T_NUC, [46, 53, 57, 62]), (T_GROW, [48, 55, 60, 64]), (T_LAMPS, [53, 57, 60, 67])]
roots = {T_CITY: 29, T_UND: 26, T_HOMES: 34, T_WROCK: 36, T_POW: 29, T_CHEAT: 33, T_NUC: 34, T_GROW: 36, T_LAMPS: 29}
for (t0, ch), (t1, _) in zip(city_ch, city_ch[1:] + [(T_HYDRO, None)]):
    pad(t0, t1 + 0.1, ch, -15, att=0.5, rel=0.5, cutoff=1700, seed=int(t0 * 3))
    sub(t0, t1, roots[t0], -16, att=0.1, rel=0.3)
LOG.append((round(T_CITY, 2), "the city: F major groove"))
arp(T_CITY + 0.05, T_HYDRO - 0.2, city_ch, BEAT / 2, marimba, pattern=(0, 1, 2, 3, 2, 1, 3, 2), gain_db=-15, accent=8)
grid0 = T_UND - 0.02
k = 0
while grid0 + k * BEAT < T_HYDRO - 0.5:
    tb = grid0 + k * BEAT
    kick(tb, -18 if k % 2 else -16)
    shaker(tb + BEAT / 2, -32)
    shaker(tb + BEAT * 0.25, -38, pan=-0.2); shaker(tb + BEAT * 0.75, -38, pan=0.2)
    k += 1
LOG.append((round(grid0, 2), "kick and shaker from 'underground'"))
for i, m in enumerate([72, 76, 79, 84]):
    celesta(T_LAMPS - 0.05 + i * BEAT / 4, m, -16, pan=0.3)

# ================================================================ 4. THE HYDROGEN WORLD (wonder: higher, wider)
pad(T_HYDRO, T_BETTER, [46, 53, 57, 62, 69], -14, att=0.7, rel=0.6, cutoff=1800, seed=21, label="'even better': B-flat major 9")
pad(T_BETTER - 0.05, T_UNDER, [48, 55, 60, 64, 67, 72], -13, att=0.3, rel=0.6, cutoff=2400, bright=0.5, seed=22)
sub(T_HYDRO, T_UNDER, 34, -16)
arp(T_HYDRO, T_UNDER - 0.3, [(T_HYDRO, [70, 74, 77, 81]), (T_BETTER, [72, 76, 79, 84])], BEAT / 4, celesta, pattern=(0, 1, 2, 3), gain_db=-20)
swell_rise(T_UNDER - 1.2, T_UNDER - 0.01, [55, 60, 64, 67], -16, seed=23)
hy_ch = [(T_UNDER, [50, 57, 60, 64, 69]), (T_OCE, [46, 53, 57, 62, 69]), (T_WARMED, [41, 48, 57, 60, 67]), (T_WITHIN + 0.4, [48, 55, 58, 62, 65])]
for (t0, ch), (t1, _) in zip(hy_ch, hy_ch[1:] + [(T_VENTS, None)]):
    pad(t0, t1 + 0.15, ch, -13, att=0.8, rel=0.9, cutoff=2200, air=0.8, seed=int(t0 * 5))
    sub(t0, t1, ch[0] - 12, -16, att=0.5, rel=0.6)
LOG.append((round(T_UNDER, 2), "under the hydrogen: wide D minor 9 / B-flat / F"))
arp(T_UNDER + 0.2, T_VENTS - 0.2, [(t0, [c + 12 for c in ch[1:]]) for t0, ch in hy_ch], BEAT / 4, celesta, pattern=(0, 2, 1, 3, 2, 1), gain_db=-21, pan_w=0.5)

# ================================================================ 5. THE VENTS (low and dark, but alive)
v_ch = [(T_VENTS, [38, 50, 57, 60, 64]), (T_DARK, [34, 46, 53, 57, 62]), (T_VTS, [31, 43, 50, 57, 58]), (T_END - 0.4, [33, 45, 52, 57, 62])]
for (t0, ch), (t1, _) in zip(v_ch, v_ch[1:] + [(T_END + 0.2, None)]):
    pad(t0, t1 + 0.1, ch[1:], -14, att=0.6, rel=0.7, cutoff=900, seed=int(t0 * 7))
    sub(t0, t1, ch[0], -14, att=0.3, rel=0.5)
LOG.append((round(T_VENTS, 2), "the vents: low D minor 9, moving"))
arp(T_VENTS + 0.1, T_END - 0.3, [(t0, ch[1:]) for t0, ch in v_ch], BEAT / 2, marimba, pattern=(0, 2, 3, 1), gain_db=-15, accent=4)

# ================================================================ 6. THE ENDING (the motif returns, then F major 9 on "alive")
pad(T_END, T_NEVER, [50, 57, 62, 64, 69], -15, att=1.0, rel=1.0, cutoff=1200, air=1.0, seed=31, label="'So out there': the opening chord again")
for i, m in enumerate(D_MOTIF):
    celesta(T_END + 0.3 + i * BEAT, m, -15)
pad(T_NEVER - 0.1, T_SOME, [46, 53, 57, 62, 65], -15, att=0.8, rel=0.8, cutoff=1300, seed=32)
pad(T_SOME - 0.05, T_ALIVE, [48, 55, 60, 65, 67], -14, att=0.6, rel=0.6, cutoff=1600, seed=33, label="'something': C sus4, waiting")
sub(T_END, T_ALIVE, 26, -16, att=1.0, rel=0.4)
swell_rise(T_ALIVE - 1.6, T_ALIVE - 0.01, [53, 57, 60, 64], -15, seed=34)
pad(T_ALIVE - 0.02, FILM - 0.6, [41, 48, 57, 60, 64, 67, 72], -10, att=0.35, rel=2.4, cutoff=2600, bright=0.6, air=1.2, seed=35, label="ALIVE: F major 9, resolving")
sub(T_ALIVE - 0.02, FILM - 0.8, 29, -12, att=0.08, rel=1.6)
for i, m in enumerate(F_MOTIF + [84]):
    celesta(T_ALIVE + 0.05 + i * BEAT / 2, m + 12, -14, pan=0.3 * np.sin(i))
arp(T_ALIVE + 2.4, FILM - 1.0, [(T_ALIVE, [77, 81, 84, 88])], BEAT / 2, celesta, pattern=(0, 1, 2, 3), gain_db=-22)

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
