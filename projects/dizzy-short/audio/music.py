"""Original score for "Why Do You Get Dizzy When You Stand Up Too Fast?", synthesised in code (no samples).

98 BPM, F major. The motif is a four-note "stand up" call (C F A C, rising). It plays softly under the title, then
sags and wobbles out of tune in the head rush, while the whole score goes muffled and underwater with your hearing. The
myth gets a cheeky pizzicato run up and a comic stop on the record scratch, and the drain a falling line. Gravity is a
slow descending bass; the brain rises in bells (the crown, 2 %, 15 %) and sags again when its supply dips, going
underwater once more in your vision. The reflex builds on a ticking pulse, kicks in a groove when the heart beats
faster and resolves to F major when the pressure is back. A bouncy school-bell pluck for the teenagers, a warm marimba
for the giraffe, a calm arpeggio for the tips, a comic bounce for the friend, and a warm F chord on the last word
that rings into the end card. Nothing new starts after the last word. Writes ../assets/music_dry.wav.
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
rng = np.random.default_rng(41)
BEAT = 60 / 98
H = BEAT / 2
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
N = fx.n_samples(FILM)
STILL = cues.VO_END
bus = {k: np.zeros((N, 2)) for k in ["pad", "bell", "bass", "perc"]}


def put(name, x, at, gain_db=0.0, pan=0.0):
    if at >= STILL + 0.02:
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


def pad(notes, dur, cutoff=1400.0, a_s=0.8, r_s=1.0, det=0.08, wob=0.0, wob_rate=0.6):
    """Detuned saws through a low-pass; `cutoff` may be (start, end); `wob` (semitones) makes it seasick."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    L, R = np.zeros(n), np.zeros(n)
    bend = 2 ** (wob * np.sin(2 * np.pi * wob_rate * t) / 12) if wob else 1.0
    for mm in notes:
        fr = mtof(mm)
        for d in (-det, 0.0, det):
            p0 = rng.random()
            fL = fr * 2 ** (d / 12) * bend
            fR = fr * 2 ** ((d + 0.03) / 12) * bend
            L += signal.sawtooth(2 * np.pi * (np.cumsum(np.ones(n) * fL if np.isscalar(fL) else fL) / SR + p0))
            R += signal.sawtooth(2 * np.pi * (np.cumsum(np.ones(n) * fR if np.isscalar(fR) else fR) / SR + p0 * 0.5))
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


def bell(mm, dur=1.6, bright=1.0, sag=0.0):
    """Celesta-like; `sag` bends the pitch down by that many semitones over the note (the dizzy version)."""
    fr0, t = mtof(mm), fx.time_axis(dur)
    fr = fr0 * 2 ** (-sag * (t / dur) / 12)
    ph = np.cumsum(fr) / SR
    y = sum(amp * np.sin(2 * np.pi * k * ph) * np.exp(-t / (dec * (1 if k == 1 else 0.5)))
            for k, amp, dec in [(1, 1.0, 0.8), (2.0, 0.3 * bright, 0.4), (3.01, 0.14 * bright, 0.25), (4.17, 0.06 * bright, 0.15)] if fr0 * k < 12000)
    return fx.edge_fade(y, 2)


def pluck(mm, dur=0.5, decay_s=0.18):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = sum((0.6 ** (k - 1)) / k * np.sin(2 * np.pi * fr * k * t) * np.exp(-t / (decay_s / k ** 0.7)) for k in range(1, 6))
    return fx.edge_fade(y, 1)


def marimba(mm, dur=0.5):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = np.sin(2 * np.pi * fr * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * fr * 3.93 * t) * np.exp(-t / 0.03)
    return fx.edge_fade(y, 1)


def brass(notes, dur, gain=1.0, cutoff=(700, 3200)):
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    y = np.zeros(n)
    for mm in notes:
        for d in (-0.06, 0.06):
            y += signal.sawtooth(2 * np.pi * mtof(mm) * 2 ** (d / 12) * t + rng.random() * 6)
    lo, hi = fx.lowpass(y, cutoff[0], 2), fx.lowpass(y, cutoff[1], 2)
    k = np.exp(-t / 0.18)
    return (lo * (1 - k) + hi * k) * env_ar(n, 0.02, min(0.5, dur * 0.6)) / (2 * len(notes)) * gain


