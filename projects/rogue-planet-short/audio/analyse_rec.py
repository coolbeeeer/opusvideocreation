"""Measure the CC0 recordings in rec/ so cues can use exact segments (I pick sounds by measurement, not by ear).
python analyse_rec.py [name ...]   -> per file: length, peak, floor, and the onsets (time, peak, centroid, decay)
python analyse_rec.py --png name    -> rec_png/<name>.png: waveform + spectrogram with a 0.5 s grid"""
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

HERE = Path(__file__).resolve().parent
REC = HERE / "rec"
SR = 48000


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


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "--png":
        for n in args[1:]:
            png(n)
    else:
        for n in args or sorted(p.stem for p in REC.glob("*.wav")):
            analyse(n)
