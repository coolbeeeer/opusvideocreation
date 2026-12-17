# Measured segments of the recordings in audio/rec

Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the
start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.
Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the
floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new
attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB
dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event
unclean.

## birds

148.61 s, sample peak -17.6 dBFS, floor (10th pct) -43.8 dB, median -42.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 68.0-78.0 s, mean -41.7 dB, std 2.13 dB
- steadiest 20 s: 0.0-20.0 s, mean -41.2 dB, std 2.53 dB
- best non-overlapping 10 s windows: 4.0-14.0 s (-41.2 dB, std 2.34); 68.0-78.0 s (-41.7 dB, std 2.13); 102.5-112.5 s (-41.3 dB, std 2.42)

Events (threshold floor -43.8 dB, loudest frame -25.7 dB): 58 found, 44 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 14.71 | 15.02 | -20.6 | -28.1 | 0.09 | 3390 | yes |
| 2 | 20.39 | 20.88 | -19.9 | -26.3 | 0.31 | 3903 | yes |
| 3 | 21.55 | 21.94 | -20.9 | -27.2 | 0.31 | 3927 | yes |
| 4 | 26.88 | 27.25 | -20.2 | -28.5 | 0.10 | 4183 | yes |
| 5 | 27.90 | 28.53 | -20.4 | -25.7 | 0.03 | 4359 | no: touches neighbour |
| 6 | 28.59 | 29.09 | -22.0 | -29.1 | 0.36 | 3887 | no: touches neighbour |
| 7 | 33.29 | 33.67 | -18.1 | -26.7 | 0.19 | 4164 | yes |
| 8 | 34.53 | 34.93 | -20.4 | -28.4 | 0.16 | 4123 | yes |
| 9 | 42.98 | 43.26 | -20.6 | -27.7 | 0.04 | 3488 | yes |
| 10 | 47.51 | 47.88 | -21.7 | -28.4 | 0.16 | 4035 | no: touches neighbour |
| 11 | 48.40 | 48.87 | -21.1 | -27.9 | 0.34 | 3790 | yes |
| 12 | 49.08 | 49.56 | -21.0 | -29.6 | 0.34 | 4557 | yes |
| 13 | 54.25 | 54.87 | -19.3 | -28.3 | 0.12 | 4328 | yes |
| 14 | 55.05 | 55.70 | -19.2 | -27.6 | 0.25 | 3267 | yes |
| 15 | 61.06 | 61.56 | -19.6 | -27.4 | 0.10 | 4057 | yes |
| 16 | 64.85 | 65.19 | -21.2 | -26.5 | 0.18 | 3328 | yes |
| 17 | 65.66 | 65.76 | -20.5 | -29.1 | 0.04 | 3738 | no: touches neighbour |
| 18 | 65.82 | 65.89 | -20.2 | -27.1 | 0.02 | 4033 | no: touches neighbour |
| 19 | 66.06 | 66.17 | -18.8 | -26.4 | 0.03 | 3924 | no: touches neighbour |
| 20 | 66.28 | 66.40 | -18.5 | -26.5 | 0.06 | 3602 | no: touches neighbour |
| 21 | 66.94 | 67.85 | -19.9 | -27.4 | 0.27 | 4485 | yes |
| 22 | 80.25 | 80.59 | -20.3 | -26.8 | 0.20 | 4125 | yes |
| 23 | 86.62 | 87.00 | -21.6 | -27.3 | 0.02 | 3042 | no: touches neighbour |
| 24 | 87.13 | 87.87 | -18.4 | -26.1 | 0.21 | 3735 | no: touches neighbour |
| 25 | 92.12 | 92.18 | -22.7 | -29.5 | 0.02 | 3963 | no: touches neighbour |
| 26 | 94.48 | 94.89 | -20.1 | -27.5 | 0.35 | 5490 | yes |
| 27 | 98.75 | 99.00 | -19.2 | -26.3 | 0.04 | 3166 | yes |
| 28 | 105.53 | 105.96 | -20.0 | -27.5 | 0.28 | 4264 | yes |
| 29 | 112.59 | 113.14 | -21.0 | -29.2 | 0.35 | 3652 | yes |
| 30 | 113.85 | 114.24 | -21.3 | -29.1 | 0.11 | 3926 | yes |
| 31 | 119.43 | 119.68 | -20.1 | -28.8 | 0.11 | 3670 | yes |
| 32 | 120.23 | 120.94 | -19.5 | -28.0 | 0.04 | 3500 | yes |
| 33 | 126.30 | 126.80 | -18.7 | -26.8 | 0.31 | 4729 | yes |
| 34 | 127.19 | 127.39 | -18.9 | -26.3 | 0.07 | 3815 | yes |
| 35 | 127.98 | 128.65 | -21.4 | -29.3 | 0.01 | 3660 | yes |
| 36 | 134.15 | 134.35 | -21.8 | -28.8 | 0.03 | 3550 | yes |
| 37 | 135.23 | 135.69 | -19.2 | -27.4 | 0.19 | 3910 | yes |
| 38 | 139.57 | 141.36 | -20.7 | -29.0 | 0.29 | 3576 | yes |
| 39 | 144.27 | 144.68 | -18.2 | -26.1 | 0.29 | 4158 | yes |
| 40 | 146.14 | 146.48 | -17.6 | -26.6 | 0.15 | 3772 | yes |
(the 40 loudest of 58 events shown)

