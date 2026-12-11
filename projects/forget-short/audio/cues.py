"""Shared timing for the audio scripts: the same word times, scene starts and beat formulas the animation uses.

Every helper mirrors a formula in compositions/<scene>.html (the comments name the scene's variable), so a sound lands
on the frame where its picture happens. Re-run the audio scripts after any voice or scene-timing change.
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
FY, SC = 1650, 1.2                                   # MD.apartment floor line and the people's scale in every room scene
STEP = 280 / 0.62 * SC                               # world px per walk cycle (KH.GAIT stride / stance, times the scale)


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


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


EASE = {
    "io": smooth, "lin": lambda u: min(1.0, max(0.0, u)), "in": lambda u: min(1.0, max(0.0, u)) ** 3,
    "out": lambda u: 1 - (1 - min(1.0, max(0.0, u))) ** 3,
    "io3": lambda u: (lambda v: 4 * v ** 3 if v < 0.5 else 1 - (-2 * v + 2) ** 3 / 2)(min(1.0, max(0.0, u))),
}


def track(keys):
    """Python twin of DZ.track (lib/kit-dizzy.js) for numeric keys: [[t, value, ease?], ...]; the later key's ease."""
    def f(t):
        if t <= keys[0][0]:
            return keys[0][1]
        for i in range(1, len(keys)):
            t1, v1 = keys[i][0], keys[i][1]
            e = keys[i][2] if len(keys[i]) > 2 else "io"
            if t <= t1:
                t0, v0 = keys[i - 1][0], keys[i - 1][1]
                u = (t - t0) / (t1 - t0) if t1 > t0 else 1
                return v0 + (v1 - v0) * EASE[e](u)
        return keys[-1][1]
    return f


def phase_table(keys, t1, period=1.15, step=1 / 240):
    """Python twin of KH.phaseTable in lib/kit-human.js: a rate curve [[t, rate], ...], eased with smoothstep between
    keys and integrated, returned as phase(t) in cycles. `period` is the gait's period (KH.GAIT.period = 1.15 for
    walks; the scenes pass { period: 1 } for the neuron loop)."""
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
    phase = lambda t: float(np.interp(max(0.0, t), grid, P))
    phase.grid, phase.P = grid, P
    return phase


def crossings(phase, t0, t1, offset=0.0):
    """Times in [t0, t1) (phase-local time) where phase(t) passes k + offset (k integer)."""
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


def footsteps(phase, t0, t1):
    """Heel strikes (KH.walkPose: near foot at whole cycles, far foot at half cycles), sorted: [(t, foot)]."""
    return sorted([(t, 0) for t in crossings(phase, t0, t1, 0.0)] + [(t, 1) for t in crossings(phase, t0, t1, 0.5)])


def frac(x):
    return x - math.floor(x)


# ------------------------------------------------------------------ per-scene beat sheets (film times)
def hook_times():
    """compositions/hook.html"""
    S0 = s("hook")
    h = lambda wd: a("hook", wd) - S0
    d = dict(S0=S0, tHalf=h("halfway") - 0.15, tSent=h("sentence") - 0.05, tAnd=h("and") - 0.05, tGone=h("gone") - 0.08,
             tWorry=h("worry") - 0.15, tJust=h("just") - 0.05, tDrop=h("dropped") - 0.02, DUR=dur("hook"))
    d["tPop"] = d["tJust"] - 0.05
    # the thought ball: out of the head, falls, bounces (G 4200, restitution 0.42, stops below 120 px/s), rolls away
    G, R0 = 4200.0, 56.0
    head_y = FY - SC * 548
    y0, y_floor = head_y - 90, FY + 40 - R0
    v = math.sqrt(2 * G * (y_floor - y0))
    hits, tt, vb = [d["tDrop"] + v / G], d["tDrop"] + v / G, v * 0.42
    speeds = [v]
    while vb > 120:
        tt += 2 * vb / G
        hits.append(tt)
        speeds.append(vb)
        vb *= 0.42
    d["hits"], d["hit_speed"] = hits, speeds                 # bounce times and impact speeds (px/s)
    d["tHit"] = hits[0]
    # timings of the bubble: pops in at tHalf; cat at tHalf + 0.15; skate at tSent; "..." dots from tGone + 0.15
    d["dots"] = [d["tGone"] + 0.15 + k * 0.1 for k in range(3)]
    return {k: (v + S0 if isinstance(v, float) and k not in ("S0", "DUR") else v) for k, v in d.items()} | {
        "hits": [S0 + x for x in hits], "dots": [S0 + x for x in d["dots"]], "tHit": S0 + hits[0]}


