"""Measure the recordings in rec/ so cues can use exact segments (I pick sounds by measurement, not by ear).
python analyse_rec.py [name ...]            -> per file: length, peak, floor, and the onsets (time, peak, centroid, decay)
python analyse_rec.py --png name             -> rec_png/<name>.png: waveform + spectrogram with a 0.5 s grid
python analyse_rec.py --segments             -> every file in rec/: bed windows, hit events, problems -> rec/SEGMENTS.md
python analyse_rec.py --segments name|path   -> the same report for the named files, printed only (SEGMENTS.md untouched)

Segments report (all levels dBFS; "dB" levels are 20 ms RMS, 10 ms hop, mono sum of the channels):
  beds    steadiest 10 s and 20 s windows (std of 0.5 s RMS levels), and the three best non-overlapping 10 s windows
  events  start / end (where the level crosses a threshold between the floor and the loudest frame), sample peak,
          power-weighted spectral centroid, rise time to the loudest 20 ms; "clean" = no clipped run, no speech,
          at least 0.15 s of lower-level sound before and after (the file start / end counts as clear), under 8 s;
          multi-take files (pop, card_flip, whoosh, chime, clunk, tap, boing, drum_boom) and clock_tick are also cut
          at the level minimum before each new attack when the dip is >= 12 dB
  music   integrated loudness, best 75 s window (A beds) and best 15 s / 20 s windows (B beds) by short-term loudness
  problems  mains hum (50/60 Hz family prominence > 10 dB), speech (faster-whisper Silero VAD), silences
          (< -60 dBFS for > 0.5 s), clipped runs (>= 3 samples at |x| >= 0.999)
"""
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
REC = HERE / "rec"
SR = 48000

# what each file is for (decides which sections the segments report shows)
BEDS = {"crickets", "birds_evening", "garden_day", "cicadas", "desert_wind", "snowstorm", "wind_whistle", "sea_calm",
        "water_rush", "room_tone", "space_rumble", "clock_tick", "fizz", "heat_shimmer", "leaves"}
MULTI = {"pop", "card_flip", "whoosh", "chime", "clunk", "tap", "boing", "drum_boom"}
HITS = {"thunder", "ice_boom", "bedsheet", "curtain", "paper_throw", "spin_down", "cymbal_swell", "leaves", "clock_tick",
        "fizz"}


def load(name):
    sr, x = wavfile.read(REC / f"{name}.wav")
    x = x.astype(np.float64) / 32768.0
    return x.mean(axis=1) if x.ndim == 2 else x


