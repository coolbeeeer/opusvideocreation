"""Re-download the CC0 recordings in audio/rec/ (they are not committed: about 300 MB), verify each licence on its
own page, convert to 48 kHz stereo 16-bit WAV, and rewrite audio/rec/CREDITS.md.

  python tools/fetch_sfx.py

BigSoundBank: the full-quality BWF WAV (CC0). Freesound: CC0 sounds only, the high-quality OGG preview.
Measured cut points for each file are in audio/rec/SEGMENTS.md. Needs curl, ffmpeg and ffprobe on PATH.
"""
import re
import subprocess
from pathlib import Path

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio" / "rec"
RAW = ROOT / "audio" / "rec_raw"           # download cache (ignored by git)
OUT.mkdir(parents=True, exist_ok=True)
RAW.mkdir(parents=True, exist_ok=True)
# name, source, id, what it is for, Freesound user or BigSoundBank page, Freesound preview URL, listed length
PICK = [
    ["air_burst", "fs", "648179", "air-duster can, short and medium bursts", "Thimras", "https://cdn.freesound.org/previews/648/648179_13523612-hq.ogg", 122.819],
    ["air_burst2", "fs", "751354", "air pump release bursts, short to long", "itmightgetloud", "https://cdn.freesound.org/previews/751/751354_3625328-hq.ogg", 99.8005],
    ["ball_pit", "fs", "553890", "moving around in a ball pit (plastic balls rustling)", "elektromat", "https://cdn.freesound.org/previews/553/553890_8905184-hq.ogg", 12.567],
    ["breath_mask", "fs", "435825", "calm breathing inside a Soviet GP-5 gas mask", "Nuclearoid", "https://cdn.freesound.org/previews/435/435825_8915763-hq.ogg", 41.157],
    ["bubbles", "fs", "349885", "bubbles in a water tank (hydrophone)", "thaighaudio", "https://cdn.freesound.org/previews/349/349885_2205380-hq.ogg", 45.5458],
    ["crowd", "fs", "870659", "distant walla in a large stone hall", "CHallSmith", "https://cdn.freesound.org/previews/870/870659_18412227-hq.ogg", 89.0848],
    ["drips2", "fs", "725340", "melting ice stalactites in a cave", "Sacha.Julien", "https://cdn.freesound.org/previews/725/725340_14889307-hq.ogg", 74.0766],
    ["fabric_snap", "fs", "627628", "large bedsheet snaps and fast movements, strong low end", "ValentinPetiteau", "https://cdn.freesound.org/previews/627/627628_10443988-hq.ogg", 35.8978],
    ["fabric_snap2", "bsb", "3426", "big swing rope creaking under load (contact mic)", "/big-rope-s3426.html", "", "00:47"],
    ["geiger", "fs", "555934", "Eberline E-120 Geiger counter sweeping to a hotspot", "cookies+policy", "https://cdn.freesound.org/previews/555/555934_10713160-hq.ogg", 15.88],
    ["geiger2", "fs", "616513", "Geiger counter (Mazur PRM-9000), low to intense over 2 min", "JustLaz", "https://cdn.freesound.org/previews/616/616513_13566779-hq.ogg", 123.117],
    ["gravel_pour", "fs", "179341", "gravel pile trickling / settling (with a few hits on the pile)", "lolamadeus", "https://cdn.freesound.org/previews/179/179341_544580-hq.ogg", 12.7543],
    ["gravel_pour2", "fs", "271130", "continuous dry gravel pour, slow start then full flow", "sassyde", "https://cdn.freesound.org/previews/271/271130_726633-hq.ogg", 23.5243],
    ["metal_clunk2", "fs", "480869", "four metallic latch clunks", "C3Sabertooth", "https://cdn.freesound.org/previews/480/480869_4559208-hq.ogg", 8.0],
    ["motor_spinup", "fs", "449489", "Dremel motor on/off and slow speed ramps (rising whine)", "rodrigocswm", "https://cdn.freesound.org/previews/449/449489_8667144-hq.ogg", 46.8636],
    ["paper_throw", "fs", "418634", "pile of paper thrown into the air, flutter and landing", "Mikes-MultiMedia", "https://cdn.freesound.org/previews/418/418634_5632532-hq.ogg", 24.2523],
    ["park_ambience", "fs", "841514", "park: birds, distant playground (Queens Park, Invercargill)", "vhio", "https://cdn.freesound.org/previews/841/841514_15774433-hq.ogg", 423.573],
    ["rock_crack", "fs", "843339", "concrete chunks cracking on impact (denoised, 4 events)", "loganzsound", "https://cdn.freesound.org/previews/843/843339_16682330-hq.ogg", 8.83492],
    ["rock_crack2", "fs", "109360", "stone breaking into pieces on landing (low)", "SoundCollectah", "https://cdn.freesound.org/previews/109/109360_1868848-hq.ogg", 4.59375],
    ["rockfall", "fs", "381645", "small boulders crashing and rolling down a slope (4 falls)", "AlanCat", "https://cdn.freesound.org/previews/381/381645_5486695-hq.ogg", 31.5798],
    ["rockfall2", "fs", "550342", "stones falling, dense rubble / debris (Foley, 5 takes)", "Nox_Sound", "https://cdn.freesound.org/previews/550/550342_9250976-hq.ogg", 28.0],
    ["room_hum", "fs", "652477", "control room / server room air-conditioning room tone", "mbezzola", "https://cdn.freesound.org/previews/652/652477_537412-hq.ogg", 189.475],
    ["servo2", "fs", "520514", "SG90 micro servo moves (Arduino)", "gpag1", "https://cdn.freesound.org/previews/520/520514_3268195-hq.ogg", 55.9279],
    ["stream", "fs", "559955", "small forest stream trickling, mic 10 cm above the water", "Cinetony", "https://cdn.freesound.org/previews/559/559955_5985747-hq.ogg", 60.0005],
]


