"""TEMPLATE original score, synthesised in code (no samples, no reference audio).

A soft pad bed under the whole film, one plucked note on each scene start, and a warm chord on the
last word. Replace the chords and the melody per film; keep the structure (one Mix, one write).
The score follows the story and lands on narrated words. Writes ../assets/music_dry.wav
(stereo, not ducked; mix.py does that).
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
N = int(FILM * SR)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
m = fx.Mix(FILM)


def pad(notes, dur, gain_db=-18, seed=1):
    """A soft chord pad: detuned sines with a slow attack and release."""
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 1.2)
    env = np.clip(env, 0, 1) ** 2
    x = np.zeros_like(t)
    rng = np.random.default_rng(seed)
    for n in notes:
        f0 = mtof(n)
        x += np.sin(2 * np.pi * f0 * t) + 0.4 * np.sin(2 * np.pi * f0 * 2.003 * t)
        x += 0.3 * np.sin(2 * np.pi * f0 * 0.5 * t + rng.uniform(0, 6.28))
    return (x / max(1, len(notes))) * env


def pluck(note, dur=0.6, gain_db=-16):
    """One plucked note: a sine plus its octave, decaying exponentially."""
    t = np.arange(int(dur * SR)) / SR
    f0 = mtof(note)
    return (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 2 * t)) * np.exp(-t * 5)


# ---------------------------------------------------------------- example score (replace per film)
m.add(pad([57, 60, 64], FILM, gain_db=-18, seed=1), 0, 0)                       # D minor bed, whole film
for i, scene in enumerate(cues.SCENE):
    m.add(pluck([69, 72, 76, 79][i % 4], 0.9), s(scene) + 0.1, -16, -0.2 + 0.1 * i)  # one note per scene
m.add(pad([62, 66, 69], 3.0, gain_db=-14, seed=2), FILM - 3.0, 0)               # warm D major on the ending

out = HERE.parent / "assets" / "music_dry.wav"
m.write(str(out), peak_db=-1.0)
print("wrote", out)