def bass(mm, dur=1.0, decay_s=0.6):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = np.tanh(1.4 * (np.sin(2 * np.pi * fr * t) + 0.25 * np.sin(4 * np.pi * fr * t)))
    return y * np.exp(-t / decay_s) * env_ar(len(t), 0.01, 0.08)


def sub(mm, dur, a_s=1.0, r_s=1.0):
    t = fx.time_axis(dur)
    return np.sin(2 * np.pi * mtof(mm) * t) * env_ar(len(t), a_s, r_s)


def glide(m0, m1, dur):
    t = fx.time_axis(dur)
    fr = mtof(m0) * (2 ** ((m1 - m0) / 12)) ** ((t / dur) ** 1.3)
    y = sum(signal.sawtooth(2 * np.pi * np.cumsum(fr * 2 ** (d / 12)) / SR) for d in (-0.1, 0, 0.1)) / 3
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


def hat(seed=0):
    return fx.normalise(fx.highpass(fx.noise(0.05, seed), 7000) * fx.decay(fx.n_samples(0.05), 0.01), 0.5)


def chords(seq, cutoff=1300, gain=-8, bass_gain=-11, sub_gain=None, a_s=0.5, r_s=0.9, wob=0.0):
    for k, (t0, t1, notes, root) in enumerate(seq):
        c = cutoff[k] if isinstance(cutoff, list) else cutoff
        wb = wob[k] if isinstance(wob, list) else wob
        put("pad", pad(notes, t1 - t0 + 0.8, c, a_s=a_s, r_s=r_s, wob=wb), t0, gain)
        if root is not None:
            put("bass", bass(root, t1 - t0 + 0.3, 0.9), t0, bass_gain)
            if sub_gain is not None:
                put("bass", sub(root - 12 if root > 40 else root, t1 - t0 + 0.6, 0.3, 0.6), t0, sub_gain)


def motif(t0, step, notes, gain=-13, voice=bell, pan=0.3, **kw):
    for i, mm in enumerate(notes):
        put("bell", voice(mm, **kw), t0 + i * step, gain - (1.5 if i % 2 else 0), pan * (1 if i % 2 else -1))


Fmaj9 = [53, 57, 60, 64, 67]; Fadd9 = [53, 60, 65, 67, 69]; Dm9 = [50, 53, 57, 60, 64]; Bbmaj7 = [46, 50, 53, 57]; Bbmaj9 = [46, 50, 53, 57, 60]
Gm9 = [43, 50, 53, 57, 58]; C69 = [48, 55, 60, 62, 64]; Csus = [48, 53, 55, 60, 62]; Am9 = [45, 52, 55, 59, 60]; Am7 = [45, 52, 55, 60]
UP = [72, 77, 81, 84]                                                    # the "stand up" call

# ===================================================================== hook
HK = cues.hook_times()
chords([(0.0, HK["tStand"] + 0.1, Fmaj9, 41)], cutoff=[(600, 1400)], gain=-11, bass_gain=-16, a_s=1.2)
motif(0.55, 0.3, UP, gain=-19, bright=0.5)                               # under the title
put("pad", glide(60, 72, 0.6), HK["tStand"] + 0.05, -15)                 # springing up
dzA, dzB = HK["dz0"], HK["dz4"]
chords([(dzA - 0.2, HK["tTwist"] + 0.2, Dm9, 38)], cutoff=[(1200, 500)], gain=-11, bass_gain=-15, wob=0.45)   # the head rush: seasick
for i, mm in enumerate(UP):                                                # the call sags out of tune
    put("bell", bell(mm, 1.4, 0.4, sag=1.5), dzA + 0.1 + i * 0.32, -17, -0.3 + 0.2 * i)
tR, tO, tD = HK["tRushed"], HK["tOpp"], HK["tDrain"]
chords([(HK["tTwist"] + 0.1, tO - 0.05, C69, 48)], cutoff=1500, gain=-11, bass_gain=-14)
t, k = HK["tTwist"] + 0.3, 0
while t < tR:                                                              # a light pulse under "people say"
    put("bell", pluck(72 + [0, 4, 7, 4][k % 4], 0.3, 0.1), t, -19, 0.3 if k % 2 else -0.3); t += H; k += 1
for i in range(8):                                                         # the myth: a cheeky run up
    put("bell", pluck(72 + [0, 2, 4, 5, 7, 9, 11, 12][i], 0.25, 0.08), tR + 0.1 + i * 0.09, -15, -0.5 + i * 0.14)
