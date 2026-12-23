# Measured segments of the recordings in audio/rec

Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the
start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.
Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the
floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new
attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB
dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event
unclean.

## bedsheet

31.34 s, sample peak -6.6 dBFS, floor (10th pct) -60.0 dB, median -50.0 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Events (threshold floor -60.0 dB, loudest frame -13.6 dB): 8 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.01 | 1.60 | -22.4 | -28.5 | 1.10 | 1927 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 3.24 | 3.87 | -25.2 | -30.5 | 0.56 | 1394 | yes |
| 3 | 5.08 | 6.70 | -19.9 | -27.1 | 0.72 | 548 | yes |
| 4 | 12.73 | 13.11 | -19.4 | -24.2 | 0.14 | 76 | yes |
| 5 | 17.40 | 20.74 | -6.6 | -13.6 | 0.25 | 1010 | yes |
| 6 | 21.64 | 22.21 | -23.7 | -31.6 | 0.48 | 464 | yes |
| 7 | 22.39 | 24.83 | -18.7 | -26.0 | 1.24 | 724 | yes |
| 8 | 26.86 | 28.01 | -25.4 | -35.3 | 0.06 | 2122 | yes |

## birds_evening

241.23 s, sample peak -13.4 dBFS, floor (10th pct) -43.3 dB, median -40.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 70.5-80.5 s, mean -37.9 dB, std 1.43 dB
- steadiest 20 s: 70.5-90.5 s, mean -38.7 dB, std 1.67 dB
- best non-overlapping 10 s windows: 51.0-61.0 s (-38.6 dB, std 1.51); 70.5-80.5 s (-37.9 dB, std 1.43); 80.5-90.5 s (-39.5 dB, std 1.54)

## boing

4.74 s, sample peak -0.7 dBFS, floor (10th pct) -120.0 dB, median -56.4 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 1.6 s (digital silence): 1.2-2.7, 4.0-4.7

Events (threshold floor -71.5 dB, loudest frame -20.9 dB): 2 found, 2 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 1.20 | -3.9 | -24.2 | 0.00 | 1020 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 2.73 | 4.08 | -0.7 | -20.9 | 0.12 | 960 | yes |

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

## chime

52.13 s, sample peak -5.3 dBFS, floor (10th pct) -73.5 dB, median -64.0 dB

Problems: 
- hum: 60 Hz family, 10.3 dB above the neighbouring spectrum at 120 Hz
- silence (< -60 dBFS, > 0.5 s): 16 runs, longest 3.1 s: 0.0-0.6, 2.8-5.3, 5.3-5.9, 6.0-7.3, 9.5-11.9, 12.6-13.5, 16.6-19.7, 20.5-23.0, 24.2-26.2, 28.4-29.0, 29.8-30.7, 32.8-35.9 ...

Events (threshold floor -71.7 dB, loudest frame -11.7 dB): 25 found, 21 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.57 | 2.76 | -7.4 | -20.3 | 0.01 | 571 | yes |
| 2 | 7.30 | 9.49 | -7.9 | -17.4 | 0.01 | 561 | yes |
| 3 | 11.90 | 12.61 | -12.2 | -27.8 | 0.01 | 596 | yes |
| 4 | 13.46 | 14.51 | -24.5 | -35.2 | 0.02 | 574 | yes |
| 5 | 14.51 | 16.65 | -6.8 | -17.5 | 0.03 | 565 | yes (follows the previous take after a 19 dB dip) |
| 6 | 19.65 | 20.52 | -13.6 | -27.2 | 0.01 | 1341 | yes |
| 7 | 23.03 | 24.27 | -7.2 | -18.9 | 0.01 | 863 | yes |
| 8 | 26.17 | 26.74 | -17.6 | -29.2 | 0.02 | 1572 | yes |
| 9 | 26.74 | 27.26 | -10.3 | -25.2 | 0.02 | 1299 | yes (follows the previous take after a 29 dB dip) |
| 10 | 29.03 | 29.37 | -24.6 | -36.3 | 0.02 | 1220 | no: touches neighbour |
| 11 | 29.46 | 29.82 | -21.2 | -35.0 | 0.02 | 1806 | no: touches neighbour |
| 12 | 30.66 | 31.01 | -22.6 | -36.3 | 0.01 | 1241 | no: touches neighbour |
| 13 | 31.15 | 32.35 | -12.9 | -27.2 | 0.59 | 5668 | no: touches neighbour |
| 14 | 35.85 | 37.21 | -5.3 | -11.7 | 0.02 | 876 | yes |
| 15 | 39.25 | 40.08 | -15.0 | -27.4 | 0.01 | 1776 | yes |
| 16 | 42.88 | 43.56 | -6.9 | -16.2 | 0.01 | 2029 | yes |
| 17 | 44.99 | 45.40 | -14.7 | -29.4 | 0.01 | 2023 | yes |
| 18 | 46.82 | 47.64 | -19.3 | -32.1 | 0.01 | 4555 | yes |
| 19 | 47.64 | 47.99 | -16.5 | -30.7 | 0.03 | 2449 | yes (follows the previous take after a 20 dB dip) |
| 20 | 48.47 | 49.34 | -10.9 | -24.2 | 0.27 | 3524 | yes |
| 21 | 49.34 | 49.45 | -35.4 | -48.8 | 0.02 | 4735 | yes (follows the previous take after a 16 dB dip) |
| 22 | 49.79 | 50.31 | -20.5 | -34.4 | 0.01 | 4057 | yes |
| 23 | 50.47 | 50.89 | -20.2 | -33.1 | 0.01 | 2574 | yes |
| 24 | 51.20 | 51.50 | -25.2 | -38.8 | 0.02 | 2268 | yes |
| 25 | 51.50 | 51.72 | -35.3 | -48.0 | 0.02 | 2288 | yes (follows the previous take after a 14 dB dip) |

