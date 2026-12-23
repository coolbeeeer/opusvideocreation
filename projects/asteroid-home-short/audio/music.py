"""Original score for "Could We Live Inside a Hollowed-Out Asteroid?", synthesised in code (no samples, no reference
audio): soft detuned-saw pads, celesta- and marimba-like FM plucks, a warm sub bass, a light pulse and a little percussion.

The story sets the harmony (D major home key, curious and hopeful):
  the hook                        D major 9: wonder; G major 7 on "safest home"
  radiation and the shield        B minor 7 in open space, warm G once we're inside the rock
  metal and water                 a light marimba arpeggio, celesta glints on "metal"
  the catch, the hop              E minor 7, then A sus4 hanging unresolved as you float away
  spin                            a pulse in D; G major 7 on "floor" (it's a home)
  the crack                       B-flat, a rising swell and a pulse that speeds up, cut dead on "breaks"
  rubble, the probe, the ball pit playful marimba in E minor and C, a run up on "ball pit"
  the bag                         C, D, E minor, G building with a kick, a swell into "catches", a big D add9 hit
  Manhattan                       a swell into an A major reveal
  the myth                        a parody "epic movie" cue (dark drone and big drums), cut on "forget"; then almost
                                  nothing on "real": a few far-apart notes and one high tone
  the share                       D, G, A, D; the four-note motif returns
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
H_SAFE = a("hook", "safest")
SHD, T_SH = s("shield"), a("shield", "shield")
STF, T_MET, T_WAT = s("stuff"), a("stuff", "metal"), a("stuff", "water")
HOP, T_BEN, T_HOP = s("hop"), a("hop", "bennu"), a("hop", "hop")
SPN, T_SPN, T_FLOOR = s("spin"), a("spin", "spin"), a("spin", "floor")
CRK, T_FAST, T_BRK = s("crack"), a("crack", "fast"), a("crack", "breaks")
RUB = s("rubble")
PIT, T_BAL = s("pit"), a("pit", "ball")
BAG, T_FIB, T_SPB, T_FLY, T_CAT, T_SHB, T_CITY = s("bag"), a("bag", "fibres"), a("bag", "spin"), a("bag", "flies"), a("bag", "catches"), a("bag", "shield"), a("bag", "city")
MAN, T_BEC, T_MAN = s("manhattan"), a("manhattan", "become"), a("manhattan", "manhattan")
MYT, T_FOR, T_REAL = s("myth"), a("myth", "forget"), a("myth", "real")
SHR, T_FR, T_LOVE, T_FAR = s("share"), a("share", "friend"), a("share", "love"), a("share", "far")
LAST = cues.T["vo_end"]

D9 = [50, 57, 62, 64, 66, 69]
G7 = [43, 50, 55, 59, 62, 66]
BM7 = [47, 54, 59, 62, 66]
ASUS = [45, 52, 57, 62, 64]
AMAJ = [45, 52, 57, 61, 64, 69, 76]
EM7 = [40, 52, 55, 59, 62]
BB = [46, 53, 58, 62, 65]
C9 = [48, 55, 60, 62, 64]
DM = [38, 50, 57, 62, 65, 74]
MOTIF = [62, 69, 64, 66]          # D A E F#


def steps(t0, t1, step):
    k, out = 0, []
    while t0 + k * step < t1 - 1e-6:
        out.append((k, t0 + k * step))
        k += 1
    return out


# ================================================================ the hook: wonder, then a warm home
pad(0.0, H_SAFE - 0.1, D9, -13, att=2.0, rel=1.0, cutoff=1300, air=1.0, seed=1, label="hook: D major 9, wonder")
sub(0.0, H_SAFE - 0.1, 38, -16, att=1.5)
for i, (dt, m) in enumerate([(0.35, 62), (1.0, 69), (1.65, 64), (2.3, 66), (3.6, 74), (4.2, 69)]):
    celesta(dt, m, -15, pan=0.25 * np.sin(i * 1.3))
LOG.append((0.35, "the four-note motif (celesta)"))
pad(H_SAFE - 0.1, SHD + 0.2, G7, -13, att=0.6, rel=1.0, cutoff=1600, seed=2, label="'safest home': G major 7, warm")
sub(H_SAFE - 0.1, SHD + 0.2, 31, -15)

# ================================================================ radiation, then safe inside the rock
pad(SHD, T_SH, BM7, -14, att=0.8, rel=0.6, cutoff=900, seed=3, label="cosmic rays: B minor 7")
sub(SHD, T_SH, 35, -16)
pad(T_SH - 0.05, STF + 0.2, G7, -13, att=0.3, rel=0.9, cutoff=1500, seed=4, label="'shield': warm G (safe inside)")
sub(T_SH - 0.05, STF + 0.2, 31, -14, att=0.05)
for i, m in enumerate([74, 71, 66]):
    celesta(T_SH + 0.3 + i * BEAT / 2, m, -17)

# ================================================================ metal and water
pad(STF, HOP + 0.1, D9, -15, att=0.5, rel=0.6, cutoff=1500, seed=5, label="metal and water: D major 9, light")
sub(STF, HOP, 38, -17)
arp(STF + 0.1, HOP - 0.1, [(STF, [62, 66, 69, 74]), (T_WAT - 0.1, [59, 62, 66, 71])], BEAT / 2, marimba, pattern=(0, 1, 2, 3, 2, 1), gain_db=-17, accent=4)
for k in range(5):
    celesta(T_MET + k * 0.13, 86 + [0, 2, 4, 7, 9][k], -20, pan=-0.3 + 0.12 * k)
for k in range(3):
    celesta(T_WAT + 0.1 + k * 0.3, [79, 76, 74][k], -19, pan=0.4)

# ================================================================ the catch; the hop
pad(HOP, T_BEN, EM7, -15, att=0.4, rel=0.5, cutoff=1100, seed=6, label="'the catch': E minor 7")
pad(T_BEN - 0.05, SPN + 0.2, ASUS, -15, att=0.5, rel=0.9, cutoff=1300, seed=7, label="on Bennu: A sus4, hanging")
sub(HOP, T_HOP, 40, -17)
for k, t in steps(HOP + 0.15, T_HOP - 0.1, BEAT / 2):
    marimba(t, [64, 71, 67, 71][k % 4], -17 - (k % 2), pan=0.2 * (-1) ** k)
for i in range(8):
    celesta(T_HOP + 0.05 + i * 0.16, 69 + [0, 2, 4, 7, 9, 12, 14, 16][i], -19 - 0.5 * i, pan=0.3)
LOG.append((round(T_HOP, 2), "HOP: a celesta run floating up"))

# ================================================================ spin: a pulse; the floor is a home
pad(SPN, T_FLOOR - 0.1, D9, -15, att=0.6, rel=0.5, cutoff=1200, seed=8, label="spin: D major 9 with a pulse")
for k, t in steps(T_SPN, CRK - 0.1, BEAT / 2):
    pluck_bass(t, [38, 38, 45, 38][k % 4], -15 + (1 if k % 2 == 0 else 0))
pad(T_FLOOR - 0.1, CRK + 0.15, G7, -13, att=0.3, rel=0.6, cutoff=1700, seed=9, label="'floor': G major 7, home")
for i, m in enumerate(MOTIF):
    celesta(T_FLOOR + i * BEAT / 2, m + 12, -16)

# ================================================================ the crack: tension, cut dead on "breaks"
pad(CRK, T_FAST, BM7, -15, att=0.3, rel=0.3, cutoff=1100, seed=10)
pad(T_FAST - 0.05, T_BRK - 0.02, BB, -13, att=0.2, rel=0.02, cutoff=1500, seed=11, label="'fast': B-flat, the tension")
swell_rise(T_FAST - 0.1, T_BRK - 0.02, [58, 62, 65, 70], -14, seed=12)
t, k = CRK + 0.05, 0
while t < T_BRK - 0.08:
    pluck_bass(t, 38 if k % 2 == 0 else 46, -14)
    t += BEAT / 2 * (1 - 0.5 * min(1, k / 10))
    k += 1
LOG.append((round(T_BRK, 2), "BREAKS: the music stops"))

# ================================================================ rubble, the probe, the ball pit
pad(RUB + 0.2, PIT + 0.1, EM7, -16, att=0.5, rel=0.4, cutoff=1100, seed=13, label="rubble: E minor 7, curious")
sub(RUB + 0.2, PIT, 40, -18)
for k, t in steps(RUB + 0.3, PIT - 0.1, BEAT / 2):
    marimba(t, [64, 67, 71, 74, 71, 67][k % 6], -18, pan=0.25 * np.sin(k))
pad(PIT, T_BAL - 0.05, C9, -16, att=0.5, rel=0.4, cutoff=1200, seed=14, label="the probe: C add9")
sub(PIT, T_BAL, 36, -18)
for k, t in steps(PIT + 0.1, T_BAL - 0.1, BEAT / 2):
    marimba(t, [60, 64, 67, 64][k % 4], -18)
pad(T_BAL - 0.05, BAG + 0.2, G7, -14, att=0.15, rel=0.6, cutoff=1800, seed=15, label="'ball pit': G major 7, a run up")
for i in range(8):
    marimba(T_BAL + i * BEAT / 4, [67, 71, 74, 79, 74, 79, 83, 86][i], -15, pan=0.3 * np.sin(i))

# ================================================================ the bag: building to the catch, then the city
bag_ch = [(BAG, [48, 55, 60, 64, 67]), (T_FIB - 0.1, [50, 57, 62, 66, 69]), (T_SPB, [52, 59, 62, 67, 71]), (T_FLY - 0.25, [43, 55, 59, 62, 66])]
for (t0, ch), (t1, _) in zip(bag_ch, bag_ch[1:] + [(T_CAT + 0.05, None)]):
    pad(t0, t1 + 0.1, ch, -15, att=0.5, rel=0.5, cutoff=1500, seed=int(t0 * 3))
    sub(t0, t1, ch[0] - 12, -17)
LOG.append((round(BAG, 2), "the idea: C, D, E minor, G, building"))
arp(BAG + 0.1, T_CAT, bag_ch, BEAT / 2, marimba, pattern=(0, 2, 1, 3, 2, 4), gain_db=-17, accent=4)
for k, t in steps(T_SPB, T_CAT - 0.2, BEAT):
    kick(t, -18)
    shaker(t + BEAT / 2, -32)
swell_rise(T_FLY - 0.25, T_CAT + 0.03, [55, 59, 62, 67], -13, seed=16)
pad(T_CAT + 0.03, MAN + 0.3, [38, 50, 57, 62, 64, 66, 69, 74], -10, att=0.1, rel=1.4, cutoff=2400, bright=0.5, air=1.0, seed=17, label="CATCHES: D major add9, the big hit")
sub(T_CAT + 0.03, MAN + 0.1, 26, -12, att=0.03)
arp(T_SHB - 0.2, MAN, [(T_SHB, [74, 78, 81, 86])], BEAT / 4, celesta, pattern=(0, 1, 2, 3), gain_db=-21)
for i, m in enumerate(MOTIF):
    celesta(T_CITY - 0.4 + i * BEAT / 2, m + 12, -15, pan=0.2)

# ================================================================ Manhattan: a swell into the reveal
pad(MAN, T_MAN - 0.05, BM7, -15, att=0.5, rel=0.4, cutoff=1300, seed=18)
swell_rise(T_BEC - 0.2, T_MAN - 0.02, [57, 61, 64, 69], -15, seed=19)
pad(T_MAN - 0.05, MYT + 0.1, AMAJ, -12, att=0.15, rel=0.6, cutoff=2200, bright=0.4, seed=20, label="'Manhattan': A major, the reveal")
sub(T_MAN - 0.05, MYT, 33, -14)
for i, m in enumerate([69, 73, 76, 81]):
    celesta(T_MAN + i * BEAT / 4, m, -15)

# ================================================================ the myth: a parody movie cue, cut on "forget"; then real space
mv_end = T_FOR + 0.05
pad(MYT, mv_end, DM, -11, att=0.2, rel=0.08, cutoff=900, detune=12, seed=21, label="the movie version: epic D minor (parody)")
sub(MYT, mv_end, 26, -11, att=0.05, rel=0.05)
for k, t in steps(MYT, mv_end - 0.05, BEAT / 2):
    kick(t, -13 if k % 4 == 0 else -17)
LOG.append((round(T_FOR, 2), "FORGET: the movie music cuts out"))
for i, (dt, m) in enumerate([(0.0, 74), (0.8, 81), (1.7, 78)]):
    celesta(T_REAL + dt, m, -18, pan=[-0.5, 0.5, 0.0][i], dur=2.6)
pad(T_REAL + 0.2, SHR + 0.3, [86, 93], -26, att=1.2, rel=0.8, cutoff=6000, detune=3, seed=22, label="'real': one high glassy tone, a lot of space")

# ================================================================ the share: home again, the motif returns
sh_ch = [(SHR, D9), (T_FR, G7), (T_LOVE, [45, 52, 57, 61, 64, 69]), (T_FAR, [50, 57, 62, 66, 69, 74])]
for (t0, ch), (t1, _) in zip(sh_ch, sh_ch[1:] + [(FILM - 0.6, None)]):
    pad(t0, t1 + 0.1, ch, -13, att=0.5, rel=1.6 if t1 >= FILM - 0.7 else 0.6, cutoff=1800, air=0.8, seed=int(t0 * 5))
    sub(t0, t1, ch[0] - 12, -15)
LOG.append((round(SHR, 2), "share: D, G, A, D; the motif returns"))
arp(SHR + 0.1, LAST + 0.6, [(t0, [c + 12 for c in ch[1:5]]) for t0, ch in sh_ch], BEAT / 2, marimba, pattern=(0, 1, 2, 3), gain_db=-17)
for i, m in enumerate(MOTIF + [74]):
    celesta(T_LOVE - 0.05 + i * BEAT / 2, m + 12, -14, pan=0.3 * np.sin(i))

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
