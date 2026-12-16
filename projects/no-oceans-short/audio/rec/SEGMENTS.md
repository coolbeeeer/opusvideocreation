# Measured segments of the recordings in audio/rec

Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the
start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.
Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the
floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new
attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB
dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event
unclean.

## birds

159.60 s, sample peak -19.8 dBFS, floor (10th pct) -50.8 dB, median -47.8 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 84.0-94.0 s, mean -47.0 dB, std 0.88 dB
- steadiest 20 s: 76.5-96.5 s, mean -46.7 dB, std 1.79 dB
- best non-overlapping 10 s windows: 16.0-26.0 s (-48.9 dB, std 0.93); 67.5-77.5 s (-48.4 dB, std 0.91); 84.0-94.0 s (-47.0 dB, std 0.88)

Events (threshold floor -50.8 dB, loudest frame -27.2 dB): 37 found, 12 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.73 | -28.3 | -34.7 | 1.43 | 307 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 2.10 | 2.51 | -32.1 | -38.0 | 0.15 | 280 | yes |
| 3 | 3.32 | 5.37 | -22.8 | -30.2 | 0.86 | 3415 | yes |
| 4 | 12.11 | 12.20 | -29.1 | -38.8 | 0.04 | 4721 | no: touches neighbour |
| 5 | 12.30 | 14.09 | -23.2 | -29.5 | 1.09 | 3752 | no: touches neighbour |
| 6 | 14.15 | 14.45 | -25.3 | -34.6 | 0.14 | 3426 | no: touches neighbour |
| 7 | 29.27 | 31.37 | -25.4 | -32.9 | 1.03 | 3393 | yes |
| 8 | 36.35 | 36.59 | -32.5 | -37.5 | 0.19 | 2346 | yes |
| 9 | 36.96 | 37.27 | -29.8 | -36.3 | 0.15 | 2318 | yes |
| 10 | 37.57 | 37.85 | -31.0 | -37.7 | 0.16 | 2265 | yes |
| 11 | 46.54 | 46.68 | -30.3 | -36.9 | 0.04 | 2526 | yes |
| 12 | 47.15 | 47.63 | -27.9 | -34.0 | 0.05 | 2032 | yes |
| 13 | 47.83 | 48.26 | -26.4 | -31.5 | 0.07 | 2216 | yes |
| 14 | 48.56 | 48.97 | -26.6 | -32.8 | 0.05 | 1966 | yes |
| 15 | 49.44 | 49.70 | -30.1 | -36.8 | 0.18 | 138 | no: touches neighbour |
| 16 | 49.76 | 51.28 | -27.9 | -34.9 | 0.56 | 230 | no: touches neighbour |
| 17 | 51.37 | 59.41 | -21.4 | -27.7 | 6.26 | 255 | no: touches neighbour |
| 18 | 61.72 | 62.27 | -28.9 | -34.7 | 0.11 | 448 | yes |
| 19 | 64.58 | 65.41 | -19.8 | -27.2 | 0.47 | 122 | no: touches neighbour |
| 20 | 65.48 | 66.68 | -23.4 | -29.7 | 0.81 | 138 | no: touches neighbour |
| 21 | 77.94 | 79.71 | -26.9 | -35.0 | 1.61 | 2958 | no: touches neighbour |
| 22 | 79.77 | 80.09 | -27.2 | -35.0 | 0.12 | 3252 | no: touches neighbour |
| 23 | 97.71 | 97.79 | -29.5 | -38.7 | 0.04 | 4365 | no: touches neighbour |
| 24 | 97.90 | 99.57 | -25.6 | -31.9 | 0.97 | 3663 | no: touches neighbour |
| 25 | 107.93 | 109.70 | -22.9 | -30.0 | 1.18 | 3764 | no: touches neighbour |
| 26 | 109.76 | 110.09 | -28.2 | -36.7 | 0.14 | 3333 | no: touches neighbour |
| 27 | 118.20 | 118.28 | -27.7 | -36.9 | 0.03 | 4503 | no: touches neighbour |
| 28 | 118.37 | 120.18 | -26.2 | -33.5 | 0.77 | 3324 | no: touches neighbour |
| 29 | 128.70 | 128.81 | -30.1 | -38.8 | 0.04 | 4051 | no: touches neighbour |
| 30 | 128.88 | 128.96 | -29.4 | -38.3 | 0.04 | 4363 | no: touches neighbour |
| 31 | 129.02 | 131.03 | -25.2 | -32.7 | 0.95 | 3577 | no: touches neighbour |
| 32 | 139.80 | 139.88 | -27.9 | -36.6 | 0.04 | 4672 | no: touches neighbour |
| 33 | 139.97 | 141.45 | -25.5 | -32.6 | 0.78 | 3797 | no: touches neighbour |
| 34 | 141.51 | 141.83 | -25.8 | -35.7 | 0.16 | 3362 | no: touches neighbour |
| 35 | 153.77 | 153.85 | -29.4 | -38.4 | 0.03 | 4785 | no: touches neighbour |
| 36 | 153.93 | 154.02 | -28.0 | -37.1 | 0.05 | 4703 | no: touches neighbour |
| 37 | 154.11 | 155.92 | -24.3 | -29.9 | 0.77 | 3566 | no: touches neighbour |