## cicadas

176.00 s, sample peak -11.9 dBFS, floor (10th pct) -41.3 dB, median -32.2 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.1 s: 174.9-176.0

Bed windows (0.5 s RMS):
- steadiest 10 s: 55.5-65.5 s, mean -30.8 dB, std 0.17 dB
- steadiest 20 s: 55.5-75.5 s, mean -30.8 dB, std 0.20 dB
- best non-overlapping 10 s windows: 55.5-65.5 s (-30.8 dB, std 0.17); 65.5-75.5 s (-30.8 dB, std 0.23); 96.0-106.0 s (-28.9 dB, std 0.20)

## clock_tick

60.00 s, sample peak -8.0 dBFS, floor (10th pct) -58.8 dB, median -55.7 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 12.5-22.5 s, mean -47.6 dB, std 8.31 dB
- steadiest 20 s: 2.5-22.5 s, mean -47.6 dB, std 8.50 dB
- best non-overlapping 10 s windows: 1.0-11.0 s (-48.0 dB, std 8.49); 12.5-22.5 s (-47.6 dB, std 8.31); 23.0-33.0 s (-47.7 dB, std 9.21)

Events (threshold floor -58.8 dB, loudest frame -21.2 dB): 60 found, 60 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.50 | 0.80 | -8.1 | -22.4 | 0.06 | 251 | yes |
| 2 | 1.50 | 1.71 | -15.5 | -28.6 | 0.05 | 328 | yes |
| 3 | 6.49 | 6.83 | -15.9 | -27.6 | 0.04 | 269 | yes |
| 4 | 9.50 | 9.78 | -17.4 | -27.7 | 0.05 | 281 | yes |
| 5 | 10.49 | 10.91 | -15.5 | -25.7 | 0.07 | 260 | yes |
| 6 | 11.50 | 11.71 | -14.1 | -25.6 | 0.03 | 306 | yes |
| 7 | 14.49 | 14.81 | -18.2 | -27.7 | 0.08 | 295 | yes |
| 8 | 16.49 | 16.84 | -14.9 | -25.9 | 0.07 | 252 | yes |
| 9 | 17.50 | 17.82 | -15.5 | -27.2 | 0.06 | 320 | yes |
| 10 | 21.50 | 21.73 | -17.5 | -28.1 | 0.07 | 255 | yes |
| 11 | 22.49 | 22.78 | -14.5 | -24.8 | 0.07 | 247 | yes |
| 12 | 23.50 | 23.74 | -19.5 | -28.1 | 0.07 | 280 | yes |
| 13 | 24.50 | 24.75 | -10.6 | -24.1 | 0.06 | 266 | yes |
| 14 | 25.50 | 25.72 | -11.2 | -25.4 | 0.06 | 294 | yes |
| 15 | 26.49 | 26.77 | -14.8 | -28.4 | 0.06 | 365 | yes |
| 16 | 29.50 | 29.71 | -13.1 | -25.3 | 0.06 | 278 | yes |
| 17 | 31.50 | 31.70 | -16.4 | -26.8 | 0.07 | 332 | yes |
| 18 | 32.49 | 32.68 | -14.2 | -27.7 | 0.07 | 324 | yes |
| 19 | 33.49 | 33.74 | -12.3 | -24.3 | 0.08 | 265 | yes |
| 20 | 34.49 | 34.74 | -16.1 | -27.3 | 0.07 | 254 | yes |
| 21 | 35.50 | 35.70 | -13.3 | -23.8 | 0.06 | 274 | yes |
| 22 | 36.50 | 36.71 | -14.9 | -25.5 | 0.06 | 259 | yes |
| 23 | 38.49 | 38.75 | -11.4 | -24.8 | 0.07 | 229 | yes |
| 24 | 39.50 | 39.73 | -12.0 | -24.6 | 0.06 | 237 | yes |
| 25 | 40.50 | 40.74 | -8.0 | -21.2 | 0.06 | 243 | yes |
| 26 | 41.50 | 41.76 | -13.5 | -24.0 | 0.06 | 274 | yes |
| 27 | 42.50 | 42.75 | -13.3 | -26.0 | 0.05 | 272 | yes |
| 28 | 43.50 | 43.70 | -13.4 | -24.6 | 0.07 | 285 | yes |
| 29 | 44.49 | 44.70 | -13.8 | -24.4 | 0.03 | 296 | yes |
| 30 | 46.50 | 46.71 | -15.1 | -27.9 | 0.06 | 276 | yes |
| 31 | 47.50 | 47.71 | -14.1 | -27.6 | 0.06 | 321 | yes |
| 32 | 48.50 | 48.72 | -11.6 | -25.6 | 0.06 | 282 | yes |
| 33 | 49.50 | 49.70 | -12.4 | -26.1 | 0.06 | 337 | yes |
| 34 | 51.50 | 51.70 | -16.4 | -27.0 | 0.08 | 299 | yes |
| 35 | 52.49 | 52.69 | -12.5 | -25.9 | 0.07 | 289 | yes |
| 36 | 53.50 | 53.72 | -12.9 | -24.9 | 0.07 | 289 | yes |
| 37 | 54.50 | 54.80 | -11.2 | -23.2 | 0.06 | 256 | yes |
| 38 | 55.31 | 56.00 | -14.2 | -24.6 | 0.26 | 238 | yes |
| 39 | 56.50 | 57.01 | -12.3 | -24.6 | 0.07 | 231 | yes |
| 40 | 57.22 | 57.96 | -14.0 | -28.2 | 0.34 | 375 | yes |
(the 40 loudest of 60 events shown)
- ticks: 60 detected, median interval 1.000 s (std 17 ms); 59 of 59 intervals within 0.1 s of the median; tick peaks -23.8 to -8.0 dBFS over a -58.8 dB floor

