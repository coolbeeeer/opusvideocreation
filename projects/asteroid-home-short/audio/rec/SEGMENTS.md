# SEGMENTS: asteroid short (Could We Live Inside a Hollowed-Out Asteroid?)

All files are 48 kHz stereo 16-bit. Peak = sample peak (dBFS, both channels). Levels are RMS of the mono mix.
Beds: steadiest window of 8-20 s = lowest std of 0.5 s RMS levels (the longest window within 0.25 dB of the best std).
Hits: up to 6 loudest distinct events (start-end s, peak dBFS, spectral centroid Hz), found 8 dB above a running background.
Problems are measured automatically (clip runs, mains-family lines > 6 dB above neighbours in the first 60 s, Silero VAD speech, digital silence) plus my notes (Whisper small.en transcripts, spectrogram checks).
Motor files: spin-up ramps = runs where a harmonic-sum pitch track (100-1500 Hz, Viterbi-smoothed, 43 ms frames) rises by at least 25 % over at least 0.4 s; the ratio is reported because the track can follow a harmonic. Geiger files: clicks per 10 s (onset count). Mask breath: cycle period from the envelope autocorrelation.

## Beds

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| ball_pit.wav | 12.6 | -0.0 | 2.0-11.0 | -21.3 | 1.60 | none detected. Someone moving in a ball pit: continuous dense plastic-ball rustle, no isolated drops (the onset detector finds none). Loudest at 0-2 s (peak -1 dBFS, a bigger movement); fades out after 11 s. Source is a 320 kbps MP3 (content to about 20 kHz). Only usable CC0 ball-pit recording found. Whisper's 'Thanks for watching!' is a hallucination (VAD 0 s). |
| breath_mask.wav | 41.2 | -8.4 | 18.0-32.0 | -33.4 | 4.74 | none detected. Breathing recorded inside a Soviet GP-5 gas mask: slow, regular cycles with quiet gaps between breaths; the first 5 s are about 3 dB louder. Source is a 128 kbps MP3, mono. VAD 0 s; Whisper writes only 'Ah' / 'Ahh.' for the breaths (no words). Breath cycle about 4.2 s (envelope autocorrelation 0.44). |
| geiger.wav | 15.9 | -5.7 | 4.0-12.0 | -32.4 | 1.06 | none detected. Eberline E-120 recorded 4 cm from its speaker (96 kHz mono source), swept toward a hotspot so the click rate rises and falls. Very low floor (about -85 dB); clicks peak near 3.9 kHz. Whisper found no words. Clicks per 10 s: 0-10: 54, 10-16: 21. |
| geiger2.wav | 123.1 | -19.9 | 105.0-121.0 | -37.2 | 0.82 | line 18 dB above neighbours at 50 Hz (50 Hz family); line 8 dB above neighbours at 240 Hz (60 Hz family); digital silence 12.5-13.0 s. Mazur PRM-9000 analogue ticks rising from background rate to intense over 2 min (see clicks per 10 s). Mains hum under the ticks (50 Hz 19 dB, 100 Hz 16 dB above neighbours): high-pass at 300 Hz, the ticks sit near 5 kHz. Quiet master (peak -19.9 dBFS). Gated to digital silence at 3.7-4.0, 12.2-13.3 and 14.8-15.0 s; none after 15 s. Whisper's 'The end.' at 120 s is a hallucination. Clicks per 10 s: 0-10: 20, 10-20: 17, 20-30: 22, 30-40: 65, 40-50: 62, 50-60: 99, 60-70: 102, 70-80: 108, 80-90: 129, 90-100: 146, 100-110: 130, 110-120: 95, 120-123: 5. |
| gravel_pour2.wav | 23.5 | -0.3 | 10.5-22.5 | -15.7 | 1.28 | line 14 dB above neighbours at 60 Hz (60 Hz family). Continuous dry gravel pour: slow start 0-5.5 s, full flow 5.5-23.3 s. The source is an MP3 (no content above about 10 kHz) with a mains line through the whole file (60 Hz 14 dB, 122 Hz 15 dB above neighbours): high-pass at 150 Hz. Whisper's 'This is the end of the video.' at 0-2 s is a hallucination (VAD 0 s). |
| park_ambience.wav | 423.6 | -25.3 | 84.5-104.5 | -47.3 | 0.87 | none detected. Queens Park, Invercargill (New Zealand): tui and chaffinch song, a distant playground (a drum toy now and then), distant traffic; 190-240 s is 2-3 dB louder (the recordist mentions wind in the middle and two dog walkers). Very quiet master (peak -25 dBFS): normalise. Whisper found no words in 424 s; VAD 0 s. |
| park_ambience2.wav | 309.5 | -20.1 | 110.5-122.5 | -51.1 | 0.67 | none detected. ANZAC Park, on a hill: distant children, birds, distant traffic and planes. A loud pass (plane or vehicle) at 240-290 s, about 10 dB up: avoid. Quiet master (peak -20 dBFS), 16-bit recording from 2007. Whisper found no words in 310 s; VAD 0 s. |
| room_hum.wav | 189.5 | -8.8 | 58.5-78.5 | -24.4 | 0.55 | none detected. Ventilation in a control room / server room of a large broadcasting facility: smooth broadband air with fan tones at 650-950 Hz (14-19 dB above neighbours); no mains-family line above 5 dB. Steady for the whole 190 s. |
| room_hum2.wav | 599.7 | -31.1 | 449.0-469.0 | -45.0 | 0.29 | line 10 dB above neighbours at 200 Hz (50 Hz family). Engineering lab full of servers: fan hum with tonal lines at 104, 130, 503 and 1850 Hz (11-20 dB above neighbours) and 201 Hz (9-10 dB, possibly mains-related: UK, 50 Hz family; notch at 200 Hz if it shows); fans change speed now and then. Very quiet master (peak -31 dBFS): normalise. 10 min long. |
| stream.wav | 60.0 | -2.6 | 10.5-24.5 | -36.8 | 1.21 | none detected. Small forest stream with distinct trickles and bubbles (500 Hz-4 kHz), mic 10 cm above the water; louder splashes peak at -3 to -7 dBFS near 16, 20, 32, 40 and 54 s. Whisper's 'Thank you so much for watching' at 30-60 s is a hallucination (VAD 0 s). |

