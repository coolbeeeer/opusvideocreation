# SEGMENTS: sun short (What If the Sun Never Set?)

All files are 48 kHz stereo 16-bit. Peak = sample peak (dBFS, both channels). Levels are RMS of the mono mix.
Beds: steadiest window of 8-20 s = lowest std of 0.5 s RMS levels (the longest window within 0.25 dB of the best std).
Hits: up to 6-9 loudest distinct events per file (start-end s, peak dBFS, spectral centroid Hz), found 8 dB above a running background, listed in time order.
Problems are measured automatically (clip runs, mains-family lines > 6 dB above neighbours in the first 60 s, Silero VAD speech, digital silence) plus my notes (Whisper small.en transcripts, spectrogram checks).
Clock: onsets fitted to a regular grid (line fit; on-grid = within 60 ms); off-grid onsets are extra clicks; the cleanest run is the longest stretch of grid ticks with no extra click, for use as a ticking bed.

## Beds

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| cicadas.wav | 48.5 | -2.6 | 22.0-42.0 | -21.7 | 0.58 | none detected. BigSoundBank 'Cicadas': many cicadas, dense steady buzz from 4 to 16 kHz with no events; full 24-bit WAV, very wide stereo (L/R corr 0.00); every 5 s block within 2 dB of the median, so any part loops. Faint low lines at 180/200 Hz (4-5 dB, below the flag). VAD 0 s; Whisper found no words. |
| desert_wind.wav | 361.0 | -0.7 | 21.5-36.5 | -25.0 | 0.84 | none detected. Felix Blume: strong wind through dry grass in an open field near Dumas, Texas (May 2013), Schoeps MS pair, 96 kHz source. Steady broadband hiss of dry grass (1-8 kHz), no whistle or howl. Gusts 2-5 dB louder at 0-10, 190-215, 295-325 and 340-350 s; calmer at 75-85, 120-130, 165-175 and 265-275 s. A low tone wandering between 124 and 176 Hz (4-8 dB above neighbours) is wind resonance, not mains: high-pass at 200 Hz if it shows. Grassland, not sand dunes. Whisper's 'Thanks for watching!' at 360 s is a hallucination (VAD 0 s). |
| dusk_crickets.wav | 299.1 | -5.6 | 263.0-280.0 | -27.6 | 0.95 | none detected. BigSoundBank 'Campaign at Night #4': evening meadow in France, about 10 pm on 5 May 2020, field crickets and rare frogs; dense pulsed chorus at about 4 and 8 kHz, full 24-bit WAV source, wide stereo (L/R corr 0.23). An 82 Hz tonal line (14-18 dB above neighbours, a distant engine or pump) runs through 0-100 s and 220-299 s but sits about 45 dB under the crickets (40-300 Hz band -73 dB vs 2.5-9 kHz band -28 dB): high-pass at 120 Hz, or use 100-190 s where it stays under 11 dB. The chorus drops about 7 dB at 190-200 s: avoid for a steady bed. VAD 0 s; Whisper wrote only '...'. Steadiest window inside the preferred span 100-190 s: 100.5-119.5 s, mean -27.6 dB, std 1.01. |
| water_rush.wav | 32.2 | -1.0 | 3.5-23.5 | -17.0 | 0.28 | line 7 dB above neighbours at 60 Hz (60 Hz family). LPA134: sluice of the Canal du Midi at Moissac flowing at maximum, close, Nagra LB with an ORTF pair (44.1 kHz 24-bit source). Powerful roar with a heavy low end (43 % of the energy below 250 Hz, centroid 950 Hz), every 5 s block within 2 dB of the median. The 60 Hz reading is a resonance that wanders between 57 and 61 Hz (6-10 dB): France uses 50 Hz mains, so it comes from the water or the structure; notch at 60 Hz only if it shows. Whisper's 'Thanks for watching!' at 30 s is a hallucination (VAD 0 s). |

## Hits

### bedsheet.wav (81.2 s, peak -10.1 dBFS)
Source: https://freesound.org/people/adina.trx/sounds/856380/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 1.11 | 1.44 | -25.7 | 1011 |
| 2 | 15.02 | 16.90 | -29.1 | 1985 |
| 3 | 25.80 | 28.44 | -29.7 | 1376 |
| 4 | 28.90 | 32.99 | -16.9 | 826 |
| 5 | 41.10 | 45.79 | -21.1 | 1515 |
| 6 | 47.99 | 50.30 | -22.2 | 785 |
| 7 | 52.88 | 53.77 | -26.4 | 2350 |
| 8 | 54.86 | 56.01 | -22.6 | 1006 |
| 9 | 58.41 | 60.86 | -16.1 | 799 |
| 10 | 69.82 | 70.95 | -21.7 | 2632 |
| 11 | 72.58 | 73.41 | -26.2 | 643 |
| 12 | 74.77 | 78.51 | -10.1 | 202 |
| 13 | 80.36 | 80.53 | -23.1 | 142 |
| 14 | 81.12 | 81.17 | -23.4 | 2355 |

