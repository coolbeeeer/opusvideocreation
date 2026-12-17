"""Record one Fish Audio clip per film.json line into clips/ (01.wav, 02.wav, ...), then run
`python vo.py --clips clips/`.

Locked Wondenza voice: model 1d866ca2766944489ae05da868809c15 ("Modern Tech Storyteller"), engine s2.1-pro-free,
one steady pace (0.85) for every clip, never sped up. The key comes from the environment (FISH_AUDIO_API_KEY) and
is never printed or written anywhere. Same request as tools/wondenza-audio/voice.py (commit 3335029).

  python fish_clips.py            record every line that has no clip yet
  python fish_clips.py 5 7        re-record lines 5 and 7
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

# Local-VM adaptation (2026-12-16): the key is not in the environment here. It
# lives in the registered custom.fish-audio connection and is applied as a
# surrogate by dynamic_credentials.py; the raw key is never read or printed.
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "film.json").read_text())
MODEL, ENGINE, PACE = CFG["fish_model"], CFG.get("fish_engine", "s2.1-pro-free"), CFG.get("speed", 0.85)   # from film.json
OUT = HERE / "clips"
OUT.mkdir(exist_ok=True)


def synth(text: str, path: Path) -> None:
    body = {"text": text, "reference_id": MODEL, "format": "wav", "latency": "balanced", "language": "en"}   # the request the earlier Shorts used
    if PACE != 1.0:                     # Fish's speed control time-stretches the take; leave it out at natural pace
        body["prosody"] = {"speed": PACE}
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=json.dumps(body).encode(), method="POST")
    req.add_header("Content-Type", "application/json")
    add_surrogate_to_request(req, "custom.fish-audio", allowed_hosts=["api.fish.audio"])
    req.add_header("model", ENGINE)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data = r.read()
            if not data:
                raise RuntimeError("empty response")
            path.write_bytes(data)
            return
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:300]
            if e.code in (429, 500, 502, 503) and attempt < 3:
                time.sleep(5 * (attempt + 1))
                continue
            raise SystemExit(f"Fish Audio HTTP {e.code}: {detail}")


want = {int(a) for a in sys.argv[1:]}
for i, line in enumerate(CFG["lines"], 1):
    path = OUT / f"{i:02d}.wav"
    if (want and i not in want) or (not want and path.exists()):
        continue
    synth(line.get("say", line["text"]), path)   # "say": the spoken form when it must differ from the caption text
    print(f"{path.name}: {path.stat().st_size / 1e3:.0f} kB  {line['text']}")