## clunk

43.92 s, sample peak -1.4 dBFS, floor (10th pct) -67.8 dB, median -59.8 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 9 runs, longest 1.2 s: 6.2-6.9, 8.3-9.6, 10.3-11.0, 13.7-14.5, 14.5-15.5, 24.8-25.5, 26.2-26.7, 27.9-28.5, 34.5-35.3

Events (threshold floor -67.8 dB, loudest frame -18.8 dB): 44 found, 44 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 0.21 | -38.2 | -45.1 | 0.05 | 30 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 0.21 | 0.57 | -4.9 | -20.3 | 0.21 | 1349 | yes (follows the previous take after a 15 dB dip) |
| 3 | 0.57 | 1.00 | -4.1 | -25.4 | 0.02 | 519 | yes (follows the previous take after a 12 dB dip) |
| 4 | 1.51 | 1.87 | -30.7 | -44.4 | 0.13 | 1440 | yes |
| 5 | 1.87 | 2.15 | -27.1 | -35.6 | 0.19 | 43 | yes (follows the previous take after a 14 dB dip) |
| 6 | 2.15 | 2.36 | -32.4 | -43.0 | 0.03 | 13 | yes (follows the previous take after a 15 dB dip) |
| 7 | 2.36 | 2.53 | -37.9 | -47.2 | 0.04 | 20 | yes (follows the previous take after a 14 dB dip) |
| 8 | 3.10 | 3.53 | -20.9 | -35.1 | 0.07 | 232 | yes |
| 9 | 3.53 | 3.62 | -44.5 | -51.4 | 0.05 | 59 | yes (follows the previous take after a 15 dB dip) |
| 10 | 4.52 | 5.00 | -17.0 | -32.3 | 0.16 | 1044 | yes |
| 11 | 5.00 | 5.26 | -20.0 | -36.4 | 0.07 | 1910 | yes (follows the previous take after a 20 dB dip) |
| 12 | 5.26 | 5.43 | -31.0 | -44.5 | 0.03 | 104 | yes (follows the previous take after a 12 dB dip) |
| 13 | 5.43 | 5.85 | -17.7 | -29.0 | 0.08 | 620 | yes (follows the previous take after a 19 dB dip) |
| 14 | 5.85 | 6.11 | -25.6 | -42.8 | 0.07 | 2051 | yes (follows the previous take after a 13 dB dip) |
| 15 | 7.77 | 8.36 | -5.2 | -20.7 | 0.07 | 820 | yes |
| 16 | 9.57 | 9.90 | -16.9 | -32.0 | 0.06 | 591 | yes |
| 17 | 9.90 | 10.24 | -19.8 | -36.1 | 0.08 | 1198 | yes (follows the previous take after a 20 dB dip) |
| 18 | 11.98 | 13.00 | -5.7 | -20.8 | 0.54 | 1137 | yes |
| 19 | 15.51 | 16.14 | -13.8 | -29.6 | 0.11 | 595 | yes |
| 20 | 17.59 | 17.74 | -17.7 | -35.0 | 0.01 | 846 | yes |
| 21 | 17.91 | 18.17 | -14.4 | -29.9 | 0.01 | 935 | yes |
| 22 | 18.17 | 18.56 | -7.5 | -25.1 | 0.07 | 557 | yes (follows the previous take after a 17 dB dip) |
| 23 | 20.03 | 20.88 | -17.2 | -32.9 | 0.28 | 891 | yes |
| 24 | 22.57 | 23.11 | -9.7 | -28.5 | 0.18 | 1123 | yes |
| 25 | 23.53 | 24.19 | -7.7 | -23.7 | 0.54 | 977 | yes |
| 26 | 24.19 | 24.56 | -10.0 | -29.4 | 0.02 | 736 | yes (follows the previous take after a 16 dB dip) |
| 27 | 25.53 | 25.85 | -18.4 | -34.3 | 0.10 | 1017 | yes |
| 28 | 25.85 | 26.05 | -11.2 | -31.1 | 0.06 | 1928 | yes (follows the previous take after a 23 dB dip) |
| 29 | 27.23 | 27.85 | -6.9 | -24.4 | 0.16 | 1339 | yes |
| 30 | 28.50 | 28.72 | -24.9 | -41.5 | 0.03 | 790 | yes |
| 31 | 28.72 | 28.81 | -34.2 | -46.7 | 0.04 | 547 | yes (follows the previous take after a 13 dB dip) |
| 32 | 31.02 | 31.36 | -14.7 | -33.0 | 0.11 | 1238 | yes |
| 33 | 31.36 | 31.85 | -19.8 | -37.2 | 0.05 | 350 | yes (follows the previous take after a 17 dB dip) |
| 34 | 33.15 | 33.41 | -18.8 | -35.4 | 0.19 | 1835 | yes |
| 35 | 33.41 | 34.23 | -1.4 | -19.8 | 0.18 | 583 | yes (follows the previous take after a 17 dB dip) |
| 36 | 35.44 | 35.68 | -16.1 | -35.5 | 0.14 | 1692 | yes |
| 37 | 35.68 | 36.31 | -12.7 | -31.1 | 0.11 | 1760 | yes (follows the previous take after a 27 dB dip) |
| 38 | 37.83 | 38.62 | -4.7 | -22.1 | 0.29 | 759 | yes |
| 39 | 39.40 | 40.04 | -17.8 | -29.8 | 0.12 | 334 | yes |
| 40 | 40.26 | 40.45 | -11.6 | -26.1 | 0.02 | 1533 | yes |
| 41 | 40.45 | 40.77 | -19.9 | -36.6 | 0.14 | 1374 | yes (follows the previous take after a 19 dB dip) |
| 42 | 41.37 | 42.10 | -4.8 | -21.5 | 0.26 | 1002 | yes |
| 43 | 42.99 | 43.44 | -31.9 | -44.7 | 0.15 | 496 | yes |
| 44 | 43.44 | 43.92 | -1.7 | -18.8 | 0.18 | 4921 | yes (follows the previous take after a 18 dB dip; runs to the end of the file) |

