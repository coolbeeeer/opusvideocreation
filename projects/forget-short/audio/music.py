"""Original score for "Why Do You Forget What You Were About to Say?", synthesised in code (no samples).

104 BPM, C major. The motif is the "thought": a rising call, C E G ... and a top C to finish it. The joke runs through the
film: whenever a thought is lost, the call stops after three notes and its last note never comes. It plays like that
under the title (the question itself), when the thought slips away, when it is left behind in the old room, and once
more when the friend forgets why; it finally completes, bright and full, when the thought comes back ("That can bring it
back"). Around it: a light pizzicato storytelling groove for the living room that stops dead at "it's gone" (only the
cricket is left), a bouncing line on the ball's bounces, a juggling marimba that gains a voice with every thought, a
music-box library, a stuttering groove and a comic "wah-wah" for the stop system, a savanna marimba that cuts out at the
rustle, a walking pizzicato that changes key as you step into the kitchen, a "cat-cat-cat" ostinato for repeating one
word, and a warm, open chord on the last word that rings into the end card. Nothing new starts after the last word.
Writes ../assets/music_dry.wav.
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
rng = np.random.default_rng(57)
BEAT = 60 / 104
H = BEAT / 2
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
N = fx.n_samples(FILM)
STILL = cues.VO_END
HK, U = cues.hook_times(), cues.surprise_times()
# where the story stops dead, the whole score stops with it (a record stop): every note, and its reverb, that started
# before a gate is cut there for good; the music after the gate is a fresh start. So each stretch between gates gets
# its own buses (and its own reverb), and its envelope closes at the next gate.
GATES = [(HK["tGone"] + 0.02, HK["tWorry"] - 0.12),            # "it's gone": only the cricket is left
         (U["tFreeze"] + 0.02, U["tIris"] + 0.22)]             # the freeze frame
NSEG = len(GATES) + 1
segs = [{k: np.zeros((N, 2)) for k in ["pad", "bell", "bass", "perc"]} for _ in range(NSEG)]


def put(name, x, at, gain_db=0.0, pan=0.0):
    if at >= STILL + 0.02:
        return
    bus = segs[sum(1 for g0, _ in GATES if g0 <= at)]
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


def pad(notes, dur, cutoff=1400.0, a_s=0.8, r_s=1.0, det=0.08, trem=0.0):
    """Detuned saws through a low-pass; `cutoff` may be (start, end); `trem` (Hz) adds a tense tremolo."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    L, R = np.zeros(n), np.zeros(n)
    for mm in notes:
        fr = mtof(mm)
        for d in (-det, 0.0, det):
            p0 = rng.random()
            L += signal.sawtooth(2 * np.pi * (fr * 2 ** (d / 12) * t + p0))
            R += signal.sawtooth(2 * np.pi * (fr * 2 ** ((d + 0.03) / 12) * t + p0 * 0.5))
    e = env_ar(n, a_s, r_s) / (3 * len(notes))
    if trem:
        e = e * (0.55 + 0.45 * np.sin(2 * np.pi * trem * t))
    if isinstance(cutoff, tuple):
        cs, u = np.geomspace(cutoff[0], cutoff[1], 5), np.linspace(0, 4, n)
        out = np.zeros((n, 2))
        for k in range(5):
            wk = np.clip(1 - np.abs(u - k), 0, 1)
            if wk.any():
                out += np.stack([fx.lowpass(L, cs[k], 2), fx.lowpass(R, cs[k], 2)], 1) * wk[:, None]
        return out * e[:, None]
    return np.stack([fx.lowpass(L, cutoff, 2) * e, fx.lowpass(R, cutoff, 2) * e], 1)


def bell(mm, dur=1.6, bright=1.0):
    """Celesta-like."""
    fr0, t = mtof(mm), fx.time_axis(dur)
    y = sum(amp * np.sin(2 * np.pi * fr0 * k * t) * np.exp(-t / (dec * (1 if k == 1 else 0.5)))
            for k, amp, dec in [(1, 1.0, 0.8), (2.0, 0.3 * bright, 0.4), (3.01, 0.14 * bright, 0.25), (4.17, 0.06 * bright, 0.15)] if fr0 * k < 12000)
    return fx.edge_fade(y, 2)


