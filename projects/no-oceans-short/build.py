"""Build the film skeleton from film.json + the measured word times. Vertical-aware (width/height from film.json).

Writes:
  assets/timing.js     window.VO = { words: [[key, start, end]], scenes, lines, film, caps }
  assets/timing.json   the same data for the Python audio scripts
  captions.srt         burned-in caption chunks, also for uploading as a subtitle track
  index.html           root composition: one host per scene, the captions layer, and the audio stems in assets/
Also rewrites data-duration inside compositions/<id>.html to match its host.

Scene boundaries: the first scene starts at 0, every later scene starts halfway through the pause before its first
line, and the last scene ends at the end of the film. Re-run after every voiceover change and after mixing audio.
"""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "film.json").read_text())
W, H, FPS = int(CFG.get("width", 1920)), int(CFG.get("height", 1080)), int(CFG.get("fps", 30))
vt = json.loads((HERE / "assets" / "vo_timing.json").read_text())
words = json.loads((HERE / "assets" / "vo_words.json").read_text())
FILM = float(vt["film"])
key = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

lines = {}
for w in words:
    L = lines.setdefault(w["line"], {"line": w["line"], "start": w["t"], "end": w["e"]})
    L["start"], L["end"] = min(L["start"], w["t"]), max(L["end"], w["e"])
lines = [lines[k] for k in sorted(lines)]
LB = {l["line"]: l for l in lines}

scenes, ids = {}, [s["id"] for s in CFG["scenes"]]
for i, sc in enumerate(CFG["scenes"]):
    first = min(sc["lines"])
    start = 0.0 if i == 0 else round((LB[first - 1]["end"] + LB[first]["start"]) / 2, 3)
    scenes[sc["id"]] = {"start": start, "mood": sc.get("mood", "glow")}
for i, k in enumerate(ids):
    end = scenes[ids[i + 1]]["start"] if i + 1 < len(ids) else FILM
    scenes[k]["end"] = round(end, 3)
    scenes[k]["dur"] = round(end - scenes[k]["start"], 3)

# ------------------------------------------------------------------ caption chunks (2-3 words, broken at punctuation and pauses)
display = [tok for l in CFG["lines"] for tok in l["text"].split()]
assert len(display) == len(words), "film.json and vo_words.json disagree; re-run align.py"
WEAK = {"a", "an", "the", "of", "in", "to", "by", "with", "from", "its", "their", "your", "and", "can", "one", "is", "was", "as", "who", "they", "more", "much", "certain", "had", "you"}
# phrases end at punctuation, pauses over 0.35 s and line ends; each phrase is then split into chunks of 1-5 words
# (at most 640 px wide in the caption font) by the cheapest split: chunks near 13 characters, never ending on a weak word like "the"
# or "to", no lone short words, and pairs that belong together ("carbon dioxide", "fatty acids") kept whole.
PAIRS = {("your", "brain"), ("your", "brain's"), ("brain's", "default"), ("default", "mode"), ("mode", "network"), ("cringiest", "moments"),
         ("waved", "back"), ("the", "person"), ("person", "behind"), ("other", "people"), ("your", "past"), ("stress", "hormone"),
         ("hormone", "cortisol"), ("the", "brain's"), ("brain's", "alarm"), ("lock", "memories"), ("memories", "in"), ("harshest", "audience"),
         ("embarrassing", "tshirt"), ("the", "room"), ("a", "quarter"), ("offkey", "karaoke"), ("unbroken", "rem"), ("rem", "sleep"),
         ("next", "morning"), ("the", "sting"), ("sting", "out"), ("the", "friend"), ("embarrassing", "moment"), ("long", "video"), ("the", "link"),
         ("less", "harshly"), ("one", "study"), ("one", "of"), ("the", "strongest"),
         ("blue", "sun"), ("ultraviolet", "light"), ("five", "minutes"), ("blinding", "white"),
         ("severe", "sunburn"), ("yellow", "sun"),
         ("no", "oceans"), ("71", "percent"), ("97", "percent"), ("90", "percent"), ("the", "ocean"),
         ("sea", "floor"), ("biggest", "desert"), ("coastal", "cities"), ("rain", "stops"),
         ("half", "the"), ("the", "rainforest"), ("lungs", "of")}
