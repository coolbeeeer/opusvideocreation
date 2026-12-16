# Measured segments of the recordings in audio/rec

Written by `python audio/analyse_rec.py --segments` (measurement, not listening). Times in seconds from the
start of each WAV in audio/rec (48 kHz). Levels: dB = 20 ms RMS of the mono sum; peaks are sample peaks in dBFS.
Bed windows: the window whose 0.5 s RMS levels vary least. Events: hysteresis on the 20 ms level between the
floor and the loudest frame; in multi-take files a region is also cut at the level minimum before each new
attack when the dip is at least 12 dB. 'clean' means no clipped run, no speech, at least 0.15 s (or a 12 dB
dip) from the neighbouring events and, for multi-take files, under 8 s. Notes in brackets do not make an event
unclean.

## birds

56.48 s, sample peak -8.2 dBFS, floor (10th pct) -47.4 dB, median -43.0 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 45.0-55.0 s, mean -43.8 dB, std 1.51 dB
- steadiest 20 s: 36.0-56.0 s, mean -42.8 dB, std 2.85 dB
- best non-overlapping 10 s windows: 1.5-11.5 s (-33.1 dB, std 2.60); 22.5-32.5 s (-43.3 dB, std 2.15); 45.0-55.0 s (-43.8 dB, std 1.51)

Events (threshold floor -47.4 dB, loudest frame -21.8 dB): 33 found, 20 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.76 | 4.36 | -10.4 | -24.2 | 0.05 | 4901 | no: touches neighbour |
| 2 | 4.50 | 5.40 | -14.8 | -28.9 | 0.45 | 6751 | no: touches neighbour |
| 3 | 5.47 | 5.89 | -11.4 | -25.8 | 0.08 | 6675 | no: touches neighbour |
| 4 | 6.28 | 7.10 | -8.2 | -21.8 | 0.39 | 6638 | yes |
| 5 | 7.26 | 8.07 | -13.6 | -24.9 | 0.37 | 7205 | yes |
| 6 | 8.28 | 8.87 | -12.3 | -27.5 | 0.16 | 7263 | yes |
| 7 | 9.06 | 9.83 | -8.8 | -24.5 | 0.28 | 8132 | no: touches neighbour |
| 8 | 9.89 | 10.66 | -12.0 | -25.9 | 0.35 | 6417 | no: touches neighbour |
| 9 | 10.72 | 11.37 | -10.9 | -24.5 | 0.21 | 6855 | no: touches neighbour |
| 10 | 11.47 | 12.20 | -11.0 | -26.1 | 0.31 | 6911 | no: touches neighbour |
| 11 | 12.27 | 13.27 | -13.9 | -30.1 | 0.57 | 4727 | no: touches neighbour |
| 12 | 13.41 | 13.59 | -22.4 | -34.1 | 0.05 | 2928 | no: touches neighbour |
| 13 | 14.02 | 14.39 | -14.9 | -31.1 | 0.03 | 2826 | yes |
| 14 | 14.95 | 15.37 | -19.4 | -33.8 | 0.26 | 2657 | yes |
| 15 | 16.15 | 16.50 | -20.2 | -33.9 | 0.02 | 2842 | yes |
| 16 | 17.28 | 17.67 | -16.7 | -29.6 | 0.28 | 4013 | yes |
| 17 | 17.89 | 18.67 | -19.2 | -32.2 | 0.40 | 3546 | no: touches neighbour |
| 18 | 18.74 | 18.96 | -10.5 | -24.5 | 0.12 | 3365 | no: touches neighbour |
| 19 | 19.57 | 20.03 | -14.3 | -31.1 | 0.05 | 2578 | yes |
| 20 | 21.05 | 21.34 | -18.1 | -33.6 | 0.05 | 3234 | yes |
| 21 | 24.72 | 25.00 | -17.1 | -31.4 | 0.03 | 4802 | yes |
| 22 | 25.64 | 25.83 | -18.0 | -31.8 | 0.03 | 4740 | yes |
| 23 | 29.10 | 29.37 | -18.9 | -32.8 | 0.08 | 3852 | yes |
| 24 | 32.87 | 33.33 | -15.6 | -30.4 | 0.08 | 5867 | yes |
| 25 | 33.53 | 34.17 | -12.7 | -28.3 | 0.17 | 6529 | yes |
| 26 | 34.43 | 35.03 | -12.8 | -27.3 | 0.13 | 6652 | no: touches neighbour |
| 27 | 35.15 | 35.93 | -15.8 | -29.0 | 0.25 | 7105 | no: touches neighbour |
| 28 | 36.12 | 36.60 | -19.7 | -31.2 | 0.31 | 7270 | yes |
| 29 | 36.80 | 37.27 | -20.6 | -33.9 | 0.33 | 5646 | yes |
| 30 | 38.38 | 38.79 | -18.9 | -28.1 | 0.13 | 3352 | yes |
| 31 | 40.40 | 40.98 | -18.4 | -28.6 | 0.20 | 3049 | yes |
| 32 | 41.43 | 41.54 | -18.9 | -33.5 | 0.02 | 3873 | yes |
| 33 | 50.83 | 50.94 | -21.7 | -34.4 | 0.01 | 7177 | yes |