def pluck(mm, dur=0.5, decay_s=0.18):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = sum((0.6 ** (k - 1)) / k * np.sin(2 * np.pi * fr * k * t) * np.exp(-t / (decay_s / k ** 0.7)) for k in range(1, 6))
    return fx.edge_fade(y, 1)


def harp(mm, dur=1.2):
    return pluck(mm, dur, 0.45)


def marimba(mm, dur=0.5):
    fr, t = mtof(mm), fx.time_axis(dur)
    y = np.sin(2 * np.pi * fr * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * fr * 3.93 * t) * np.exp(-t / 0.03)
    return fx.edge_fade(y, 1)


def brass(notes, dur, gain=1.0, cutoff=(700, 3200), bend=0.0):
    """Saw brass; `bend` (semitones) slides the pitch over the note (the comic "wah")."""
    n, t = fx.n_samples(dur), fx.time_axis(dur)
    y = np.zeros(n)
    for mm in notes:
        for d in (-0.06, 0.06):
            fr = mtof(mm) * 2 ** ((d + bend * (t / dur) ** 1.4) / 12)
            y += signal.sawtooth(2 * np.pi * np.cumsum(fr) / SR + rng.random() * 6)
    lo, hi = fx.lowpass(y, cutoff[0], 2), fx.lowpass(y, cutoff[1], 2)
    k = np.exp(-t / 0.18)
    return (lo * (1 - k) + hi * k) * env_ar(n, 0.02, min(0.5, dur * 0.6)) / (2 * len(notes)) * gain


def whistle(mm, dur=0.4):
    """Someone whistling a happy tune: a sine with a little vibrato and breath."""
    t = fx.time_axis(dur)
    fr = mtof(mm) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.15))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.05 * fx.bandpass(fx.noise(dur, int(mm * 7)), 1500, 5000)
    return y * env_ar(len(t), 0.03, 0.1)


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


def hat(seed=0):
    return fx.normalise(fx.highpass(fx.noise(0.05, seed), 7000) * fx.decay(fx.n_samples(0.05), 0.01), 0.5)


def shaker(seed=0):
    return fx.normalise(fx.bandpass(fx.noise(0.08, seed), 3500, 9000) * fx.swell(fx.n_samples(0.08), 0.4, 1.0), 0.4)


def hand_drum(f=120.0, seed=0):
    return fx.thump(f, 0.3, drop=1.25, tau=0.06, click=0.1, seed=seed)


def chords(seq, cutoff=1300, gain=-8, bass_gain=-11, sub_gain=None, a_s=0.5, r_s=0.9, trem=0.0):
    for k, (t0, t1, notes, root) in enumerate(seq):
        c = cutoff[k] if isinstance(cutoff, list) else cutoff
        tm = trem[k] if isinstance(trem, list) else trem
        put("pad", pad(notes, t1 - t0 + 0.8, c, a_s=a_s, r_s=r_s, trem=tm), t0, gain)
        if root is not None:
            put("bass", bass(root, t1 - t0 + 0.3, 0.9), t0, bass_gain)
            if sub_gain is not None:
                put("bass", sub(root - 12 if root > 40 else root, t1 - t0 + 0.6, 0.3, 0.6), t0, sub_gain)


def call(t0, step=0.3, full=False, gain=-14, voice=bell, root=72, pan=0.3, **kw):
    """The thought: C E G (and the top C only when `full`)."""
    notes = [root, root + 4, root + 7] + ([root + 12] if full else [])
    for i, mm in enumerate(notes):
        put("bell", voice(mm, **kw), t0 + i * step, gain - (1.0 if i % 2 else 0) + (2.0 if (full and i == 3) else 0), pan * (1 if i % 2 else -1))