## card_flip

19.50 s, sample peak -17.7 dBFS, floor (10th pct) -91.9 dB, median -81.3 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 8 runs, longest 2.3 s: 0.0-1.5, 2.6-4.1, 4.1-4.6, 5.8-7.7, 8.7-10.6, 12.6-14.9, 15.9-17.1, 18.0-19.5

Events (threshold floor -91.9 dB, loudest frame -32.1 dB): 23 found, 21 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.46 | 1.83 | -33.5 | -43.1 | 0.32 | 93 | yes |
| 2 | 1.83 | 2.09 | -30.0 | -43.0 | 0.11 | 191 | yes (follows the previous take after a 22 dB dip) |
| 3 | 2.09 | 2.49 | -27.7 | -39.1 | 0.24 | 224 | yes (follows the previous take after a 31 dB dip) |
| 4 | 2.49 | 2.77 | -31.8 | -41.8 | 0.05 | 103 | yes (follows the previous take after a 28 dB dip) |
| 5 | 4.08 | 4.16 | -38.7 | -51.2 | 0.01 | 614 | yes |
| 6 | 4.51 | 4.85 | -38.9 | -46.8 | 0.23 | 434 | yes |
| 7 | 4.85 | 5.07 | -35.9 | -45.9 | 0.08 | 343 | yes (follows the previous take after a 26 dB dip) |
| 8 | 5.07 | 5.97 | -17.7 | -35.4 | 0.62 | 883 | yes (follows the previous take after a 15 dB dip) |
| 9 | 7.64 | 7.86 | -46.8 | -58.8 | 0.05 | 255 | yes |
| 10 | 7.86 | 8.18 | -41.5 | -56.4 | 0.21 | 617 | yes (follows the previous take after a 16 dB dip) |
| 11 | 8.18 | 8.54 | -38.9 | -53.5 | 0.27 | 463 | yes (follows the previous take after a 21 dB dip) |
| 12 | 8.54 | 8.92 | -35.0 | -48.3 | 0.13 | 1205 | yes (follows the previous take after a 29 dB dip) |
| 13 | 8.92 | 10.81 | -38.9 | -54.0 | 1.87 | 1114 | yes (follows the previous take after a 24 dB dip) |
| 14 | 10.81 | 11.62 | -31.2 | -37.2 | 0.59 | 111 | yes (follows the previous take after a 15 dB dip) |
| 15 | 11.62 | 11.78 | -34.5 | -39.9 | 0.09 | 258 | yes (follows the previous take after a 32 dB dip) |
| 16 | 11.78 | 12.23 | -28.0 | -36.5 | 0.35 | 126 | no: touches neighbour (follows the previous take after a 20 dB dip) |
| 17 | 12.31 | 12.70 | -20.5 | -32.1 | 0.03 | 162 | no: touches neighbour |
| 18 | 14.83 | 15.14 | -31.7 | -42.5 | 0.11 | 498 | yes |
| 19 | 15.14 | 15.60 | -23.9 | -37.5 | 0.21 | 764 | yes (follows the previous take after a 42 dB dip) |
| 20 | 15.79 | 16.04 | -29.8 | -45.2 | 0.08 | 1185 | yes |
| 21 | 16.99 | 17.21 | -32.3 | -45.5 | 0.08 | 1274 | yes |
| 22 | 17.47 | 17.65 | -29.3 | -40.5 | 0.04 | 1205 | yes |
| 23 | 17.93 | 18.13 | -28.5 | -39.5 | 0.08 | 865 | yes |