ADV = {"a":0.568,"b":0.62,"c":0.484,"d":0.62,"e":0.555,"f":0.402,"g":0.626,"h":0.606,"i":0.281,"j":0.287,"k":0.58,"l":0.348,"m":0.902,"n":0.606,"o":0.602,"p":0.62,"q":0.62,"r":0.434,"s":0.496,"t":0.426,"u":0.601,"v":0.542,"w":0.868,"x":0.572,"y":0.541,"z":0.487,"A":0.763,"B":0.702,"C":0.688,"D":0.786,"E":0.636,"F":0.611,"G":0.765,"H":0.786,"I":0.322,"J":0.488,"K":0.729,"L":0.585,"M":0.948,"N":0.792,"O":0.802,"P":0.676,"Q":0.802,"R":0.705,"S":0.637,"T":0.644,"U":0.775,"V":0.748,"W":1.088,"X":0.731,"Y":0.692,"Z":0.629,"0":0.6,"1":0.6,"2":0.6,"3":0.6,"4":0.6,"5":0.6,"6":0.6,"7":0.6,"8":0.6,"9":0.6," ":0.286,"?":0.478,".":0.268,",":0.268,";":0.268,":":0.268,")":0.334,"(":0.334,"'":0.234,"!":0.322,"-":0.398,"%":0.9,"°":0.4}
CAP_PX, CAP_GAP, CAP_MAX = 56, 16, 640          # compositions/captions.html: 56 px Nunito Black, 16 px between words; safe width


def cap_width(c):
    return sum(sum(ADV.get(ch, 0.58) for ch in t) * CAP_PX for t, _ in c) + CAP_GAP * (len(c) - 1)
phrases, cur = [], []
for tok, w in zip(display, words):
    if cur:
        prev_tok, prev_w = cur[-1]
        if prev_tok[-1] in ".?!,;:" or w["t"] - prev_w["e"] > 0.35 or w["line"] != prev_w["line"]:
            phrases.append(cur)
            cur = []
    cur.append((tok, w))
phrases.append(cur)


def chunk_cost(c):
    text = " ".join(t for t, _ in c)
    cost = 2.0 + (len(text) - 13) ** 2 / 30          # 2 per chunk: fewer, fuller chunks when they fit
    if key(c[-1][0]) in WEAK and c[-1][0][-1] not in ".?!,;:":
        cost += 4 if key(c[-1][0]) == "is" else 12    # "rabies is | almost always fatal." reads fine
    if len(c) == 1 and len(text) < 9:
        cost += 5
    cost += {4: 1, 5: 1.5}.get(len(c), 0)
    return cost


caps = []
for ph in phrases:
    n = len(ph)
    best = [0.0] + [1e9] * n
    back = [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - 5), j):
            c = ph[i:j]
            if cap_width(c) > CAP_MAX and j - i > 1:
                continue
            split = 0 if i == 0 else 20 * ((key(ph[i - 1][0]), key(ph[i][0])) in PAIRS)
            v = best[i] + chunk_cost(c) + split
            if v < best[j]:
                best[j], back[j] = v, i
    cuts, j = [], n
    while j > 0:
        cuts.append((back[j], j))
        j = back[j]
    caps.extend(ph[i:j] for i, j in reversed(cuts))
chunks = []
for i, c in enumerate(caps):
    t0 = c[0][1]["t"] - 0.04
    nxt = caps[i + 1][0][1]["t"] - 0.04 if i + 1 < len(caps) else FILM
    t1 = min(nxt, c[-1][1]["e"] + 0.45)
    chunks.append({"start": round(t0, 3), "end": round(t1, 3), "line": c[0][1]["line"], "words": [[t, round(w["t"], 3)] for t, w in c]})


def srt_time(t):
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


(HERE / "captions.srt").write_text("".join(f"{i + 1}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n{' '.join(t for t, _ in c['words'])}\n\n"
                                          for i, c in enumerate(chunks)))

# film.json "caption_skip_lines": lines whose words are already on screen as the title; kept in captions.srt only
SKIP = set(CFG.get("caption_skip_lines", []))
burn = [c for c in chunks if c["line"] not in SKIP]
payload = {"words": [[key(w["w"]), w["t"], w["e"]] for w in words], "scenes": scenes, "film": FILM, "open": vt["open"],
           "vo_end": lines[-1]["end"], "lines": lines, "caps": burn if CFG.get("captions", True) else [], "W": W, "H": H}
(HERE / "assets" / "timing.json").write_text(json.dumps(payload))
(HERE / "assets" / "timing.js").write_text("window.VO = " + json.dumps(payload) + ";\n")