## Hits

### air_burst.wav (122.8 s, peak -7.2 dBFS)
Source: https://freesound.org/people/Thimras/sounds/648179/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 18.91 | 19.49 | -10.1 | 9262 |
| 2 | 42.03 | 42.67 | -8.9 | 12490 |
| 3 | 44.01 | 44.61 | -9.5 | 12809 |
| 4 | 54.74 | 55.59 | -7.2 | 12412 |
| 5 | 64.25 | 65.01 | -10.0 | 12549 |
| 6 | 66.45 | 67.19 | -9.1 | 12708 |

Events detected in total: 84. Problems: none detected. Air-duster can: 33 bursts from 19.0 s to 119 s, very low floor (about -86 dB); 0-15 s holds only faint handling noise. Bursts are bright (centroid 9-13 kHz); the 6 loudest are listed.

### air_burst2.wav (99.8 s, peak -5.0 dBFS)
Source: https://freesound.org/people/itmightgetloud/sounds/751354/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 1.68 | 2.10 | -5.0 | 17021 |
| 2 | 17.88 | 18.63 | -5.1 | 17857 |
| 3 | 29.36 | 30.90 | -5.2 | 14861 |
| 4 | 62.68 | 63.23 | -5.1 | 16409 |
| 5 | 64.60 | 65.15 | -5.2 | 16643 |
| 6 | 65.21 | 67.11 | -5.1 | 15517 |

Events detected in total: 86. Problems: digital silence in 5 gaps, 8.0 s in total (first 26.0-27.0 s, 31.0-32.0 s, 42.5-44.0 s). Air pump releases: 0-67 s short bursts (edited, digital silence between), 68-100 s longer releases with low tonal lines and a noisier floor (about -60 dB). Very bright (centroid 15-18 kHz): low-pass or pitch down for a heavier thruster.

### fabric_snap.wav (35.9 s, peak -6.6 dBFS)
Source: https://freesound.org/people/ValentinPetiteau/sounds/627628/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 1.22 | 1.41 | -9.1 | 148 |
| 2 | 2.61 | 2.84 | -6.9 | 130 |
| 3 | 8.86 | 9.53 | -12.4 | 175 |
| 4 | 9.98 | 10.33 | -10.0 | 257 |
| 5 | 11.03 | 11.24 | -8.7 | 140 |
| 6 | 24.07 | 24.33 | -6.6 | 189 |

