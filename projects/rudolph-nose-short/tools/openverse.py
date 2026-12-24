"""Openverse audio for Wondenza films: search, check licences, download, write credits.

The channel rule (.kiro/steering/wondenza-audio.md): every music track and every sound effect comes from the Openverse
Audio API (https://api.openverse.org/v1/audio/?q=...), licensed CC0 or CC BY only. Never NC, ND or SA, never a public
domain mark or anything else, and never synthesised audio.

  python tools/openverse.py search "soft piano" [--music | --sfx] [--min 20] [--max 300] [--source freesound]
                                    [--pages 2] [--cc0]           list results (id, licence, source, seconds, title,
                                                                  creator, tags); cached in tools/openverse_cache/
  python tools/openverse.py info <id> [<id> ...]                  full record, licence check, landing-page check
  python tools/openverse.py fetch                                 every pick in tools/openverse_picks.json

Picks (tools/openverse_picks.json): [{"name": "crickets", "id": "<openverse id>", "kind": "sfx" | "music",
"use": "what it does in the film"}, ...]

fetch checks each licence three ways (the Openverse record's licence code, its licence URL, and the licence on the
source page itself: Freesound's page links, Wikimedia Commons' file metadata; Jamendo pages are script-only, so
Jamendo tracks rely on the Openverse record, which comes from Jamendo's own API), downloads the file, converts it to
48 kHz stereo 16-bit WAV in audio/rec/<name>.wav, and writes:
  audio/rec/CREDITS.md          every file: title, creator, licence, source page, Openverse id, what it is for
  CREDITS-DESCRIPTION.txt       the lines to paste into the video description (every CC BY item must be credited;
                                CC0 items are listed too, as a courtesy)
It stops with an error if any pick fails a check. Needs curl and ffmpeg on PATH.
"""
import json
import re
import subprocess
import sys
import time
import urllib.parse
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 Wondenza"
ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / "openverse_cache"
REC = ROOT / "audio" / "rec"
RAW = ROOT / "audio" / "rec_raw"
PICKS = ROOT / "tools" / "openverse_picks.json"
OK = {"cc0": "/publicdomain/zero/", "by": "/licenses/by/"}
for d in (CACHE, REC, RAW):
    d.mkdir(parents=True, exist_ok=True)
_last = [0.0]


def curl(url, out=None, binary=False):
    """GET with retries; 0.8 s between calls (Openverse allows 100 a minute without a key)."""
    wait = 0.8 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    for attempt in range(5):
        args = ["curl", "-sL", "-A", UA, "--retry", "3", "-w", "%{http_code}", url]
        if out:
            tmp = Path(str(out) + ".part")
            r = subprocess.run(args + ["-o", str(tmp)], capture_output=True, text=True)
            _last[0] = time.time()
            if r.stdout.strip() == "200" or r.stdout.strip() == "206":
                tmp.rename(out)
                return out
        else:
            r = subprocess.run(args, capture_output=True, text=not binary)
            _last[0] = time.time()
            body, code = r.stdout[:-3], r.stdout[-3:]
            if code == "200":
                return body
        if (r.stdout or "")[-3:] == "429":
            time.sleep(15 * (attempt + 1))
        else:
            time.sleep(2 * (attempt + 1))
    raise RuntimeError(f"download failed: {url}")


def api(path_or_query):
    key = re.sub(r"[^a-zA-Z0-9]+", "_", path_or_query)[:150]
    f = CACHE / f"{key}.json"
    if f.exists():
        return json.loads(f.read_text())
    d = json.loads(curl(API + path_or_query))
    f.write_text(json.dumps(d))
    return d


def lic_ok(r):
    lic, url = r.get("license"), r.get("license_url") or ""
    return lic in OK and OK[lic] in url and not re.search(r"by-(nc|nd|sa)|/nc|/nd|/sa", url)


def lic_name(r):
    return "CC0 1.0" if r["license"] == "cc0" else f"CC BY {r.get('license_version') or ''}".strip()


def search(q, kind=None, lo=None, hi=None, source=None, pages=1, cc0=False):
    rows = []
    for page in range(1, pages + 1):
        p = {"q": q, "license": "cc0" if cc0 else "cc0,by", "page_size": 20, "page": page}
        if kind == "music":
            p["category"] = "music"
        if source:
            p["source"] = source
        d = api("?" + urllib.parse.urlencode(p))
        rows += d.get("results", [])
        if page >= (d.get("page_count") or 1):
            break
    for r in rows:
        s = (r.get("duration") or 0) / 1000
        if (lo and s < lo) or (hi and s > hi) or not lic_ok(r):
            continue
        tags = ",".join(t["name"] for t in (r.get("tags") or [])[:10])
        print(f"{r['id']}  {lic_name(r):10s} {r['source']:15s} {s:7.1f}s  {r['title'][:60]!r} by {r['creator']}  [{tags}]")


