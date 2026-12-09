"""Shared timing for the audio scripts: the same word times, scene starts and beat formulas the animation uses.

Every function here mirrors a formula in compositions/<scene>.html (named in its docstring), so a sound lands on the
frame where its picture happens. Re-run the audio scripts after any voice or scene-timing change.
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))  # vendored sound_effects.py sits beside this file

T = json.loads((ROOT / "assets" / "timing.json").read_text())
FILM = T["film"]
SCENE = T["scenes"]
VO_END = T["vo_end"]


def w(word: str, n: int = 1, after: float = 0.0) -> float:
    """Film time of the n-th occurrence of `word` at or after `after` (same rule as KIT.t)."""
    key = "".join(ch for ch in word.lower() if ch.isalnum())
    k = 0
    for wk, t, _e in T["words"]:
        if t >= after and wk == key:
            k += 1
            if k == n:
                return t
    raise KeyError(word)


def s(name: str) -> float:
    return SCENE[name]["start"]


def end(name: str) -> float:
    return SCENE[name]["end"]


def dur(name: str) -> float:
    return SCENE[name]["dur"]


def a(scene: str, word: str, n: int = 1) -> float:
    """Film time of the n-th `word` spoken at or after the start of `scene` (same rule as the scenes' at())."""
    return w(word, n, s(scene))


def loc(scene: str, word: str, n: int = 1) -> float:
    """The same time relative to the scene start (the scenes' at())."""
    return a(scene, word, n) - s(scene)


def phase_table(keys, t1, period=1.0, step=1 / 240):
    """Python twin of KH.phaseTable in lib/kit-human.js: a rate curve [[t, rate], ...], eased with smoothstep between
    keys and integrated, returned as phase(t) in cycles."""
    import numpy as np

    def rate(t):
        if t <= keys[0][0]:
            return keys[0][1]
        for (ta, ra), (tb, rb) in zip(keys, keys[1:]):
            if t <= tb:
                u = min(1.0, max(0.0, (t - ta) / (tb - ta)))
                return ra + (rb - ra) * u * u * (3 - 2 * u)
        return keys[-1][1]

    n = int(np.ceil(t1 / step)) + 2
    P = np.zeros(n)
    for i in range(1, n):
        P[i] = P[i - 1] + rate((i - 0.5) * step) * step / period
    grid = np.arange(n) * step
    phase = lambda t: np.interp(np.maximum(0, t), grid, P)
    phase.rate = rate
    phase.grid, phase.P = grid, P
    return phase


def crossings(phase, t0, t1, offset=0.0):
    """Times in [t0, t1) where phase(t) passes k + offset (k integer): one per beat, step, kick..."""
    import numpy as np
    g, P = phase.grid, phase.P
    out = []
    for i in range(1, len(g)):
        if g[i] < t0 or g[i - 1] >= t1:
            continue
        a_, b_ = P[i - 1] - offset, P[i] - offset
        if math.floor(a_) != math.floor(b_):
            k = math.floor(b_)
            u = (k - a_) / (b_ - a_) if b_ != a_ else 0
            tt = g[i - 1] + u * (g[i] - g[i - 1])
            if t0 <= tt < t1:
                out.append(float(tt))
    return out


def periodic(t0, t1, period, first):
    """first, first + period, ... inside [t0, t1)."""
    k = math.ceil((t0 - first) / period)
    out = []
    while first + k * period < t1:
        out.append(first + k * period)
        k += 1
    return out


def mulberry32(seed):
    """Python twin of K.rng in lib/kit.js (mulberry32), for times the scenes draw from a seeded generator."""
    state = [seed & 0xFFFFFFFF]

    def imul(x, y):
        return ((x & 0xFFFFFFFF) * (y & 0xFFFFFFFF)) & 0xFFFFFFFF

    def nxt():
        state[0] = (state[0] + 0x6D2B79F5) & 0xFFFFFFFF
        a_ = state[0]
        t = imul(a_ ^ (a_ >> 15), 1 | a_)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & 0xFFFFFFFF) ^ t
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return nxt


