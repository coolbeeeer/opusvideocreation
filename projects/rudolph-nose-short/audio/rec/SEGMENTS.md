# Measured segments of the recordings in audio/rec

Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the
start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.
Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the
floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new
attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB
dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event
unclean.

## boil

25.56 s, sample peak -11.8 dBFS, floor (10th pct) -42.9 dB, median -37.7 dB

Problems: 
- speech: VAD not available

Bed windows (0.5 s RMS):
- steadiest 10 s: 14.5-24.5 s, mean -35.3 dB, std 0.44 dB
- steadiest 20 s: 5.0-25.0 s, mean -36.6 dB, std 1.61 dB
- best non-overlapping 10 s windows: 4.5-14.5 s (-38.0 dB, std 1.43); 14.5-24.5 s (-35.3 dB, std 0.44)

Events (threshold floor -42.9 dB, loudest frame -28.2 dB): 3 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.25 | -23.2 | -28.2 | 0.11 | 9 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 14.57 | 16.27 | -17.1 | -30.7 | 0.27 | 891 | no: touches neighbour |
| 3 | 16.34 | 24.76 | -11.8 | -29.1 | 3.94 | 900 | no: touches neighbour |

## boom

16.30 s, sample peak -1.0 dBFS, floor (10th pct) -94.3 dB, median -53.3 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 4.6 s: 0.0-1.2, 11.7-16.3

Bed windows (0.5 s RMS):
- steadiest 10 s: 3.0-13.0 s, mean -47.7 dB, std 11.13 dB

