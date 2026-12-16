"""Separate audio files for the FINAL cut (film + end card), so voice, sound effects and music can be edited apart.

  python export_stems.py renders/flat6-p1-final.json OUT_DIR

Rebuilds endcard.py's audio graph one stem at a time, with the same times, fades and master gain:
  voice.wav  narration (the line through the door is already processed) + the channel's "Like and subscribe" line
  sfx.wav    every sound effect and background + the end card's sound effect (endcard-audio.wav)
  music.wav  the score + the end card video's own audio bed
Each is 48 kHz 24-bit stereo, starts at 0.000 s and runs the full final length, so dropping the three on one timeline
rebuilds the mix. The only processing they don't carry is the master's final peak limiter (alimiter at -2.05 dBFS),
which touches only the loudest instants. Also writes the picture alone (no audio) and checks that the stems add up to
the MP4's soundtrack.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
SR = 48000
info = json.loads(Path(sys.argv[1]).read_text())
OUT = Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
xs, xe, like_at, total = info["xfade_start"], info["xfade_end"], info["like_at"], info["total"]
XF, g = info["xfade_s"], 10 ** ((info["gain_db"] + info.get("correction_db", 0.0)) / 20)   # same gain as the final MP4
N = int(round(total * SR))


def decode(path, start=None, dur=None):
    """any audio (or a video's audio) -> float stereo 48 kHz"""
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-vn", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_f32le", f.name]
        subprocess.run(cmd, check=True)
        sr, x = wavfile.read(f.name)
    return x.astype(np.float64)


def read_wav(path):
    """the film's own stems: mono is copied to both channels at full level, as the HyperFrames renderer does
    (ffmpeg's -ac 2 would put a mono file 3 dB down in each channel)"""
    sr, x = wavfile.read(path)
    assert sr == SR
    x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
    return np.stack([x, x], 1) if x.ndim == 1 else x


def film_part(name):
    """the film stem trimmed at the end of the crossfade and faded out across it (afade t=out, linear)"""
    x = read_wav(HERE / "assets" / name)[: int(xe * SR)]
    t = np.arange(len(x)) / SR
    return x * np.clip(1 - (t - xs) / XF, 0, 1)[:, None]


def place(buf, x, at):
    i = int(round(at * SR))
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


card_bed = decode(info["endcard_video"])
card_bed *= np.clip(np.arange(len(card_bed)) / SR / XF, 0, 1)[:, None]          # afade t=in over the crossfade
stems = {k: np.zeros((N, 2)) for k in ("voice", "sfx", "music")}
place(stems["voice"], film_part("vo.wav"), 0.0)
place(stems["voice"], decode(info["like_subscribe"]), like_at)   # mono clip: amix upmixes it 3 dB down per channel, as decode() does
place(stems["sfx"], film_part("sfx.wav"), 0.0)
place(stems["sfx"], decode(info["endcard_sfx"]), xs)
place(stems["music"], film_part("music.wav"), 0.0)
place(stems["music"], card_bed, xs)
for k in stems:
    stems[k] *= g


def lufs(path):
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = [l for l in r.splitlines() if "I:" in l and "LUFS" in l][-1].split()[1]
    p = [l for l in r.splitlines() if "Peak:" in l][-1].split()[1]
    return float(i), float(p)


for k, x in stems.items():
    tmp = OUT / f"{k}.f32.wav"
    wavfile.write(tmp, SR, np.clip(x, -1, 1).astype(np.float32))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-c:a", "pcm_s24le", str(OUT / f"{k}.wav")], check=True)
    tmp.unlink()
    i, p = lufs(OUT / f"{k}.wav")
    print(f"{k:6s} {OUT / (k + '.wav')}: {total:.3f} s, {i:6.1f} LUFS, true peak {p:5.1f} dBFS")

# the picture alone
final = HERE / info["final"] if not Path(info["final"]).is_absolute() else Path(info["final"])
video_only = OUT.parent / (HERE.name + "-video-only.mp4")      # <project folder>-video-only.mp4
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-an", "-c:v", "copy", str(video_only)], check=True)
print("picture only:", video_only)

# do the stems add up to the MP4's soundtrack?
mp4 = decode(final)[:N]
s = sum(stems.values())[: len(mp4)]
lag = np.argmax(np.correlate(mp4[SR * 10:SR * 12, 0], s[SR * 10:SR * 12, 0], "full")) - (2 * SR - 1)
db = lambda v: 10 * np.log10(np.mean(np.square(v)) + 1e-20)
if lag > 0:
    a_, b_ = mp4[lag:], s[: len(mp4) - lag]
else:
    a_, b_ = mp4[: len(mp4) + lag], s[-lag:]
res = a_ - b_
print(f"sum of stems vs MP4 audio: the MP4's soundtrack sits {lag / SR * 1000:.1f} ms late (AAC encoder delay from the end-card encodes); "
      f"aligned, the stems match it to {db(res) - db(a_):.1f} dB (what's left is AAC coding and the master limiter)")
for t0 in (5, 30, 61, 72):
    i0, i1 = int(t0 * SR), int((t0 + 1.5) * SR)
    print(f"   {t0:5.1f}-{t0 + 1.5:.1f} s: residual {db(res[i0:i1]) - db(a_[i0:i1]):6.1f} dB")