def juggle_times():
    """compositions/juggle.html"""
    S0 = s("juggle")
    j = lambda wd: a("juggle", wd) - S0
    d = dict(tBefore=j("before") - 0.1, tHolds=j("holds") - 0.1, tWork=j("working") - 0.1, tTiny=j("tiny") - 0.1,
             tJug=j("juggle") - 0.1, tOnly=j("only") - 0.1, tFour=j("four") - 0.1, tOnce=j("once") - 0.05)
    joins = [d["tHolds"], d["tJug"] + 0.05, d["tOnly"] + 0.1, d["tFour"] + 0.12]
    d["t5"] = d["tOnce"] + 0.28
    # left-hand catches: MD.juggle (T 1.7 s, 4 slots): ball k lands at u = 0.78 of its cycle, u = frac(t / T + k / 4)
    T, n, DUR = 1.7, 4, dur("juggle")
    catches = []
    for k, tj in enumerate(joins):
        m = math.floor(tj / T) - 2
        while True:
            tc = T * (m + 0.78 - k / n)
            m += 1
            if tc <= tj + 0.05:
                continue
            if tc >= DUR:
                break
            catches.append((tc, k))
    out = {k: v + S0 for k, v in d.items()}
    out["joins"] = [S0 + x for x in joins]
    out["catches"] = sorted((S0 + tc, k) for tc, k in catches)
    out["signals"] = [(1.6 + i * 0.37, i * 0.29) for i in range(5)]       # (period, phase) of the sparks along the folds
    return out


def neurons_times():
    """compositions/neurons.html"""
    S0 = s("neurons")
    n_ = lambda wd: a("neurons", wd) - S0
    d = dict(tAnd=n_("and") - 0.1, tLTM=n_("longterm") - 0.12, tNerve=n_("nerve") - 0.1, tFront=n_("front") - 0.1, tKeep=n_("keep") - 0.1,
             tWhen=n_("when") - 0.1, tStop=n_("stop") - 0.05, tSlips=n_("slips") - 0.1, tSec=n_("seconds") - 0.1)
    d["tWhip"], d["tIris"] = d["tNerve"] - 0.35, d["tNerve"] + 0.05
    DUR = dur("neurons")
    pos = phase_table([[0, 0], [d["tIris"] + 0.2, 0], [d["tIris"] + 0.6, 2.4], [d["tWhen"], 2.4], [d["tStop"] + 0.5, 0]], DUR + 1, period=1.0)
    hops = crossings(pos, 0, DUR, 0.0)                                       # the spark reaches the next cell
    rate = [pos.P[min(len(pos.P) - 1, int(t / (1 / 240)) + 1)] - pos.P[max(0, int(t / (1 / 240)) - 1)] for t in hops]
    out = {k: v + S0 for k, v in d.items()}
    out["hops"] = [(S0 + t, (math.floor(pos(t) + 1e-6)) % 6, r * 120) for t, r in zip(hops, rate)]   # (time, cell, hops per second)
    out["swEnd"] = S0 + DUR - 0.4                                              # the stopwatch hand stops sweeping
    return out