# ... and a comic stop on the scratch: nothing between tO and tD except the stamp's low hit
put("bass", bass(29, 0.6, 0.3), tO + 0.16, -10)
chords([(tD - 0.05, end("hook"), Bbmaj7, 46)], cutoff=[(1400, 700)], gain=-11, bass_gain=-13)
for i, mm in enumerate([84, 81, 77, 74, 72, 69, 65, 62]):                  # the blood draining: a falling line
    put("bell", pluck(mm, 0.4, 0.14), tD + 0.1 + i * 0.13, -16, 0.4 - i * 0.1)

# ===================================================================== gravity
G = cues.gravity_times()
G0, G1 = s("gravity"), end("gravity")
chords([(G0, G["tGrav"] - 0.1, Fmaj9, 41), (G["tGrav"] - 0.1, G["tLess"] - 0.1, Dm9, 38), (G["tLess"] - 0.1, G["tPress"] - 0.1, Gm9, 43), (G["tPress"] - 0.1, G1, Am7, 45)],
       cutoff=[1400, (1300, 700), 900, (900, 500)], gain=-10, bass_gain=-12, sub_gain=-16)
put("pad", glide(64, 52, 1.0), G["tUp"] + 0.1, -15)                       # tipping up
t, k = G["tGrav"], 0
while t < G["tLess"] - 0.1:                                               # a slow sinking bass walk
    put("bass", bass([50, 48, 46, 45][k % 4], BEAT * 0.9, 0.35), t, -13); t += BEAT; k += 1
put("pad", glide(57, 45, 1.4), G["tDown"], -15)                           # down into the legs
t, k = G["tLess"], 0
while t < G["tPress"] - 0.1:                                              # a sleepy music-box figure
    put("bell", bell(76 + [0, -3, -5, -3][k % 4], 0.9, 0.4), t, -19, 0.3 if k % 2 else -0.3); t += BEAT; k += 1
put("bass", bass(33, 1.2, 0.8), G["tDrops"] + 0.05, -9)                     # the drop
for i, mm in enumerate([69, 68, 67, 66]):
    put("bell", pluck(mm, 0.5, 0.2), G["tDrops"] + 0.1 + i * 0.12, -16, -0.4)

# ===================================================================== brain
B = cues.brain_times()
B0, B1 = s("brain"), end("brain")
chords([(B0, B["tTwo"] - 0.1, Fmaj9, 41), (B["tTwo"] - 0.1, B["tFif"] - 0.1, C69, 48), (B["tFif"] - 0.1, B["tSup"] - 0.1, Bbmaj9, 46), (B["tSup"] - 0.1, B["tDims"], Gm9, 43)],
       cutoff=[(1200, 2200), 1600, 1800, (1400, 600)], gain=-10, bass_gain=-12, sub_gain=-16)
for i, mm in enumerate([72, 76, 79, 84, 88]):                              # the climb to the top
    put("bell", bell(mm, 1.2, 0.8), B["tBr"] + 0.1 + i * 0.22, -16, -0.4 + i * 0.2)
for i, mm in enumerate([84, 88, 91]):                                      # the crown
    put("bell", bell(mm, 1.6), B["tTop"] + i * 0.06, -15, -0.3 + 0.3 * i)
t, k = B["tTwo"], 0
while t < B["tSup"] - 0.1:                                                # 2 %, 15 %: a counting pluck
    put("bell", pluck(77 + [0, 4, 7, 12][k % 4] + (2 if t > B["tFif"] else 0), 0.3, 0.09), t, -18, 0.35 if k % 2 else -0.35); t += H; k += 1
for i, mm in enumerate(UP):                                                # supply dips: the call sags again
    put("bell", bell(mm, 1.2, 0.4, sag=2.0), B["tDips"] + i * 0.18, -16, 0.3 - 0.2 * i)
chords([(B["tDims"] - 0.05, B1, Dm9, 38)], cutoff=[(800, 450)], gain=-11, bass_gain=-15, wob=0.6)   # what you see: seasick

