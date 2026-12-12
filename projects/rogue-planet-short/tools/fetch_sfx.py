"""Re-download the CC0 recordings in audio/rec/ (they are not committed: about 400 MB), verify each licence on its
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
    ["ice_crack", "fs", "737896", "lake ice cracking, dispersive 'pew' booms", "Vrymaa", "https://cdn.freesound.org/previews/737/737896_13973196-hq.ogg", 58.1428],
    ["ice_crack2", "fs", "563979", "singing-ice chirps from rocks thrown on ice (hydrophone)", "cabled_mess", "https://cdn.freesound.org/previews/563/563979_5450487-hq.ogg", 37.7383],
    ["ice_groan", "fs", "735401", "ice creaking / groaning (sound design, pitched-down leather)", "Vrymaa", "https://cdn.freesound.org/previews/735/735401_13973196-hq.ogg", 49.2001],
    ["ice_groan2", "fs", "549014", "ice field moving and rumbling (real)", "AlBundyX", "https://cdn.freesound.org/previews/549/549014_135898-hq.ogg", 8.92719],
    ["wind_cold", "bsb", "0595", "steady cold whistling wind (Foley wind machine)", "/wind-s0595.html", "", "01:30"],
    ["wind_cold2", "fs", "628850", "Nor'easter snowstorm wind (real blizzard)", "sysdub", "https://cdn.freesound.org/previews/628/628850_13598778-hq.ogg", 42.5163],
    ["snow_steps", "fs", "496244", "footsteps in deep snow", "tosha73", "https://cdn.freesound.org/previews/496/496244_10725617-hq.ogg", 30.5],
    ["snow_steps2", "bsb", "3363", "quick steps in snow (Foley)", "/steps-in-the-snow-3-s3363.html", "", "00:31"],
    ["waves", "fs", "702928", "small gentle waves on a beach", "rodrigovaz", "https://cdn.freesound.org/previews/702/702928_252944-hq.ogg", 56.5473],
    ["waves2", "fs", "459813", "waves on a sand bar", "plantmonkey", "https://cdn.freesound.org/previews/459/459813_182472-hq.ogg", 61.2237],
    ["birds", "fs", "611453", "dawn chorus (Wicklow, Ireland)", "Synge101", "https://cdn.freesound.org/previews/611/611453_13531950-hq.ogg", 96.1707],
    ["birds2", "bsb", "0222", "birds waking at dawn, countryside", "/awakening-birds-s0222.html", "", "02:55"],
    ["underwater", "fs", "815116", "underwater at the seashore, low rumble bed", "L.Finck", "https://cdn.freesound.org/previews/815/815116_14042309-hq.ogg", 82.0153],
    ["underwater2", "fs", "841320", "hydrophone under lake ice", "notsawry", "https://cdn.freesound.org/previews/841/841320_5645706-hq.ogg", 89.0],
    ["bubbles", "fs", "349885", "bubbles in a water tank (hydrophone)", "thaighaudio", "https://cdn.freesound.org/previews/349/349885_2205380-hq.ogg", 45.5458],
    ["bubbles2", "fs", "208816", "underwater bubbles in a swimming pool", "felix.blume", "https://cdn.freesound.org/previews/208/208816_1661766-hq.ogg", 33.3249],
    ["vent_hiss", "fs", "441152", "geyser / fumarole field steam roar (Sol de Manana)", "keng-wai-chane-chick-te", "https://cdn.freesound.org/previews/441/441152_7522579-hq.ogg", 83.312],
    ["vent_hiss2", "fs", "829623", "hot spring, Furnas caldeiras", "Nox_Sound", "https://cdn.freesound.org/previews/829/829623_9250976-hq.ogg", 30.0002],
    ["fire", "fs", "350757", "campfire crackle", "aerror", "https://cdn.freesound.org/previews/350/350757_2472895-hq.ogg", 39.5635],
    ["fire2", "bsb", "0988", "big branch fire crackle", "/big-branching-fire-2-s0988.html", "", "01:17"],
    ["hum_machine", "fs", "362246", "nuclear power plant pump room hum", "joneekemp", "https://cdn.freesound.org/previews/362/362246_568689-hq.ogg", 70.7444],
    ["hum_machine2", "fs", "870509", "coal power plant interior hum", "CHallSmith", "https://cdn.freesound.org/previews/870/870509_18412227-hq.ogg", 90.3496],
    ["lift", "fs", "186731", "old freight elevator: doors, motor run", "zaphod1984", "https://cdn.freesound.org/previews/186/186731_3301879-hq.ogg", 35.0],
    ["lift2", "bsb", "1712", "small elevator, 6 floors", "/elevator-6-floors-s1712.html", "", "00:42"],
    ["drill", "fs", "639019", "rock drill motor inside an underground mine", "felix.blume", "https://cdn.freesound.org/previews/639/639019_1661766-hq.ogg", 57.0],
    ["drill2", "bsb", "0552", "jackhammer on concrete, bursts", "/jackhammer-on-concrete-s0552.html", "", "01:22"],
    ["drips", "fs", "343742", "drips in a lava cave", "rucisko", "https://cdn.freesound.org/previews/343/343742_2978883-hq.ogg", 75.5337],
    ["drips2", "fs", "725340", "melting ice stalactites in a cave", "Sacha.Julien", "https://cdn.freesound.org/previews/725/725340_14889307-hq.ogg", 74.0766],
    ["crowd", "fs", "870659", "distant walla in a large stone hall", "CHallSmith", "https://cdn.freesound.org/previews/870/870659_18412227-hq.ogg", 89.0848],
    ["crowd2", "fs", "733848", "reverberant crowd murmur in a big hall", "Salom\u00e9_Lubczanski", "https://cdn.freesound.org/previews/733/733848_7796757-hq.ogg", 105.793],
    ["sprinkler", "fs", "529034", "field watering sprinklers, spray", "SinewaveLab", "https://cdn.freesound.org/previews/529/529034_7552915-hq.ogg", 69.0844],
    ["sprinkler2", "fs", "433690", "impact sprinklers on a field", "Garuda1982", "https://cdn.freesound.org/previews/433/433690_2061858-hq.ogg", 41.819],
    ["ice_tinkle", "fs", "677716", "small icicle pieces clinking", "AugustSandberg", "https://cdn.freesound.org/previews/677/677716_1934171-hq.ogg", 17.38],
    ["ice_tinkle2", "fs", "264420", "small icicles breaking and falling", "RMSound", "https://cdn.freesound.org/previews/264/264420_4582664-hq.ogg", 13.7333],
    ["thunder", "bsb", "3181", "single long thunder roll, no rain", "/thunder-8-s3181.html", "", "00:42"],
    ["thunder2", "fs", "577315", "long distant rolling thunder, light rain", "TRP", "https://cdn.freesound.org/previews/577/577315_97550-hq.ogg", 33.5505],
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


credits = ["# Sound credits: Could We Survive on a Rogue Planet With No Sun?", "",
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
