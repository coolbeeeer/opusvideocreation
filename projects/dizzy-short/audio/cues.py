"""Shared timing for the audio scripts: the same word times, scene starts and beat formulas the animation uses.

Every helper mirrors a formula in compositions/<scene>.html, so a sound lands on the frame where its picture happens.
Re-run the audio scripts after any voice or scene-timing change.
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
    """Film time of the n-th `word` spoken at or after the start of `scene` (the scenes' at() plus the scene start)."""
    return w(word, n, s(scene))


def periodic(t0, t1, period, first):
    """first, first + period, ... inside [t0, t1)."""
    k = math.ceil((t0 - first) / period)
    out = []
    while first + k * period < t1:
        out.append(first + k * period)
        k += 1
    return out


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
    phase.grid, phase.P = grid, P
    return phase


def crossings(phase, t0, t1, offset=0.0):
    """Times in [t0, t1) where phase(t) passes k + offset (k integer): one per beat."""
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


def mulberry32(seed):
    """Python twin of K.rng in lib/kit.js, for times the scenes draw from a seeded generator."""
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
    """compositions/hook.html"""
    S0 = s("hook")
    tStand = a("hook", "stand") - 0.14
    tTwist = a("hook", "people") - 0.06
    return dict(S0=S0, tStand=tStand, tSit=tStand + 0.3, tLean=tStand + 0.48, tUp=tStand + 0.84, tHand=tStand + 1.75, tTwist=tTwist,
                dz0=tStand + 0.7, dz1=tStand + 1.5, dz2=tTwist - 0.35, dz3=tTwist + 0.45, dz4=tTwist + 1.3,
                tRushed=a("hook", "rushed") - 0.15, tHead=a("hook", "head") - 0.05, tOpp=a("hook", "opposite") - 0.15, tDrain=a("hook", "draining") - 0.1)


def gravity_times():
    """compositions/gravity.html"""
    g = lambda wd: a("gravity", wd)
    tUp = g("stand") - 0.1
    return dict(S0=s("gravity"), tUp=tUp, tUp1=tUp + 0.95, tGrav=g("gravity") - 0.1, tHalf=g("half") - 0.12, tDown=g("down") - 0.1, tLegs=g("legs") - 0.1,
                tBelly=g("belly") - 0.1, tLess=g("less") - 0.1, tHeart=g("heart") - 0.1, tVess=g("vessels") - 0.15, tPress=g("pressure") - 0.1, tDrops=g("drops") - 0.08)


def brain_times():
    """compositions/brain.html"""
    b = lambda wd: a("brain", wd)
    return dict(S0=s("brain"), tBr=b("brain") - 0.1, tTop=b("top") - 0.1, tTwo=b("two") - 0.1, tFif=b("fifteen") - 0.12, tSup=b("supply") - 0.1,
                tDips=b("dips") - 0.1, tVis=b("vision") - 0.1, tDims=b("dims") - 0.05, tSpots=b("spots") - 0.1)


def reflex_times():
    """compositions/reflex.html"""
    r = lambda wd: a("reflex", wd)
    return dict(S0=s("reflex"), tSen=r("sensors") - 0.12, tNeck=r("neck") - 0.1, tChest=r("chest") - 0.1, tNot=r("notice") - 0.05, tTell=r("tell") - 0.1,
                tHeart=r("heart") - 0.05, tFast=r("faster") - 0.08, tSq=r("squeeze") - 0.1, tWith=r("within") - 0.1, tTw=r("twenty") - 0.05,
                tBack=r("back") - 0.1, tHR=r("head") - 0.05, tCatch=r("catching") - 0.1)


def teens_times():
    """compositions/teens.html: the students stand at tUp + a seeded delay (K.rng(12) draws, in the scene's order)."""
    S0 = s("teens")
    Rn = mulberry32(12)
    for _ in range(6 * 2 + 9 * 3):           # the scene draws 6 clouds (x, y) and 9 trees (x, radius, colour) first
        Rn()
    tUp = a("teens", "about") - 0.2
    d0 = []
    for _ in range(6):                       # then per student: d0 (the stand-up delay) and ph (the sway phase)
        d0.append(Rn() * 0.12); Rn()
    return dict(S0=S0, tBell=S0 + 0.15, tUp=tUp, d0=d0, tHalf=a("teens", "half") - 0.1, tGrow=a("teens", "growth") - 0.12, dizzy=[0, 3, 5])


def giraffe_times():
    g = lambda wd: a("giraffe", wd)
    return dict(S0=s("giraffe"), tG=g("giraffe's") - 0.15, tBrain=g("brain") - 0.1, tTwo=g("two") - 0.1, tHeart=g("heart") - 0.1, tBP=g("blood") - 0.15,
                tPress=g("pressure"), tDouble=g("double") - 0.1, tTight=g("tight") - 0.1, tLeg=g("leg") - 0.1, tSocks=g("compression") - 0.05)


def tips_times():
    t = lambda wd: a("tips", wd)
    tDrink = t("drink") - 0.25
    return dict(S0=s("tips"), tSlow=t("get") - 0.1, tDrink=tDrink, tPump=t("pump") - 0.1, tIf=t("if") - 0.1, tDoc=t("doctor") - 0.1)


def ending_times():
    e = lambda wd: a("ending", wd)
    tSees = e("sees") - 0.2
    return dict(S0=s("ending"), tSend=e("send") - 0.15, tFriend=e("friend") - 0.05, tSees=tSees, tStars=e("stars") - 0.05, tOff=e("off") - 0.3, still=VO_END)