def page_check(r):
    """The licence on the source page itself. Returns (ok, note)."""
    src, land = r["source"], r["foreign_landing_url"]
    if src == "freesound":
        for attempt in range(4):
            h = curl(land.rstrip("/") + "/")
            if "Not so fast, cowboy" not in h:
                break
            time.sleep(30)
        links = sorted(set(re.findall(r'href="https?://creativecommons\.org/([^"]+)"', h)))
        if not links:
            return False, "no licence link on the Freesound page"
        good = all(l.startswith("publicdomain/zero/") or re.match(r"licenses/by/[0-9.]+/?$", l) for l in links)
        return good, "Freesound page links " + ", ".join(links)
    if src == "wikimedia_audio":
        m = re.search(r"curid=(\d+)", land)
        q = {"action": "query", "prop": "imageinfo", "iiprop": "extmetadata", "format": "json"}
        if m:
            q["pageids"] = m.group(1)
        else:
            q["titles"] = urllib.parse.unquote(land.split("/wiki/")[-1])
        d = json.loads(curl("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))
        page = next(iter(d["query"]["pages"].values()))
        meta = page["imageinfo"][0]["extmetadata"]
        short = meta.get("LicenseShortName", {}).get("value", "")
        good = bool(re.fullmatch(r"CC0( 1\.0)?|CC BY [0-9.]+", short))
        return good, f"Wikimedia Commons metadata: {short}"
    if src == "jamendo":
        return True, "Jamendo page is script-only; licence from the Openverse record (Jamendo's API)"
    return False, f"unknown source {src}"


def credit_lic(r, note):
    """Licence to credit: the source page's own licence when it names exactly one CC BY version that differs from the
    Openverse record (Freesound authors can move a sound from CC BY 3.0 to 4.0; Openverse can lag behind).
    Returns (name, url, remark)."""
    name, url = lic_name(r), r["license_url"]
    links = re.findall(r"licenses/by/([0-9.]+)/?", note) if note.startswith("Freesound page links") else []
    if r["license"] == "by" and len(set(links)) == 1 and links[0] != (r.get("license_version") or ""):
        v = links[0]
        return f"CC BY {v}", f"https://creativecommons.org/licenses/by/{v}/", f"; Openverse record says {name}, credited as the page's CC BY {v}"
    return name, url, ""


def info(ids):
    for i in ids:
        r = api(f"{i}/")
        print(json.dumps({k: r.get(k) for k in ("id", "title", "creator", "license", "license_version", "license_url",
                                                "source", "duration", "filetype", "url", "foreign_landing_url",
                                                "attribution")}, indent=1))
        print("tags:", ", ".join(t["name"] for t in r.get("tags") or []))
        print("record licence ok:", lic_ok(r), "| page:", *page_check(r))


def to_wav(src, out):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", str(out)], check=True)


def fetch():
    picks = json.loads(PICKS.read_text())
    rows, desc, bad = [], [], 0
    for p in picks:
        r = api(f"{p['id']}/")
        ok1 = lic_ok(r)
        ok2, note = page_check(r)
        if not (ok1 and ok2):
            bad += 1
            print(f"{p['name']:16s} REJECTED  record {r.get('license')} {r.get('license_url')} | {note}")
            continue
        ext = (r.get("filetype") or "mp3").replace("mp32", "mp3")
        raw = RAW / f"ov_{r['id']}.{ext}"
        if not raw.exists():
            curl(r["url"], out=raw)
        out = REC / f"{p['name']}.wav"
        to_wav(raw, out)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                                   capture_output=True, text=True).stdout or 0)
        lname, lurl, remark = credit_lic(r, note)
        print(f"{p['name']:16s} {lname:10s} {r['source']:15s} {dur:7.1f}s  {r['title'][:50]!r} by {r['creator']}")
        rows.append(f"| {p['name']}.wav | {p['kind']} | {p['use']} | \"{r['title']}\" | {r['creator']} | {lname} | "
                    f"{r['foreign_landing_url']} | {r['id']} | {note}{remark} |")
        credit = f"\"{r['title']}\" by {r['creator']} ({r['foreign_landing_url']}), {lname} ({lurl})"
        desc.append((p["kind"], r["license"], credit))
    head = ["# Sound credits", "", "Every file is from the Openverse Audio API (https://api.openverse.org/v1/audio/), licensed CC0 or CC BY,",
            "checked on the Openverse record and on the source page at download time, converted to 48 kHz stereo 16-bit WAV.",
            "The WAVs are not committed: `python tools/openverse.py fetch` downloads them again from tools/openverse_picks.json.", "",
            "| file | kind | used for | title | creator | licence | source page | Openverse id | licence check |",
            "|---|---|---|---|---|---|---|---|---|"]
    (REC / "CREDITS.md").write_text("\n".join(head + rows) + "\n")
    music = [c for k, l, c in desc if k == "music"]
    by = [c for k, l, c in desc if k != "music" and l == "by"]
    zero = [c for k, l, c in desc if k != "music" and l == "cc0"]
    txt = []
    if music:
        txt += ["Music:"] + [f"- {c}" for c in music] + [""]
    if by:
        txt += ["Sound effects (CC BY, credit required):"] + [f"- {c}" for c in by] + [""]
    if zero:
        txt += ["Sound effects (CC0, credited as a courtesy):"] + [f"- {c}" for c in zero] + [""]
    txt += ["All audio via Openverse (openverse.org)."]
    (ROOT / "CREDITS-DESCRIPTION.txt").write_text("\n".join(txt) + "\n")
    print(f"done: {len(rows)} files, {bad} rejected; wrote audio/rec/CREDITS.md and CREDITS-DESCRIPTION.txt")
    if bad:
        sys.exit(1)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    cmd = a.pop(0)
    if cmd == "search":
        q = a.pop(0)
        opt = lambda k, d=None, f=str: f(a[a.index(k) + 1]) if k in a else d
        search(q, "music" if "--music" in a else "sfx" if "--sfx" in a else None, opt("--min", None, float), opt("--max", None, float),
               opt("--source"), opt("--pages", 1, int), "--cc0" in a)
    elif cmd == "info":
        info(a)
    elif cmd == "fetch":
        fetch()
    else:
        sys.exit(__doc__)
