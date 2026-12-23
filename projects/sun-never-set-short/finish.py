"""Step 10: add the Wondenza end card and the 25% eye watermark to the rendered film.

Uses the Wondenza audio module's end-card tool (assemble() + correct_master()); point WONDENZA_AUDIO at a copy with the
fps fix (see the quantum-immortality README):
  WONDENZA_AUDIO=/path/to/wondenza-audio python finish.py renders/flat6-p1-v1.mp4 renders/flat6-p1-final.mp4

End title (optional): film.json "title_hold_s" (default 0). When it is set, the end card's 0.5 s hold is counted from
the start of the last word + 0.1 s + title_hold_s instead of from the last word's end, so an end title (Flat 6: "PART 2",
1.3 s) can be read first. Without it this is the house rule: the hold starts at the end of the last word.
config.py is untouched.
Writes <out>.json with the end-card times and the master gain, which export_stems.py uses to build the separate
voice / SFX / music files for the same final cut.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MOD = Path(os.environ.get("WONDENZA_AUDIO", HERE.parent.parent / "tools" / "wondenza-audio"))
sys.path.insert(0, str(MOD))
import config as C  # noqa: E402
from endcard import assemble, correct_master, endcard_times  # noqa: E402
from mix import measure_loudness  # noqa: E402

TITLE_READ_S = float(json.loads((HERE / "film.json").read_text()).get("title_hold_s", 0.0))   # 0 = house rule

src, out = Path(sys.argv[1]), Path(sys.argv[2])
audio = out.with_suffix(".film_audio.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(audio)], check=True)
words = json.loads((HERE / "assets" / "vo_words.json").read_text())
last_word = max(w["e"] for w in words)
smash = max(w["t"] for w in words) + 0.1                       # voice.html: cutC = start of "voice" + 0.1
last = max(last_word, smash + TITLE_READ_S) if TITLE_READ_S > 0 else last_word
gain = C.MASTER_LUFS - measure_loudness(audio)["integrated"]
r = assemble(src, audio, last, out, gain_db=gain)
print(json.dumps(r["times"]))
m = correct_master(out, out.with_name(out.stem + "-m.mp4"))
print(m)
final = Path(m["path"])
info = {"film": str(src), "final": str(final), "last_word_end": last_word, "smash": round(smash, 3), "content_end": round(last, 3),
        "gain_db": round(gain, 3), "correction_db": m.get("correction_db", 0.0), **endcard_times(last),
        "endcard_video": str(C.ENDCARD_VIDEO), "like_subscribe": str(C.LIKE_SUBSCRIBE), "endcard_sfx": str(C.ENDCARD_SFX),
        "xfade_s": C.XFADE_DURATION_S, "limiter": C.MASTER_LIMITER}
out.with_suffix(".json").write_text(json.dumps(info, indent=1))
print("wrote", out.with_suffix(".json"))
audio.unlink()