hosts = []
all_comps = list(scenes.items()) + ([("captions", {"start": 0.0, "dur": FILM})] if CFG.get("captions", True) else [])
for z, (k, s) in enumerate(all_comps):
    lane = ' data-track-index="2" data-track-kind="captions"' if k == "captions" else ' data-track-index="1"'
    hosts.append(f'      <div id="host-{k}" class="scene" style="z-index:{z + 1}" data-composition-id="{k}" data-composition-src="compositions/{k}.html" '
                 f'data-start="{s["start"]}" data-duration="{s["dur"]}"{lane} data-width="{W}" data-height="{H}"></div>')
    comp = HERE / "compositions" / f"{k}.html"
    if comp.exists():
        txt = comp.read_text()
        comp.write_text(re.sub(r'(data-composition-id="%s"[^>]*?data-duration=")[0-9.]+(")' % k, r"\g<1>%s\g<2>" % s["dur"], txt, count=1))
    else:
        print(f"WARNING: compositions/{k}.html does not exist yet")

mouth = '    <script src="assets/mouth.js"></script>\n' if (HERE / "assets" / "mouth.js").exists() else ""   # lipsync.py: the on-camera line
audio = [f'      <audio id="track-{n}" src="assets/{n}.wav" data-start="0" data-duration="{FILM}" data-track-index="{10 + i}" data-volume="1"></audio>'
         for i, n in enumerate(["vo", "sfx", "music"]) if (HERE / "assets" / f"{n}.wav").exists()]

(HERE / "index.html").write_text(f"""<!doctype html>
<html lang="en" data-resolution="{'portrait' if H > W else 'landscape'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <style>
      /* Self-hosted fonts: the Google Fonts css2 fails in this VM's headless Chrome (ERR_TUNNEL_CONNECTION_FAILED)
         three checks in a row, while curl reaches it fine. These woff2 files are byte-identical to the ones the
         css2 above used to serve (Nunito and Yanone Kaffeesatz are variable fonts, so one file covers 800/900
         and 400/700). Copied from the black-hole film's assets/fonts. */
      @font-face {{ font-family: "Nunito"; font-style: normal; font-weight: 800; font-display: block; src: url("assets/fonts/nunito-800.woff2") format("woff2"); }}
      @font-face {{ font-family: "Nunito"; font-style: normal; font-weight: 900; font-display: block; src: url("assets/fonts/nunito-900.woff2") format("woff2"); }}
      @font-face {{ font-family: "Nunito"; font-style: italic; font-weight: 800; font-display: block; src: url("assets/fonts/nunito-800italic.woff2") format("woff2"); }}
      @font-face {{ font-family: "Yanone Kaffeesatz"; font-style: normal; font-weight: 400; font-display: block; src: url("assets/fonts/yanone-400.woff2") format("woff2"); }}
      @font-face {{ font-family: "Yanone Kaffeesatz"; font-style: normal; font-weight: 700; font-display: block; src: url("assets/fonts/yanone-700.woff2") format("woff2"); }}
    </style>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="assets/timing.js"></script>
{mouth}    <script src="assets/kit.js"></script>
    <script src="assets/kit-plus.js"></script>
    <script src="assets/kit-rig.js"></script>
    <script src="assets/kit-ocean.js"></script>
    <script src="assets/kit-human.js"></script>
    <script src="assets/kit-space.js"></script>
    <script src="assets/kit-rogue.js"></script>
    <script src="assets/kit-asteroid.js"></script>
    <script src="assets/earth-land.js"></script>
    <script src="assets/kit-sun.js"></script>
    <script src="assets/kit-blue.js"></script>
    <script src="assets/kit-oceans.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #0b0a24; }}
      #root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; font-family: "Nunito", sans-serif; }}
      .scene {{ position: absolute; inset: 0; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{FILM}" data-width="{W}" data-height="{H}" data-fps="{FPS}">
{chr(10).join(hosts)}
{chr(10).join(audio)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
      tl.set({{}}, {{}}, {FILM});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
""")
for k, s in scenes.items():
    print(f"{k:10s} {s['start']:6.2f} - {s['end']:6.2f}  ({s['dur']:.2f} s, mood {s['mood']})")
print(f"film {FILM} s at {W}x{H}; {len(chunks)} caption chunks; audio tracks mounted: {len(audio)} of 3")