## card_flip

25.83 s, sample peak -2.9 dBFS, floor (10th pct) -68.1 dB, median -62.7 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 10 runs, longest 1.3 s: 2.9-3.5, 4.5-5.2, 8.7-9.4, 10.2-11.2, 12.0-12.8, 15.8-16.3, 19.2-20.6, 21.7-22.3, 23.4-23.9, 24.9-25.8

Events (threshold floor -68.1 dB, loudest frame -17.3 dB): 26 found, 22 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.42 | 0.65 | -10.4 | -28.7 | 0.10 | 2096 | yes |
| 2 | 0.85 | 1.09 | -24.9 | -36.1 | 0.07 | 5589 | yes |
| 3 | 1.09 | 1.23 | -27.6 | -33.2 | 0.08 | 209 | yes (follows the previous take after a 24 dB dip) |
| 4 | 1.91 | 2.24 | -6.2 | -22.1 | 0.24 | 1491 | yes |
| 5 | 2.49 | 2.69 | -27.6 | -39.1 | 0.02 | 1751 | yes |
| 6 | 3.56 | 3.91 | -12.3 | -29.0 | 0.23 | 1494 | yes |
| 7 | 5.25 | 5.69 | -12.4 | -27.5 | 0.34 | 1994 | yes |
| 8 | 6.03 | 6.26 | -24.0 | -33.3 | 0.18 | 575 | yes |
| 9 | 7.48 | 7.69 | -2.9 | -17.3 | 0.09 | 3054 | yes |
| 10 | 7.97 | 8.21 | -25.6 | -38.8 | 0.02 | 4876 | yes |
| 11 | 9.42 | 9.60 | -7.9 | -23.7 | 0.08 | 1786 | yes |
| 12 | 11.16 | 11.35 | -4.1 | -23.0 | 0.08 | 2035 | yes |
| 13 | 11.63 | 11.74 | -23.4 | -42.1 | 0.01 | 3741 | yes |
| 14 | 12.80 | 12.98 | -4.2 | -18.8 | 0.09 | 3558 | yes |
| 15 | 13.26 | 13.50 | -24.3 | -39.0 | 0.03 | 3362 | yes |
| 16 | 14.58 | 14.89 | -25.0 | -41.3 | 0.21 | 3582 | yes |
| 17 | 16.35 | 16.62 | -12.4 | -29.4 | 0.19 | 2842 | yes |
| 18 | 16.82 | 17.08 | -23.9 | -29.0 | 0.21 | 1127 | yes |
| 19 | 18.06 | 18.41 | -18.2 | -32.6 | 0.21 | 2458 | yes |
| 20 | 18.60 | 18.89 | -29.4 | -40.0 | 0.12 | 4800 | yes |
| 21 | 20.57 | 20.94 | -15.7 | -32.5 | 0.25 | 2334 | no: touches neighbour |
| 22 | 21.00 | 21.27 | -31.5 | -42.4 | 0.15 | 1509 | no: touches neighbour |
| 23 | 22.28 | 22.63 | -13.1 | -23.8 | 0.23 | 965 | no: touches neighbour |
| 24 | 22.74 | 23.03 | -27.5 | -37.7 | 0.09 | 1361 | no: touches neighbour |
| 25 | 23.94 | 24.34 | -14.6 | -26.9 | 0.28 | 805 | yes |
| 26 | 24.49 | 24.72 | -32.4 | -40.7 | 0.02 | 687 | yes |

## crickets

142.11 s, sample peak -7.1 dBFS, floor (10th pct) -42.3 dB, median -39.4 dB

Problems: 
- hum: 60 Hz family, 11.8 dB above the neighbouring spectrum at 120 Hz

Bed windows (0.5 s RMS):
- steadiest 10 s: 123.0-133.0 s, mean -39.2 dB, std 0.23 dB
- steadiest 20 s: 113.0-133.0 s, mean -39.2 dB, std 0.34 dB
- best non-overlapping 10 s windows: 55.0-65.0 s (-38.5 dB, std 0.28); 94.0-104.0 s (-38.9 dB, std 0.32); 123.0-133.0 s (-39.2 dB, std 0.23)

