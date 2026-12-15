"""Re-download the CC0 recordings in audio/rec/ (they are not committed: about 350 MB), verify each licence on its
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
    ["bedsheet", "fs", "856380", "bed sheets and blanket rustling, body turning over (Foley, no voice)", "adina.trx", "https://cdn.freesound.org/previews/856/856380_10427641-hq.ogg", 81.1743],
    ["birds", "fs", "611453", "dawn chorus (Wicklow, Ireland)", "Synge101", "https://cdn.freesound.org/previews/611/611453_13531950-hq.ogg", 96.1707],
    ["cicadas", "bsb", "3002", "many cicadas in nature, dense steady midday buzz", "/cicadas-s3002.html", "", "00:49"],
    ["clock_tick", "fs", "784052", "mechanical wall clock ticking, one tick per second, close", "LukaCafuka", "https://cdn.freesound.org/previews/784/784052_16236894-hq.ogg", 35.0293],
    ["curtain", "fs", "352864", "curtains quickly opened and closed on a rail (9 swishes)", "PotatokingXII", "https://cdn.freesound.org/previews/352/352864_4187409-hq.ogg", 15.5],
    ["desert_wind", "fs", "215853", "strong steady dry wind hissing through dry grass, open field (Texas)", "felix.blume", "https://cdn.freesound.org/previews/215/215853_1661766-hq.ogg", 361.0],
    ["dusk_crickets", "bsb", "1880", "evening meadow: field crickets chorus, rare frogs (France, 10 pm in May)", "/campaign-at-night-4-s1880.html", "", "05:00"],
    ["ice_crack", "fs", "737896", "lake ice cracking, dispersive 'pew' booms", "Vrymaa", "https://cdn.freesound.org/previews/737/737896_13973196-hq.ogg", 58.1428],
    ["leaves_rustle", "fs", "836390", "leaves brushed by hand, close (7 gentle brushes)", "newtad1", "https://cdn.freesound.org/previews/836/836390_10255582-hq.ogg", 18.0],
    ["paper_throw", "fs", "418634", "pile of paper thrown into the air, flutter and landing", "Mikes-MultiMedia", "https://cdn.freesound.org/previews/418/418634_5632532-hq.ogg", 24.2523],
    ["park_ambience", "fs", "841514", "park: birds, distant playground (Queens Park, Invercargill)", "vhio", "https://cdn.freesound.org/previews/841/841514_15774433-hq.ogg", 423.573],
    ["room_hum", "fs", "652477", "control room / server room air-conditioning room tone", "mbezzola", "https://cdn.freesound.org/previews/652/652477_537412-hq.ogg", 189.475],
    ["thunder2", "fs", "577315", "long distant rolling thunder, light rain", "TRP", "https://cdn.freesound.org/previews/577/577315_97550-hq.ogg", 33.5505],
    ["water_rush", "fs", "547231", "canal sluice flowing at maximum, close (Canal du Midi, Moissac)", "LPA134", "https://cdn.freesound.org/previews/547/547231_424694-hq.ogg", 32.1612],
    ["waves", "fs", "702928", "small gentle waves on a beach", "rodrigovaz", "https://cdn.freesound.org/previews/702/702928_252944-hq.ogg", 56.5473],
    ["wind_cold", "bsb", "0595", "steady cold whistling wind (Foley wind machine)", "/wind-s0595.html", "", "01:30"],
    ["wind_cold2", "fs", "628850", "Nor'easter snowstorm wind (real blizzard)", "sysdub", "https://cdn.freesound.org/previews/628/628850_13598778-hq.ogg", 42.5163],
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


credits = ["# Sound credits: What If the Sun Never Set?", "",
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