## crickets

35.41 s, sample peak -21.0 dBFS, floor (10th pct) -59.8 dB, median -58.0 dB

Problems: 
- hum: 60 Hz family, 18.1 dB above the neighbouring spectrum at 120 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.5 s: 33.9-35.4

Bed windows (0.5 s RMS):
- steadiest 10 s: 1.5-11.5 s, mean -56.3 dB, std 2.29 dB
- steadiest 20 s: 1.5-21.5 s, mean -56.4 dB, std 3.08 dB
- best non-overlapping 10 s windows: 1.5-11.5 s (-56.3 dB, std 2.29); 16.5-26.5 s (-56.5 dB, std 2.95)

## cymbal

9.00 s, sample peak -7.2 dBFS, floor (10th pct) -88.7 dB, median -39.9 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.4 s (digital silence): 7.6-9.0

Bed windows (0.5 s RMS):

Events (threshold floor -69.6 dB, loudest frame -17.2 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.45 | 7.61 | -7.2 | -17.2 | 1.31 | 629 | yes |

## ding

9.99 s, sample peak -5.8 dBFS, floor (10th pct) -64.0 dB, median -59.3 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):

Events (threshold floor -64.0 dB, loudest frame -12.1 dB): 3 found, 3 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.57 | 1.08 | -5.8 | -12.3 | 0.02 | 2416 | yes |
| 2 | 4.32 | 4.96 | -5.8 | -12.1 | 0.03 | 1954 | yes |
| 3 | 7.47 | 8.16 | -7.1 | -18.4 | 0.01 | 1296 | yes |

## music_a4

301.73 s, sample peak -0.7 dBFS, floor (10th pct) -28.7 dB, median -21.4 dB

Problems: 
- hum: 50 Hz family, 19.8 dB above the neighbouring spectrum at 300 Hz
- hum: 60 Hz family, 19.8 dB above the neighbouring spectrum at 300 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.7 s: 300.1-301.7

Music: integrated loudness (ungated) -16.1 LUFS, loudness range (st 95th - 10th pct) 9.7 LU
- best 75 s window by short-term loudness: 170-245 s, mean -15.2 LUFS, std 1.09 LU, range 5.2 LU
- best 20 s window by short-term loudness: 214-234 s, mean -15.5 LUFS, std 0.40 LU, range 1.3 LU
- best 15 s window by short-term loudness: 216-231 s, mean -15.7 LUFS, std 0.32 LU, range 1.2 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 263.0-273.0 s, mean -24.6 dB, std 0.72 dB
- steadiest 20 s: 33.5-53.5 s, mean -23.2 dB, std 1.29 dB
- best non-overlapping 10 s windows: 41.5-51.5 s (-22.5 dB, std 0.94); 175.0-185.0 s (-19.0 dB, std 1.05); 263.0-273.0 s (-24.6 dB, std 0.72)

## music_b1

505.39 s, sample peak 0.0 dBFS, floor (10th pct) -24.9 dB, median -12.2 dB

Problems: 
- clipping: 99 runs of >= 3 samples at full scale, first at 59.58 s, 89.15 s, 91.06 s, 96.87 s, 99.90 s, 152.54 s, 154.45 s, 160.22 s

