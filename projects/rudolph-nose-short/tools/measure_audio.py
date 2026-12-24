"""Measure Openverse candidates (or local files) so picks are made by measurement, not by ear.

  python tools/measure_audio.py [options] ID_or_path [...]

ID is an Openverse audio id (or its first 8 characters, resolved from the cached search results): the record comes from tools/openverse_cache (search results or a cached `info`, so usually
no API call) and the preview is downloaded once to audio/rec_raw/ov_<id>.<ext> (the same name `openverse.py fetch`
uses, so fetch does not download it again). A path measures a local file.

Every file: source format, length, peak, clipped runs, noise floor / median / p90 (20 ms RMS), hiss (6-12 kHz level
in the quietest frames), L/R correlation, bandwidth, mains hum (50/60 Hz families), speech by VAD (faster-whisper's
Silero VAD; seconds and where), the steadiest window (0.5 s RMS std), integrated loudness and loudness range (ffmpeg
ebur128), band balance (share of power below 100 Hz, 100-300 Hz, ... above 8 kHz), spectral centroid, onset rate (spectral flux) and a rough tempo, whether the start and end are clean, and
words in the title / tags / description that break the rules (synth for sound effects, vocals for music).

  --music       music report: loudness in 5 s blocks, short-term loudness windows (--win, default 75 s), loop check
  --win S       steadiest-window length in seconds (default 10; with --music 75); several allowed: --win 15 --win 20
  --asr         transcribe the VAD-flagged regions with faster-whisper small.en (a second opinion on the VAD)
  --onsets      list event onsets (the detector audio/analyse_rec.py uses)
  --page        scrape the source page (cached in tools/openverse_cache): description, original type and sample rate
  --json FILE   append one JSON line of measurements per file
  --max S       decode at most S seconds (default 900)
"""
import html
import json
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import openverse as ov  # noqa: E402  (shares the request spacing, cache and raw folder with the fetch tool)

SR = 48000
UUID = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
SYNTH = re.compile(r"\b(synth\w*|synthes\w*|synthetic|generated|generative|oscillat\w*|procedural|granular|modular|"
                   r"chiptune|8[- ]?bit|bfxr|sfxr|plugin|vst|software|game[- ]?(ui|sound|asset)s?|ui|interface|"
                   r"computer[- ]?generated|digital(ly)? (made|created)|electronic|fm|wavetable|beep)\b", re.I)
VOCAL = re.compile(r"\b(vocal\w*|vox|singer|singing|sung|sings|male|female|voices?|rap\w*|lyric\w*|choir|chant\w*|"
                   r"spoken|speech|talk\w*|narrat\w*|acapella|a cappella|hum(ming)?|whisper\w*|feat\.?|featuring)\b", re.I)


# ---------------------------------------------------------------- records and files

def record(i):
    """The Openverse record: cached detail, else a cached search result, else one API call."""
    key = re.sub(r"[^a-zA-Z0-9]+", "_", f"{i}/")[:150]
    f = ov.CACHE / f"{key}.json"
    if f.exists():
        return json.loads(f.read_text())
    for g in sorted(ov.CACHE.glob("_q_*.json")):
        for r in json.loads(g.read_text()).get("results", []):
            if r.get("id") == i:
                return r
    return ov.api(f"{i}/")


def resolve(prefix):
    """Full Openverse id from the first 8+ characters, looked up in the cached search results."""
    hits = set()
    for g in ov.CACHE.glob("*.json"):
        d = json.loads(g.read_text())
        for r in d.get("results", [d]):
            if str(r.get("id", "")).startswith(prefix):
                hits.add(r["id"])
    if len(hits) != 1:
        raise ValueError(f"{prefix}: {len(hits)} cached ids match")
    return hits.pop()


def raw_file(r):
    ext = (r.get("filetype") or "mp3").replace("mp32", "mp3")
    raw = ov.RAW / f"ov_{r['id']}.{ext}"
    if not raw.exists():
        ov.curl(r["url"], out=raw)
    return raw


