"""TEMPLATE sound-effect cue sheet.

Every time comes from a narrated word or a scene start, using the same formulas as the scene
animation (compositions/<scene>.html), so sound and picture stay locked when the voice changes.
All sounds are synthesised from noise and sine waves (sound_effects.py). Writes ../assets/sfx_dry.wav.
"""
from pathlib import Path

import numpy as np
from scipy import signal

import cues
import sound_effects as fx
from cues import FILM, a, s

HERE = Path(__file__).resolve().parent
SR = fx.SR
m = fx.Mix(FILM)
rng = np.random.default_rng(11)


def add(sound, t, gain_db=0.0, pan=0.0):
    if t < 0:                                  # Mix.add cannot place a sound before 0 s; trim its head instead
        sound = sound[int(-t * SR):]
        t = 0.0
    if len(sound):
        m.add(sound, t, gain_db, pan)


def pop_word(t, n_words=1, stagger=0.14, base=520.0, gain=-14, pan=0.0, tag=False):
    """Sound for kit.show(): a soft whoosh as a banner grows (banners only), then one pop per word.
    Offsets match kit.js: words start 0.06 s (tags) / 0.16 s (banners) after show(), `stagger` apart."""
    first = t + (0.06 if tag else 0.16)
    if not tag:
        add(fx.whoosh(0.22, peak=0.6, lo=(700, 2200), hi=(2600, 8000), seed=int(t * 100)), t, gain - 6, pan)
    for k in range(n_words):
        add(fx.pop(base * (1.12 ** k), seed=int(t * 1000) + k), first + k * stagger, gain, pan)


# ---------------------------------------------------------------- example cues (replace per film)
add(fx.whoosh(0.8, peak=0.5, lo=(200, 800), hi=(800, 3000), seed=1), s("hook"), -16)   # the film opens
pop_word(a("hook", "question") - 0.05, 2, tag=True, base=520)                          # the "The question" tag
add(fx.chime((587.33, 880.0, 1174.66), 1.8, gap=0.08, seed=2), a("hook", "answered") - 0.1, -16)  # the ending

out = HERE.parent / "assets" / "sfx_dry.wav"
m.write(str(out), peak_db=-1.0)
print("wrote", out)