Events detected in total: 54. Problems: none detected. Large bedsheet: fast snaps with a strong low end (centroid 130-260 Hz), softer rustles between; very clean (floor -74 dB). A sheet, not a sail: layer or pitch down for a giant bag catching rubble.

### fabric_snap2.wav (46.5 s, peak -4.0 dBFS)
Source: https://bigsoundbank.com/big-rope-s3426.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.16 | 1.31 | -4.4 | 182 |
| 2 | 1.99 | 3.24 | -4.9 | 156 |
| 3 | 3.83 | 5.00 | -4.1 | 169 |
| 4 | 5.50 | 6.91 | -5.7 | 161 |
| 5 | 7.54 | 10.30 | -6.0 | 159 |
| 6 | 11.10 | 13.98 | -4.0 | 164 |

Events detected in total: 26. Problems: VAD speech 0.5 s at 0.1-0.5. Big swing rope creaking under load, contact microphone: a strained creak every 1-2 s for the whole file, content mostly below 3-4 kHz. VAD flags 0.1-0.5 s (tonal creak, no voice); Whisper found no words.

### gravel_pour.wav (12.8 s, peak -0.0 dBFS)
Source: https://freesound.org/people/lolamadeus/sounds/179341/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.01 | 1.24 | -0.8 | 5613 |
| 2 | 2.35 | 2.91 | -1.3 | 4777 |
| 3 | 4.74 | 5.97 | -4.2 | 7494 |
| 4 | 6.86 | 8.28 | -0.8 | 7506 |
| 5 | 8.96 | 10.35 | -1.6 | 7578 |
| 6 | 11.33 | 12.74 | -0.0 | 5659 |

Events detected in total: 11. Problems: none detected. A big gravel pile hit and pushed (hits at 0.0-1.2, 2.4-2.9 and 11.3-12.7 s) with gravel trickling down the pile in between: cut the trickles at 4.7-6.0, 6.9-8.3 and 9.0-10.4 s for a settling rubble pile (centroid about 7.5 kHz). Full bandwidth, no hum, no clip runs. The recordist does not say what hits the pile; no continuous flow longer than 1.5 s.

### metal_clunk.wav (4.4 s, peak -3.0 dBFS)
Source: https://bigsoundbank.com/grinding-metal-barrier-closure-3-s2360.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.02 | 4.30 | -3.0 | 824 |
Fewer than 3 distinct events (1 found). Steadiest window 0.0-4.4 s, mean -53.5 dB, std 22.62.

Events detected in total: 1. Problems: line 7 dB above neighbours at 50 Hz (50 Hz family); line 7 dB above neighbours at 60 Hz (60 Hz family). One heavy slam of a large metal barn barrier (BigSoundBank full WAV, mono), sample peak at 0.31 s, 4 s decay. The 50/60 Hz readings (7 dB) come from the slam's own low resonance: the file is a single decay with no steady line in the spectrogram.

### metal_clunk2.wav (8.0 s, peak -6.6 dBFS)
Source: https://freesound.org/people/C3Sabertooth/sounds/480869/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.02 | 1.35 | -7.5 | 3533 |
| 2 | 1.97 | 3.40 | -6.9 | 2103 |
| 3 | 4.01 | 5.40 | -6.6 | 3409 |
| 4 | 5.90 | 7.82 | -7.9 | 2202 |

Events detected in total: 4. Problems: line 7 dB above neighbours at 480 Hz (60 Hz family). Four metallic latch clunks at 0.0, 2.0, 4.0 and 5.9 s, each about 1.3 s with a low thump and a bright latch click; near-silent between them (floor about -98 dB), so the 480 Hz reading is the latch's own ring, not mains hum.

### motor_spinup.wav (46.9 s, peak -1.4 dBFS)
Source: https://freesound.org/people/rodrigocswm/sounds/449489/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.16 | 5.82 | -14.6 | 4014 |
| 2 | 8.48 | 13.17 | -12.9 | 3948 |
| 3 | 16.45 | 22.32 | -13.2 | 3621 |
| 4 | 23.82 | 38.55 | -1.4 | 2977 |
| 5 | 42.37 | 46.40 | -15.4 | 5129 |