def curl(url, out):
    tmp = out.with_suffix(out.suffix + ".part")
    subprocess.run(["curl", "-sL", "-A", UA, "--fail", "--retry", "3", url, "-o", str(tmp)], check=True)
    tmp.rename(out)                     # only complete downloads get the real name


def dur_of(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def length_s(v):
    if isinstance(v, (int, float)):
        return float(v)
    try:
        m, s = str(v).split(":")[-2:]
        return int(m) * 60 + int(s)
    except ValueError:
        return 0.0


credits = ["# Sound credits: Could We Live Inside a Hollowed-Out Asteroid?", "",
           "All recordings are CC0 (public domain dedication); credit is not required but listed here.",
           "Licence checked on each sound's own page at download time. Converted to 48 kHz stereo 16-bit WAV.", "",
           "| file | purpose | source URL | author | licence check |", "|---|---|---|---|---|"]
bad = 0
for name, src, sid, what, who, ogg, listed in PICK:
    try:
        if src == "bsb":
            url_page = "https://bigsoundbank.com" + who
            page = RAW / f"bsb_{sid}.html"
            if not page.exists():
                curl(url_page, page)
            h = page.read_text(errors="ignore")
            ok = "CC0" in h or "publicdomain/zero" in h
            raw = RAW / f"bsb_{sid}.wav"
            if not raw.exists():
                curl(f"https://bigsoundbank.com/UPLOAD/bwf-en/{sid}.wav", raw)
            author, lic = "Joseph Sardin (BigSoundBank)", ("CC0 (page shows CC0)" if ok else "CHECK: CC0 not found on page")
        else:
            url_page = f"https://freesound.org/people/{who}/sounds/{sid}/"
            page = RAW / f"fs_{sid}.html"
            if not page.exists():
                curl(url_page, page)
            m = re.search(r'href="(https?://creativecommons\.org/[^"]+)"', page.read_text(errors="ignore"))
            ok = bool(m) and "publicdomain/zero" in m.group(1)
            raw = RAW / f"fs_{sid}.ogg"
            if not raw.exists():
                curl(ogg, raw)
            author, lic = who + " (Freesound)", ("CC0 (page links publicdomain/zero/1.0)" if ok else "NOT CC0: check the page")
        if not ok:
            bad += 1
        out = OUT / f"{name}.wav"
        if not out.exists() or dur_of(out) < 0.5:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(out)], check=True)
        d, expect = dur_of(out), length_s(listed)
        warn = f"  LENGTH {d:.1f}s vs listed {expect:.1f}s" if expect and abs(d - expect) > 1.5 else ""
        print(f"{name:14s} {src}:{sid:7s} {d:7.1f}s  {lic}{warn}")
        credits.append(f"| {name}.wav | {what} | {url_page} | {author} | {lic} |")
    except Exception as e:  # noqa: BLE001 (report and carry on with the rest)
        bad += 1
        print(f"{name:14s} FAILED {e}")
        credits.append(f"| {name}.wav | {what} | {src}:{sid} | | FAILED |")
(OUT / "CREDITS.md").write_text("\n".join(credits) + "\n")
print(f"done, {len(PICK)} files, {bad} problems")