## boil

25.56 s, sample peak -11.8 dBFS, floor (10th pct) -42.9 dB, median -37.7 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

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

## crickets

142.11 s, sample peak -7.1 dBFS, floor (10th pct) -42.3 dB, median -39.4 dB

Problems: 
- hum: 60 Hz family, 11.8 dB above the neighbouring spectrum at 120 Hz

Bed windows (0.5 s RMS):
- steadiest 10 s: 123.0-133.0 s, mean -39.2 dB, std 0.23 dB
- steadiest 20 s: 113.0-133.0 s, mean -39.2 dB, std 0.34 dB
- best non-overlapping 10 s windows: 55.0-65.0 s (-38.5 dB, std 0.28); 94.0-104.0 s (-38.9 dB, std 0.32); 123.0-133.0 s (-39.2 dB, std 0.23)

## cymbal

10.80 s, sample peak -12.6 dBFS, floor (10th pct) -65.6 dB, median -53.6 dB

Problems: 
- hum: 50 Hz family, 17.4 dB above the neighbouring spectrum at 50 Hz
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 1.4 s: 0.0-1.0, 9.4-10.8

Bed windows (0.5 s RMS):
- steadiest 10 s: 0.0-10.0 s, mean -50.0 dB, std 11.38 dB

Events (threshold floor -65.6 dB, loudest frame -26.2 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.80 | 8.56 | -12.6 | -26.2 | 3.43 | 3992 | yes |

## fire

34.21 s, sample peak -3.3 dBFS, floor (10th pct) -51.7 dB, median -47.7 dB

Problems: none found (no hum > 10 dB, no speech, no silence > 0.5 s, no clipping)

Bed windows (0.5 s RMS):
- steadiest 10 s: 9.5-19.5 s, mean -46.3 dB, std 0.90 dB
- steadiest 20 s: 6.0-26.0 s, mean -46.8 dB, std 1.43 dB
- best non-overlapping 10 s windows: 9.5-19.5 s (-46.3 dB, std 0.90); 19.5-29.5 s (-46.6 dB, std 3.41)

Events (threshold floor -51.7 dB, loudest frame -25.9 dB): 8 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 5.77 | 5.84 | -3.3 | -26.2 | 0.04 | 8224 | yes |
| 2 | 8.34 | 8.46 | -23.6 | -35.3 | 0.01 | 230 | yes |
| 3 | 8.96 | 9.07 | -28.1 | -38.4 | 0.05 | 249 | yes |
| 4 | 13.61 | 13.65 | -15.9 | -38.7 | 0.00 | 7748 | yes |
| 5 | 16.31 | 16.42 | -26.7 | -37.0 | 0.02 | 94 | yes |
| 6 | 18.69 | 18.77 | -15.6 | -36.9 | 0.05 | 5948 | yes |
| 7 | 19.82 | 20.16 | -20.5 | -37.9 | 0.31 | 370 | yes |
| 8 | 28.70 | 32.90 | -10.9 | -25.9 | 1.21 | 278 | yes |

## music_a4

234.98 s, sample peak 0.0 dBFS, floor (10th pct) -17.6 dB, median -11.1 dB

Problems: 
- hum: 50 Hz family, 10.5 dB above the neighbouring spectrum at 150 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 2.4 s: 232.5-235.0

Music: integrated loudness (ungated) -8.0 LUFS, loudness range (st 95th - 10th pct) 4.4 LU
- best 75 s window by short-term loudness: 135-210 s, mean -7.0 LUFS, std 0.17 LU, range 0.9 LU
- best 20 s window by short-term loudness: 140-160 s, mean -7.1 LUFS, std 0.08 LU, range 0.3 LU
- best 15 s window by short-term loudness: 146-161 s, mean -7.1 LUFS, std 0.08 LU, range 0.3 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 85.5-95.5 s, mean -9.0 dB, std 0.38 dB
- steadiest 20 s: 157.0-177.0 s, mean -9.0 dB, std 0.57 dB
- best non-overlapping 10 s windows: 85.5-95.5 s (-9.0 dB, std 0.38); 97.5-107.5 s (-10.5 dB, std 0.52); 193.5-203.5 s (-8.9 dB, std 0.53)

## music_b1

298.75 s, sample peak -1.2 dBFS, floor (10th pct) -31.6 dB, median -23.6 dB

Problems: 
- hum: 50 Hz family, 13.2 dB above the neighbouring spectrum at 100 Hz
- silence (< -60 dBFS, > 0.5 s): 2 runs, longest 1.5 s: 0.0-1.1, 297.2-298.7

Music: integrated loudness (ungated) -20.0 LUFS, loudness range (st 95th - 10th pct) 12.5 LU
- best 75 s window by short-term loudness: 121-196 s, mean -17.1 LUFS, std 1.42 LU, range 5.6 LU
- best 20 s window by short-term loudness: 125-145 s, mean -16.9 LUFS, std 0.55 LU, range 2.0 LU
- best 15 s window by short-term loudness: 163-178 s, mean -19.3 LUFS, std 0.32 LU, range 1.1 LU

Bed windows (0.5 s RMS):
- steadiest 10 s: 130.0-140.0 s, mean -16.9 dB, std 0.74 dB
- steadiest 20 s: 121.0-141.0 s, mean -16.8 dB, std 1.01 dB
- best non-overlapping 10 s windows: 130.0-140.0 s (-16.9 dB, std 0.74); 192.5-202.5 s (-15.8 dB, std 0.99); 259.5-269.5 s (-26.6 dB, std 0.89)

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

## thunder

19.58 s, sample peak -0.3 dBFS, floor (10th pct) -46.0 dB, median -32.9 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 1.2 s (digital silence): 18.4-19.6

Events (threshold floor -41.2 dB, loudest frame -6.7 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 1.27 | 9.97 | -0.3 | -6.7 | 2.04 | 123 | yes (peak within 0.5 dB of full scale) |

## tick

5.92 s, sample peak -24.0 dBFS, floor (10th pct) -120.0 dB, median -120.0 dB

Problems: 
- silence (< -60 dBFS, > 0.5 s): 8 runs, longest 0.7 s (digital silence): 0.1-0.7, 0.8-1.5, 1.6-2.2, 2.3-3.0, 3.1-3.7, 3.8-4.4, 4.5-5.2, 5.3-5.9

Bed windows (0.5 s RMS):

Events (threshold floor -69.0 dB, loudest frame -35.9 dB): 8 found, 8 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.02 | 0.17 | -24.0 | -36.7 | 0.01 | 2300 | yes (starts at 0 s (no pre-roll: fade in 2 ms)) |
| 2 | 0.74 | 0.87 | -27.8 | -38.8 | 0.03 | 2670 | yes |
| 3 | 1.49 | 1.62 | -24.3 | -36.2 | 0.01 | 2527 | yes |
| 4 | 2.21 | 2.32 | -26.0 | -36.1 | 0.02 | 2464 | yes |
| 5 | 2.94 | 3.10 | -24.3 | -35.9 | 0.02 | 2529 | yes |
| 6 | 3.68 | 3.83 | -24.3 | -37.1 | 0.01 | 2083 | yes |
| 7 | 4.44 | 4.59 | -24.3 | -35.9 | 0.02 | 2544 | yes |
| 8 | 5.17 | 5.29 | -27.9 | -39.8 | 0.02 | 2594 | yes |

## whoosh

3.16 s, sample peak -1.9 dBFS, floor (10th pct) -82.9 dB, median -49.0 dB

Problems: 
- hum: 50 Hz family, 10.7 dB above the neighbouring spectrum at 250 Hz
- silence (< -60 dBFS, > 0.5 s): 1 runs, longest 0.7 s (digital silence): 2.4-3.1

Events (threshold floor -72.6 dB, loudest frame -12.6 dB): 1 found, 1 clean

| # | start s | end s | peak dBFS | loudest 20 ms dB | rise s | centroid Hz | clean |
|---|---|---|---|---|---|---|---|
| 1 | 0.22 | 2.45 | -1.9 | -12.6 | 0.41 | 107 | yes |