def surprise_times():
    """compositions/surprise.html"""
    S0 = s("surprise")
    u = lambda wd: a("surprise", wd) - S0
    d = dict(tBuzz=u("buzz") - 0.06, tBark=u("bark") - 0.05, tSneeze=u("sneeze") - 0.02, tFreeze=u("sneeze") + 0.55, tStudy=u("study") - 0.1,
             tSur=u("surprise") - 0.05, tSwitch=u("switched") - 0.1, tOn=u("on") - 0.05, tStop=u("stop") - 0.1, tSame=u("same") - 0.1,
             tHalts=u("halts") - 0.1, tHarder=u("harder") - 0.15, tBraked=u("braked") - 0.1, tMore=u("more") - 0.05, tForgot=u("forgot") - 0.05)
    d["tIris"] = d["tFreeze"] + 0.35
    d["tSignal"], d["tJFreeze"] = d["tHarder"] + 0.2, d["tHarder"] + 0.62
    DUR = dur("surprise")
    level = track([[0, 0], [d["tHarder"] + 0.5, 0], [d["tBraked"] + 0.2, 0.32, "io"], [d["tMore"], 0.36], [d["tForgot"] + 0.2, 1, "io"]])
    THR = [0.5, 0.97, 0.25, 0.75]
    drops = []
    for thr in THR:
        tt = 1e9
        for i in range(601):
            x = d["tJFreeze"] + (i / 600) * (DUR - d["tJFreeze"])
            if level(x) >= thr:
                tt = x
                break
        drops.append(tt)
    out = {k: v + S0 for k, v in d.items()}
    out["drops"] = sorted(S0 + x for x in drops if x < 1e8)
    out["level"] = lambda t: level(t - S0)
    return out


def savanna_times():
    """compositions/savanna.html"""
    S0 = s("savanna")
    v = lambda wd: a("savanna", wd) - S0
    d = dict(tSurv=v("survive") - 0.1, tGrass=v("grass") - 0.1, tRust=v("rustles") - 0.05, tForget=v("forget") - 0.05, tLook=v("look") - 0.1, tLion=v("lion") - 0.1)
    DUR = dur("savanna")
    ph = phase_table([[0, 0.62], [d["tRust"] - 0.05, 0.62], [d["tRust"] + 0.1, 0]], DUR + 1)
    out = {k: x + S0 for k, x in d.items()}
    out["steps"] = [(S0 + t, foot) for t, foot in footsteps(ph, 0.02, DUR)]
    out["shake"] = (lambda tr_: (lambda t: tr_(t - S0)))(track([[0, 0], [d["tGrass"], 0], [d["tRust"] + 0.1, 1, "out"], [d["tForget"], 0.4, "io"], [d["tLook"], 0.2, "io"], [d["tLion"], 0.8, "io"], [DUR, 0.4, "io"]]))
    return out


def doorway_times():
    """compositions/doorway.html"""
    S0 = s("doorway")
    dw = lambda wd, n=1: a("doorway", wd, n) - S0
    d = dict(tYour=dw("your") - 0.1, tCuts=dw("cuts") - 0.08, tScenes=dw("scenes") - 0.1, tStep=dw("stepping") - 0.1, tRoom=dw("room") - 0.05,
             tEsp=dw("especially") - 0.1, tBusy=dw("busy") - 0.05, tLeave=dw("leave") - 0.08, tThought=dw("thought") - 0.05, tBehind=dw("behind") - 0.05, tOld=dw("old") - 0.05)
    DUR = dur("doorway")
    ph = phase_table([[0, 0], [0.3, 0.62], [d["tBusy"] - 0.05, 0.62], [d["tBusy"] + 0.45, 0]], DUR + 1)
    X0, D0, D1 = -371.0, 1160.0, 1220.0
    yx = lambda t: X0 + STEP * ph(t)
    out = {k: x + S0 for k, x in d.items()}
    out["steps"] = [(S0 + t, foot, "tile" if yx(t) > (D0 + D1) / 2 else "wood") for t, foot in footsteps(ph, 0.05, DUR)]
    tc = next((i / 240 for i in range(int(DUR * 240)) if yx(i / 240) >= (D0 + D1) / 2 - 40), None)
    out["tCross"] = None if tc is None else S0 + tc                          # your body reaches the cut
    # the scissors: blades close when sin(40 t) = -1, from tCuts - 0.05 to tCuts + 0.7
    out["snips"] = [S0 + t for t in periodic(d["tCuts"] - 0.05, d["tCuts"] + 0.7, 2 * math.pi / 40, (1.5 * math.pi) / 40)]
    out["tSock"], out["tSockLand"] = S0 + d["tBusy"] + 0.2, S0 + d["tBusy"] + 0.2 + 0.69
    # the thought bumps the cut: while film > 0.5, its lagging x (head - 160, 0.45 s behind) is past the wall, and before
    # it settles; contact when |sin(5.5 t)| = 0
    WALL = D0 - 66 - 12
    film = track([[0, 0], [d["tCuts"] + 0.15, 0], [d["tCuts"] + 0.6, 1, "io"]])
    bumps = []
    for t in periodic(0, DUR, math.pi / 5.5, 0.0):
        ox = yx(max(0, t - 0.45)) + 30 - 160
        se = track([[0, 0], [d["tLeave"], 0], [d["tOld"], 1, "io"]])(t)
        if film(t) > 0.5 and ox > WALL + 20 and se < 0.1:
            bumps.append(S0 + t)
    out["bumps"] = bumps
    return out