## cymbal

48.24 s, sample peak -13.1 dBFS, floor (10th pct) -68.2 dB, median -51.9 dB

Problems: 
- speech (VAD): 31.5-32.1 s
- silence (< -60 dBFS, > 0.5 s): 4 runs, longest 4.1 s: 0.0-1.0, 8.4-9.3, 42.5-43.6, 44.1-48.2

Bed windows (0.5 s RMS):
- steadiest 10 s: 26.0-36.0 s, mean -48.0 dB, std 3.17 dB
- steadiest 20 s: 16.5-36.5 s, mean -49.4 dB, std 4.24 dB
- best non-overlapping 10 s windows: 4.5-14.5 s (-52.7 dB, std 5.35); 15.5-25.5 s (-52.3 dB, std 4.44); 26.0-36.0 s (-48.0 dB, std 3.17)

Events (threshold floor -68.2 dB, loudest frame -26.7 dB): 3 found, 2 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.02 | 8.30 | -18.5 | -37.3 | 1.86 | 2151 | yes |
| 2 | 9.42 | 21.58 | -21.3 | -41.2 | 9.80 | 938 | yes |
| 3 | 21.73 | 42.19 | -13.1 | -26.7 | 16.53 | 2142 | no: speech |

## ding

52.13 s, sample peak -5.3 dBFS, floor (10th pct) -73.5 dB, median -64.0 dB

Problems: 
- hum: 60 Hz family, 10.3 dB above the neighbouring spectrum at 120 Hz
- silence (< -60 dBFS, > 0.5 s): 16 runs, longest 3.1 s: 0.0-0.6, 2.8-5.3, 5.3-5.9, 6.0-7.3, 9.5-11.9, 12.6-13.5, 16.6-19.7, 20.5-23.0, 24.2-26.2, 28.4-29.0, 29.8-30.7, 32.8-35.9 ...

Bed windows (0.5 s RMS):
- steadiest 10 s: 42.0-52.0 s, mean -50.1 dB, std 10.73 dB
- steadiest 20 s: 15.5-35.5 s, mean -59.3 dB, std 12.59 dB
- best non-overlapping 10 s windows: 8.0-18.0 s (-53.5 dB, std 14.03); 23.5-33.5 s (-55.1 dB, std 10.92); 42.0-52.0 s (-50.1 dB, std 10.73)

Events (threshold floor -71.7 dB, loudest frame -11.7 dB): 20 found, 16 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.57 | 2.76 | -7.4 | -20.3 | 0.01 | 571 | yes |
| 2 | 7.30 | 9.49 | -7.9 | -17.4 | 0.01 | 561 | yes |
| 3 | 11.90 | 12.61 | -12.2 | -27.8 | 0.01 | 596 | yes |
| 4 | 13.46 | 16.65 | -6.8 | -17.5 | 1.08 | 1248 | yes |
| 5 | 19.65 | 20.52 | -13.6 | -27.2 | 0.01 | 1341 | yes |
| 6 | 23.03 | 24.27 | -7.2 | -18.9 | 0.01 | 863 | yes |
| 7 | 26.17 | 27.26 | -10.3 | -25.2 | 0.59 | 5906 | yes |
| 8 | 29.03 | 29.37 | -24.6 | -36.3 | 0.02 | 1220 | no: touches neighbour |
| 9 | 29.46 | 29.82 | -21.2 | -35.0 | 0.02 | 1806 | no: touches neighbour |
| 10 | 30.66 | 31.01 | -22.6 | -36.3 | 0.01 | 1241 | no: touches neighbour |
| 11 | 31.15 | 32.35 | -12.9 | -27.2 | 0.59 | 5668 | no: touches neighbour |
| 12 | 35.85 | 37.21 | -5.3 | -11.7 | 0.02 | 876 | yes |
| 13 | 39.25 | 40.08 | -15.0 | -27.4 | 0.01 | 1776 | yes |
| 14 | 42.88 | 43.56 | -6.9 | -16.2 | 0.01 | 2029 | yes |
| 15 | 44.99 | 45.40 | -14.7 | -29.4 | 0.01 | 2023 | yes |
| 16 | 46.82 | 47.99 | -16.5 | -30.7 | 0.85 | 5054 | yes |
| 17 | 48.47 | 49.45 | -10.9 | -24.2 | 0.27 | 3460 | yes |
| 18 | 49.79 | 50.31 | -20.5 | -34.4 | 0.01 | 4057 | yes |
| 19 | 50.47 | 50.89 | -20.2 | -33.1 | 0.01 | 2574 | yes |
| 20 | 51.20 | 51.72 | -25.2 | -38.8 | 0.02 | 3334 | yes |

## music_a4

109.03 s, sample peak -1.1 dBFS, floor (10th pct) -29.3 dB, median -17.6 dB