Events detected in total: 30. Problems: line 6 dB above neighbours at 100 Hz (50 Hz family). adina.trx: Foley of bed sheets and a blanket, a body turning over, recordist states no vocal; 24-bit 48 kHz stereo. Moves (1 s RMS above -55 dB) at 0-5.5, 10-16.9, 25.8-33.0, 41.1-45.8, 48.0-60.9 (several moves), 66-74 and 74.8-78.5 s, with -61 to -63 dB quiet between them. 77.4-78.0 s holds a body thump on the mattress (centroid about 200 Hz, peak -10 dBFS); 80.4 and 81.1 s are short bumps at the very end (trim before 80.3 s). Faint steady lines near 100, 500 and 600 Hz in the quiet parts (room appliance; 100 Hz at 6 dB): high-pass at 120 Hz. VAD 0 s; Whisper found no words.

### clock_tick.wav (35.0 s, peak -1.7 dBFS)
Source: https://freesound.org/people/LukaCafuka/sounds/784052/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 1.55 | 1.91 | -1.7 | 2380 |
| 2 | 7.60 | 7.91 | -6.5 | 2381 |
| 3 | 15.59 | 15.89 | -2.1 | 1880 |
| 4 | 24.64 | 24.96 | -5.9 | 1784 |
| 5 | 27.64 | 27.93 | -6.6 | 2650 |
| 6 | 34.61 | 34.94 | -2.8 | 2451 |

Events detected in total: 66. Problems: none detected. LukaCafuka: mechanical wall clock, Zoom H1n, 96 kHz source, made loopable by the recordist. Tick peaks vary from -1.7 to -28 dBFS; the loudest are at 1.56, 7.61, 15.61, 24.65, 27.66 and 34.62 s. Room noise between ticks is about -58 dB RMS. Faint extra clicks at 1.74, 3.39, 3.99 and 10.91 s (10-25 dB under the ticks); 23.66 s is a double tick (part of the 23.61 s tick). No mains line, VAD 0 s, Whisper found no words. Measured ticks: 36 on a 1.0021 s grid from 0.57 s to 34.62 s (max deviation 34 ms); missing grid slots: none; extra off-grid onsets at 1.74, 3.39, 3.99, 10.91, 10.94 s. Cleanest run (ticks only): 11.61-35.03 s (24 ticks).

### curtain.wav (15.5 s, peak -3.9 dBFS)
Source: https://freesound.org/people/PotatokingXII/sounds/352864/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.04 | 1.23 | -9.5 | 4503 |
| 2 | 1.47 | 2.08 | -16.2 | 4632 |
| 3 | 2.51 | 3.25 | -9.7 | 4580 |
| 4 | 3.71 | 4.68 | -7.0 | 4640 |
| 5 | 5.00 | 6.12 | -9.8 | 4459 |
| 6 | 6.56 | 7.68 | -11.5 | 4552 |
| 7 | 8.66 | 10.12 | -8.0 | 4502 |
| 8 | 11.02 | 12.35 | -7.4 | 4406 |
| 9 | 13.00 | 14.98 | -3.9 | 4633 |

Events detected in total: 9. Problems: digital silence 10.5-11.0 s, 12.5-13.0 s, 14.5-15.5 s. PotatokingXII: curtains opened and closed quickly on a rail, Zoom H6 with a Rode NTG-2, mono 24-bit, cleaned (gated) by the recordist, so some gaps are digital silence. Nine full-band swishes, centroid about 4.5 kHz, 0.6-2 s each. VAD 0 s; Whisper found no words.

### leaves_rustle.wav (18.0 s, peak -16.1 dBFS)
Source: https://freesound.org/people/newtad1/sounds/836390/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.04 | 2.67 | -18.0 | 5182 |
| 2 | 2.99 | 5.28 | -17.0 | 5753 |
| 3 | 6.01 | 8.42 | -17.8 | 5131 |
| 4 | 9.07 | 11.63 | -16.1 | 5210 |
| 5 | 11.97 | 13.39 | -19.9 | 5530 |
| 6 | 14.26 | 15.78 | -17.6 | 5648 |
| 7 | 16.74 | 17.90 | -19.5 | 5354 |