def groove(t0, t1, roots, pattern, gain=-17, bass_gain=-14, voice=pluck, swing=0.0):
    """A light pizzicato storytelling figure: one pluck per half beat, bass on the beat."""
    t, k = t0, 0
    while t < t1 - 0.05:
        put("bell", voice(pattern[k % len(pattern)], 0.32, 0.09), t + (swing * H if k % 2 else 0), gain, 0.3 if k % 2 else -0.3)
        if k % 2 == 0:
            put("bass", bass(roots[(k // 2) % len(roots)], H * 1.7, 0.2), t, bass_gain)
        t += H
        k += 1


Cmaj9 = [48, 52, 55, 59, 62]; C69 = [48, 55, 60, 62, 64]; Fmaj9 = [41, 48, 52, 55, 57]; Fadd9 = [53, 57, 60, 65, 67]
Am9 = [45, 52, 55, 59, 60]; Dm9 = [50, 53, 57, 60, 64]; G69 = [43, 50, 55, 57, 59]; Gsus = [43, 50, 55, 60, 62]
Em7 = [40, 47, 50, 55, 59]; Dmaj9 = [50, 54, 57, 61, 64]; Bm7 = [47, 54, 57, 62]; Asus = [45, 52, 57, 59, 62]

# ===================================================================== hook
chords([(0.0, HK["tHalf"], Cmaj9, 36)], cutoff=[(700, 1500)], gain=-12, bass_gain=-17, a_s=1.0)
call(0.55, 0.32, full=False, gain=-17, bright=0.6)                        # under the title: the question, unfinished
groove(2.9, HK["tGone"], [36, 36, 41, 43], [72, 76, 79, 76, 74, 77, 79, 77], gain=-18, bass_gain=-15)
chords([(HK["tHalf"], HK["tGone"] + 0.2, C69, 48)], cutoff=1500, gain=-12, bass_gain=-16)
chords([(HK["tWorry"] - 0.1, HK["tDrop"], Fmaj9, 41)], cutoff=[(800, 1600)], gain=-12, bass_gain=-16, a_s=0.6)   # "don't worry"
for i, mm in enumerate([79, 76, 72, 67]):                                 # the ball bounces down the scale (bounces before the cut)
    if HK["hits"][i] < end("hook") - 0.1:
        put("bell", pluck(mm, 0.5, 0.16), HK["hits"][i], -15 - 3 * i, -0.3)
chords([(HK["tDrop"], end("hook"), Am9, 45)], cutoff=[(1400, 800)], gain=-13, bass_gain=-16)

# ===================================================================== juggle
J = cues.juggle_times()
J0, J1 = s("juggle"), end("juggle")
chords([(J0, J["tHolds"], Am9, 45), (J["tHolds"], J["tJug"], Fmaj9, 41), (J["tJug"], J["t5"], C69, 48), (J["t5"], J1, G69, 43)],
       cutoff=[(600, 1400), 1600, 1800, 1500], gain=-11, bass_gain=-13, sub_gain=-17)
for i, mm in enumerate([60, 64, 67, 72, 76]):                             # the thought floats up to the front
    put("bell", bell(mm, 1.0, 0.7), J["joins"][0] - 1.2 + i * 0.22, -17, -0.4 + 0.2 * i)
t, k = J["joins"][0], 0
lanes = [[76, 79], [72, 74], [81, 84], [67, 69]]                          # one marimba voice per thought in the air (C pentatonic)
slots = [{0}, {2}, {1, 3}, {0, 2}]                                        # where each voice plays in a bar of four half-beats
while t < J1 - 0.15:
    live = sum(1 for tj in J["joins"] if tj <= t + 1e-6)
    for v in range(live):
        if k % 4 in slots[v]:
            put("bell", marimba(lanes[v][(k // 4 + v) % 2], 0.4), t + v * 0.015, -19 + 0.8 * live, [-0.4, 0.4, -0.2, 0.2][v])
    if k % 2 == 0:
        put("perc", hat(500 + k), t, -27 + 2 * (live >= 4))
    t += H
    k += 1
put("pad", brass([58, 62], 0.75, 0.9, bend=-2.5), J["t5"] + 0.05, -14)    # the bonk: a comic wah
put("pad", brass([57, 61], 0.6, 0.8, bend=-3.5), J["t5"] + 0.4, -15)

# ===================================================================== neurons
NN = cues.neurons_times()
N0, N1 = s("neurons"), end("neurons")
chords([(N0, NN["tAnd"] + 0.3, G69, 43), (NN["tAnd"] + 0.3, NN["tWhip"], Fmaj9, 41), (NN["tWhip"], NN["tWhen"], Am9, 45), (NN["tWhen"], N1, Dm9, 38)],
       cutoff=[1400, (1200, 2000), 1600, (1400, 500)], gain=-11, bass_gain=-13, sub_gain=-17)
t, k = NN["tAnd"] + 0.4, 0
while t < NN["tWhip"] - 0.1:                                               # the library: a calm music box
    put("bell", bell([77, 81, 84, 88, 84, 81][k % 6], 0.9, 0.5), t, -19, 0.3 if k % 2 else -0.3)
    t += H
    k += 1
put("pad", glide(48, 72, 0.5), NN["tWhip"] - 0.05, -15)                    # whip back and dive in
put("pad", glide(55, 79, 0.5), NN["tIris"], -16)
for k, (th, cell, rate) in enumerate(NN["hops"]):                         # a pulse under each hop of the spark
    put("bass", bass([45, 45, 48, 50, 48, 45][cell], 0.5, 0.25), th, -15)
call(NN["tSlips"] + 0.05, 0.42, full=False, gain=-15, bright=0.5)          # it slips away: the call, unfinished, slower
put("pad", glide(64, 52, 1.6), NN["tSlips"] + 0.2, -17)

# ===================================================================== surprise
U0, U1 = s("surprise"), end("surprise")
chords([(U0, U["tFreeze"], C69, 48)], cutoff=1600, gain=-12, bass_gain=-15)
groove(U0 + 0.3, U["tBuzz"], [36, 36, 41, 43], [72, 76, 79, 76, 74, 77, 79, 77], gain=-18, bass_gain=-15)
for k, tt in enumerate([U["tBuzz"], U["tBark"], U["tSneeze"]]):           # each surprise: a stab, then the groove stumbles on
    put("pad", brass([[60, 64, 67], [62, 65, 69], [64, 67, 71]][k], 0.28, 1.0), tt, -12)
    groove(tt + 0.3, [U["tBark"], U["tSneeze"], U["tFreeze"]][k] - 0.02, [36, 41, 43], [72, 79, 76, 74][k:] + [72, 79, 76, 74][:k], gain=-19, bass_gain=-16)
chords([(U["tIris"] + 0.2, U["tSwitch"], Am9, 45), (U["tSwitch"], U["tOn"], Em7, 40), (U["tOn"], U["tHarder"], Dm9, 38), (U["tHarder"], U1, Am9, 45)],
       cutoff=[(500, 1100), 1000, (1600, 900), (1200, 600)], gain=-11, bass_gain=-13, sub_gain=-16, trem=[0, 6.0, 0, 0])
t = U["tSur"]
while t < U["tOn"] - 0.05:                                                # a tense ticking pulse as the sound races inward
    put("perc", hat(int(t * 100)), t, -24)
    t += H / 2
for k, tt in enumerate(cues.periodic(U["tOn"], U["tHarder"] - 0.1, BEAT, U["tOn"])):   # the alarm: low hits on the beat
    put("perc", kick(600 + k), tt, -16)
    put("bass", bass(38 if k % 2 == 0 else 36, BEAT * 0.9, 0.3), tt, -14)
put("pad", brass([50, 57, 62, 65], 0.9, 1.1), U["tOn"] + 0.05, -11)         # the big red button
for i, mm in enumerate([88, 91, 95]):                                       # "halts your movements": a frozen shimmer
    put("bell", bell(mm, 2.0, 0.4), U["tSame"] + i * 0.05, -19, -0.3 + 0.3 * i)
for i, (mm, bd) in enumerate([(55, -1.0), (54, -1.0), (53, -3.0)]):       # "...the more people forgot": wah, wah, wahhh
    put("pad", brass([mm, mm + 4], [0.4, 0.4, 0.9][i], 1.0, bend=bd), U["tMore"] + i * 0.36, -13)

# ===================================================================== savanna
V = cues.savanna_times()
V0, V1 = s("savanna"), end("savanna")
chords([(V0, V["tRust"], Fmaj9, 41), (V["tRust"], V["tLook"], Dm9, 38), (V["tLook"], V1, Am9, 45)], cutoff=[(1200, 2000), 900, (900, 600)], gain=-11, bass_gain=-13, trem=[0, 9.0, 9.0])
t, k = V0 + 0.3, 0
while t < V["tRust"] - 0.05:                                              # a warm savanna marimba and a hand drum
    put("bell", marimba([65, 69, 72, 69, 74, 72, 69, 67][k % 8], 0.55), t, -17, 0.35 if k % 2 else -0.35)
    if k % 2 == 0:
        put("perc", hand_drum([120, 95][(k // 2) % 2], 700 + k), t, -18)
    t += H
    k += 1
for i, (mm, d) in enumerate([(79, 0.3), (81, 0.3), (84, 0.6), (81, 0.3), (79, 0.3), (77, 0.6), (79, 0.9)]):   # she whistles about dinner
    tt = V0 + 0.9 + sum(x for _, x in [(79, 0.3), (81, 0.3), (84, 0.6), (81, 0.3), (79, 0.3), (77, 0.6), (79, 0.9)][:i])
    if tt + d < V["tRust"] + 0.05:
        put("bell", whistle(mm, d * 0.95), tt, -19, -0.2)
put("pad", brass([33, 40], 1.2, 1.2, cutoff=(300, 1200)), V["tLion"] - 0.05, -10)    # the lion: a low brass blast
put("pad", brass([32, 39], 0.9, 1.1, cutoff=(300, 1100)), V["tLion"] + 0.45, -12)

# ===================================================================== doorway
D = cues.doorway_times()
D0, D1 = s("doorway"), end("doorway")
chords([(D0, D["tCross"], C69, 48), (D["tCross"], D["tLeave"], Dmaj9, 50), (D["tLeave"], D1, Asus, 45)], cutoff=[1500, 1700, (1500, 900)], gain=-12, bass_gain=-14, sub_gain=-18)
for k, (ts, foot, surf) in enumerate(D["steps"]):                          # a walking pizzicato, one note per step
    root = 36 if ts < D["tCross"] else 38
    put("bass", bass(root + [0, 7][foot], 0.6, 0.22), ts, -14)
    put("bell", pluck((72 if ts < D["tCross"] else 74) + [0, 4, 7, 4][k % 4], 0.35, 0.1), ts + H, -19, 0.3 if k % 2 else -0.3)
t = D0 + 0.4
while t < D1 - 0.2:
    put("perc", shaker(int(t * 100)), t, -27)
    t += H
for i, mm in enumerate([84, 79, 76, 72]):                                  # "cuts life into scenes": a little click-clack figure
    put("bell", pluck(mm, 0.25, 0.06), D["tCuts"] + 0.1 + i * 0.16, -18, -0.4 + 0.25 * i)
for i, mm in enumerate([74, 78, 81, 86]):                                  # the new room: a brighter key
    put("bell", bell(mm, 1.2, 0.7), D["tCross"] + 0.05 + i * 0.09, -17, -0.3 + 0.2 * i)
call(D["tLeave"] + 0.25, 0.32, full=False, gain=-16, bright=0.5)           # the thought, left behind, in the old key

# ===================================================================== tips
P = cues.tips_times()
P0, P1 = s("tips"), end("tips")
chords([(P0, P["tTurn"], Fmaj9, 41), (P["tTurn"], P["tCut"], C69, 48), (P["tCut"], P["tPict"], Fmaj9, 41), (P["tPict"], P["tBack"] - 0.05, Dm9, 38), (P["tBack"] - 0.05, P1, Cmaj9, 36)],
       cutoff=[1300, 1700, 1500, (900, 1300), (1800, 2800)], gain=-11, bass_gain=-13, sub_gain=-17)
t, k = P["tKey"], 0
while t < P["tCut"] - 0.1:                                                # repeat one key word: cat, cat, cat
    put("bell", bell(88, 0.5, 0.6), t, -18 + (1.5 if k % 3 == 0 else 0), [-0.3, 0, 0.3][k % 3])
    t += H
    k += 1
for i, mm in enumerate([72, 76, 79, 84]):                                  # your turn: go
    put("bell", bell(mm, 1.2), P["tTurn"] + i * 0.07, -16, -0.3 + 0.2 * i)
groove(P["tCut"], P["tGone"], [41, 43], [77, 81, 84, 81], gain=-19, bass_gain=-16)
for i, mm in enumerate([60, 64, 67, 71, 72, 76, 79, 83, 84, 88]):          # picture where you were: a harp up into the memory
    put("bell", harp(mm, 1.0), P["tPict"] - 0.05 + i * 0.045, -19, -0.5 + 0.1 * i)
t, k = P["tPict"] + 0.5, 0
while t < P["tThat"]:                                                      # the memory, in a music box
    put("bell", bell([74, 77, 81, 84, 81, 77][k % 6], 0.8, 0.4), t, -20, 0.3 if k % 2 else -0.3)
    t += H
    k += 1
call(P["tBack"] - 0.46, 0.15, full=True, gain=-12, bright=1.0)             # it's back: the call, at last complete
put("pad", brass([60, 64, 67, 72], 1.0, 0.9), P["tBack"] + 0.02, -14)
for i, mm in enumerate([84, 88, 91, 96]):
    put("bell", bell(mm, 1.8), P["tBack"] + 0.05 + i * 0.06, -16, -0.3 + 0.2 * i)

# ===================================================================== ending
Q = cues.ending_times()
Q0 = s("ending")
chords([(Q0, Q["tHap"], Cmaj9, 36), (Q["tHap"], Q["tTired"], Fmaj9, 41), (Q["tTired"], Q["tStressed"], Am9, 45), (Q["tStressed"], Q["tSend"], Dm9, 38),
        (Q["tSend"], Q["tForgets"], C69, 48), (Q["tForgets"], STILL, Gsus, 43)], cutoff=[1500, (1500, 2400), 1100, 1300, 1700, 1500], gain=-11, bass_gain=-13, sub_gain=-17)
for i, mm in enumerate([65, 69, 72, 77, 81]):                              # "it happens to everyone": a wide, warm sweep
    put("bell", harp(mm, 1.4), Q["tHap"] + 0.1 + i * 0.08, -17, -0.4 + 0.2 * i)
put("pad", glide(64, 52, 0.9), Q["tTired"] + 0.1, -16)                     # tired: a yawn
for i in range(8):                                                         # stressed: nervous staccato
    put("bell", pluck([76, 77, 76, 74, 76, 77, 79, 77][i], 0.15, 0.04), Q["tStressed"] + 0.05 + i * 0.075, -19, -0.3 if i % 2 else 0.3)
groove(Q["tSend"] + 0.2, Q["tWalks"], [36, 43], [72, 76, 79, 76], gain=-19, bass_gain=-16)
for k, (ts, foot) in enumerate(Q["steps"]):                                # the stride
    put("bass", bass(36 + [0, 7][foot], 0.4, 0.18), ts, -14)
call(Q["tForgets"] + 0.02, 0.24, full=False, gain=-14, bright=0.7)          # ... and forgets why: the call stops short again
put("pad", pad(Fadd9, FILM - STILL + 1.0, (2400, 1200), a_s=0.04, r_s=2.0), STILL - 0.05, -8)   # the last word: warm, and open
put("bass", bass(41, FILM - STILL + 0.5, 2.5), STILL - 0.05, -11)
put("bass", sub(41, FILM - STILL + 0.5, 0.05, 2.0), STILL - 0.05, -14)
for i, mm in enumerate([77, 81, 84, 89]):
    put("bell", bell(mm, 3.0, 0.8), STILL - 0.05 + i * 0.06, -15, -0.4 + i * 0.27)


def stereo_reverb(x, tail, mix, seed):
    return np.stack([fx.reverb(x[:, ch], tail=tail, mix=mix, seed=seed + ch, damp=5000)[: len(x)] for ch in range(2)], 1)


tt = np.arange(N) / SR
music = np.zeros((N, 2))
for k, b in enumerate(segs):
    mix_k = stereo_reverb(b["pad"], 3.0, 0.4, 900 + k) + stereo_reverb(b["bell"], 2.2, 0.36, 910 + k) * 0.9 + b["bass"] * 0.8 + stereo_reverb(b["perc"], 1.0, 0.18, 920 + k) * 0.8
    env = np.ones(N)
    if k > 0:
        env = np.minimum(env, np.clip((tt - GATES[k - 1][1]) / 0.03 + 1, 0, 1))      # opens at the end of the gate before
    if k < len(GATES):
        env = np.minimum(env, np.clip((GATES[k][0] - tt) / 0.03, 0, 1))              # cut dead at the next gate
    music += mix_k * env[:, None]
music = fx.highpass(music.T, 28, 2).T
fade = np.ones(N)
fade[-int(1.0 * SR):] = np.linspace(1, 0, int(1.0 * SR)) ** 2
music = fx.normalise(music * fade[:, None], 0.9)
wavfile.write(HERE.parent / "assets" / "music_dry.wav", SR, (music * 32767).astype(np.int16))
print("wrote music_dry.wav", round(N / SR, 2), "s; gates", [(round(x, 2), round(y, 2)) for x, y in GATES])