Problems: 
- hum: 50 Hz family, 14.9 dB above the neighbouring spectrum at 350 Hz
- hum: 60 Hz family, 14.0 dB above the neighbouring spectrum at 60 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.4 s: 107.6-109.0

Music: integrated loudness (ungated) -15.3 LUFS, loudness range (st 95th - 10th pct) 11.2 LU
- best 75 s window by short-term loudness: 2-77 s, mean -14.6 LUFS, std 0.82 LU, range 3.7 LU
- best 20 s window by short-term loudness: 43-63 s, mean -14.1 LUFS, std 0.53 LU, range 1.7 LU
- best 15 s window by short-term loudness: 7-22 s, mean -15.0 LUFS, std 0.48 LU, range 1.6 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 7.0-17.0 s, mean -16.6 dB, std 0.50 dB
- steadiest 20 s: 7.5-27.5 s, mean -16.6 dB, std 0.70 dB
- best non-overlapping 10 s windows: 7.0-17.0 s (-16.6 dB, std 0.50); 22.0-32.0 s (-17.2 dB, std 0.70); 80.0-90.0 s (-17.8 dB, std 0.57)

## music_b1

131.84 s, sample peak -2.0 dBFS, floor (10th pct) -26.4 dB, median -21.6 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Music: integrated loudness (ungated) -16.3 LUFS, loudness range (st 95th - 10th pct) 5.4 LU
- best 75 s window by short-term loudness: 4-79 s, mean -16.4 LUFS, std 1.34 LU, range 5.9 LU
- best 20 s window by short-term loudness: 59-79 s, mean -16.1 LUFS, std 0.54 LU, range 2.3 LU
- best 15 s window by short-term loudness: 65-80 s, mean -15.9 LUFS, std 0.42 LU, range 1.7 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 53.5-63.5 s, mean -17.7 dB, std 0.84 dB
- steadiest 20 s: 54.0-74.0 s, mean -18.0 dB, std 1.03 dB
- best non-overlapping 10 s windows: 41.5-51.5 s (-20.7 dB, std 1.08); 53.5-63.5 s (-17.7 dB, std 0.84); 120.0-130.0 s (-19.5 dB, std 1.04)

## pop

25.49 s, sample peak -3.2 dBFS, floor (10th pct) -120.0 dB, median -120.0 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 15 runs, longest 2.0 s (digital silence): 0.4-1.8, 1.9-3.5, 3.6-5.0, 5.1-6.5, 6.6-7.7, 7.8-9.2, 9.4-11.0, 11.1-12.8, 12.8-14.8, 14.9-16.5, 16.6-18.3, 18.4-20.4 ...

Events (threshold floor -72.5 dB, loudest frame -12.5 dB): 15 found, 15 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.24 | 0.39 | -4.3 | -14.9 | 0.01 | 829 | yes |
| 2 | 1.81 | 1.95 | -3.2 | -12.5 | 0.02 | 756 | yes |
| 3 | 3.53 | 3.64 | -6.2 | -15.8 | 0.02 | 810 | yes |
| 4 | 5.01 | 5.14 | -8.2 | -18.2 | 0.01 | 895 | yes |
| 5 | 6.50 | 6.61 | -11.9 | -21.3 | 0.01 | 859 | yes |
| 6 | 7.70 | 7.82 | -5.0 | -15.1 | 0.01 | 783 | yes |
| 7 | 9.24 | 9.38 | -8.1 | -17.6 | 0.02 | 798 | yes |
| 8 | 10.99 | 11.11 | -4.4 | -14.7 | 0.01 | 780 | yes |
| 9 | 12.76 | 12.86 | -14.1 | -23.0 | 0.01 | 844 | yes |
| 10 | 14.84 | 14.95 | -8.2 | -16.7 | 0.01 | 896 | yes |
| 11 | 16.46 | 16.58 | -6.7 | -15.4 | 0.01 | 898 | yes |
| 12 | 18.31 | 18.44 | -7.9 | -16.3 | 0.01 | 846 | yes |
| 13 | 20.42 | 20.53 | -7.8 | -16.2 | 0.01 | 759 | yes |
| 14 | 21.86 | 21.99 | -8.5 | -17.5 | 0.01 | 887 | yes |
| 15 | 23.41 | 23.54 | -5.0 | -14.4 | 0.02 | 802 | yes |

## rumble

31.27 s, sample peak -19.3 dBFS, floor (10th pct) -52.1 dB, median -36.9 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.4 s: 29.8-31.3

Bed windows (0.5 s RMS):
- steadiest 10 s: 9.5-19.5 s, mean -36.9 dB, std 0.49 dB
- steadiest 20 s: 4.0-24.0 s, mean -36.1 dB, std 0.94 dB
- best non-overlapping 10 s windows: 9.5-19.5 s (-36.9 dB, std 0.49); 19.5-29.5 s (-38.5 dB, std 6.82)