## crickets

142.11 s, sample peak -7.1 dBFS, floor (10th pct) -42.3 dB, median -39.4 dB

Problems: 
- hum: 60 Hz family, 11.8 dB above the neighbouring spectrum at 120 Hz

Bed windows (0.5 s RMS):
- steadiest 10 s: 123.0-133.0 s, mean -39.2 dB, std 0.23 dB
- steadiest 20 s: 113.0-133.0 s, mean -39.2 dB, std 0.34 dB
- best non-overlapping 10 s windows: 55.0-65.0 s (-38.5 dB, std 0.28); 94.0-104.0 s (-38.9 dB, std 0.32); 123.0-133.0 s (-39.2 dB, std 0.23)

## curtain

16.00 s, sample peak -7.4 dBFS, floor (10th pct) -120.0 dB, median -45.6 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.8 s (digital silence): 14.2-16.0

Events (threshold floor -52.7 dB, loudest frame -18.7 dB): 8 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.69 | 1.57 | -12.0 | -24.0 | 0.54 | 2128 | yes |
| 2 | 2.13 | 2.95 | -15.1 | -27.2 | 0.55 | 3208 | yes |
| 3 | 3.89 | 5.01 | -17.8 | -28.4 | 0.83 | 2824 | yes |
| 4 | 5.59 | 6.58 | -17.3 | -28.1 | 0.26 | 2536 | yes |
| 5 | 7.61 | 8.61 | -12.6 | -23.3 | 0.41 | 2959 | yes |
| 6 | 9.23 | 10.84 | -13.1 | -24.8 | 0.62 | 1906 | yes |
| 7 | 11.41 | 12.44 | -7.4 | -18.7 | 0.65 | 2541 | yes |
| 8 | 13.13 | 14.06 | -19.2 | -30.4 | 0.63 | 3156 | yes |

## cymbal_swell

10.80 s, sample peak -12.6 dBFS, floor (10th pct) -65.6 dB, median -53.6 dB

Problems: 
- hum: 50 Hz family, 17.4 dB above the neighbouring spectrum at 50 Hz
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 1.4 s: 0.0-1.0, 9.4-10.8