Events detected in total: 7. Problems: none detected. newtad1: leaves brushed by hand, Poland, November 2025, Zoom H6 with the SGH-6 shotgun capsule, mono. Seven gentle brushes of 1.2-2.6 s, very clean floor (10th percentile -82 dB). Quiet master (peak -16 dBFS): normalise. Faint low outdoor sounds (60-350 Hz, -62 to -73 dB) between brushes, 25-35 dB under them: high-pass at 300 Hz. Leaves outdoors, not a houseplant. VAD 0 s; Whisper found no words.

## From the rogue Short's set (same method)

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| birds.wav | 96.2 | -20.6 | 29.5-37.5 | -62.0 | 4.16 | none detected. Quiet master (peak -20.6 dBFS): normalise. Faint 50 Hz line (about 5 dB above neighbours): high-pass at 80 Hz. |
| waves.wav | 56.5 | -10.9 | 30.5-39.5 | -34.3 | 1.52 | none detected. Whisper produced a line of text on 0-2 s, but VAD found no speech and the spectrogram shows no voice harmonics; treated as a hallucination on noise. |
| wind_cold.wav | 89.4 | -11.4 | 47.5-67.5 | -26.7 | 0.39 | none detected. Foley wind machine (BigSoundBank), whistle around 600-800 Hz. Mono, content up to ~9.5 kHz. |
| wind_cold2.wav | 42.5 | -4.6 | 20.0-35.0 | -22.9 | 0.61 | digital silence 42.0-42.5 s. Real Nor'easter snowstorm, broadband roar without a whistle. Brighter gust around 17-19 s. Trim the digital silence at the end. |

### ice_crack.wav (58.1 s, peak -2.9 dBFS)
Source: https://freesound.org/people/Vrymaa/sounds/737896/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 10.86 | 12.60 | -2.9 | 284 |
| 2 | 16.92 | 18.55 | -3.0 | 248 |
| 3 | 22.85 | 26.01 | -3.1 | 135 |
| 4 | 39.15 | 41.01 | -3.0 | 216 |
| 5 | 43.54 | 46.73 | -3.2 | 406 |
| 6 | 52.33 | 55.14 | -2.9 | 215 |

Events detected in total: 47. Problems: none detected. Natural frozen-lake cracks (Vrymaa: 15 cm ice, underwater bouncing booms). Mono source, content up to ~10 kHz.

### thunder2.wav (33.6 s, peak -3.3 dBFS)
Source: https://freesound.org/people/TRP/sounds/577315/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.31 | 5.36 | -6.8 | 173 |
| 2 | 8.02 | 10.51 | -14.3 | 120 |
| 3 | 12.07 | 13.03 | -16.2 | 87 |
| 4 | 13.67 | 14.35 | -14.7 | 87 |
| 5 | 14.97 | 20.13 | -3.3 | 93 |
| 6 | 21.94 | 33.52 | -15.2 | 83 |

Events detected in total: 8. Problems: none detected. One roll across the whole file, loudest peal at 15-20 s. Light rain ticks above ~4 kHz.

## From the asteroid Short's set (same method)

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| park_ambience.wav | 423.6 | -25.3 | 84.5-104.5 | -47.3 | 0.87 | none detected. Queens Park, Invercargill (New Zealand): tui and chaffinch song, a distant playground (a drum toy now and then), distant traffic; 190-240 s is 2-3 dB louder (the recordist mentions wind in the middle and two dog walkers). Very quiet master (peak -25 dBFS): normalise. Whisper found no words in 424 s; VAD 0 s. |
| room_hum.wav | 189.5 | -8.8 | 58.5-78.5 | -24.4 | 0.55 | none detected. Ventilation in a control room / server room of a large broadcasting facility: smooth broadband air with fan tones at 650-950 Hz (14-19 dB above neighbours); no mains-family line above 5 dB. Steady for the whole 190 s. |

### paper_throw.wav (24.3 s, peak -1.4 dBFS)
Source: https://freesound.org/people/Mikes-MultiMedia/sounds/418634/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.80 | 2.85 | -7.3 | 3463 |
| 2 | 3.42 | 4.69 | -10.0 | 3402 |
| 3 | 6.84 | 8.09 | -11.8 | 3449 |
| 4 | 11.20 | 15.64 | -1.4 | 3728 |
| 5 | 16.93 | 19.82 | -16.5 | 3296 |
| 6 | 21.63 | 24.22 | -13.7 | 3430 |

Events detected in total: 11. Problems: none detected. A pile of paper sheets thrown into the air and landing, several takes; loudest throw 11.2-15.6 s. Clean (floor -66 dB). Not a paper plane: the CC0 paper-plane recordings found are under 1.5 s long and quiet.