Events (threshold floor -51.9 dB, loudest frame -26.8 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.61 | 27.95 | -19.3 | -26.8 | 25.11 | 117 | yes |

## seagulls

76.43 s, sample peak -13.9 dBFS, floor (10th pct) -54.7 dB, median -44.8 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 36.5-46.5 s, mean -40.0 dB, std 2.28 dB
- steadiest 20 s: 15.0-35.0 s, mean -48.9 dB, std 3.45 dB
- best non-overlapping 10 s windows: 0.0-10.0 s (-38.5 dB, std 3.26); 22.0-32.0 s (-48.2 dB, std 2.77); 36.5-46.5 s (-40.0 dB, std 2.28)

Events (threshold floor -54.7 dB, loudest frame -18.9 dB): 18 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.21 | -24.3 | -28.7 | 0.05 | 34 | no: touches neighbour (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 1.31 | 5.16 | -19.9 | -24.8 | 2.42 | 218 | no: touches neighbour |
| 3 | 5.43 | 7.53 | -21.4 | -27.7 | 0.79 | 574 | yes |
| 4 | 7.85 | 10.27 | -20.4 | -27.9 | 0.91 | 726 | no: touches neighbour |
| 5 | 10.41 | 10.83 | -25.7 | -34.2 | 0.19 | 1527 | no: touches neighbour |
| 6 | 11.07 | 11.52 | -26.2 | -34.6 | 0.28 | 1243 | yes |
| 7 | 15.46 | 15.88 | -30.5 | -35.4 | 0.13 | 17 | yes |
| 8 | 17.94 | 18.49 | -28.6 | -31.0 | 0.09 | 18 | yes |
| 9 | 28.59 | 28.98 | -31.4 | -36.2 | 0.05 | 622 | yes |
| 10 | 34.78 | 35.70 | -27.2 | -33.2 | 0.29 | 89 | yes |
| 11 | 35.98 | 41.34 | -22.4 | -28.1 | 1.78 | 136 | no: touches neighbour |
| 12 | 41.45 | 42.79 | -25.1 | -32.5 | 0.23 | 92 | no: touches neighbour |
| 13 | 43.00 | 53.02 | -13.9 | -18.9 | 8.62 | 55 | no: touches neighbour |
| 14 | 53.10 | 53.66 | -28.3 | -36.3 | 0.09 | 256 | no: touches neighbour |
| 15 | 53.72 | 56.69 | -16.2 | -20.3 | 1.44 | 16 | no: touches neighbour |
| 16 | 56.75 | 58.24 | -24.6 | -28.6 | 0.70 | 24 | no: touches neighbour |
| 17 | 58.87 | 67.54 | -15.3 | -20.0 | 3.81 | 13 | yes |
| 18 | 67.80 | 72.43 | -24.8 | -29.1 | 0.77 | 12 | yes |

## thunder

30.63 s, sample peak -0.8 dBFS, floor (10th pct) -35.2 dB, median -28.7 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Events (threshold floor -35.2 dB, loudest frame -10.7 dB): 33 found, 7 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.01 | 0.38 | -11.2 | -14.8 | 0.07 | 33 | no: touches neighbour (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 0.47 | 1.07 | -13.9 | -18.6 | 0.10 | 37 | no: touches neighbour |
| 3 | 1.13 | 1.23 | -15.4 | -20.6 | 0.02 | 28 | no: touches neighbour |
| 4 | 1.34 | 1.75 | -15.7 | -19.8 | 0.12 | 33 | no: touches neighbour |
| 5 | 1.81 | 2.17 | -17.2 | -21.9 | 0.25 | 52 | no: touches neighbour |
| 6 | 2.25 | 2.67 | -16.3 | -21.2 | 0.05 | 59 | no: touches neighbour |
| 7 | 2.76 | 3.37 | -17.3 | -20.0 | 0.47 | 66 | no: touches neighbour |
| 8 | 3.45 | 3.63 | -15.5 | -19.3 | 0.02 | 32 | no: touches neighbour |
| 9 | 3.74 | 4.27 | -12.5 | -17.0 | 0.44 | 48 | no: touches neighbour |
| 10 | 4.33 | 6.86 | -0.8 | -10.7 | 0.26 | 120 | no: touches neighbour |
| 11 | 6.95 | 8.93 | -9.3 | -13.6 | 0.91 | 68 | no: touches neighbour |
| 12 | 8.99 | 13.64 | -10.0 | -19.0 | 3.17 | 110 | no: touches neighbour |
| 13 | 13.70 | 15.11 | -15.1 | -21.7 | 0.25 | 90 | no: touches neighbour |
| 14 | 15.88 | 16.33 | -17.3 | -22.3 | 0.28 | 50 | yes |
| 15 | 16.56 | 16.85 | -18.2 | -22.9 | 0.21 | 97 | yes |
| 16 | 17.31 | 17.85 | -14.6 | -20.5 | 0.25 | 42 | no: touches neighbour |
| 17 | 17.95 | 18.56 | -17.2 | -22.7 | 0.53 | 67 | no: touches neighbour |
| 18 | 18.62 | 18.99 | -15.6 | -21.1 | 0.20 | 51 | no: touches neighbour |
| 19 | 19.33 | 19.42 | -18.1 | -22.8 | 0.05 | 34 | yes |
| 20 | 19.78 | 20.41 | -10.6 | -18.1 | 0.44 | 57 | yes |
| 21 | 20.67 | 21.46 | -16.1 | -20.5 | 0.31 | 47 | yes |
| 22 | 21.63 | 21.98 | -16.4 | -20.0 | 0.07 | 44 | no: touches neighbour |
| 23 | 22.13 | 22.64 | -16.1 | -20.8 | 0.18 | 48 | no: touches neighbour |
| 24 | 22.92 | 23.32 | -15.0 | -19.6 | 0.32 | 59 | yes |
| 25 | 24.69 | 25.25 | -17.3 | -22.9 | 0.43 | 74 | no: touches neighbour |
| 26 | 25.34 | 25.70 | -16.7 | -21.2 | 0.21 | 43 | no: touches neighbour |
| 27 | 26.10 | 26.43 | -15.5 | -19.9 | 0.02 | 57 | no: touches neighbour |
| 28 | 26.56 | 26.63 | -14.2 | -21.6 | 0.02 | 60 | no: touches neighbour |
| 29 | 26.74 | 27.16 | -12.8 | -18.5 | 0.20 | 25 | no: touches neighbour |
| 30 | 27.23 | 27.80 | -17.5 | -22.3 | 0.29 | 52 | no: touches neighbour |
| 31 | 28.73 | 29.46 | -16.3 | -21.4 | 0.45 | 43 | no: touches neighbour |
| 32 | 29.54 | 29.87 | -11.5 | -18.0 | 0.02 | 56 | no: touches neighbour |
| 33 | 30.31 | 30.59 | -17.2 | -21.2 | 0.06 | 39 | yes (runs to the end of the file) |

## underwater

117.06 s, sample peak -0.0 dBFS, floor (10th pct) -46.5 dB, median -40.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 96.0-106.0 s, mean -39.8 dB, std 2.83 dB
- steadiest 20 s: 47.0-67.0 s, mean -35.8 dB, std 4.37 dB
- best non-overlapping 10 s windows: 47.0-57.0 s (-35.9 dB, std 3.82); 74.0-84.0 s (-33.1 dB, std 3.69); 96.0-106.0 s (-39.8 dB, std 2.83)

Events (threshold floor -46.5 dB, loudest frame -13.0 dB): 78 found, 46 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 2.33 | 3.72 | -0.3 | -14.3 | 1.30 | 1367 | yes (peak within 0.5 dB of full scale) |
| 2 | 7.11 | 8.38 | -0.7 | -19.3 | 0.95 | 1515 | yes |
| 3 | 13.72 | 14.96 | -0.7 | -21.7 | 0.42 | 1347 | no: touches neighbour |
| 4 | 15.03 | 18.04 | -0.5 | -19.0 | 1.90 | 1563 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 5 | 18.55 | 19.12 | -0.7 | -20.2 | 0.34 | 966 | no: touches neighbour |
| 6 | 20.06 | 21.01 | -0.7 | -17.1 | 0.52 | 1758 | yes |
| 7 | 21.73 | 22.53 | -1.4 | -20.6 | 0.18 | 1583 | yes |
| 8 | 23.10 | 24.74 | -0.0 | -17.3 | 0.69 | 1775 | yes (peak within 0.5 dB of full scale) |
| 9 | 25.06 | 25.24 | -0.7 | -17.6 | 0.01 | 513 | yes |
| 10 | 26.46 | 28.13 | -0.6 | -17.2 | 0.96 | 1620 | no: touches neighbour |
| 11 | 31.83 | 32.51 | -0.7 | -21.6 | 0.11 | 1606 | yes |
| 12 | 34.64 | 35.08 | -1.7 | -19.9 | 0.22 | 1782 | no: touches neighbour |
| 13 | 38.77 | 39.87 | -0.7 | -16.8 | 0.16 | 1569 | no: touches neighbour |
| 14 | 39.99 | 41.09 | -0.7 | -19.3 | 0.64 | 1727 | no: touches neighbour |
| 15 | 41.52 | 42.96 | -0.7 | -15.6 | 0.26 | 1565 | no: touches neighbour |
| 16 | 43.84 | 46.45 | -0.4 | -13.2 | 2.51 | 1691 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 17 | 46.51 | 47.40 | -0.5 | -20.7 | 0.19 | 1625 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 18 | 51.84 | 53.19 | -0.7 | -17.3 | 0.91 | 1523 | yes |
| 19 | 59.68 | 60.85 | -0.7 | -21.4 | 0.94 | 1464 | yes |
| 20 | 61.49 | 62.22 | -0.7 | -19.1 | 0.13 | 1252 | yes |
| 21 | 62.79 | 63.67 | -2.4 | -19.4 | 0.57 | 951 | no: touches neighbour |
| 22 | 63.77 | 64.06 | -3.3 | -21.0 | 0.06 | 366 | no: touches neighbour |
| 23 | 65.73 | 67.30 | -0.8 | -15.6 | 1.44 | 1442 | no: touches neighbour |
| 24 | 68.84 | 69.84 | -0.8 | -16.8 | 0.26 | 1208 | no: touches neighbour |
| 25 | 70.63 | 71.41 | -0.7 | -16.7 | 0.60 | 1349 | yes |
| 26 | 71.95 | 72.96 | -0.5 | -18.1 | 0.76 | 940 | yes (peak within 0.5 dB of full scale) |
| 27 | 75.52 | 77.39 | -1.0 | -18.3 | 1.53 | 1079 | yes |
| 28 | 77.74 | 79.03 | -0.8 | -16.1 | 0.64 | 528 | no: touches neighbour |
| 29 | 79.16 | 81.59 | -0.4 | -16.3 | 2.13 | 1071 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 30 | 81.66 | 82.55 | -6.7 | -21.1 | 0.30 | 1558 | no: touches neighbour |
| 31 | 82.88 | 83.10 | -0.8 | -15.7 | 0.10 | 294 | yes |
| 32 | 87.63 | 88.58 | -0.8 | -18.0 | 0.04 | 811 | yes |
| 33 | 89.73 | 89.93 | -0.7 | -14.4 | 0.08 | 649 | yes |
| 34 | 90.58 | 91.45 | -0.7 | -13.0 | 0.82 | 742 | yes |
| 35 | 92.23 | 93.09 | -0.7 | -14.4 | 0.67 | 1015 | yes |
| 36 | 95.14 | 95.99 | -0.6 | -13.0 | 0.62 | 700 | yes |
| 37 | 102.94 | 103.18 | -0.7 | -19.1 | 0.11 | 1457 | yes |
| 38 | 106.43 | 107.12 | -1.0 | -18.4 | 0.52 | 1233 | yes |
| 39 | 107.37 | 108.53 | -0.8 | -15.9 | 0.73 | 489 | yes |
| 40 | 108.89 | 110.05 | -0.7 | -15.6 | 0.01 | 1587 | yes |
(the 40 loudest of 78 events shown)

## waves

95.78 s, sample peak -5.8 dBFS, floor (10th pct) -26.0 dB, median -24.7 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.6 s: 0.0-0.6

Bed windows (0.5 s RMS):
- steadiest 10 s: 80.0-90.0 s, mean -24.5 dB, std 0.23 dB
- steadiest 20 s: 6.0-26.0 s, mean -24.4 dB, std 0.27 dB
- best non-overlapping 10 s windows: 14.0-24.0 s (-24.5 dB, std 0.25); 65.0-75.0 s (-24.5 dB, std 0.24); 80.0-90.0 s (-24.5 dB, std 0.23)

Events (threshold floor -26.0 dB, loudest frame -19.9 dB): 0 found, 0 clean

## whoosh

3.16 s, sample peak -1.9 dBFS, floor (10th pct) -82.9 dB, median -49.0 dB

Problems: 
- hum: 50 Hz family, 10.7 dB above the neighbouring spectrum at 250 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.7 s (digital silence): 2.4-3.1

Events (threshold floor -72.6 dB, loudest frame -12.6 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.22 | 2.45 | -1.9 | -12.6 | 0.41 | 107 | yes |

## wind

118.78 s, sample peak -13.3 dBFS, floor (10th pct) -38.3 dB, median -31.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 61.0-71.0 s, mean -29.2 dB, std 0.89 dB
- steadiest 20 s: 52.5-72.5 s, mean -29.7 dB, std 1.30 dB
- best non-overlapping 10 s windows: 16.0-26.0 s (-29.3 dB, std 1.16); 61.0-71.0 s (-29.2 dB, std 0.89); 87.0-97.0 s (-29.5 dB, std 1.05)

Events (threshold floor -38.2 dB, loudest frame -19.2 dB): 147 found, 33 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.41 | 1.94 | -17.3 | -22.4 | 0.28 | 30 | no: touches neighbour |
| 2 | 5.40 | 6.25 | -15.3 | -21.5 | 0.44 | 31 | no: touches neighbour |
| 3 | 13.17 | 14.14 | -17.9 | -22.0 | 0.34 | 34 | no: touches neighbour |
| 4 | 14.21 | 14.71 | -15.1 | -19.2 | 0.19 | 26 | no: touches neighbour |
| 5 | 16.71 | 18.37 | -15.8 | -22.5 | 1.35 | 47 | yes |
| 6 | 20.29 | 20.89 | -14.0 | -20.6 | 0.35 | 34 | no: touches neighbour |
| 7 | 23.44 | 23.62 | -17.6 | -21.8 | 0.05 | 29 | yes |
| 8 | 27.46 | 28.07 | -18.1 | -22.4 | 0.45 | 35 | no: touches neighbour |
| 9 | 29.30 | 29.40 | -15.9 | -22.0 | 0.03 | 23 | no: touches neighbour |
| 10 | 29.47 | 30.06 | -15.4 | -21.5 | 0.17 | 30 | no: touches neighbour |
| 11 | 30.71 | 30.96 | -17.5 | -22.1 | 0.14 | 27 | no: touches neighbour |
| 12 | 36.07 | 36.35 | -16.8 | -21.6 | 0.16 | 29 | no: touches neighbour |
| 13 | 37.65 | 38.45 | -15.4 | -21.7 | 0.10 | 38 | yes |
| 14 | 40.71 | 41.28 | -14.8 | -22.0 | 0.12 | 30 | no: touches neighbour |
| 15 | 41.51 | 42.40 | -14.8 | -20.2 | 0.77 | 30 | yes |
| 16 | 45.80 | 45.93 | -15.8 | -22.4 | 0.07 | 26 | no: touches neighbour |
| 17 | 49.54 | 50.23 | -14.1 | -22.5 | 0.43 | 34 | no: touches neighbour |
| 18 | 50.32 | 51.73 | -15.1 | -21.0 | 1.00 | 36 | no: touches neighbour |
| 19 | 58.64 | 60.21 | -15.1 | -19.6 | 1.23 | 37 | no: touches neighbour |
| 20 | 64.00 | 64.73 | -15.8 | -22.1 | 0.18 | 39 | no: touches neighbour |
| 21 | 66.09 | 66.51 | -16.9 | -22.3 | 0.06 | 31 | no: touches neighbour |
| 22 | 66.59 | 67.44 | -16.2 | -22.1 | 0.18 | 37 | no: touches neighbour |
| 23 | 68.13 | 68.73 | -16.7 | -22.0 | 0.54 | 30 | no: touches neighbour |
| 24 | 72.97 | 73.51 | -17.4 | -22.0 | 0.45 | 38 | no: touches neighbour |
| 25 | 74.63 | 75.63 | -15.9 | -21.8 | 0.03 | 32 | no: touches neighbour |
| 26 | 76.04 | 76.28 | -17.7 | -22.2 | 0.14 | 25 | no: touches neighbour |
| 27 | 77.01 | 77.26 | -16.2 | -22.1 | 0.09 | 26 | yes |
| 28 | 78.58 | 79.11 | -16.7 | -22.4 | 0.06 | 31 | no: touches neighbour |
| 29 | 82.04 | 82.68 | -14.5 | -21.9 | 0.38 | 31 | yes |
| 30 | 83.04 | 83.83 | -15.2 | -22.0 | 0.04 | 47 | yes |
| 31 | 84.64 | 86.61 | -13.3 | -19.3 | 1.03 | 30 | no: touches neighbour |
| 32 | 86.70 | 87.69 | -16.0 | -22.2 | 0.88 | 34 | no: touches neighbour |
| 33 | 94.55 | 96.14 | -14.1 | -21.6 | 0.75 | 37 | no: touches neighbour |
| 34 | 96.55 | 97.11 | -14.8 | -20.9 | 0.10 | 41 | no: touches neighbour |
| 35 | 105.05 | 105.54 | -15.1 | -20.1 | 0.17 | 28 | no: touches neighbour |
| 36 | 107.06 | 107.48 | -15.2 | -22.3 | 0.19 | 32 | no: touches neighbour |
| 37 | 107.55 | 108.54 | -14.1 | -19.3 | 0.74 | 38 | no: touches neighbour |
| 38 | 111.10 | 111.71 | -16.5 | -21.5 | 0.49 | 38 | no: touches neighbour |
| 39 | 111.92 | 113.37 | -17.0 | -22.1 | 0.18 | 50 | no: touches neighbour |
| 40 | 118.08 | 118.79 | -17.5 | -21.9 | 0.67 | 39 | no: touches neighbour (runs to the end of the file) |
(the 40 loudest of 147 events shown)