Music: integrated loudness (ungated) -12.7 LUFS, loudness range (st 95th - 10th pct) 6.3 LU
- best 75 s window by short-term loudness: 355-430 s, mean -11.6 LUFS, std 0.21 LU, range 1.0 LU
- best 20 s window by short-term loudness: 393-413 s, mean -11.6 LUFS, std 0.13 LU, range 0.4 LU
- best 15 s window by short-term loudness: 393-408 s, mean -11.6 LUFS, std 0.10 LU, range 0.4 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 233.5-243.5 s, mean -10.0 dB, std 0.40 dB
- steadiest 20 s: 77.0-97.0 s, mean -10.1 dB, std 0.47 dB
- best non-overlapping 10 s windows: 233.5-243.5 s (-10.0 dB, std 0.40); 365.0-375.0 s (-10.1 dB, std 0.40); 449.5-459.5 s (-10.0 dB, std 0.41)

## pop

0.32 s, sample peak -6.3 dBFS, floor (10th pct) -67.9 dB, median -46.2 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Events (threshold floor -67.9 dB, loudest frame -15.3 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.28 | -6.3 | -15.3 | 0.00 | 528 | yes (starts at 0 s (no pre-roll: fade in 2 ms); runs to the end of the file) |

## rumble

59.75 s, sample peak -3.5 dBFS, floor (10th pct) -22.4 dB, median -17.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 49.5-59.5 s, mean -16.0 dB, std 0.67 dB
- steadiest 20 s: 2.5-22.5 s, mean -16.0 dB, std 0.77 dB
- best non-overlapping 10 s windows: 3.0-13.0 s (-16.0 dB, std 0.67); 17.0-27.0 s (-16.0 dB, std 0.84); 49.5-59.5 s (-16.0 dB, std 0.67)

Events (threshold floor -22.4 dB, loudest frame -7.0 dB): 39 found, 31 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 2.36 | 3.12 | -6.1 | -9.1 | 0.32 | 34 | yes |
| 2 | 4.07 | 4.41 | -5.9 | -10.3 | 0.18 | 34 | yes |
| 3 | 5.34 | 5.80 | -4.4 | -9.6 | 0.16 | 46 | yes |
| 4 | 8.78 | 9.33 | -5.0 | -10.1 | 0.20 | 40 | yes |
| 5 | 9.70 | 10.01 | -6.3 | -10.1 | 0.01 | 46 | yes |
| 6 | 11.46 | 11.80 | -5.2 | -8.5 | 0.18 | 37 | yes |
| 7 | 14.42 | 15.90 | -6.1 | -10.0 | 1.00 | 40 | yes |
| 8 | 18.08 | 18.41 | -6.0 | -10.1 | 0.06 | 38 | no: touches neighbour |
| 9 | 18.54 | 18.85 | -5.4 | -9.7 | 0.26 | 38 | no: touches neighbour |
| 10 | 19.95 | 20.12 | -4.3 | -7.7 | 0.11 | 40 | yes |
| 11 | 21.99 | 22.46 | -5.7 | -10.0 | 0.43 | 39 | yes |
| 12 | 23.11 | 23.85 | -7.1 | -10.1 | 0.07 | 40 | yes |
| 13 | 24.14 | 24.27 | -3.7 | -7.4 | 0.06 | 35 | yes |
| 14 | 25.29 | 25.42 | -6.3 | -9.8 | 0.01 | 28 | yes |
| 15 | 26.80 | 28.02 | -6.7 | -9.7 | 0.49 | 37 | yes |
| 16 | 29.10 | 29.95 | -4.5 | -8.5 | 0.20 | 35 | yes |
| 17 | 30.72 | 31.07 | -6.0 | -9.9 | 0.19 | 38 | yes |
| 18 | 31.35 | 32.06 | -6.7 | -10.0 | 0.02 | 39 | yes |
| 19 | 33.45 | 34.92 | -3.5 | -7.2 | 0.64 | 38 | yes |
| 20 | 36.52 | 37.05 | -4.2 | -8.3 | 0.41 | 38 | yes |
| 21 | 40.31 | 40.48 | -7.5 | -10.4 | 0.02 | 36 | yes |
| 22 | 40.65 | 40.82 | -6.8 | -9.6 | 0.10 | 38 | yes |
| 23 | 41.78 | 42.69 | -3.9 | -7.0 | 0.09 | 38 | yes |
| 24 | 43.12 | 43.25 | -5.9 | -10.0 | 0.02 | 32 | yes |
| 25 | 45.06 | 45.45 | -5.6 | -7.9 | 0.20 | 35 | yes |
| 26 | 46.49 | 46.99 | -5.8 | -9.8 | 0.03 | 34 | yes |
| 27 | 47.76 | 48.35 | -5.0 | -8.7 | 0.07 | 40 | yes |
| 28 | 48.98 | 49.31 | -5.5 | -9.4 | 0.21 | 39 | yes |
| 29 | 49.91 | 50.04 | -6.0 | -10.1 | 0.07 | 39 | yes |
| 30 | 50.54 | 51.09 | -7.3 | -10.1 | 0.16 | 38 | yes |
| 31 | 52.94 | 53.00 | -5.4 | -10.1 | 0.01 | 42 | yes |
| 32 | 54.28 | 54.58 | -6.7 | -10.3 | 0.19 | 33 | no: touches neighbour |
| 33 | 54.67 | 54.98 | -5.9 | -10.2 | 0.03 | 43 | no: touches neighbour |
| 34 | 55.29 | 55.71 | -5.5 | -9.6 | 0.02 | 37 | no: touches neighbour |
| 35 | 55.78 | 55.90 | -4.5 | -8.4 | 0.03 | 35 | no: touches neighbour |
| 36 | 56.65 | 57.10 | -6.6 | -10.3 | 0.14 | 40 | no: touches neighbour |
| 37 | 57.16 | 57.54 | -5.3 | -10.3 | 0.33 | 39 | no: touches neighbour |
| 38 | 58.30 | 58.35 | -4.4 | -7.9 | 0.01 | 38 | yes |
| 39 | 58.60 | 59.24 | -7.0 | -10.3 | 0.60 | 43 | yes |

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

109.57 s, sample peak -12.1 dBFS, floor (10th pct) -35.9 dB, median -31.0 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 50.5-60.5 s, mean -30.8 dB, std 0.47 dB
- steadiest 20 s: 50.0-70.0 s, mean -30.7 dB, std 0.53 dB
- best non-overlapping 10 s windows: 14.5-24.5 s (-28.6 dB, std 0.61); 50.5-60.5 s (-30.8 dB, std 0.47); 60.5-70.5 s (-30.6 dB, std 0.58)

Events (threshold floor -35.9 dB, loudest frame -19.6 dB): 13 found, 7 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 11.50 | 14.48 | -15.3 | -22.5 | 1.72 | 97 | yes |
| 2 | 16.33 | 17.47 | -15.6 | -22.9 | 0.36 | 99 | yes |
| 3 | 17.97 | 20.39 | -14.9 | -23.0 | 2.34 | 96 | no: touches neighbour |
| 4 | 20.48 | 23.09 | -12.1 | -20.9 | 2.47 | 101 | no: touches neighbour |
| 5 | 25.44 | 27.29 | -16.8 | -23.8 | 1.55 | 93 | no: touches neighbour |
| 6 | 27.38 | 29.59 | -17.0 | -23.2 | 0.88 | 96 | no: touches neighbour |
| 7 | 34.78 | 35.18 | -14.8 | -19.6 | 0.11 | 99 | yes |
| 8 | 41.56 | 42.01 | -12.4 | -19.6 | 0.28 | 136 | yes |
| 9 | 42.61 | 43.88 | -13.5 | -22.2 | 0.85 | 104 | no: touches neighbour |
| 10 | 44.01 | 44.99 | -16.5 | -21.5 | 0.48 | 97 | no: touches neighbour |
| 11 | 72.90 | 73.71 | -17.2 | -23.2 | 0.13 | 100 | yes |
| 12 | 79.79 | 80.38 | -13.9 | -21.2 | 0.38 | 113 | yes |
| 13 | 103.70 | 104.03 | -13.7 | -22.4 | 0.27 | 122 | yes |

## waves

153.78 s, sample peak -4.1 dBFS, floor (10th pct) -36.0 dB, median -28.0 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 123.5-133.5 s, mean -27.1 dB, std 1.73 dB
- steadiest 20 s: 95.5-115.5 s, mean -29.6 dB, std 3.36 dB
- best non-overlapping 10 s windows: 11.5-21.5 s (-34.7 dB, std 1.83); 100.0-110.0 s (-27.7 dB, std 2.35); 123.5-133.5 s (-27.1 dB, std 1.73)

Events (threshold floor -36.0 dB, loudest frame -14.2 dB): 14 found, 14 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 2.70 | 8.91 | -6.6 | -18.6 | 3.13 | 783 | yes |
| 2 | 21.40 | 27.89 | -7.6 | -19.2 | 1.69 | 704 | yes |
| 3 | 28.53 | 38.12 | -5.7 | -16.8 | 4.83 | 1046 | yes |
| 4 | 45.75 | 55.40 | -5.0 | -14.5 | 5.41 | 808 | yes |
| 5 | 57.11 | 68.76 | -6.8 | -18.1 | 3.11 | 1083 | yes |
| 6 | 71.14 | 78.76 | -7.3 | -18.0 | 3.84 | 952 | yes |
| 7 | 84.68 | 92.27 | -6.2 | -18.7 | 3.70 | 777 | yes |
| 8 | 100.36 | 106.20 | -10.3 | -21.8 | 4.52 | 1190 | yes |
| 9 | 107.36 | 109.63 | -12.3 | -21.9 | 1.64 | 770 | yes |
| 10 | 113.05 | 121.47 | -4.1 | -14.2 | 5.30 | 972 | yes |
| 11 | 123.00 | 130.98 | -6.6 | -19.4 | 4.85 | 1135 | yes |
| 12 | 131.47 | 134.42 | -11.5 | -23.8 | 1.85 | 974 | yes |
| 13 | 140.77 | 146.31 | -12.0 | -23.2 | 1.26 | 1229 | yes |
| 14 | 147.55 | 151.60 | -9.8 | -20.4 | 2.83 | 951 | yes |

## whoosh

5.80 s, sample peak -11.5 dBFS, floor (10th pct) -120.0 dB, median -69.5 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 2.8 s (digital silence): 0.0-0.6, 3.0-5.8

Events (threshold floor -80.9 dB, loudest frame -20.9 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.61 | 3.63 | -11.5 | -20.9 | 0.35 | 662 | yes |

## wind

181.00 s, sample peak -0.7 dBFS, floor (10th pct) -31.4 dB, median -23.8 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 78.5-88.5 s, mean -22.8 dB, std 1.63 dB
- steadiest 20 s: 68.0-88.0 s, mean -21.3 dB, std 2.64 dB
- best non-overlapping 10 s windows: 4.5-14.5 s (-22.6 dB, std 2.43); 78.5-88.5 s (-22.8 dB, std 1.63); 159.5-169.5 s (-20.9 dB, std 2.31)

Events (threshold floor -31.4 dB, loudest frame -5.6 dB): 58 found, 28 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 4.34 | 4.58 | -9.1 | -16.3 | 0.13 | 123 | no: touches neighbour |
| 2 | 4.72 | 5.40 | -7.6 | -14.7 | 0.30 | 109 | no: touches neighbour |
| 3 | 6.32 | 11.98 | -6.3 | -11.8 | 2.98 | 116 | no: touches neighbour |
| 4 | 16.09 | 16.74 | -8.5 | -15.9 | 0.24 | 111 | yes |
| 5 | 18.21 | 19.28 | -8.2 | -16.3 | 0.21 | 115 | yes |
| 6 | 21.50 | 29.76 | -0.7 | -6.3 | 1.22 | 121 | no: touches neighbour |
| 7 | 35.50 | 35.96 | -5.8 | -15.1 | 0.07 | 106 | yes |
| 8 | 36.14 | 38.20 | -5.0 | -12.3 | 0.77 | 119 | yes |
| 9 | 38.36 | 43.51 | -0.8 | -7.2 | 0.42 | 112 | no: touches neighbour |
| 10 | 43.65 | 44.67 | -8.2 | -15.2 | 0.53 | 118 | no: touches neighbour |
| 11 | 47.82 | 49.38 | -9.0 | -16.2 | 0.21 | 124 | yes |
| 12 | 52.00 | 62.39 | -0.7 | -5.8 | 5.69 | 128 | no: touches neighbour |
| 13 | 62.45 | 67.52 | -1.1 | -8.8 | 2.53 | 125 | no: touches neighbour |
| 14 | 68.73 | 70.68 | -5.2 | -13.1 | 0.59 | 132 | yes |
| 15 | 71.09 | 80.69 | -3.5 | -9.7 | 0.97 | 124 | yes |
| 16 | 81.08 | 82.45 | -9.0 | -16.2 | 0.58 | 131 | no: touches neighbour |
| 17 | 82.52 | 83.31 | -7.7 | -15.1 | 0.06 | 139 | no: touches neighbour |
| 18 | 85.19 | 88.45 | -7.2 | -15.4 | 1.10 | 121 | yes |
| 19 | 100.48 | 101.43 | -7.1 | -14.6 | 0.57 | 110 | yes |
| 20 | 104.08 | 104.16 | -7.0 | -14.9 | 0.03 | 94 | yes |
| 21 | 104.70 | 108.42 | -3.0 | -10.4 | 2.61 | 129 | yes |
| 22 | 114.24 | 115.98 | -6.7 | -13.8 | 1.07 | 133 | yes |
| 23 | 122.09 | 122.39 | -6.8 | -12.5 | 0.21 | 119 | yes |
| 24 | 124.13 | 125.74 | -1.7 | -9.7 | 0.35 | 143 | yes |
| 25 | 126.47 | 128.63 | -7.8 | -16.2 | 1.05 | 130 | yes |
| 26 | 129.11 | 130.28 | -2.4 | -12.4 | 0.91 | 122 | yes |
| 27 | 130.43 | 136.04 | -1.9 | -9.9 | 2.79 | 118 | yes |
| 28 | 136.45 | 138.26 | -7.1 | -14.3 | 1.07 | 140 | no: touches neighbour |
| 29 | 138.32 | 141.09 | -0.8 | -8.0 | 2.34 | 118 | no: touches neighbour |
| 30 | 146.37 | 147.92 | -3.1 | -9.1 | 0.48 | 124 | yes |
| 31 | 148.16 | 149.68 | -4.5 | -11.1 | 0.16 | 120 | yes |
| 32 | 150.73 | 151.98 | -8.7 | -15.9 | 1.13 | 133 | no: touches neighbour |
| 33 | 152.05 | 152.93 | -8.0 | -15.3 | 0.54 | 104 | no: touches neighbour |
| 34 | 153.17 | 155.36 | -0.7 | -5.6 | 0.32 | 140 | yes |
| 35 | 159.29 | 161.15 | -6.0 | -13.0 | 0.98 | 112 | no: touches neighbour |
| 36 | 161.74 | 166.57 | -3.3 | -13.0 | 1.39 | 129 | no: touches neighbour |
| 37 | 166.71 | 169.72 | -6.7 | -13.4 | 1.13 | 125 | no: touches neighbour |
| 38 | 170.44 | 174.57 | -6.3 | -12.3 | 1.07 | 126 | no: touches neighbour |
| 39 | 174.66 | 177.08 | -4.6 | -12.5 | 0.85 | 129 | no: touches neighbour |
| 40 | 180.42 | 180.99 | -5.9 | -13.1 | 0.22 | 119 | yes (runs to the end of the file) |
(the 40 loudest of 58 events shown)