Events (threshold floor -66.1 dB, loudest frame -6.1 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.16 | 9.93 | -1.0 | -6.1 | 0.15 | 74 | yes |

## breath_out

3.21 s, sample peak -13.7 dBFS, floor (10th pct) -67.3 dB, median -41.6 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.7 s: 2.5-3.2

Bed windows (0.5 s RMS):

Events (threshold floor -67.3 dB, loudest frame -24.6 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.30 | 2.37 | -13.7 | -24.6 | 0.39 | 1365 | yes |

## cam_beep

1.10 s, sample peak -13.1 dBFS, floor (10th pct) -70.1 dB, median -62.6 dB

Problems: 
- hum: 50 Hz family, 12.0 dB above the neighbouring spectrum at 50 Hz
- speech: VAD not available

Bed windows (0.5 s RMS):

Events (threshold floor -70.1 dB, loudest frame -27.2 dB): 2 found, 0 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.17 | 0.67 | -13.1 | -27.2 | 0.35 | 3589 | no: touches neighbour |
| 2 | 0.75 | 0.89 | -23.6 | -38.8 | 0.07 | 1718 | no: touches neighbour |

## card_flip

34.89 s, sample peak -3.5 dBFS, floor (10th pct) -60.1 dB, median -49.2 dB

Problems: 
- speech: VAD not available

Events (threshold floor -60.0 dB, loudest frame -6.5 dB): 26 found, 22 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.04 | 0.68 | -3.9 | -7.1 | 0.52 | 233 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 0.68 | 1.33 | -5.3 | -15.5 | 0.06 | 451 | yes (follows the previous take after a 16 dB dip) |
| 3 | 2.08 | 2.77 | -4.9 | -20.9 | 0.39 | 1867 | yes |
| 4 | 4.39 | 4.92 | -12.6 | -31.5 | 0.26 | 2258 | yes |
| 5 | 4.92 | 5.02 | -12.4 | -31.2 | 0.02 | 2519 | yes (follows the previous take after a 13 dB dip) |
| 6 | 6.42 | 7.20 | -6.8 | -25.0 | 0.33 | 2270 | yes |
| 7 | 8.13 | 9.08 | -8.4 | -15.6 | 0.52 | 315 | yes |
| 8 | 10.43 | 11.13 | -4.1 | -9.1 | 0.25 | 522 | yes |
| 9 | 11.86 | 13.16 | -9.2 | -22.0 | 0.48 | 319 | yes |
| 10 | 14.96 | 15.83 | -5.9 | -24.1 | 0.60 | 2388 | yes |
| 11 | 15.83 | 16.29 | -4.8 | -24.6 | 0.04 | 3836 | yes (follows the previous take after a 15 dB dip) |
| 12 | 17.36 | 18.24 | -5.6 | -22.1 | 0.51 | 2283 | yes |
| 13 | 18.24 | 18.51 | -12.2 | -28.1 | 0.15 | 3188 | yes (follows the previous take after a 20 dB dip) |
| 14 | 19.26 | 20.11 | -13.0 | -24.2 | 0.38 | 329 | yes |
| 15 | 20.50 | 20.82 | -3.5 | -9.1 | 0.28 | 826 | yes |
| 16 | 20.82 | 21.35 | -8.4 | -18.0 | 0.02 | 21 | yes (follows the previous take after a 12 dB dip) |
| 17 | 21.35 | 21.81 | -3.9 | -13.9 | 0.25 | 1088 | yes (follows the previous take after a 33 dB dip) |
| 18 | 21.81 | 22.19 | -34.0 | -35.6 | 0.17 | 11 | yes (follows the previous take after a 21 dB dip) |
| 19 | 22.55 | 23.34 | -5.0 | -10.3 | 0.27 | 180 | no: touches neighbour |
| 20 | 23.43 | 24.07 | -3.7 | -6.5 | 0.26 | 153 | no: touches neighbour |
| 21 | 24.47 | 24.96 | -4.5 | -13.4 | 0.24 | 1690 | yes |
| 22 | 25.92 | 26.97 | -4.6 | -11.4 | 0.32 | 227 | no: touches neighbour |
| 23 | 27.07 | 27.89 | -6.7 | -23.8 | 0.38 | 860 | no: touches neighbour |
| 24 | 28.69 | 29.53 | -6.1 | -24.3 | 0.37 | 967 | yes |
| 25 | 30.49 | 31.30 | -5.0 | -21.9 | 0.43 | 1995 | yes |
| 26 | 31.30 | 31.70 | -9.4 | -27.2 | 0.22 | 2866 | yes (follows the previous take after a 13 dB dip) |

## chime

60.61 s, sample peak -5.2 dBFS, floor (10th pct) -99.1 dB, median -62.0 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 10 runs, longest 3.6 s (digital silence): 3.4-6.2, 9.2-12.3, 15.8-18.5, 20.9-23.9, 27.0-30.7, 33.5-36.6, 40.0-43.6, 46.6-49.4, 52.0-55.3, 57.4-60.6

Events (threshold floor -70.1 dB, loudest frame -10.1 dB): 10 found, 10 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.02 | 3.18 | -8.3 | -14.3 | 0.03 | 610 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 6.16 | 9.15 | -10.2 | -17.0 | 0.03 | 609 | yes |
| 3 | 12.30 | 15.68 | -5.3 | -11.3 | 0.05 | 611 | yes |
| 4 | 18.49 | 20.64 | -16.9 | -26.3 | 0.02 | 608 | yes |
| 5 | 23.86 | 26.94 | -8.4 | -14.0 | 0.09 | 610 | yes |
| 6 | 30.66 | 33.47 | -11.5 | -18.6 | 0.03 | 609 | yes |
| 7 | 36.64 | 39.92 | -5.2 | -10.1 | 0.12 | 612 | yes |
| 8 | 43.59 | 46.23 | -8.6 | -14.8 | 0.03 | 611 | yes |
| 9 | 49.40 | 51.91 | -10.1 | -15.9 | 0.03 | 611 | yes |
| 10 | 55.33 | 57.35 | -17.2 | -26.0 | 0.02 | 610 | yes |

## cymbal

48.24 s, sample peak -13.1 dBFS, floor (10th pct) -68.2 dB, median -51.9 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 4 runs, longest 4.1 s: 0.0-1.0, 8.4-9.3, 42.5-43.6, 44.1-48.2

Bed windows (0.5 s RMS):
- steadiest 10 s: 26.0-36.0 s, mean -48.0 dB, std 3.17 dB
- steadiest 20 s: 16.5-36.5 s, mean -49.4 dB, std 4.24 dB
- best non-overlapping 10 s windows: 4.5-14.5 s (-52.7 dB, std 5.35); 15.5-25.5 s (-52.3 dB, std 4.44); 26.0-36.0 s (-48.0 dB, std 3.17)

Events (threshold floor -68.2 dB, loudest frame -26.7 dB): 3 found, 3 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.02 | 8.30 | -18.5 | -37.3 | 1.86 | 2151 | yes |
| 2 | 9.42 | 21.58 | -21.3 | -41.2 | 9.80 | 938 | yes |
| 3 | 21.73 | 42.19 | -13.1 | -26.7 | 16.53 | 2142 | yes |

## glasspings

8.78 s, sample peak -1.1 dBFS, floor (10th pct) -45.5 dB, median -36.9 dB

Problems: 
- speech: VAD not available

Bed windows (0.5 s RMS):

Events (threshold floor -45.5 dB, loudest frame -11.9 dB): 9 found, 5 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.05 | 0.44 | -8.9 | -24.5 | 0.01 | 1261 | yes |
| 2 | 0.70 | 1.15 | -9.9 | -26.4 | 0.01 | 976 | yes |
| 3 | 1.32 | 1.83 | -3.1 | -13.7 | 0.02 | 1637 | no: touches neighbour |
| 4 | 1.94 | 2.27 | -10.0 | -25.4 | 0.01 | 1959 | no: touches neighbour |
| 5 | 2.99 | 4.35 | -3.0 | -16.8 | 0.02 | 1646 | yes |
| 6 | 4.76 | 5.45 | -1.1 | -14.6 | 0.01 | 2680 | yes |
| 7 | 5.92 | 6.31 | -5.3 | -20.0 | 0.01 | 2476 | no: touches neighbour |
| 8 | 6.37 | 6.64 | -11.2 | -25.3 | 0.14 | 2679 | no: touches neighbour |
| 9 | 7.09 | 7.98 | -1.2 | -11.9 | 0.49 | 2859 | yes |

## music_a

109.03 s, sample peak -1.1 dBFS, floor (10th pct) -29.3 dB, median -17.6 dB

Problems: 
- hum: 50 Hz family, 14.9 dB above the neighbouring spectrum at 350 Hz
- hum: 60 Hz family, 14.0 dB above the neighbouring spectrum at 60 Hz
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.4 s: 107.6-109.0

Music: integrated loudness (ungated) -15.3 LUFS, loudness range (st 95th - 10th pct) 11.2 LU
- best 75 s window by short-term loudness: 2-77 s, mean -14.6 LUFS, std 0.82 LU, range 3.7 LU
- best 20 s window by short-term loudness: 43-63 s, mean -14.1 LUFS, std 0.53 LU, range 1.7 LU
- best 15 s window by short-term loudness: 7-22 s, mean -15.0 LUFS, std 0.48 LU, range 1.6 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 7.0-17.0 s, mean -16.6 dB, std 0.50 dB
- steadiest 20 s: 7.5-27.5 s, mean -16.6 dB, std 0.70 dB
- best non-overlapping 10 s windows: 7.0-17.0 s (-16.6 dB, std 0.50); 22.0-32.0 s (-17.2 dB, std 0.70); 80.0-90.0 s (-17.8 dB, std 0.57)

## music_b

165.60 s, sample peak -9.3 dBFS, floor (10th pct) -43.1 dB, median -29.9 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 3 runs, longest 0.6 s: 0.0-0.6, 71.3-71.9, 165.0-165.6

Music: integrated loudness (ungated) -24.6 LUFS, loudness range (st 95th - 10th pct) 11.1 LU
- best 75 s window by short-term loudness: 2-77 s, mean -26.0 LUFS, std 3.91 LU, range 13.5 LU
- best 20 s window by short-term loudness: 16-36 s, mean -23.5 LUFS, std 0.39 LU, range 1.5 LU
- best 15 s window by short-term loudness: 39-54 s, mean -24.3 LUFS, std 0.26 LU, range 0.9 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 7.5-17.5 s, mean -28.5 dB, std 0.51 dB
- steadiest 20 s: 7.5-27.5 s, mean -28.8 dB, std 0.66 dB
- best non-overlapping 10 s windows: 7.5-17.5 s (-28.5 dB, std 0.51); 39.5-49.5 s (-29.6 dB, std 0.60); 140.0-150.0 s (-28.7 dB, std 0.63)

## pop

25.49 s, sample peak -3.5 dBFS, floor (10th pct) -92.8 dB, median -70.3 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 15 runs, longest 1.7 s: 0.9-1.8, 2.5-3.5, 4.1-5.0, 5.5-6.5, 6.9-7.7, 8.3-9.2, 9.7-11.0, 11.5-12.8, 13.1-14.8, 15.2-16.5, 16.9-18.3, 18.9-20.4 ...

Events (threshold floor -72.8 dB, loudest frame -12.8 dB): 15 found, 15 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.24 | 0.96 | -4.6 | -15.2 | 0.01 | 763 | yes |
| 2 | 1.81 | 2.53 | -3.5 | -12.8 | 0.02 | 784 | yes |
| 3 | 3.53 | 4.14 | -6.5 | -16.1 | 0.02 | 762 | yes |
| 4 | 5.01 | 5.48 | -8.4 | -18.5 | 0.01 | 797 | yes |
| 5 | 6.50 | 6.88 | -12.2 | -21.6 | 0.01 | 801 | yes |
| 6 | 7.70 | 8.31 | -5.3 | -15.4 | 0.01 | 736 | yes |
| 7 | 9.24 | 9.80 | -8.4 | -17.9 | 0.02 | 742 | yes |
| 8 | 10.99 | 11.58 | -4.7 | -15.0 | 0.01 | 718 | yes |
| 9 | 12.76 | 13.13 | -14.4 | -23.3 | 0.01 | 729 | yes |
| 10 | 14.84 | 15.23 | -8.4 | -17.0 | 0.01 | 817 | yes |
| 11 | 16.46 | 17.05 | -7.0 | -15.7 | 0.01 | 847 | yes |
| 12 | 18.31 | 18.91 | -8.2 | -16.6 | 0.01 | 817 | yes |
| 13 | 20.42 | 21.02 | -8.1 | -16.5 | 0.01 | 690 | yes |
| 14 | 21.86 | 22.38 | -8.8 | -17.8 | 0.01 | 841 | yes |
| 15 | 23.41 | 24.01 | -5.3 | -14.7 | 0.02 | 756 | yes |

## rumble

31.27 s, sample peak -19.3 dBFS, floor (10th pct) -52.1 dB, median -36.9 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.4 s: 29.8-31.3

Bed windows (0.5 s RMS):
- steadiest 10 s: 9.5-19.5 s, mean -36.9 dB, std 0.49 dB
- steadiest 20 s: 4.0-24.0 s, mean -36.1 dB, std 0.94 dB
- best non-overlapping 10 s windows: 9.5-19.5 s (-36.9 dB, std 0.49); 19.5-29.5 s (-38.5 dB, std 6.82)

Events (threshold floor -51.9 dB, loudest frame -26.8 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.61 | 27.95 | -19.3 | -26.8 | 25.11 | 117 | yes |

## snow_wind

108.26 s, sample peak -0.2 dBFS, floor (10th pct) -41.9 dB, median -37.7 dB

Problems: 
- speech: VAD not available

Bed windows (0.5 s RMS):
- steadiest 10 s: 56.0-66.0 s, mean -36.7 dB, std 0.56 dB
- steadiest 20 s: 49.5-69.5 s, mean -37.0 dB, std 0.71 dB
- best non-overlapping 10 s windows: 16.5-26.5 s (-37.3 dB, std 0.62); 56.0-66.0 s (-36.7 dB, std 0.56); 88.5-98.5 s (-36.9 dB, std 0.60)

Events (threshold floor -41.9 dB, loudest frame -10.9 dB): 2 found, 2 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 30.17 | 31.63 | -16.7 | -23.7 | 1.37 | 126 | yes |
| 2 | 32.28 | 43.09 | -0.2 | -10.9 | 8.89 | 86 | yes (peak within 0.5 dB of full scale) |

## treadmill

19.72 s, sample peak -0.0 dBFS, floor (10th pct) -40.7 dB, median -35.8 dB

Problems: 
- hum: 60 Hz family, 14.8 dB above the neighbouring spectrum at 360 Hz
- speech: VAD not available

Bed windows (0.5 s RMS):
- steadiest 10 s: 9.5-19.5 s, mean -22.1 dB, std 1.39 dB

Events (threshold floor -40.6 dB, loudest frame -4.0 dB): 45 found, 38 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.52 | 1.77 | -4.6 | -12.0 | 0.03 | 86 | no: touches neighbour |
| 2 | 1.92 | 2.33 | -0.1 | -6.5 | 0.08 | 77 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 3 | 2.47 | 2.64 | -0.0 | -4.0 | 0.02 | 35 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 4 | 2.92 | 3.11 | -10.1 | -15.9 | 0.03 | 50 | yes |
| 5 | 3.37 | 3.59 | -6.2 | -12.3 | 0.02 | 43 | yes |
| 6 | 3.79 | 3.94 | -7.4 | -14.5 | 0.01 | 44 | yes |
| 7 | 4.20 | 4.40 | -2.7 | -8.8 | 0.01 | 41 | yes |
| 8 | 4.62 | 4.76 | -8.1 | -14.7 | 0.02 | 42 | yes |
| 9 | 5.05 | 5.25 | -3.9 | -10.6 | 0.01 | 44 | yes |
| 10 | 5.44 | 5.60 | -9.0 | -15.8 | 0.02 | 57 | yes |
| 11 | 5.85 | 6.08 | -4.7 | -11.3 | 0.02 | 57 | yes |
| 12 | 6.68 | 6.89 | -2.9 | -9.3 | 0.01 | 45 | yes |
| 13 | 7.49 | 7.71 | -5.6 | -11.6 | 0.02 | 58 | yes |
| 14 | 8.35 | 8.53 | -4.7 | -11.4 | 0.01 | 51 | yes |
| 15 | 9.11 | 9.28 | -4.6 | -10.9 | 0.02 | 53 | no: touches neighbour |
| 16 | 9.35 | 9.66 | -6.4 | -14.0 | 0.18 | 80 | no: touches neighbour |
| 17 | 9.92 | 10.10 | -2.9 | -9.3 | 0.01 | 55 | yes |
| 18 | 10.30 | 10.49 | -5.6 | -12.4 | 0.01 | 100 | yes |
| 19 | 10.70 | 10.90 | -2.4 | -8.6 | 0.02 | 51 | yes |
| 20 | 11.07 | 11.29 | -3.9 | -11.1 | 0.02 | 74 | yes |
| 21 | 11.48 | 11.66 | -3.1 | -11.2 | 0.01 | 50 | yes |
| 22 | 11.87 | 12.05 | -5.4 | -12.5 | 0.01 | 66 | yes |
| 23 | 12.27 | 12.43 | -3.4 | -10.9 | 0.01 | 46 | yes |
| 24 | 12.67 | 12.81 | -6.9 | -14.1 | 0.01 | 90 | yes |
| 25 | 13.07 | 13.36 | -4.0 | -11.1 | 0.02 | 93 | no: touches neighbour |
| 26 | 13.46 | 13.67 | -6.8 | -14.4 | 0.01 | 122 | no: touches neighbour |
| 27 | 13.87 | 14.07 | -4.1 | -11.6 | 0.01 | 56 | yes |
| 28 | 14.27 | 14.42 | -5.5 | -13.1 | 0.02 | 75 | yes |
| 29 | 14.66 | 14.87 | -3.9 | -10.1 | 0.02 | 71 | yes |
| 30 | 15.04 | 15.26 | -4.7 | -10.5 | 0.02 | 104 | yes |
| 31 | 15.44 | 15.62 | -4.7 | -12.6 | 0.02 | 51 | yes |
| 32 | 15.82 | 15.96 | -5.6 | -14.0 | 0.01 | 73 | yes |
| 33 | 16.22 | 16.41 | -2.5 | -10.0 | 0.01 | 60 | yes |
| 34 | 16.59 | 16.79 | -5.4 | -13.1 | 0.02 | 102 | yes |
| 35 | 16.99 | 17.17 | -3.6 | -10.3 | 0.02 | 56 | yes |
| 36 | 17.38 | 17.52 | -7.1 | -14.9 | 0.01 | 64 | yes |
| 37 | 17.78 | 17.97 | -4.6 | -11.7 | 0.02 | 59 | yes |
| 38 | 18.18 | 18.34 | -3.5 | -10.1 | 0.02 | 63 | yes |
| 39 | 18.56 | 18.78 | -4.7 | -11.7 | 0.02 | 81 | yes |
| 40 | 19.34 | 19.47 | -3.8 | -10.7 | 0.02 | 62 | yes |
(the 40 loudest of 45 events shown)

## whoosh

4.27 s, sample peak -6.7 dBFS, floor (10th pct) -93.9 dB, median -69.5 dB

Problems: 
- speech: VAD not available
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.6 s: 3.2-3.9

Events (threshold floor -77.2 dB, loudest frame -17.2 dB): 7 found, 7 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.10 | 0.42 | -11.1 | -24.0 | 0.15 | 710 | yes |
| 2 | 0.85 | 1.12 | -10.0 | -19.2 | 0.10 | 512 | yes |
| 3 | 1.43 | 1.66 | -7.7 | -17.2 | 0.04 | 557 | yes |
| 4 | 2.08 | 2.39 | -11.7 | -21.5 | 0.10 | 478 | yes |
| 5 | 2.39 | 2.53 | -46.8 | -57.5 | 0.04 | 1130 | yes (follows the previous take after a 23 dB dip) |
| 6 | 2.84 | 3.11 | -9.9 | -19.6 | 0.10 | 719 | yes |
| 7 | 3.80 | 4.12 | -6.7 | -21.4 | 0.11 | 918 | yes |

## whoosh_deep

8.75 s, sample peak -0.8 dBFS, floor (10th pct) -47.4 dB, median -29.5 dB

Problems: 
- speech: VAD not available

Bed windows (0.5 s RMS):

Events (threshold floor -47.0 dB, loudest frame -10.9 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.23 | 7.13 | -0.8 | -10.9 | 2.63 | 886 | yes |