# ------------------------------------------------------------------ per-scene beat sheets (film times)
def hook_times():
    """compositions/hook.html: word beats and the heart rate keys (72 -> 104 bpm on "superhuman", back on "Your")."""
    S0, D = s("hook"), dur("hook")
    at = lambda wd, n=1: loc("hook", wd, n)
    t2, tS, tY = at("two") - 0.05, at("superhuman") - 0.05, at("your") - 0.05
    keys = [[0, 72], [tS, 72], [tS + 0.4, 104], [tY, 104], [tY + 0.8, 72], [D, 72]]
    beats = phase_table([[t, b / 60] for t, b in keys], D + 1)
    return dict(S0=S0, D=D, t2=t2, tS=tS, tY=tY, tH=at("hundred") - 0.1, tTh=at("thousand") + 0.3, tN=at("and") - 0.05,
                tIn=at("it") - 0.05, tC=at("sneeze") + 0.02, tM=at("sneeze") + 0.38, beats=beats)


def trained_times():
    """compositions/trained.html: four fast beats per heart stand for one minute; bottles pop on the squeeze."""
    S0, D = s("trained"), dur("trained")
    at = lambda wd, n=1: loc("trained", wd, n)
    FAST, N = 0.25, 4
    fastU, fastE = at("tops") - 0.06, at("can") - 0.06
    peak = lambda fast, k: fast + k * FAST + 0.26 * FAST
    bU = sorted(peak(fastU, k) + j * 0.018 for k in range(N) for j in range(5))
    bE = sorted(peak(fastE, r) + c * 0.012 for r in range(N) for c in range(10))
    tTw, tForty = at("twenty") - 0.05, at("forty") - 0.05
    Rf = mulberry32(77)
    crowd = []
    for k in range(30):
        Rf()                                                     # which fan (the picture's choice; not needed here)
        crowd.append(0.4 + Rf() * 6.8 if k < 9 else tForty + 0.05 + Rf() * 0.75)
    press = [tTw + 0.04, tForty + 0.04, tForty + 0.2, tForty + 0.36, tForty + 0.52, tForty + 0.66]
    return dict(S0=S0, D=D, tTrain=at("training") - 0.1, tU=at("untrained") - 0.1, tEl=at("elite") - 0.1, tTw=tTw, tForty=tForty,
                fastU=fastU, fastE=fastE, FAST=FAST, N=N, beatsU=[peak(fastU, k) for k in range(N)], beatsE=[peak(fastE, k) for k in range(N)],
                bottlesU=bU, bottlesE=bE, tMedal=tForty + 0.12, crowd=sorted(crowd), press=press)


def calves_times():
    """compositions/calves.html: the walk (the near heel lands at 3.4 s), the push into the calf, the contractions."""
    S0, D = s("calves"), dur("calves")
    at = lambda wd, n=1: loc("calves", wd, n)
    period, t_strike = 1.15, 3.4
    P0 = math.ceil(t_strike / period) - t_strike / period
    steps = sorted([(k - P0) * period for k in range(0, 6)] + [(k - 0.5 - P0) * period for k in range(1, 6)])
    steps = [t for t in steps if 0.2 <= t < 4.05]
    pushes = [(k + 0.5 - P0) * period for k in range(0, 5)]       # the near calf's push-off (its glow peaks)
    TC = [3.95, at("squeeze") - 0.1, at("veins") - 0.12, at("blood") - 0.16, at("up") - 0.1]
    return dict(S0=S0, D=D, tTwist=at("twist") - 0.1, tYou=at("you") - 0.1, tSec=at("second") - 0.1, tCalves=at("calves") - 0.1,
                tSq=at("squeeze") - 0.1, tVeins=at("veins") - 0.1, tBack=at("back") - 0.1, Z0=3.35, Z1=4.05, L0=3.55, L1=4.05,
                steps=steps, pushes=[p for p in pushes if 0 < p < 3.35], TC=TC)


def ending_times():
    """compositions/ending.html: word beats, the two-shot, the paper plane; the picture holds still from VO_END."""
    S0, D = s("ending"), dur("ending")
    at = lambda wd, n=1: loc("ending", wd, n)
    tSend, tFriend = at("send") - 0.12, at("friend") - 0.08
    return dict(S0=S0, D=D, tSo=at("so") - 0.1, tNo=at("no") - 0.05, tTwo=at("two") - 0.05, tWont=at("wont") - 0.05,
                tSup=at("superhuman") - 0.05, tBut=at("but") - 0.1, tTrain=at("train") - 0.1, tTwo2=at("two", 2) - 0.08,
                tGot=at("got") - 0.1, tSend=tSend, tFriend=tFriend, tSkips=at("skips") - 0.08, tLeg=at("leg") - 0.05,
                tDay=at("day") - 0.05, tPull=tSend - 0.05, tThrow=tSend + 0.12, tHit=tFriend + 0.02, TSTILL=VO_END - S0)