Events detected in total: 7. Problems: none detected. Dremel rotary tool: three on/off cycles (0.2-5.8, 8.5-13.2, 16.5-22.3 s) that each spin up in about 3 s, then one slow ramp from 25.2 s to full speed at 33-36.5 s and down to 40 s, last run 42.4-46.4 s. No mains line, floor -56 dB. High-pitched (small tool): pitch down for a big turbine. Measured spin-up ramps (rising whine): 0.7-3.7 s (pitch x1.8); 8.1-12.1 s (pitch x2.0); 15.4-18.7 s (pitch x1.9); 25.2-28.5 s (pitch x1.6); 30.0-33.0 s (pitch x1.7).

### motor_spinup2.wav (19.0 s, peak -15.3 dBFS)
Source: https://freesound.org/people/IENBA/sounds/697379/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.01 | 9.88 | -15.3 | 1009 |
| 2 | 11.92 | 18.97 | -15.7 | 495 |
Fewer than 3 distinct events (2 found). Steadiest window 0.5-8.5 s, mean -29.0 dB, std 3.49.

Events detected in total: 2. Problems: line 15 dB above neighbours at 150 Hz (50 Hz family); line 7 dB above neighbours at 360 Hz (60 Hz family); digital silence 10.0-11.5 s. Electric scooter wheel spun free: the raw recording is 0-9.9 s (spin-up 0.9-2.5 s, run 2.5-7.5 s, spin-down 7.8-9.9 s). 11.5-19 s is the recordist's processed 'sci-fi designed version', after digital silence at 10.0-11.5 s. The 150 Hz line is the motor (2 x 74 Hz rotation tone, 25 dB during the run, 5 dB at standstill), not mains. Quiet master (peak -15 dBFS). Measured spin-up ramps (rising whine): 0.9-2.5 s (pitch x1.8).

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

### rock_crack.wav (8.8 s, peak -0.3 dBFS)
Source: https://freesound.org/people/loganzsound/sounds/843339/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.03 | 0.81 | -9.5 | 864 |
| 2 | 1.36 | 2.64 | -0.5 | 3603 |
| 3 | 3.19 | 5.47 | -0.3 | 1199 |
| 4 | 6.15 | 7.20 | -0.4 | 1150 |

Events detected in total: 5. Problems: digital silence 2.5-3.0 s, 5.5-6.0 s, 7.0-8.5 s. Concrete chunks dropped from about 1.2 m onto asphalt, denoised by the recordist (digital silence between the hits): four clean cracks at 0.03, 1.36, 3.19 and 6.15 s; 3.19 s and 6.15 s are the heaviest (centroid about 1.2 kHz, 0.5 s tail). Concrete, not natural rock.

### rock_crack2.wav (4.6 s, peak -0.0 dBFS)
Source: https://freesound.org/people/SoundCollectah/sounds/109360/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.00 | 0.10 | -0.0 | 874 |
| 2 | 0.30 | 2.18 | -12.2 | 373 |
Fewer than 3 distinct events (2 found). Steadiest window 0.0-4.6 s, mean -62.6 dB, std 30.13.

Events detected in total: 2. Problems: digital silence 2.5-4.5 s. A stone landing and breaking into pieces: impact at 0.00 s (peak 0 dBFS, no clip run), fragments until about 2.2 s, digital silence after 2.5 s. Faint line near 120-130 Hz under the fragments (below the 6 dB flag).

### rockfall.wav (31.6 s, peak -0.0 dBFS)
Source: https://freesound.org/people/AlanCat/sounds/381645/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.08 | 3.82 | -0.7 | 683 |
| 2 | 8.18 | 12.85 | -13.1 | 137 |
| 3 | 20.07 | 23.54 | -0.2 | 573 |
| 4 | 28.06 | 31.03 | -0.0 | 488 |

Events detected in total: 13. Problems: none detected. Four separate falls of small boulders down a short slope (0.1-3.8, 8.2-12.9, 20.1-23.5, 28.1-31.0 s) with quiet gaps (floor about -71 dB). 20.1-23.5 s and 28.1-31.0 s are the loudest and fullest (centroid 490-570 Hz). Faint wind per the recordist. Peaks reach 0 dBFS without clip runs.