# ===================================================================== reflex
X = cues.reflex_times()
X0, X1 = s("reflex"), end("reflex")
chords([(X0, X["tNot"], Dm9, 38), (X["tNot"], X["tFast"] - 0.2, Csus, 48), (X["tFast"] - 0.2, X["tSq"] - 0.1, C69, 48), (X["tSq"] - 0.1, X["tWith"], Fmaj9, 41),
        (X["tWith"], X["tBack"], Dm9, 38), (X["tBack"], X["tHR"], Fmaj9, 41), (X["tHR"], X1, Bbmaj9, 46)],
       cutoff=[(600, 1000), 1100, 1600, (1600, 2600), 1300, (1800, 2800), 2000], gain=-10, bass_gain=-12, sub_gain=-16)
t = X["tSen"]
while t < X["tFast"] - 0.2:                                               # a ticking pulse: the sensors listening
    put("perc", hat(int(t * 100)), t, -24); t += H / 2
beats = cues.phase_table([[X0, 74 / 60], [X["tFast"] - 0.2, 74 / 60], [X["tFast"] + 0.5, 108 / 60], [X["tBack"], 108 / 60], [X["tBack"] + 1.2, 84 / 60], [FILM, 84 / 60]], FILM + 1)
for k, tb in enumerate(cues.crossings(beats, X["tFast"] - 0.2, X["tWith"], 0.1)):   # the groove follows the heart
    put("perc", kick(300 + k), tb, -15)
    if k % 2: put("perc", clap(400 + k), tb, -21)
    put("bass", bass(41 if tb < X["tSq"] else 46, 0.3, 0.12), tb, -14)
for i, mm in enumerate([72, 77, 81, 84, 89]):                              # the squeeze: the call, steady and bright
    put("bell", bell(mm, 1.4), X["tSq"] + i * 0.1, -14, -0.4 + i * 0.2)
put("pad", brass([65, 69, 72, 77], 1.2, 0.9), X["tBack"] - 0.02, -13)       # the pressure is back
for i, mm in enumerate([84, 89, 93]):
    put("bell", bell(mm, 1.8), X["tBack"] + i * 0.07, -15, -0.3 + 0.3 * i)
t, k = X["tHR"], 0
while t < X1 - 0.3:                                                       # a playful "catching up" figure
    put("bell", pluck([77, 81, 84, 81, 79, 77][k % 6], 0.3, 0.09), t, -18, 0.3 if k % 2 else -0.3); t += H; k += 1