def page_info(r):
    """Description and original-file facts from the source page (cached)."""
    src, land = r.get("source"), r.get("foreign_landing_url") or ""
    out = {}
    if src == "freesound":
        m = re.search(r"/sounds/(\d+)", land)
        f = ov.CACHE / f"fspage_{m.group(1) if m else r['id']}.html"
        if not f.exists():
            h = ""
            for _ in range(4):
                h = ov.curl(land.rstrip("/") + "/")
                if "Not so fast, cowboy" not in h:
                    break
                import time
                time.sleep(30)
            f.write_text(h)
        h = f.read_text()
        m = re.search(r'<div id="soundDescriptionSection">(.*?)</div>', h, re.S)
        if m:
            out["description"] = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip()
        for label in ("Type", "Sample rate", "Bit depth", "Bitrate", "Channels", "Duration"):
            m = re.search(rf'<p class="text-grey no-margins">{label}</p>\s*<p class="no-margins">([^<]*)</p>', h)
            if m:
                out[label.lower().replace(" ", "_")] = m.group(1).strip()
    elif src == "wikimedia_audio":
        f = ov.CACHE / f"wmpage_{r['id']}.json"
        if not f.exists():
            m = re.search(r"curid=(\d+)", land)
            q = {"action": "query", "prop": "imageinfo", "iiprop": "extmetadata|mime|size", "format": "json"}
            if m:
                q["pageids"] = m.group(1)
            else:
                q["titles"] = urllib.parse.unquote(land.split("/wiki/")[-1])
            f.write_text(ov.curl("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))
        d = json.loads(f.read_text())
        page = next(iter(d["query"]["pages"].values()))
        ii = page["imageinfo"][0]
        meta = ii.get("extmetadata", {})
        desc = meta.get("ImageDescription", {}).get("value", "")
        out["description"] = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", desc))).strip()
        out["type"] = ii.get("mime")
        out["licence_on_page"] = meta.get("LicenseShortName", {}).get("value")
    elif src == "jamendo":
        out["description"] = "(Jamendo page is script-only; genres: " + ", ".join(r.get("genres") or []) + ")"
    return out


def probe(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
                        "stream=codec_name,sample_rate,channels,bit_rate,bits_per_raw_sample:format=bit_rate,duration",
                        "-of", "json", str(path)], capture_output=True, text=True)
    d = json.loads(p.stdout or "{}")
    s = (d.get("streams") or [{}])[0]
    f = d.get("format", {})
    return {"codec": s.get("codec_name"), "sr": int(s.get("sample_rate") or 0), "ch": int(s.get("channels") or 0),
            "kbps": round(int(s.get("bit_rate") or f.get("bit_rate") or 0) / 1000), "bits": s.get("bits_per_raw_sample"),
            "file_s": float(f.get("duration") or 0)}


def decode(path, max_s=900):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-t", str(max_s), "-ac", "2", "-ar", str(SR),
                        "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2)


# ---------------------------------------------------------------- measurements

def frames_db(x, hop, win):
    """RMS dB of windows of `win` samples every `hop` samples (x mono)."""
    x = np.asarray(x, dtype=np.float64)
    n = max(1, (len(x) - win) // hop + 1)
    c = np.cumsum(np.concatenate([[0.0], x ** 2]))
    idx = hop * np.arange(n)
    e = (c[np.minimum(idx + win, len(x))] - c[idx]) / win
    return 10 * np.log10(e + 1e-12)


def clip_runs(xs, thr=0.999, run=3):
    n = 0
    for c in range(xs.shape[1]):
        hot = np.abs(xs[:, c]) >= thr
        if hot.any():
            d = np.diff(np.concatenate([[0], hot.astype(np.int8), [0]]))
            runs = np.flatnonzero(d == -1) - np.flatnonzero(d == 1)
            n += int((runs >= run).sum())
    return n


def steadiest(db_half, win_s, step=1):
    """db_half: 0.5 s block levels. Window of win_s seconds with the lowest std -> (start s, mean, std, min, max)."""
    w = int(round(win_s / 0.5))
    if len(db_half) < w:
        return None
    best = None
    for i in range(0, len(db_half) - w + 1, step):
        seg = db_half[i:i + w]
        s = float(seg.std())
        if best is None or s < best[2]:
            best = (i * 0.5, float(seg.mean()), s, float(seg.min()), float(seg.max()))
    return best


def hum(x):
    seg = x[: SR * 60]
    n = min(SR, len(seg))  # 1 Hz bins (coarser for files under 1 s)
    f, p = signal.welch(seg, SR, nperseg=n, noverlap=n // 2)
    pdb = 10 * np.log10(p + 1e-20)
    out = {}
    for f0 in (50, 60):
        best = (-99.0, 0)
        for k in range(1, 9):
            fc = f0 * k
            pk = pdb[(f >= fc - 1) & (f <= fc + 1)].max()
            nb = np.median(pdb[((f >= fc - 10) & (f <= fc - 4)) | ((f >= fc + 4) & (f <= fc + 10))])
            if pk - nb > best[0]:
                best = (float(pk - nb), fc)
        out[f0] = best
    return out


def bandwidth(x):
    f, p = signal.welch(x[: SR * 60], SR, nperseg=4096)
    pdb = 10 * np.log10(p + 1e-20)
    ref = pdb[(f > 100) & (f < 5000)].max()
    above = f[pdb > ref - 75]
    return float(above.max()) if len(above) else 0.0


BANDS = ((20, 100), (100, 300), (300, 2000), (2000, 8000), (8000, 20000))


def band_balance(x):
    """Share of the power in each band, dB relative to the 20 Hz-20 kHz total (traffic / rumble / hiss indicator)."""
    f, p = signal.welch(x[: SR * 120], SR, nperseg=8192)
    tot = p[(f >= 20) & (f < 20000)].sum() + 1e-30
    return [round(float(10 * np.log10(p[(f >= a) & (f < b)].sum() / tot + 1e-12)), 1) for a, b in BANDS]


def stft_mag(x, n=2048, hop=480):
    win = np.hanning(n).astype(np.float32)
    m = (len(x) - n) // hop + 1
    if m < 1:
        x = np.pad(x, (0, n - len(x) + 1))
        m = 1
    out = np.empty((m, n // 2 + 1), dtype=np.float32)
    for a in range(0, m, 4096):
        b = min(m, a + 4096)
        idx = np.arange(n)[None, :] + hop * np.arange(a, b)[:, None]
        out[a:b] = np.abs(np.fft.rfft(x[idx] * win, axis=1))
    return out, np.fft.rfftfreq(n, 1 / SR)


def centroid_hiss(x, db20):
    """Power-weighted spectral centroid, median frame centroid (frames within 40 dB of the loudest), hiss level."""
    S, f = stft_mag(x, 4096, 2400)  # 50 ms hop
    P = S.astype(np.float64) ** 2
    tot = P.sum(axis=1) + 1e-20
    cen = (P * f).sum(axis=1) / tot
    fdb = 10 * np.log10(tot)
    loud = fdb > fdb.max() - 40
    wcen = float((cen * tot)[loud].sum() / tot[loud].sum())
    mcen = float(np.median(cen[loud])) if loud.any() else 0.0
    q = fdb <= np.percentile(fdb, 10)
    band = (f >= 6000) & (f <= 12000)
    # level of the 6-12 kHz band in the quietest 10 % of frames, as a dBFS RMS-equivalent
    hiss = 10 * np.log10(P[q][:, band].sum(axis=1).mean() * 2 / (np.hanning(4096) ** 2).sum() / 4096 + 1e-20)
    return wcen, mcen, float(hiss)


def onsets_flux(x):
    """Spectral-flux onsets (10 ms hop): returns onset times and a rough tempo from the flux autocorrelation."""
    S, f = stft_mag(x, 2048, 480)
    L = np.log1p(100 * S[:, (f > 30) & (f < 16000)])
    fl = np.maximum(0, np.diff(L, axis=0)).sum(axis=1)
    fl = np.concatenate([[0], fl])
    if fl.max() <= 0:
        return [], 0.0, 0.0
    fl = fl / (np.percentile(fl, 99) + 1e-9)
    med = signal.medfilt(fl, 51)  # 0.5 s moving median
    thr = med + 0.25 + 0.5 * np.median(np.abs(fl - np.median(fl)))
    pk, _ = signal.find_peaks(fl, height=thr, distance=6)  # at least 60 ms apart
    pk = pk[fl[pk] > thr[pk]]
    t = pk * 0.01
    # tempo: autocorrelation of the onset envelope between 50 and 200 BPM
    e = fl - fl.mean()
    if len(e) > 1000:
        ac = signal.fftconvolve(e, e[::-1], mode="full")[len(e) - 1:]
        ac /= ac[0] + 1e-12
        lo, hi = int(0.3 / 0.01), int(1.2 / 0.01)
        k = lo + int(np.argmax(ac[lo:hi]))
        return list(t), 60 / (k * 0.01), float(ac[k])
    return list(t), 0.0, 0.0


K_B1, K_A1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
K_B2, K_A2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]


def kweighted_power(xs):
    """Per-sample K-weighted power summed over channels (BS.1770 at 48 kHz)."""
    y = signal.lfilter(K_B2, K_A2, signal.lfilter(K_B1, K_A1, xs.astype(np.float64), axis=0), axis=0)
    return (y ** 2).sum(axis=1)


def block_lufs(pw, block_s, hop_s):
    w, h = int(block_s * SR), int(hop_s * SR)
    c = np.cumsum(np.concatenate([[0.0], pw]))
    n = max(1, (len(pw) - w) // h + 1)
    idx = h * np.arange(n)
    e = (c[np.minimum(idx + w, len(pw))] - c[idx]) / w
    return -0.691 + 10 * np.log10(e + 1e-15)


def ebur128(path, max_s):
    p = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-t", str(max_s), "-i", str(path), "-filter_complex",
                        "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    tail = p.stderr[p.stderr.rfind("Summary:"):]
    g = lambda k: (lambda m: float(m.group(1)) if m else None)(re.search(k + r":\s+(-?[0-9.]+|-inf)", tail))
    return {"I": g(r"\bI"), "LRA": g("LRA"), "true_peak": g("Peak")}


def speech(x):
    from faster_whisper.vad import VadOptions, get_speech_timestamps
    y = signal.resample_poly(x, 1, 3).astype(np.float32)
    ts = get_speech_timestamps(y, VadOptions(threshold=0.5, min_speech_duration_ms=250, min_silence_duration_ms=300,
                                             speech_pad_ms=100))
    segs = [(t["start"] / 16000, t["end"] / 16000) for t in ts]
    return sum(b - a for a, b in segs), segs


_model = None


def asr(x, segs):
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel("small.en", device="cpu", compute_type="int8")
    y = signal.resample_poly(x, 1, 3).astype(np.float32)
    regions = [(max(0, a - 0.5), b + 0.5) for a, b in segs]  # only where the VAD heard speech
    out = []
    for a, b in regions[:40]:
        seg = y[int(a * 16000):int(b * 16000)]
        res, _ = _model.transcribe(seg, language="en", vad_filter=False, condition_on_previous_text=False)
        for s in res:
            out.append((a + s.start, a + s.end, s.text.strip(), round(s.avg_logprob, 2), round(s.no_speech_prob, 2)))
    return out


def edges(db10, x):
    """Clean start / end: leading/trailing silence (< -60 dBFS), fade lengths, abrupt edges. db10: 50 ms RMS, 10 ms hop."""
    t = lambda i: i * 0.01
    aud = np.flatnonzero(db10 > -60)
    if not len(aud):
        return {"start": "all silent", "end": "all silent"}
    a, b = aud[0], aud[-1]
    ref_s = np.median(db10[a:a + 1000]) if b - a > 1000 else np.median(db10[a:b + 1])
    ref_e = np.median(db10[max(a, b - 1000):b + 1])
    # fade in: time from the first audible frame until the level first reaches ref - 3 dB
    k = a + int(np.argmax(db10[a:] >= ref_s - 3))
    j = b - int(np.argmax(db10[:b + 1][::-1] >= ref_e - 3))
    first = float(db10[a:a + 5].mean())
    last = float(db10[max(a, b - 4):b + 1].mean())
    s = f"{t(a):.2f} s silence, " if a > 2 else "no lead silence, "
    s += (f"abrupt (first 50 ms at {first:.0f} dB vs median {ref_s:.0f})" if first > ref_s - 6 and t(k - a) < 0.3
          else f"fades in over {t(k - a):.1f} s")
    e = (f"abrupt (last 50 ms at {last:.0f} dB vs median {ref_e:.0f})" if last > ref_e - 6 and t(b - j) < 0.3
         else f"fades out over {t(b - j):.1f} s")
    e += f", {t(len(db10) - 1 - b):.2f} s trailing silence" if len(db10) - 1 - b > 2 else ", no trailing silence"
    return {"start": s, "end": e, "first_sample": float(abs(x[0])), "last_sample": float(abs(x[-1]))}


def loop_check(xs, pw):
    """Seamless loop? Compare level and spectrum of the last and first 0.5 s, and the sample step at the seam."""
    n = SR // 2
    a, b = xs[:n].mean(axis=1), xs[-n:].mean(axis=1)
    la = 10 * np.log10((a ** 2).mean() + 1e-12)
    lb = 10 * np.log10((b ** 2).mean() + 1e-12)
    fa, pa = signal.welch(a, SR, nperseg=4096)
    _, pb = signal.welch(b, SR, nperseg=4096)
    da, db_ = 10 * np.log10(pa + 1e-20), 10 * np.log10(pb + 1e-20)
    sel = (fa > 50) & (fa < 12000)
    sd = float(np.sqrt(((da - db_)[sel] ** 2).mean()))
    step = float(np.abs(xs[0] - xs[-1]).max())
    return {"end_vs_start_dB": round(float(lb - la), 1), "spectral_rms_diff_dB": round(sd, 1), "seam_step": round(step, 3)}


def flags(text, kind):
    rx = VOCAL if kind == "music" else SYNTH
    return sorted(set(m.group(0).lower() for m in rx.finditer(text or "")))


def measure(arg, o):
    if re.fullmatch(r"[0-9a-f]{8}", arg):
        arg = resolve(arg)
    if UUID.match(arg):
        r = record(arg)
        raw = raw_file(r)
        meta = {"id": r["id"], "title": r.get("title"), "creator": r.get("creator"), "licence": ov.lic_name(r),
                "license_url": r.get("license_url"), "source": r.get("source"), "url": r.get("foreign_landing_url"),
                "tags": [t["name"] for t in r.get("tags") or []], "genres": r.get("genres")}
        if o["page"]:
            meta.update(page_info(r))
    else:
        raw = Path(arg)
        meta = {"id": None, "title": raw.name, "tags": []}
    pr = probe(raw)
    xs = decode(raw, o["max"])
    x = xs.mean(axis=1)
    dur = len(x) / SR
    m = {"file": str(raw), **meta, **pr, "dur": round(dur, 2), "truncated": pr["file_s"] > o["max"] + 1}
    m["peak"] = round(float(20 * np.log10(np.abs(xs).max() + 1e-12)), 1)
    m["clip_runs"] = clip_runs(xs)
    db20 = frames_db(x, 480, 960)
    fl, med, p90 = np.percentile(db20, [10, 50, 90])
    m.update(floor=round(float(fl), 1), median=round(float(med), 1), p90=round(float(p90), 1))
    m["lr_corr"] = round(float(np.corrcoef(xs[:, 0], xs[:, 1])[0, 1]), 2) if xs[:, 0].std() > 0 and xs[:, 1].std() > 0 else 1.0
    m["bw_khz"] = round(bandwidth(x) / 1000, 1)
    m["bands"] = band_balance(x)
    h = hum(x)
    m["hum50"], m["hum60"] = [round(h[50][0], 1), h[50][1]], [round(h[60][0], 1), h[60][1]]
    wc, mc, hiss = centroid_hiss(x, db20)
    m.update(centroid=round(wc), centroid_med=round(mc), hiss=round(hiss, 1))
    ons, bpm, acs = onsets_flux(x)
    m.update(onsets=len(ons), onset_rate=round(len(ons) / max(dur, 1e-6), 2), tempo=round(bpm, 1), tempo_strength=round(acs, 2))
    eb = ebur128(raw, o["max"])
    m.update(lufs=eb["I"], lra=eb["LRA"], true_peak=eb["true_peak"])
    sp_s, sp = speech(x)
    m["speech_s"], m["speech"] = round(sp_s, 1), [(round(a, 1), round(b, 1)) for a, b in sp]
    db10 = frames_db(x, 480, 2400)
    m["edges"] = edges(db10, x)
    half = frames_db(x, SR // 2, SR // 2)
    wins = o["win"] or ([75.0] if o["music"] else [10.0])
    m["steadiest"] = {}
    for w in wins:
        st = steadiest(half, w)
        if st:
            m["steadiest"][w] = [round(v, 2) for v in st]
    text = " ".join([m.get("title") or "", " ".join(m.get("tags") or []), m.get("description") or ""])
    m["flags"] = flags(text, "music" if o["music"] else "sfx")
    if o["music"]:
        pw = kweighted_power(xs)
        b5 = block_lufs(pw, 5.0, 5.0)
        m["lufs_5s"] = [round(float(v), 1) if v > -70 else None for v in b5]
        st3 = block_lufs(pw, 3.0, 1.0)  # short-term loudness every 1 s
        m["st_windows"] = {}
        for w in wins:
            n = int(w) - 2  # number of 3 s blocks fully inside a w-second window
            if len(st3) >= n > 0:
                best = None
                for i in range(0, len(st3) - n + 1):
                    seg = st3[i:i + n]
                    s = float(seg.std())
                    if best is None or s < best[1]:
                        best = (i, s, float(seg.mean()), float(seg.max() - seg.min()))
                m["st_windows"][w] = {"start": best[0], "end": best[0] + w, "mean_lufs": round(best[2], 1),
                                      "std": round(best[1], 2), "range": round(best[3], 1)}
        m["loop"] = loop_check(xs, pw)
    if o["asr"]:
        m["asr"] = asr(x, sp)
    if o["onsets"]:
        m["event_onsets"] = event_onsets(x)
    report(m, o)
    if o["json"]:
        with open(o["json"], "a") as f:
            f.write(json.dumps(m) + "\n")
    return m


def event_onsets(x):
    """The analyse_rec.py detector: rise > 10 dB above the last 50 ms minimum (10 ms hop, 20 ms window)."""
    db = frames_db(x, 480, 960)
    fl, pk_all = np.percentile(db, 10), 20 * np.log10(np.abs(x).max() + 1e-12)
    k, ons = 0, []
    while k < len(db):
        lo = db[max(0, k - 5):k + 1].min()
        if db[k] - lo > 10 and db[k] > max(fl + 14, pk_all - 40):
            j = k
            while j + 1 < len(db) and db[j + 1] >= db[j]:
                j += 1
            e = j
            while e + 1 < len(db) and db[e] > db[j] - 20:
                e += 1
            ons.append((round(k * 0.01, 2), round(float(db[j]), 1), round((e - k) * 0.01, 2)))
            k = j + 3
        else:
            k += 1
    return ons


def report(m, o):
    print(f"== {m.get('id') or ''} {m['title']!r} by {m.get('creator')} | {m.get('licence')} | {m.get('url')}")
    if m.get("description") is not None or m.get("type"):
        orig = ", ".join(f"{k} {m[k]}" for k in ("type", "sample_rate", "bit_depth", "bitrate", "channels") if m.get(k))
        print(f"   page: {orig} | desc: {(m.get('description') or '')[:400]}")
    print(f"   tags: {', '.join(m.get('tags') or [])[:300]}" + (f" | genres {m['genres']}" if m.get("genres") else ""))
    print(f"   {m['codec']} {m['sr']}Hz {m['ch']}ch {m['kbps']}kbps | {m['dur']:.1f}s{' (TRUNCATED)' if m['truncated'] else ''} "
          f"peak {m['peak']} dBFS clip-runs {m['clip_runs']} | floor {m['floor']} med {m['median']} p90 {m['p90']} dB | "
          f"hiss {m['hiss']} dB | L/R {m['lr_corr']} | bw {m['bw_khz']} kHz | hum50 {m['hum50'][0]}dB@{m['hum50'][1]} "
          f"hum60 {m['hum60'][0]}dB@{m['hum60'][1]}")
    print("   bands (dB of total) " + " ".join(f"{a}-{b}:{v}" for (a, b), v in zip(BANDS, m["bands"])))
    print(f"   LUFS {m['lufs']} LRA {m['lra']} TP {m['true_peak']} | centroid {m['centroid']} Hz (median {m['centroid_med']}) | "
          f"onsets {m['onset_rate']}/s, tempo ~{m['tempo']} BPM (ac {m['tempo_strength']})")
    print(f"   speech(VAD) {m['speech_s']}s {m['speech'][:12]}{' ...' if len(m['speech']) > 12 else ''}")
    print(f"   start: {m['edges']['start']} | end: {m['edges']['end']}")
    for w, st in m["steadiest"].items():
        print(f"   steadiest {w:g}s @ {st[0]:.1f}-{st[0] + w:.1f}s mean {st[1]:.1f} dB std {st[2]:.2f} (min {st[3]:.1f} max {st[4]:.1f})")
    if m["flags"]:
        print(f"   FLAGS ({'vocal' if o['music'] else 'synth'} words): {m['flags']}")
    if o["music"]:
        print("   LUFS per 5 s: " + " ".join("sil" if v is None else f"{v:.0f}" for v in m["lufs_5s"]))
        for w, s in m["st_windows"].items():
            print(f"   best {w:g}s (short-term loudness) {s['start']}-{s['end']:g}s mean {s['mean_lufs']} LUFS std {s['std']} range {s['range']} LU")
        print(f"   loop seam: {m['loop']}")
    if m.get("asr") is not None:
        for a, b, t, lp, ns in m["asr"]:
            print(f"   asr {a:6.1f}-{b:6.1f}s logp {lp:5.2f} nospeech {ns:4.2f} | {t}")
        if not m["asr"]:
            print("   asr: nothing to transcribe (no VAD speech)" if not m["speech"] else "   asr: no words")
    if m.get("event_onsets") is not None:
        ev = m["event_onsets"]
        print(f"   events n={len(ev)}: " + " ".join(f"{t:.2f}({p:.0f})" for t, p, d in ev[:50]) + (" ..." if len(ev) > 50 else ""))


if __name__ == "__main__":
    a = sys.argv[1:]
    o = {"music": "--music" in a, "asr": "--asr" in a, "onsets": "--onsets" in a, "page": "--page" in a,
         "json": None, "max": 900.0, "win": []}
    args, i = [], 0
    while i < len(a):
        if a[i] == "--json":
            o["json"] = a[i + 1]
            i += 2
        elif a[i] == "--max":
            o["max"] = float(a[i + 1])
            i += 2
        elif a[i] == "--win":
            o["win"].append(float(a[i + 1]))
            i += 2
        elif a[i].startswith("--"):
            i += 1
        else:
            args.append(a[i])
            i += 1
    if not args:
        sys.exit(__doc__)
    for k in args:
        try:
            measure(k, o)
        except Exception as e:  # keep going through a batch
            print(f"== {k} FAILED {e!r}")
        sys.stdout.flush()