Events (threshold floor -65.6 dB, loudest frame -26.2 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.80 | 8.56 | -12.6 | -26.2 | 3.43 | 3992 | yes |

## desert_wind

239.12 s, sample peak -2.5 dBFS, floor (10th pct) -30.9 dB, median -26.1 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 8.0-18.0 s, mean -25.8 dB, std 0.73 dB
- steadiest 20 s: 148.5-168.5 s, mean -22.6 dB, std 1.22 dB
- best non-overlapping 10 s windows: 8.0-18.0 s (-25.8 dB, std 0.73); 124.0-134.0 s (-27.2 dB, std 0.85); 225.0-235.0 s (-29.1 dB, std 0.84)

## drum_boom

6.11 s, sample peak -0.3 dBFS, floor (10th pct) -92.5 dB, median -68.5 dB

Problems: 
- hum: 50 Hz family, 10.8 dB above the neighbouring spectrum at 50 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 3.6 s: 2.5-6.1

Events (threshold floor -70.4 dB, loudest frame -10.4 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 | 2.35 | -0.3 | -10.4 | 0.00 | 68 | yes (starts at 0 s (no pre-roll: fade in 2 ms); peak within 0.5 dB of full scale) |

## fizz

157.56 s, sample peak -0.2 dBFS, floor (10th pct) -58.2 dB, median -52.3 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 93.0-103.0 s, mean -43.9 dB, std 0.15 dB
- steadiest 20 s: 85.5-105.5 s, mean -44.0 dB, std 0.26 dB
- best non-overlapping 10 s windows: 93.0-103.0 s (-43.9 dB, std 0.15); 117.5-127.5 s (-52.0 dB, std 0.71); 131.5-141.5 s (-55.3 dB, std 0.81)

Events (threshold floor -58.2 dB, loudest frame -18.1 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 2.54 | 3.00 | -0.2 | -18.1 | 0.31 | 1698 | yes (peak within 0.5 dB of full scale) |

## garden_day

236.68 s, sample peak -15.0 dBFS, floor (10th pct) -45.9 dB, median -43.4 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 92.5-102.5 s, mean -43.9 dB, std 0.48 dB
- steadiest 20 s: 105.5-125.5 s, mean -43.5 dB, std 0.67 dB
- best non-overlapping 10 s windows: 92.5-102.5 s (-43.9 dB, std 0.48); 108.0-118.0 s (-43.3 dB, std 0.53); 131.0-141.0 s (-43.5 dB, std 0.56)

## heat_shimmer

97.11 s, sample peak -0.9 dBFS, floor (10th pct) -61.8 dB, median -59.7 dB

Problems: 
- hum: 50 Hz family, 17.7 dB above the neighbouring spectrum at 400 Hz

Bed windows (0.5 s RMS):
- steadiest 10 s: 46.5-56.5 s, mean -55.3 dB, std 2.70 dB
- steadiest 20 s: 4.0-24.0 s, mean -55.1 dB, std 3.46 dB
- best non-overlapping 10 s windows: 3.5-13.5 s (-56.0 dB, std 2.74); 14.0-24.0 s (-54.6 dB, std 3.09); 46.5-56.5 s (-55.3 dB, std 2.70)

## ice_boom

44.85 s, sample peak -3.3 dBFS, floor (10th pct) -36.9 dB, median -29.4 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Events (threshold floor -36.9 dB, loudest frame -6.5 dB): 30 found, 18 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.34 | 0.80 | -10.1 | -14.2 | 0.37 | 202 | yes |
| 2 | 1.64 | 8.60 | -3.3 | -6.5 | 3.47 | 198 | no: touches neighbour |
| 3 | 8.73 | 9.92 | -8.2 | -13.1 | 0.32 | 219 | no: touches neighbour |
| 4 | 10.16 | 10.53 | -11.3 | -16.3 | 0.18 | 189 | yes |
| 5 | 11.42 | 11.87 | -8.5 | -13.9 | 0.40 | 216 | yes |
| 6 | 12.24 | 12.58 | -13.5 | -18.6 | 0.15 | 194 | yes |
| 7 | 13.54 | 13.81 | -8.5 | -14.3 | 0.05 | 197 | yes |
| 8 | 14.05 | 14.24 | -14.6 | -20.5 | 0.08 | 203 | yes |
| 9 | 15.04 | 15.21 | -13.5 | -19.6 | 0.08 | 190 | yes |
| 10 | 16.02 | 16.72 | -8.2 | -12.3 | 0.20 | 188 | yes |
| 11 | 17.22 | 17.74 | -10.1 | -14.6 | 0.16 | 175 | no: touches neighbour |
| 12 | 17.83 | 21.04 | -4.0 | -8.0 | 1.68 | 193 | no: touches neighbour |
| 13 | 21.10 | 22.27 | -10.3 | -13.9 | 0.52 | 191 | no: touches neighbour |
| 14 | 24.76 | 25.15 | -15.9 | -21.1 | 0.31 | 188 | yes |
| 15 | 25.58 | 26.21 | -3.3 | -6.6 | 0.31 | 190 | yes |
| 16 | 26.67 | 27.12 | -13.5 | -20.9 | 0.28 | 153 | no: touches neighbour |
| 17 | 27.27 | 27.89 | -11.1 | -15.7 | 0.50 | 213 | no: touches neighbour |
| 18 | 28.48 | 29.70 | -7.7 | -11.6 | 0.78 | 186 | yes |
| 19 | 29.92 | 30.08 | -12.3 | -17.3 | 0.09 | 186 | yes |
| 20 | 32.77 | 33.54 | -6.2 | -11.7 | 0.64 | 195 | yes |
| 21 | 33.92 | 34.09 | -15.2 | -20.3 | 0.09 | 201 | yes |
| 22 | 35.48 | 35.54 | -14.5 | -20.2 | 0.01 | 96 | yes |
| 23 | 36.53 | 36.72 | -11.3 | -17.7 | 0.01 | 100 | yes |
| 24 | 38.40 | 38.80 | -5.7 | -10.4 | 0.12 | 189 | yes |
| 25 | 39.15 | 39.73 | -9.4 | -13.4 | 0.45 | 183 | no: touches neighbour |
| 26 | 39.84 | 40.23 | -15.1 | -20.0 | 0.33 | 186 | no: touches neighbour |
| 27 | 40.40 | 40.52 | -4.7 | -11.3 | 0.03 | 102 | no: touches neighbour |
| 28 | 40.59 | 41.17 | -12.8 | -18.7 | 0.02 | 205 | no: touches neighbour |
| 29 | 41.26 | 41.32 | -10.7 | -16.9 | 0.01 | 72 | no: touches neighbour |
| 30 | 42.64 | 44.86 | -3.3 | -8.3 | 0.29 | 199 | yes (runs to the end of the file) |

## leaves

10.68 s, sample peak -12.9 dBFS, floor (10th pct) -37.2 dB, median -34.2 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 0.0-10.0 s, mean -33.6 dB, std 0.61 dB

Events (threshold floor -37.2 dB, loudest frame -29.1 dB): 0 found, 0 clean

## music_a4

310.37 s, sample peak -0.9 dBFS, floor (10th pct) -18.8 dB, median -14.8 dB

Problems: 
- hum: 60 Hz family, 11.6 dB above the neighbouring spectrum at 240 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.3 s: 309.1-310.4

Music: integrated loudness (ungated) -11.4 LUFS, loudness range (st 95th - 10th pct) 3.9 LU
- best 75 s window by short-term loudness: 147-222 s, mean -10.4 LUFS, std 0.25 LU, range 1.2 LU
- best 20 s window by short-term loudness: 165-185 s, mean -10.3 LUFS, std 0.14 LU, range 0.5 LU
- best 15 s window by short-term loudness: 186-201 s, mean -10.6 LUFS, std 0.10 LU, range 0.3 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 209.0-219.0 s, mean -13.4 dB, std 0.34 dB
- steadiest 20 s: 204.0-224.0 s, mean -13.4 dB, std 0.45 dB
- best non-overlapping 10 s windows: 124.0-134.0 s (-13.1 dB, std 0.40); 174.0-184.0 s (-12.9 dB, std 0.44); 209.0-219.0 s (-13.4 dB, std 0.34)

## music_b1

258.05 s, sample peak -1.9 dBFS, floor (10th pct) -36.8 dB, median -25.4 dB

Problems: 
- hum: 50 Hz family, 16.7 dB above the neighbouring spectrum at 100 Hz
- hum: 60 Hz family, 22.7 dB above the neighbouring spectrum at 60 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 2.0 s: 256.0-258.0

Music: integrated loudness (ungated) -18.2 LUFS, loudness range (st 95th - 10th pct) 18.7 LU
- best 75 s window by short-term loudness: 132-207 s, mean -14.3 LUFS, std 0.78 LU, range 2.8 LU
- best 20 s window by short-term loudness: 165-185 s, mean -13.6 LUFS, std 0.07 LU, range 0.3 LU
- best 15 s window by short-term loudness: 168-183 s, mean -13.6 LUFS, std 0.06 LU, range 0.3 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 208.0-218.0 s, mean -20.7 dB, std 0.31 dB
- steadiest 20 s: 148.0-168.0 s, mean -17.3 dB, std 0.49 dB
- best non-overlapping 10 s windows: 151.5-161.5 s (-17.3 dB, std 0.42); 208.0-218.0 s (-20.7 dB, std 0.31); 219.0-229.0 s (-21.4 dB, std 0.39)

## paper_throw

37.03 s, sample peak -7.5 dBFS, floor (10th pct) -57.8 dB, median -45.8 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.1 s: 32.1-33.2

Events (threshold floor -57.8 dB, loudest frame -18.5 dB): 23 found, 3 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.03 | 0.66 | -23.3 | -37.8 | 0.31 | 2922 | no: touches neighbour (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 0.72 | 1.93 | -17.1 | -33.6 | 1.11 | 2824 | no: touches neighbour |
| 3 | 2.00 | 3.11 | -13.8 | -27.8 | 0.19 | 2621 | no: touches neighbour |
| 4 | 3.17 | 7.24 | -9.9 | -25.9 | 1.51 | 3636 | no: touches neighbour |
| 5 | 7.31 | 7.57 | -19.9 | -37.6 | 0.18 | 3394 | no: touches neighbour |
| 6 | 7.65 | 8.59 | -17.0 | -33.1 | 0.53 | 4152 | no: touches neighbour |
| 7 | 9.17 | 9.91 | -10.2 | -29.5 | 0.01 | 3130 | no: touches neighbour |
| 8 | 10.00 | 10.66 | -12.1 | -31.1 | 0.12 | 2130 | no: touches neighbour |
| 9 | 10.73 | 11.82 | -9.4 | -29.5 | 0.77 | 3260 | no: touches neighbour |
| 10 | 11.90 | 13.81 | -8.7 | -23.9 | 1.71 | 3030 | no: touches neighbour |
| 11 | 14.04 | 16.31 | -8.5 | -23.4 | 0.96 | 2758 | no: touches neighbour |
| 12 | 16.38 | 21.03 | -8.4 | -24.0 | 2.69 | 3475 | no: touches neighbour |
| 13 | 21.11 | 22.55 | -7.5 | -21.2 | 0.81 | 3124 | no: touches neighbour |
| 14 | 22.72 | 23.94 | -8.3 | -18.5 | 0.82 | 4138 | yes |
| 15 | 24.15 | 27.33 | -8.2 | -22.7 | 0.74 | 3301 | no: touches neighbour |
| 16 | 27.41 | 28.83 | -10.7 | -28.7 | 1.26 | 2963 | no: touches neighbour |
| 17 | 28.89 | 29.68 | -11.5 | -28.8 | 0.07 | 2603 | no: touches neighbour |
| 18 | 30.09 | 30.44 | -11.9 | -31.1 | 0.11 | 3665 | yes |
| 19 | 31.45 | 31.76 | -17.8 | -31.2 | 0.11 | 2134 | yes |
| 20 | 33.40 | 34.35 | -20.4 | -30.9 | 0.86 | 2715 | no: touches neighbour |
| 21 | 34.41 | 34.54 | -20.4 | -37.5 | 0.01 | 1765 | no: touches neighbour |
| 22 | 34.93 | 35.38 | -13.0 | -27.6 | 0.33 | 2980 | no: touches neighbour |
| 23 | 35.48 | 36.34 | -10.3 | -23.7 | 0.60 | 2967 | no: touches neighbour |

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

## room_tone

88.33 s, sample peak -34.4 dBFS, floor (10th pct) -57.8 dB, median -54.1 dB

Problems: 
- hum: 60 Hz family, 13.0 dB above the neighbouring spectrum at 60 Hz

Bed windows (0.5 s RMS):
- steadiest 10 s: 36.0-46.0 s, mean -54.8 dB, std 0.52 dB
- steadiest 20 s: 57.0-77.0 s, mean -52.8 dB, std 0.84 dB
- best non-overlapping 10 s windows: 36.0-46.0 s (-54.8 dB, std 0.52); 57.5-67.5 s (-53.0 dB, std 0.67); 76.5-86.5 s (-54.0 dB, std 0.61)

## sea_calm

101.25 s, sample peak -9.9 dBFS, floor (10th pct) -38.5 dB, median -33.4 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 84.0-94.0 s, mean -33.5 dB, std 2.19 dB
- steadiest 20 s: 55.0-75.0 s, mean -32.1 dB, std 2.60 dB
- best non-overlapping 10 s windows: 32.5-42.5 s (-32.3 dB, std 2.59); 56.5-66.5 s (-31.2 dB, std 2.22); 84.0-94.0 s (-33.5 dB, std 2.19)

## snowstorm

42.52 s, sample peak -4.7 dBFS, floor (10th pct) -24.8 dB, median -22.8 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.0 s: 41.5-42.5

Bed windows (0.5 s RMS):
- steadiest 10 s: 6.5-16.5 s, mean -23.2 dB, std 0.47 dB
- steadiest 20 s: 19.5-39.5 s, mean -22.8 dB, std 0.78 dB
- best non-overlapping 10 s windows: 6.5-16.5 s (-23.2 dB, std 0.47); 20.0-30.0 s (-23.0 dB, std 0.53); 31.5-41.5 s (-22.1 dB, std 0.75)

## space_rumble

198.79 s, sample peak -5.1 dBFS, floor (10th pct) -28.4 dB, median -25.4 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 58.0-68.0 s, mean -26.2 dB, std 0.38 dB
- steadiest 20 s: 71.0-91.0 s, mean -25.7 dB, std 0.57 dB
- best non-overlapping 10 s windows: 14.0-24.0 s (-25.7 dB, std 0.43); 58.0-68.0 s (-26.2 dB, std 0.38); 95.5-105.5 s (-26.3 dB, std 0.42)

## spin_down

39.59 s, sample peak -0.3 dBFS, floor (10th pct) -78.3 dB, median -55.0 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 10 runs, longest 2.5 s: 9.6-11.2, 16.4-17.9, 18.8-20.1, 20.9-23.2, 23.7-24.5, 24.8-25.8, 25.9-26.8, 26.9-27.6, 28.1-29.0, 37.1-39.6

Events (threshold floor -75.7 dB, loudest frame -15.7 dB): 19 found, 13 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.18 | 0.71 | -5.6 | -19.9 | 0.15 | 2532 | yes |
| 2 | 1.23 | 4.04 | -16.0 | -26.4 | 1.39 | 1740 | no: touches neighbour |
| 3 | 4.16 | 9.31 | -0.3 | -15.8 | 0.46 | 2992 | no: touches neighbour (peak within 0.5 dB of full scale) |
| 4 | 9.51 | 9.68 | -7.7 | -24.0 | 0.01 | 1720 | yes |
| 5 | 11.23 | 15.90 | -0.7 | -18.2 | 0.36 | 2922 | no: touches neighbour |
| 6 | 15.97 | 16.12 | -10.9 | -23.8 | 0.02 | 1613 | no: touches neighbour |
| 7 | 16.32 | 16.48 | -9.7 | -24.7 | 0.02 | 1639 | yes |
| 8 | 18.06 | 18.81 | -14.6 | -26.6 | 0.21 | 2458 | yes |
| 9 | 20.45 | 20.97 | -1.3 | -15.7 | 0.13 | 3541 | yes |
| 10 | 23.24 | 23.75 | -4.2 | -20.2 | 0.01 | 2999 | yes |
| 11 | 24.52 | 24.87 | -4.7 | -21.7 | 0.19 | 2772 | yes |
| 12 | 25.78 | 25.94 | -10.8 | -24.1 | 0.01 | 1276 | yes |
| 13 | 26.76 | 26.92 | -13.3 | -25.7 | 0.02 | 1194 | yes |
| 14 | 27.60 | 27.78 | -7.7 | -23.1 | 0.02 | 2067 | yes |
| 15 | 27.97 | 28.15 | -13.6 | -25.2 | 0.02 | 1205 | yes |
| 16 | 28.96 | 30.61 | -19.3 | -32.0 | 1.06 | 2215 | yes |
| 17 | 30.79 | 30.89 | -31.3 | -45.1 | 0.02 | 1377 | yes |
| 18 | 31.54 | 35.95 | -0.7 | -16.4 | 1.84 | 3026 | no: touches neighbour |
| 19 | 36.07 | 36.23 | -7.9 | -24.0 | 0.02 | 1318 | no: touches neighbour |
- flutter in 1.23-4.04 s: 60 bumps, spacing 35 ms at the start -> 35 ms at the end (28.6 -> 28.6 per s)
- flutter in 4.16-9.31 s: 95 bumps, spacing 45 ms at the start -> 75 ms at the end (22.2 -> 13.3 per s)
- flutter in 11.23-15.90 s: 84 bumps, spacing 45 ms at the start -> 75 ms at the end (22.2 -> 13.3 per s)
- flutter in 31.54-35.95 s: 72 bumps, spacing 45 ms at the start -> 80 ms at the end (22.2 -> 12.5 per s)

## tap

2.31 s, sample peak -25.1 dBFS, floor (10th pct) -70.5 dB, median -61.1 dB

Problems: 
- hum: 50 Hz family, 11.2 dB above the neighbouring spectrum at 50 Hz

Events (threshold floor -70.5 dB, loudest frame -35.6 dB): 5 found, 5 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.21 | 0.76 | -30.9 | -41.0 | 0.34 | 3369 | yes |
| 2 | 0.76 | 1.12 | -28.1 | -38.3 | 0.10 | 3399 | yes (follows the previous take after a 30 dB dip) |
| 3 | 1.12 | 1.40 | -28.8 | -39.5 | 0.06 | 3368 | yes (follows the previous take after a 28 dB dip) |
| 4 | 1.40 | 1.60 | -27.4 | -37.6 | 0.08 | 3567 | yes (follows the previous take after a 23 dB dip) |
| 5 | 1.60 | 1.88 | -25.1 | -35.6 | 0.18 | 3718 | yes (follows the previous take after a 28 dB dip) |

## thunder

177.62 s, sample peak -1.8 dBFS, floor (10th pct) -43.5 dB, median -35.7 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.9 s: 176.7-177.6

Events (threshold floor -43.5 dB, loudest frame -10.9 dB): 15 found, 9 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.58 | 7.27 | -6.1 | -15.3 | 1.01 | 140 | yes |
| 2 | 22.26 | 25.24 | -14.0 | -24.4 | 0.25 | 138 | yes |
| 3 | 33.24 | 34.37 | -15.7 | -22.1 | 0.28 | 90 | yes |
| 4 | 41.19 | 43.19 | -17.0 | -25.6 | 0.64 | 95 | yes |
| 5 | 44.85 | 66.98 | -2.1 | -11.9 | 1.28 | 86 | yes |
| 6 | 69.57 | 76.84 | -11.0 | -17.0 | 0.60 | 91 | no: touches neighbour |
| 7 | 76.96 | 88.83 | -5.2 | -13.7 | 3.38 | 104 | no: touches neighbour |
| 8 | 89.50 | 90.75 | -14.7 | -24.5 | 0.45 | 113 | yes |
| 9 | 98.67 | 101.44 | -18.7 | -26.8 | 0.66 | 84 | yes |
| 10 | 105.74 | 110.57 | -9.9 | -19.0 | 1.85 | 100 | no: touches neighbour |
| 11 | 110.71 | 113.21 | -16.4 | -25.6 | 1.52 | 76 | no: touches neighbour |
| 12 | 114.22 | 116.10 | -20.0 | -25.4 | 1.16 | 91 | yes |
| 13 | 125.67 | 130.10 | -4.9 | -16.1 | 1.58 | 185 | no: touches neighbour |
| 14 | 130.16 | 135.05 | -13.9 | -22.3 | 1.53 | 98 | no: touches neighbour |
| 15 | 146.45 | 163.34 | -1.8 | -10.9 | 5.81 | 133 | yes |

## water_rush

63.27 s, sample peak -11.8 dBFS, floor (10th pct) -30.8 dB, median -29.9 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 47.0-57.0 s, mean -29.8 dB, std 0.09 dB
- steadiest 20 s: 41.0-61.0 s, mean -29.9 dB, std 0.10 dB
- best non-overlapping 10 s windows: 1.0-11.0 s (-29.8 dB, std 0.12); 33.5-43.5 s (-29.9 dB, std 0.13); 47.0-57.0 s (-29.8 dB, std 0.09)

## whoosh

11.81 s, sample peak -3.9 dBFS, floor (10th pct) -120.0 dB, median -120.0 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 7 runs, longest 1.3 s (digital silence): 0.5-1.6, 2.0-3.2, 3.6-4.7, 5.1-6.2, 6.7-7.8, 8.3-9.4, 9.9-11.2

Events (threshold floor -72.5 dB, loudest frame -12.5 dB): 8 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.11 | 0.50 | -17.0 | -26.0 | 0.14 | 501 | yes |
| 2 | 1.63 | 2.04 | -9.2 | -19.6 | 0.11 | 460 | yes |
| 3 | 3.25 | 3.62 | -3.9 | -13.6 | 0.09 | 546 | yes |
| 4 | 4.67 | 5.13 | -4.0 | -12.5 | 0.13 | 528 | yes |
| 5 | 6.24 | 6.69 | -8.4 | -17.3 | 0.15 | 490 | yes |
| 6 | 7.79 | 8.28 | -8.2 | -18.0 | 0.16 | 442 | yes |
| 7 | 9.44 | 9.92 | -7.0 | -17.7 | 0.14 | 484 | yes |
| 8 | 11.19 | 11.69 | -10.6 | -22.5 | 0.18 | 504 | yes |

## wind_whistle

37.04 s, sample peak -3.3 dBFS, floor (10th pct) -30.7 dB, median -21.9 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 10.5-20.5 s, mean -18.9 dB, std 1.20 dB
- steadiest 20 s: 8.5-28.5 s, mean -20.4 dB, std 2.22 dB
- best non-overlapping 10 s windows: 0.5-10.5 s (-22.3 dB, std 3.05); 10.5-20.5 s (-18.9 dB, std 1.20); 22.5-32.5 s (-23.4 dB, std 1.68)