def tips_times():
    """compositions/tips.html"""
    S0 = s("tips")
    p = lambda wd: a("tips", wd) - S0
    d = dict(tHold=p("hold") - 0.1, tRep=p("repeat") - 0.1, tKey=p("key") - 0.1, tUntil=p("until") - 0.1, tTurn=p("turn") - 0.1,
             tJot=p("jot") - 0.25, tDown=p("down") - 0.05, tIf=p("if") - 0.1, tGone=p("gone") - 0.05, tPict=p("picture") - 0.1,
             tWhat=p("what") - 0.1, tSay=p("saying") - 0.1, tThat=p("that") - 0.1, tBring=p("bring") - 0.1, tBack=p("back") - 0.05)
    d["tCut"] = d["tJot"] - 0.02
    out = {k: x + S0 for k, x in d.items()}
    out["plops"] = [S0 + d["tRep"] + 0.1 + k * 0.12 + 0.45 for k in (1, 2, 3)]     # the other balls land in the basket
    out["tosses"] = [S0 + t for t in periodic(d["tRep"] + 0.35, d["tCut"], 0.9, 0.0)]  # the cat ball back in the hand
    return out


def ending_times():
    """compositions/ending.html"""
    S0 = s("ending")
    e = lambda wd: a("ending", wd) - S0
    d = dict(tHap=e("happens") - 0.1, tEvery=e("everyone") - 0.1, tMore=e("more") - 0.1, tTired=e("tired") - 0.1, tStressed=e("stressed") - 0.1,
             tSend=e("send") - 0.2, tFriend=e("friend") - 0.05, tWalks=e("walks") - 0.15, tRooms=e("rooms") - 0.05, tForgets=e("forgets") - 0.1, tWhy=e("why") - 0.05)
    d["tSwap"], d["tWalk0"] = d["tTired"] + 0.5, d["tWalks"] - 0.1
    DUR = dur("ending")
    ph = phase_table([[0, 0], [d["tWalk0"], 0], [d["tWalks"] + 0.1, 1.7], [d["tForgets"] - 0.35, 1.7], [d["tForgets"] + 0.05, 0]], DUR + 1)
    out = {k: x + S0 for k, x in d.items()}
    out["steps"] = [(S0 + t, foot) for t, foot in footsteps(ph, d["tWalk0"] + 0.05, DUR)]   # all on the kitchen tiles (from x 1205)
    return out


if __name__ == "__main__":
    for name in ["hook", "juggle", "neurons", "surprise", "savanna", "doorway", "tips", "ending"]:
        dd = globals()[f"{name}_times"]()
        print(f"== {name} ({s(name):.2f}-{end(name):.2f})")
        for k, v in dd.items():
            if callable(v):
                continue
            if isinstance(v, list):
                print(f"  {k}: {len(v)} items, first {v[:4]}")
            else:
                print(f"  {k}: {v:.3f}" if isinstance(v, float) else f"  {k}: {v}")