# ===================================================================== teens
N_ = cues.teens_times()
T0n, T1n = s("teens"), end("teens")
chords([(T0n, N_["tGrow"] - 0.1, C69, 48), (N_["tGrow"] - 0.1, T1n, Fmaj9, 41)], cutoff=[1800, (1800, 3000)], gain=-11, bass_gain=-13)
t, k = T0n + 0.2, 0
while t < T1n - 0.2:                                                      # a bouncy school pluck
    put("bell", marimba([72, 76, 79, 76, 81, 79, 76, 74][k % 8], 0.4), t, -16, 0.3 if k % 2 else -0.3)
    if k % 2 == 0: put("bass", bass([48, 48, 53, 52][(k // 2) % 4], H * 1.6, 0.18), t, -14)
    t += H; k += 1
put("pad", glide(60, 79, 0.6), N_["tGrow"], -14)                           # the growth spurt

# ===================================================================== giraffe
F = cues.giraffe_times()
F0, F1 = s("giraffe"), end("giraffe")
chords([(F0, F["tBP"] - 0.1, Fmaj9, 41), (F["tBP"] - 0.1, F["tTight"] - 0.1, Bbmaj9, 46), (F["tTight"] - 0.1, F1, C69, 48)], cutoff=[(1200, 2000), 1700, 1900], gain=-10, bass_gain=-12, sub_gain=-16)
t, k = F0 + 0.3, 0
while t < F1 - 0.2:                                                       # a warm savanna marimba
    put("bell", marimba([65, 69, 72, 69, 74, 72, 69, 67][k % 8], 0.55), t, -16, 0.35 if k % 2 else -0.35)
    if k % 2 == 0: put("bass", bass([41, 41, 46, 48][(k // 2) % 4], H * 1.7, 0.25), t, -13)
    t += H; k += 1
put("pad", glide(53, 77, 0.7), F["tG"] + 0.05, -14)                        # the head swings up
for i, mm in enumerate([72, 76, 79, 84]):                                  # up the neck
    put("bell", bell(mm, 1.0, 0.7), F["tTwo"] + i * 0.25, -16, -0.3 + 0.2 * i)
put("pad", brass([65, 69, 72], 0.7, 0.8), F["tDouble"] - 0.05, -14)         # double
for i, mm in enumerate([79, 84, 88, 91]):                                  # the socks pop on
    put("bell", pluck(mm, 0.3, 0.08), F["tSocks"] + 0.08 + i * 0.07, -16, -0.5 + i * 0.33)

# ===================================================================== tips
P = cues.tips_times()
P0, P1 = s("tips"), end("tips")
chords([(P0, P["tPump"] - 0.1, Fadd9, 41), (P["tPump"] - 0.1, P["tIf"] - 0.1, Bbmaj7, 46), (P["tIf"] - 0.1, P1, C69, 48)], cutoff=[1300, 1400, (1400, 2200)], gain=-10, bass_gain=-13, a_s=0.7)
t, k = P0 + 0.2, 0
while t < P1 - 0.2:                                                       # a calm, slow arpeggio
    put("bell", bell([65, 69, 72, 77, 72, 69][k % 6] + 12, 0.9, 0.6), t, -18, 0.3 if k % 2 else -0.3); t += H; k += 1

# ===================================================================== ending
Q = cues.ending_times()
Q0 = s("ending")
chords([(Q0, Q["tSees"], Fmaj9, 41), (Q["tSees"], Q["tOff"] + 0.4, Dm9, 38)], cutoff=[1600, (1600, 900)], gain=-10, bass_gain=-13, wob=[0, 0.3])
t, k = Q0 + 0.2, 0
while t < STILL - 0.25:                                                   # a comic bounce
    put("bell", pluck([77, 81, 84, 81][k % 4] if t < Q["tStars"] else [77, 76, 74, 72][k % 4], 0.3, 0.08), t, -18, 0.4 if k % 2 else -0.4)
    put("bass", bass([41, 36][k % 2], H * 0.9, 0.12), t, -14); t += H; k += 1
for i, mm in enumerate(UP):                                                # the call, sagging, as the friend wobbles
    put("bell", bell(mm, 1.0, 0.4, sag=1.8), Q["tStars"] + 0.1 + i * 0.2, -17, -0.3 + 0.2 * i)
put("pad", pad(Fadd9, FILM - STILL + 1.0, (2400, 1200), a_s=0.04, r_s=2.0), STILL - 0.05, -7)   # the last word: home
put("bass", bass(41, FILM - STILL + 0.5, 2.5), STILL - 0.05, -10)
put("bass", sub(41, FILM - STILL + 0.5, 0.05, 2.0), STILL - 0.05, -13)
for i, mm in enumerate([72, 77, 81, 84]):
    put("bell", bell(mm, 3.0, 0.8), STILL - 0.05 + i * 0.06, -14, -0.4 + i * 0.27)


def stereo_reverb(x, tail, mix, seed):
    return np.stack([fx.reverb(x[:, ch], tail=tail, mix=mix, seed=seed + ch, damp=5000)[: len(x)] for ch in range(2)], 1)


music = stereo_reverb(bus["pad"], 3.0, 0.4, 900) + stereo_reverb(bus["bell"], 2.2, 0.36, 910) * 0.9 + bus["bass"] * 0.8 + stereo_reverb(bus["perc"], 1.0, 0.18, 920) * 0.8
music = fx.highpass(music.T, 28, 2).T
# the head rush and the dimmed vision: the whole score goes underwater (low-passed and quieter)
tt = np.arange(N) / SR
uw = np.interp(tt, [0, HK["dz0"], HK["dz1"], HK["dz2"], HK["dz3"], HK["dz4"], B["tDims"], B["tDims"] + 0.4, end("brain") - 0.05, end("brain") + 0.2, FILM],
               [0, 0, 1, 1, 0.15, 0, 0, 0.85, 0.85, 0, 0])
low = np.stack([fx.lowpass(music[:, c], 380, 2) for c in range(2)], 1)
music = music * (1 - uw)[:, None] + low * (0.75 * uw)[:, None]
fade = np.ones(N)
fade[-int(1.0 * SR):] = np.linspace(1, 0, int(1.0 * SR)) ** 2
music = fx.normalise(music * fade[:, None], 0.9)
wavfile.write(HERE.parent / "assets" / "music_dry.wav", SR, (music * 32767).astype(np.int16))
print("wrote music_dry.wav", round(N / SR, 2), "s")