def frames(x, hop=480, win=960):
    n = max(1, (len(x) - win) // hop + 1)
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    return x[idx]


def analyse(name):
    x = load(name)
    F = frames(x)
    rms = np.sqrt((F ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    spec = np.abs(np.fft.rfft(F * np.hanning(F.shape[1]), axis=1))
    fr = np.fft.rfftfreq(F.shape[1], 1 / SR)
    cen = (spec * fr).sum(axis=1) / (spec.sum(axis=1) + 1e-9)
    floor = np.percentile(db, 10)
    peak = 20 * np.log10(np.abs(x).max() + 1e-12)
    print(f"== {name}: {len(x) / SR:.2f} s, peak {peak:.1f} dBFS, floor {floor:.1f} dB, median {np.median(db):.1f} dB")
    on = []
    k = 0
    while k < len(db):
        lo = db[max(0, k - 5):k + 1].min()
        if db[k] - lo > 10 and db[k] > max(floor + 14, peak - 40):
            j = k
            while j + 1 < len(db) and db[j + 1] >= db[j]:
                j += 1
            pk = db[j]
            e = j
            while e + 1 < len(db) and db[e] > pk - 20:
                e += 1
            on.append((k * 0.01, pk, cen[j], (e - k) * 0.01))
            k = j + 3
        else:
            k += 1
    for t, pk, c, d in on[:40]:
        print(f"   onset {t:7.2f} s  peak {pk:6.1f} dB  centroid {c:6.0f} Hz  decay-20dB {d:5.2f} s")
    return on


def png(name):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    x = load(name)
    t = np.arange(len(x)) / SR
    fig, ax = plt.subplots(2, 1, figsize=(16, 5), sharex=True)
    ax[0].plot(t, x, lw=0.4)
    ax[0].set_ylim(-1, 1)
    ax[1].specgram(x, NFFT=1024, Fs=SR, noverlap=768, cmap="magma", vmin=-120)
    ax[1].set_ylim(0, 12000)
    for a in ax:
        a.set_xticks(np.arange(0, t[-1] + 0.01, 0.5), minor=True)
        a.grid(True, which="both", alpha=0.3)
    ax[0].set_title(name)
    out = HERE / "rec_png"
    out.mkdir(exist_ok=True)
    fig.tight_layout()
    fig.savefig(out / f"{name}.png", dpi=70)
    plt.close(fig)


# ---------------------------------------------------------------- segments report

def load_any(path):
    """Any audio file -> (stereo float array at 48 kHz). WAVs from rec/ are read directly, anything else via ffmpeg."""
    p = Path(path)
    if p.suffix.lower() == ".wav":
        sr, x = wavfile.read(p)
        x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
        if x.ndim == 1:
            x = np.stack([x, x], axis=1)
        if sr != SR:
            x = signal.resample_poly(x, SR, sr, axis=0)
        return x
    import subprocess
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def rms_db(x, hop, win):
    n = max(1, (len(x) - win) // hop + 1)
    c = np.cumsum(np.concatenate([[0.0], x ** 2]))
    i = hop * np.arange(n)
    return 10 * np.log10((c[np.minimum(i + win, len(x))] - c[i]) / win + 1e-12)


def steadiest(half, win_s, exclude=()):
    """Lowest-std window of 0.5 s levels, avoiding the (start, end) ranges in exclude. -> (start, mean, std) or None."""
    w = int(round(win_s / 0.5))
    best = None
    for i in range(0, len(half) - w + 1):
        a, b = i * 0.5, i * 0.5 + win_s
        if any(a < e and b > s for s, e in exclude):
            continue
        seg = half[i:i + w]
        s = float(seg.std())
        if best is None or s < best[2]:
            best = (a, float(seg.mean()), s)
    return best


def hum(x):
    n = min(SR, len(x[: SR * 60]))
    f, p = signal.welch(x[: SR * 60], SR, nperseg=n, noverlap=n // 2)
    pdb = 10 * np.log10(p + 1e-20)
    half = max(1.0, 0.5 * (f[1] - f[0])) if len(f) > 1 else 1.0   # short files give coarse bins; widen the mask
    out = []
    for f0 in (50, 60):
        best = (-99.0, 0)
        for k in range(1, 9):
            fc = f0 * k
            pk = pdb[(f >= fc - half) & (f <= fc + half)].max()
            nb = np.median(pdb[((f >= fc - 10) & (f <= fc - 4)) | ((f >= fc + 4) & (f <= fc + 10))])
            if pk - nb > best[0]:
                best = (float(pk - nb), fc)
        out.append((f0, *best))
    return out


def vad(x):
    try:
        from faster_whisper.vad import VadOptions, get_speech_timestamps
    except ImportError:
        return None
    y = signal.resample_poly(x, 1, 3).astype(np.float32)
    ts = get_speech_timestamps(y, VadOptions(threshold=0.5, min_speech_duration_ms=250, min_silence_duration_ms=300,
                                             speech_pad_ms=100))
    return [(t["start"] / 16000, t["end"] / 16000) for t in ts]


def clip_runs(xs):
    out = []
    for c in range(xs.shape[1]):
        hot = np.abs(xs[:, c]) >= 0.999
        if hot.any():
            d = np.diff(np.concatenate([[0], hot.astype(np.int8), [0]]))
            a, b = np.flatnonzero(d == 1), np.flatnonzero(d == -1)
            out += [a[i] / SR for i in range(len(a)) if b[i] - a[i] >= 3]
    return sorted(out)


def centroid(seg):
    if len(seg) < 256:
        return 0.0
    P = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
    f = np.fft.rfftfreq(len(seg), 1 / SR)
    return float((P * f).sum() / (P.sum() + 1e-20))


def events(x, xs, speech, clips, max_len=8.0, split=False):
    """Hysteresis segmentation of the 20 ms level into events."""
    db = rms_db(x, 480, 960)
    top = float(db.max())
    live = db[db > -100]  # ignore digital silence between takes when estimating the floor
    floor = max(float(np.percentile(live if len(live) else db, 10)), top - 60)
    if top - floor < 12:
        return [], floor, top
    hi = floor + max(12.0, 0.5 * (top - floor))
    lo = floor + max(6.0, 0.2 * (top - floor))
    above = db > lo
    d = np.diff(np.concatenate([[0], above.astype(np.int8), [0]]))
    runs = list(zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)))
    merged = []
    for a, b in runs:  # join runs separated by less than 80 ms
        if merged and a - merged[-1][1] < 8:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))
    merged = [(a, b) for a, b in merged if db[a:b].max() > hi]
    dips = {}  # region index -> dip depth (dB) to the previous / next part when a region was split
    if split:  # takes that ring into each other: cut at the level minimum before every new attack
        parts = []
        for a, b in merged:
            ons, k = [], a + 1
            while k < b:
                if db[k] - db[max(a, k - 5):k].min() > 10 and db[k] > lo + 6:
                    ons.append(k)
                    while k + 1 < b and db[k + 1] >= db[k]:
                        k += 1
                    k += 3
                else:
                    k += 1
            cuts, depths = [a], []
            for o1, o2 in zip(ons[:-1], ons[1:]):
                m = o1 + int(np.argmin(db[o1:o2]))
                depth = float(min(db[o1:o2].max(), db[o2:o2 + 20].max()) - db[m])
                if depth >= 12 and m - cuts[-1] >= 15 and o2 - o1 >= 15:  # new take: >= 12 dB dip, >= 0.15 s apart
                    cuts.append(m)
                    depths.append(depth)
            cuts.append(b)
            for i, (c0, c1) in enumerate(zip(cuts[:-1], cuts[1:])):
                dips[len(parts)] = (depths[i - 1] if i > 0 else None, depths[i] if i < len(depths) else None)
                parts.append((c0, c1))
        merged = parts
    out = []
    for n, (a, b) in enumerate(merged):
        s, e = a * 0.01, b * 0.01 + (0.02 if dips.get(n, (None, None))[1] is None else 0.0)
        i0, i1 = int(s * SR), min(len(x), int(e * SR))
        seg = xs[i0:i1]
        pk = float(20 * np.log10(np.abs(seg).max() + 1e-12))
        j = a + int(np.argmax(db[a:b]))
        gap_before = s - (merged[n - 1][1] * 0.01 + 0.02) if n else None
        gap_after = (merged[n + 1][0] * 0.01 - e) if n + 1 < len(merged) else None
        d_before, d_after = dips.get(n, (None, None))
        why, note = [], []
        if any(s - 0.01 <= c <= e for c in clips):
            why.append("clipped")
        if any(s < b2 and e > a2 for a2, b2 in speech):
            why.append("speech")
        if d_before is not None:
            gap_before = None
            note.append(f"follows the previous take after a {d_before:.0f} dB dip")
        if d_after is not None:
            gap_after = None
        if (gap_before is not None and gap_before < 0.15) or (gap_after is not None and gap_after < 0.15):
            why.append("touches neighbour")
        if e - s > max_len:
            why.append("long")
        if gap_before is None and s < 0.05:
            note.append("starts at 0 s (no pre-roll: fade in 2 ms)")
        if gap_after is None and len(x) / SR - e < 0.05:
            note.append("runs to the end of the file")
        if pk > -0.5 and "clipped" not in why:
            note.append("peak within 0.5 dB of full scale")
        out.append({"start": round(s, 2), "end": round(e, 2), "peak": round(pk, 1), "rms_peak": round(float(db[j]), 1),
                    "rise": round(j * 0.01 - s, 2), "centroid": round(centroid(x[i0:i1])), "clean": not why,
                    "why": why, "note": note, "t_loudest": round(j * 0.01, 2)})
    return out, floor, top


def flutter(x, ev):
    """Per-turn flutter inside an event: spacing of the small level bumps (5 ms hop), first third vs last third."""
    i0, i1 = int(ev["start"] * SR), int(ev["end"] * SR)
    db = rms_db(x[i0:i1], 240, 480)
    if len(db) < 40:
        return None
    sm = db - signal.medfilt(db, 31)
    pk, _ = signal.find_peaks(sm, height=2.0, distance=3)
    if len(pk) < 8:
        return None
    t = pk * 0.005
    ioi = np.diff(t)
    k = max(2, len(ioi) // 3)
    return len(pk), float(np.median(ioi[:k])), float(np.median(ioi[-k:]))


K_B1, K_A1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
K_B2, K_A2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]


def music_windows(xs, wins):
    y = signal.lfilter(K_B2, K_A2, signal.lfilter(K_B1, K_A1, xs, axis=0), axis=0)
    pw = (y ** 2).sum(axis=1)
    c = np.cumsum(np.concatenate([[0.0], pw]))
    w, h = 3 * SR, SR
    n = max(1, (len(pw) - w) // h + 1)
    i = h * np.arange(n)
    st = -0.691 + 10 * np.log10((c[np.minimum(i + w, len(pw))] - c[i]) / w + 1e-15)  # short-term loudness, 1 s hop
    blocks = st[st > -70]
    integ = -0.691 + 10 * np.log10(pw.mean() + 1e-15)
    out = {}
    for win in wins:
        m = int(win) - 2
        if len(st) < m or m < 1:
            continue
        best = None
        for k in range(0, len(st) - m + 1):
            s = st[k:k + m]
            if best is None or s.std() < best[1]:
                best = (k, float(s.std()), float(s.mean()), float(s.max() - s.min()))
        out[win] = best
    return integ, (float(np.percentile(blocks, 95) - np.percentile(blocks, 10)) if len(blocks) else 0.0), out


def segments(path, name):
    xs = load_any(path)
    x = xs.mean(axis=1)
    dur = len(x) / SR
    db = rms_db(x, 480, 960)
    half = rms_db(x, SR // 2, SR // 2)
    peak = float(20 * np.log10(np.abs(xs).max() + 1e-12))
    floor, med = np.percentile(db, [10, 50])
    speech = vad(x)
    clips = clip_runs(xs)
    L = [f"## {name}", "",
         f"{dur:.2f} s, sample peak {peak:.1f} dBFS, floor (10th pct) {floor:.1f} dB, median {med:.1f} dB", ""]
    # problems
    probs = []
    for f0, prom, fc in hum(x):
        if prom > 10:
            probs.append(f"hum: {f0} Hz family, {prom:.1f} dB above the neighbouring spectrum at {fc} Hz")
    if speech is None:
        probs.append("speech: VAD not available")
    elif speech:
        probs.append("speech (VAD): " + ", ".join(f"{a:.1f}-{b:.1f} s" for a, b in speech))
    sil = db < -60
    d = np.diff(np.concatenate([[0], sil.astype(np.int8), [0]]))
    runs = [(a * 0.01, b * 0.01) for a, b in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)) if b - a > 50]
    if runs:
        digital = (db < -100).mean() > 0.05
        probs.append(f"silence (< -60 dBFS, > 0.5 s): {len(runs)} runs, longest {max(b - a for a, b in runs):.1f} s"
                     + (" (digital silence)" if digital else "") + ": "
                     + ", ".join(f"{a:.1f}-{b:.1f}" for a, b in runs[:12]) + (" ..." if len(runs) > 12 else ""))
    if clips:
        probs.append(f"clipping: {len(clips)} runs of >= 3 samples at full scale, first at "
                     + ", ".join(f"{c:.2f} s" for c in clips[:8]))
    L.append("Problems: " + ("none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)" if not probs else ""))
    L += [f"- {p}" for p in probs]
    L.append("")
    stem = Path(name).stem
    if stem.startswith("music_"):
        integ, lra, wins = music_windows(xs, (75, 20, 15))
        L.append(f"Music: integrated loudness (ungated) {integ:.1f} LUFS, loudness range (st 95th - 10th pct) {lra:.1f} LU")
        for w, (k, sd, mean, rng) in wins.items():
            L.append(f"- best {w} s window by short-term loudness: {k}-{k + w} s, mean {mean:.1f} LUFS, std {sd:.2f} LU, range {rng:.1f} LU")
        L.append("")
    if stem in BEDS or stem.startswith("music_") or stem not in (MULTI | HITS):
        L.append("Bed windows (0.5 s RMS):")
        for w in (10, 20):
            st = steadiest(half, w)
            if st:
                L.append(f"- steadiest {w} s: {st[0]:.1f}-{st[0] + w:.1f} s, mean {st[1]:.1f} dB, std {st[2]:.2f} dB")
        picks = []
        for _ in range(3):
            st = steadiest(half, 10, exclude=[(a, a + 10) for a, *_ in picks])
            if not st:
                break
            picks.append(st)
        if len(picks) > 1:
            L.append("- best non-overlapping 10 s windows: " + "; ".join(f"{a:.1f}-{a + 10:.1f} s ({m:.1f} dB, std {s:.2f})"
                                                                          for a, m, s in sorted(picks)))
        L.append("")
    if stem in MULTI or stem in HITS or stem not in BEDS and not stem.startswith("music_"):
        ev, efl, etop = events(x, xs, speech or [], clips, 8.0 if stem in MULTI else 60.0,
                               split=stem in MULTI or stem == "clock_tick")
        clean = [e for e in ev if e["clean"]]
        L.append(f"Events (threshold floor {efl:.1f} dB, loudest frame {etop:.1f} dB): {len(ev)} found, {len(clean)} clean")
        if ev:
            L.append("")
            L.append("| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |")
            L.append("|---|---|---|---|---|---|---|---|")
            show = ev if (stem in MULTI or len(ev) <= 40) else sorted(sorted(ev, key=lambda e: -e["rms_peak"])[:40],
                                                                        key=lambda e: e["start"])
            for i, e in enumerate(show, 1):
                L.append(f"| {i} | {e['start']:.2f} | {e['end']:.2f} | {e['peak']:.1f} | {e['rms_peak']:.1f} | {e['rise']:.2f} | "
                         f"{e['centroid']} | {'yes' if e['clean'] else 'no: ' + ', '.join(e['why'])}"
                         f"{' (' + '; '.join(e['note']) + ')' if e['note'] else ''} |")
            if show is not ev:
                L.append(f"(the 40 loudest of {len(ev)} events shown)")
            if stem == "clock_tick" and len(ev) > 4:
                t = np.array([e["t_loudest"] for e in ev])
                iv = np.diff(t)
                reg = [(a, b) for a, b in zip(t[:-1], t[1:]) if abs(b - a - np.median(iv)) < 0.1]
                L.append(f"- ticks: {len(ev)} detected, median interval {np.median(iv):.3f} s (std {iv.std() * 1000:.0f} ms); "
                         f"{len(reg)} of {len(iv)} intervals within 0.1 s of the median; tick peaks "
                         f"{min(e['peak'] for e in ev):.1f} to {max(e['peak'] for e in ev):.1f} dBFS over a {efl:.1f} dB floor")
                gaps = [(round(a, 2), round(b, 2)) for a, b in zip(t[:-1], t[1:]) if b - a > 1.5 * np.median(iv)]
                if gaps:
                    L.append("- missed / quiet ticks (interval > 1.5x median) after: " + ", ".join(f"{a:.2f} s" for a, b in gaps[:20]))
            if stem == "spin_down":
                for e in ev:
                    fl = flutter(x, e)
                    if fl and e["end"] - e["start"] > 2:
                        L.append(f"- flutter in {e['start']:.2f}-{e['end']:.2f} s: {fl[0]} bumps, spacing {fl[1] * 1000:.0f} ms "
                                 f"at the start -> {fl[2] * 1000:.0f} ms at the end ({1 / fl[1]:.1f} -> {1 / fl[2]:.1f} per s)")
        L.append("")
    return L


def segments_all(args):
    if args:
        for a in args:
            p = Path(a)
            if not p.exists():
                p = REC / f"{a}.wav"
            print("\n".join(segments(p, p.name if p.parent != REC else p.stem)))
        return
    files = sorted(REC.glob("*.wav"))
    head = ["# Measured segments of the recordings in audio/rec", "",
            "Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the",
            "start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.",
            "Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the",
            "floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new",
            "attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB",
            "dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event",
            "unclean.", ""]
    body = []
    for f in files:
        print(f"segments: {f.stem}", flush=True)
        body += segments(f, f.stem)
    (REC / "SEGMENTS.md").write_text("\n".join(head + body) + "\n")
    print(f"wrote {REC / 'SEGMENTS.md'} ({len(files)} files)")


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--png":
        for n in args[1:]:
            png(n)
    elif args and args[0] == "--segments":
        segments_all(args[1:])
    else:
        for n in args or sorted(p.stem for p in REC.glob("*.wav")):
            analyse(n)