### rockfall2.wav (28.0 s, peak 0.0 dBFS)
Source: https://freesound.org/people/Nox_Sound/sounds/550342/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.00 | 1.23 | 0.0 | 3579 |
| 2 | 1.55 | 3.57 | -19.2 | 2697 |
| 3 | 4.87 | 8.56 | -1.4 | 2293 |
| 4 | 10.05 | 13.79 | -8.8 | 2115 |
| 5 | 15.19 | 17.54 | -0.1 | 1561 |
| 6 | 24.99 | 27.01 | -0.3 | 1801 |

Events detected in total: 7. Problems: digital silence in 5 gaps, 3.0 s in total (first 4.0-4.5 s, 9.5-10.0 s, 14.5-15.0 s). Foley: five takes of stones falling and sliding as debris, separated by edited digital silence. Densest rubble run: 15.2-23.8 s (8.6 s); heavier single falls at 0.0-1.2 and 25.0-27.0 s. Peaks reach 0 dBFS without clip runs.

### servo.wav (38.4 s, peak -0.6 dBFS)
Source: https://freesound.org/people/4ntony/sounds/204801/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 1.23 | 3.23 | -0.6 | 2644 |
| 2 | 7.49 | 9.81 | -1.6 | 2497 |
| 3 | 11.64 | 12.17 | -3.8 | 2830 |
| 4 | 12.24 | 13.05 | -1.4 | 3060 |
| 5 | 16.03 | 16.98 | -2.7 | 2742 |
| 6 | 17.28 | 18.22 | -3.7 | 3784 |

Events detected in total: 22. Problems: VAD speech 0.8 s at 0.3-1.1. Toy USB robotic arm: about 20 whirs of 0.5-2 s from small geared motors, some with gear rattle. Clearest: 1.2-3.2, 7.5-9.8, 12.2-13.1, 16.0-17.0 s. VAD marks 0.3-1.1 s (the motor whine) and Whisper repeats 'no, no, no': both are the whine, the spectrogram shows motor harmonics, no voice formants.

### servo2.wav (55.9 s, peak -11.8 dBFS)
Source: https://freesound.org/people/gpag1/sounds/520514/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 35.16 | 37.56 | -13.8 | 6522 |
| 2 | 38.03 | 39.55 | -14.5 | 6493 |
| 3 | 42.86 | 46.90 | -12.7 | 6263 |
| 4 | 47.32 | 48.24 | -14.2 | 6344 |
| 5 | 48.52 | 51.19 | -11.8 | 6259 |
| 6 | 51.57 | 53.52 | -14.5 | 6365 |

Events detected in total: 32. Problems: line 10 dB above neighbours at 60 Hz (60 Hz family). SG90 micro servo driven by an Arduino: about 100 short moves; quiet regular moves 0-17 s (about one per second), sparse 18-29 s, louder busy moves 30-55 s. 60 Hz line 10 dB above neighbours (electrical): high-pass at 100 Hz; the moves sit near 6 kHz.

## From the rogue-planet Short's set (same method)

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| crowd.wav | 89.1 | -0.8 | 47.5-62.5 | -24.0 | 0.98 | none detected. Whisper found no words. Louder burst around 62-66 s. |
| drips2.wav | 74.1 | -7.3 | 43.0-63.0 | -38.5 | 1.34 | digital silence 73.5-74.0 s. Melting ice stalactites. A low rumble under the drips holds 92% of the energy (below 250 Hz): high-pass around 300 Hz. Whisper produced low-confidence text but VAD found 0 s speech and no voice harmonics are visible. |

### bubbles.wav (45.5 s, peak -5.1 dBFS)
Source: https://freesound.org/people/thaighaudio/sounds/349885/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 4.26 | 4.91 | -9.6 | 207 |
| 2 | 5.86 | 6.28 | -10.9 | 196 |
| 3 | 14.06 | 15.63 | -9.5 | 199 |
| 4 | 18.79 | 19.46 | -5.1 | 164 |
| 5 | 25.38 | 26.07 | -5.9 | 181 |
| 6 | 28.57 | 29.26 | -11.5 | 193 |

Events detected in total: 39. Problems: none detected. Straw bubbles in a tank, improvised hydrophone (content up to ~9 kHz). Low bloops.
