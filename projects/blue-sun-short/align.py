"""Measure when every script word is spoken, one line at a time.

vo.py placed every line's clip at a known spot (assets/vo_timing.json), so each line is cut out of
assets/vo_raw.wav and transcribed on its own with faster-whisper (word timestamps). Errors can't drift from one
line into the next, and a long pause can't make whisper skip a line (on the whole 12-minute file it dropped two).

Heard words are matched to the script words of that line. Words whisper writes differently (numbers as digits,
"kilometers" for "kilometres") stay unmatched and are spread over the gap between their matched neighbours in
proportion to their length. A word after a pause starts at the real speech onset (10 ms loudness frames).

Writes assets/vo_words.json: [{"i", "w", "t", "e", "line", "src"}], times in film seconds.
"""
import difflib
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "film.json").read_text())
VT = json.loads((HERE / "assets" / "vo_timing.json").read_text())
audio, SR = sf.read(HERE / "assets" / "vo_raw.wav", dtype="float32")
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
SPELL = {"15": "fifteen", "kilometers": "kilometres", "meters": "metres", "vapor": "vapour", "colors": "colours", "favorite": "favourite",
         "twentytwentytwo": "2022", "sixtyfour": "64", "ahundred": "100", "hundred": "100", "10": "ten", "7": "seven", "16": "sixteen", "mom": "mum",
         "14": "fourteen", "5minute": "fiveminute", "nineteenfiftyseven": "1957", "everet": "everett", "hughes": "hugh"}

model = WhisperModel(CFG.get("whisper_model", "small.en"), device="cpu", compute_type="int8")
hop = int(SR * 0.01)
rms = np.array([np.sqrt(np.mean(audio[k * hop:(k + 1) * hop] ** 2)) for k in range(len(audio) // hop)])

out, n_heard = [], 0
for L in VT["lines"]:
    li, t0, t1 = L["line"], L["start"], L["end"]
    text = CFG["lines"][li - 1]["text"]
    script = [re.sub(r"[^A-Za-z0-9']", "", w) for w in text.split()]
    a0, a1 = max(0, int((t0 - 0.05) * SR)), min(len(audio), int((t1 + 0.05) * SR))
    sf.write("/tmp/align_line.wav", audio[a0:a1], SR)
    segs, _ = model.transcribe("/tmp/align_line.wav", word_timestamps=True, beam_size=5, language="en",
                               initial_prompt=text, condition_on_previous_text=False)
    off = a0 / SR
    heard = [{"w": SPELL.get(norm(w.word), norm(w.word)), "t": w.start + off, "e": w.end + off} for s in segs for w in s.words]
    sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[h["w"] for h in heard], autojunk=False)
    match = {blk.a + k: blk.b + k for blk in sm.get_matching_blocks() for k in range(blk.size)}
    W = []
    for i, w in enumerate(script):
        h = heard[match[i]] if i in match else None
        W.append({"w": w, "t": h and h["t"], "e": h and h["e"], "line": li, "src": "heard" if h else "interp"})
    n_heard += sum(1 for w in W if w["src"] == "heard")
    # unmatched runs: spread between the matched neighbours (or the line ends), weighted by word length
    i = 0
    while i < len(W):
        if W[i]["t"] is not None:
            i += 1
            continue
        j = i
        while j < len(W) and W[j]["t"] is None:
            j += 1
        ta = W[i - 1]["e"] if i > 0 else t0
        tb = W[j]["t"] if j < len(W) else t1
        if tb <= ta:
            tb = ta + 0.08 * (j - i)
        lens = [max(2, len(W[k]["w"])) for k in range(i, j)]
        tot, acc = sum(lens), 0
        for k, ln in zip(range(i, j), lens):
            W[k]["t"] = ta + (tb - ta) * acc / tot
            acc += ln
            W[k]["e"] = ta + (tb - ta) * acc / tot
        i = j
    # the first word starts where vo.py placed the line; words after a pause start at the speech onset
    W[0]["t"] = max(W[0]["t"], t0)
    for k, o in enumerate(W):
        gap = o["t"] - (W[k - 1]["e"] if k else t0 - 1)
        if k == 0 or gap > 0.12:
            a, b = int(o["t"] * 100), int(min(o["e"], o["t"] + 0.8) * 100)
            if b > a:
                local = rms[a:b]
                thr = max(rms[max(0, a - 20):b + 20].max() * 0.12, 1e-4)
                if np.any(local > thr):
                    o["t"] = (a + int(np.argmax(local > thr))) / 100
        o["t"], o["e"] = round(o["t"], 3), round(max(o["e"], o["t"] + 0.02), 3)
    for k in range(1, len(W)):   # keep the order strict
        if W[k]["t"] < W[k - 1]["t"]:
            W[k]["t"] = W[k - 1]["t"]
    out.extend(W)

# Hand fixes read off the waveform, in seconds from the start of the word's line: (line, word, occurrence) -> (start, end).
# Use when whisper squeezes a word that follows a pause into the end of its real span. The occurrence counts
# repeats of the same word inside the line, so a fix never lands on the wrong repeat.
FIX = {(3, "and", 1): (2.04, 2.15),   # Whisper squeezed the first "and" to 20 ms; waveform energy shows speech resuming at 13.55 s (line starts 11.51 s)
       (10, "minute", 1): (6.01, 6.37)}   # Whisper ended the last word at 70.70 s; waveform energy above -40 dB runs to 70.85 s (line starts 64.51 s)
starts = {L["line"]: L["start"] for L in VT["lines"]}
_seen = {}
for o in out:
    _seen[(o["line"], o["w"])] = _seen.get((o["line"], o["w"]), 0) + 1
    if (o["line"], o["w"], _seen[(o["line"], o["w"])]) in FIX:
        a, b = FIX[(o["line"], o["w"], _seen[(o["line"], o["w"])])]
        o["t"], o["e"], o["src"] = round(starts[o["line"]] + a, 3), round(starts[o["line"]] + b, 3), "fixed"
for i, o in enumerate(out):
    o["i"] = i
(HERE / "assets" / "vo_words.json").write_text(json.dumps(out, indent=0))
miss = [o["w"] for o in out if o["src"] == "interp"]
print(f"{len(out)} script words, {n_heard} heard; spread between neighbours: {len(miss)}; hand-fixed: {sum(o['src'] == 'fixed' for o in out)}")
