# SEGMENTS: rogue-planet short

All files are 48 kHz stereo 16-bit. Peak = sample peak (dBFS, both channels). Levels are RMS of the mono mix.
Beds: steadiest window of 8-20 s = lowest std of 0.5 s RMS levels (the longest window within 0.25 dB of the best std).
Hits: up to 6 loudest distinct events (start-end s, peak dBFS, spectral centroid Hz), found 8 dB above a running background.
Problems are measured automatically (clip runs, mains-family lines > 6 dB above neighbours, Silero VAD speech, digital silence) plus my notes.

## Beds

| file | length s | peak dBFS | steadiest window s | mean dB | std dB | problems / notes |
|---|---|---|---|---|---|---|
| birds.wav | 96.2 | -20.6 | 29.5-37.5 | -62.0 | 4.16 | none detected. Quiet master (peak -20.6 dBFS): normalise. Faint 50 Hz line (about 5 dB above neighbours): high-pass at 80 Hz. |
| birds2.wav | 174.8 | -0.0 | 20.5-33.5 | -26.0 | 3.03 | none detected. Dense chorus; the description lists pigeons, doves, sparrows and chickens. 175 s long. Peaks at 0 dBFS, no clip runs. |
| crowd.wav | 89.1 | -0.8 | 47.5-62.5 | -24.0 | 0.98 | none detected. Whisper found no words. Louder burst around 62-66 s. |
| crowd2.wav | 105.8 | -20.4 | 41.5-53.5 | -37.6 | 0.75 | line 9 dB above neighbours at 100 Hz (50 Hz family). Reverberant wash, quiet master. Hum at 100 Hz: high-pass at 120 Hz. |
| drips.wav | 75.5 | -17.7 | 15.5-26.5 | -56.0 | 1.51 | none detected. Lava cave with ice stalactites, sparse tonal drips. Quiet master (normalise). |
| drips2.wav | 74.1 | -7.3 | 43.0-63.0 | -38.5 | 1.34 | digital silence 73.5-74.0 s. Melting ice stalactites. A low rumble under the drips holds 92% of the energy (below 250 Hz): high-pass around 300 Hz. Whisper produced low-confidence text but VAD found 0 s speech and no voice harmonics are visible. |
| fire.wav | 39.6 | 0.0 | 7.5-16.5 | -44.8 | 4.90 | none detected. Dense close crackle (Zoom H4n XY). Normalised to 0 dBFS by the recordist, no clip runs. |
| fire2.wav | 76.1 | -3.0 | 36.0-45.0 | -56.3 | 1.20 | none detected. Sparser crackle, mono. |
| hum_machine.wav | 70.7 | -3.1 | 10.5-30.5 | -17.0 | 0.59 | line 10 dB above neighbours at 150 Hz (50 Hz family); line 11 dB above neighbours at 360 Hz (60 Hz family). Nuclear plant pump room. The tonal lines are the machine itself, not mains hum; slow level swell. |
| hum_machine2.wav | 90.3 | -3.4 | 37.0-57.0 | -17.2 | 0.21 | line 8 dB above neighbours at 50 Hz (50 Hz family); line 8 dB above neighbours at 480 Hz (60 Hz family). Coal power plant interior, broadband roar, mono. Whisper's 'Thanks for watching!' at 90 s is a hallucination (VAD 0 s). |
| sprinkler.wav | 69.1 | -2.1 | 24.5-39.5 | -31.3 | 0.60 | line 6 dB above neighbours at 50 Hz (50 Hz family). Steady spray, no ticking. Low line near 50 Hz: high-pass at 80 Hz. |
| sprinkler2.wav | 41.8 | -2.7 | 21.5-34.5 | -28.6 | 0.62 | none detected. Two impact sprinklers: ticking only 0-20 s, denser spray with ticks 20-42 s. |
| underwater.wav | 82.0 | -5.7 | 62.5-79.5 | -39.9 | 0.70 | none detected. 82% of the energy is below 250 Hz, almost none above 4 kHz; small clicks at 1-4 kHz. |
| underwater2.wav | 89.0 | -1.4 | 46.0-59.0 | -37.4 | 1.05 | none detected. Stereo hydrophone under lake ice: 90% of the energy below 250 Hz, plus clicks and ice ticks above 1 kHz (about 9% of the energy). |
| vent_hiss.wav | 83.3 | -1.1 | 46.5-59.5 | -29.6 | 0.87 | none detected. Fumarole field. Narrow notch near 550 Hz. Whisper text on 0-7 s is a hallucination (VAD 0 s). |
| vent_hiss2.wav | 30.0 | -6.9 | 0.5-20.5 | -21.1 | 0.32 | none detected. Hot spring, 30 s loop from the recordist. |
| waves.wav | 56.5 | -10.9 | 30.5-39.5 | -34.3 | 1.52 | none detected. Whisper produced a line of text on 0-2 s, but VAD found no speech and the spectrogram shows no voice harmonics; treated as a hallucination on noise. |
| waves2.wav | 61.2 | -2.2 | 2.0-15.0 | -37.1 | 1.91 | none detected. Bigger washes from about 38 s. Whisper's 'Thanks for watching!' at 0-7 s and 60-62 s is a hallucination (VAD 0 s, no harmonics). |
| wind_cold.wav | 89.4 | -11.4 | 47.5-67.5 | -26.7 | 0.39 | none detected. Foley wind machine (BigSoundBank), whistle around 600-800 Hz. Mono, content up to ~9.5 kHz. |
| wind_cold2.wav | 42.5 | -4.6 | 20.0-35.0 | -22.9 | 0.61 | digital silence 42.0-42.5 s. Real Nor'easter snowstorm, broadband roar without a whistle. Brighter gust around 17-19 s. Trim the digital silence at the end. |

## Hits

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

### bubbles2.wav (33.3 s, peak -0.4 dBFS)
Source: https://freesound.org/people/felix.blume/sounds/208816/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.01 | 2.82 | -0.4 | 99 |
| 2 | 3.57 | 5.50 | -3.1 | 92 |
| 3 | 5.79 | 5.97 | -9.6 | 97 |
| 4 | 8.63 | 12.12 | -0.4 | 103 |
| 5 | 15.36 | 19.17 | -3.4 | 105 |
| 6 | 20.57 | 22.22 | -5.2 | 109 |

Events detected in total: 27. Problems: none detected. Bigger, deeper bubble bursts (1-3 s).

### drill.wav (57.0 s, peak -18.0 dBFS)
Source: https://freesound.org/people/felix.blume/sounds/639019/

Fewer than 3 distinct events (0 found). Steadiest window 25.0-45.0 s, mean -32.3 dB, std 0.26.

Events detected in total: 0. Problems: line 12 dB above neighbours at 150 Hz (50 Hz family). Rock-drill motor inside an underground mine: continuous, no distinct hits, so use it as a bed. The 150 Hz line is the motor. Quiet master (normalise).

### drill2.wav (81.2 s, peak -3.1 dBFS)
Source: https://bigsoundbank.com/jackhammer-on-concrete-s0552.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 21.39 | 22.42 | -4.2 | 5895 |
| 2 | 22.88 | 23.68 | -7.8 | 5175 |
| 3 | 26.02 | 27.42 | -7.5 | 3961 |
| 4 | 27.67 | 29.67 | -5.5 | 4305 |
| 5 | 31.38 | 35.00 | -3.1 | 5219 |
| 6 | 47.61 | 50.26 | -8.2 | 4428 |

Events detected in total: 36. Problems: line 11 dB above neighbours at 50 Hz (50 Hz family); digital silence 79.5-81.0 s. Jackhammer bursts recorded at 1 m in a small room (close, not distant): add reverb and low-pass for a tunnel. The 50 Hz line is room hum in the gaps (10-13 dB above neighbours, masked during bursts): high-pass at 80 Hz or use the bursts only.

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

### ice_crack2.wav (37.7 s, peak -4.0 dBFS)
Source: https://freesound.org/people/cabled_mess/sounds/563979/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 2.81 | 4.20 | -4.0 | 3309 |
| 2 | 7.15 | 8.61 | -4.0 | 2995 |
| 3 | 9.53 | 11.20 | -4.2 | 3147 |
| 4 | 19.41 | 19.75 | -4.0 | 3777 |
| 5 | 21.72 | 23.08 | -4.2 | 3194 |
| 6 | 34.06 | 35.07 | -4.0 | 3500 |

Events detected in total: 25. Problems: digital silence in 13 gaps, 10.5 s in total (first 1.5-2.5 s, 5.0-7.0 s, 8.5-9.5 s). Hydrophone. Chirps come from rocks thrown on the ice (human-caused); each chirp starts with a rock click. Denoised by the recordist, very low floor.

### ice_groan.wav (49.2 s, peak -5.2 dBFS)
Source: https://freesound.org/people/Vrymaa/sounds/735401/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.08 | 5.59 | -7.4 | 197 |
| 2 | 6.27 | 10.32 | -5.2 | 303 |
| 3 | 10.99 | 15.03 | -7.2 | 267 |
| 4 | 21.18 | 23.98 | -5.3 | 343 |
| 5 | 30.16 | 32.48 | -8.7 | 166 |
| 6 | 32.75 | 34.52 | -8.0 | 159 |

Events detected in total: 21. Problems: none detected. Sound design, not a field recording: the author pitched down leather creaks to imitate lake ice. No natural CC0 ice-sheet groan of usable quality was found.

### ice_groan2.wav (8.9 s, peak -0.0 dBFS)
Source: https://freesound.org/people/AlBundyX/sounds/549014/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.42 | 0.96 | -15.0 | 120 |
| 2 | 2.24 | 2.88 | -3.9 | 119 |
| 3 | 3.76 | 4.19 | -0.0 | 119 |
| 4 | 6.49 | 6.74 | -8.8 | 124 |

Events detected in total: 4. Problems: line 7 dB above neighbours at 120 Hz (60 Hz family). Real ice-field rumble recorded at night, but only 8.9 s and the floor is high (about -30 dBFS RMS). Peak touches 0 dBFS near 3.8 s (no clip run of 3+ samples). Mild 120 Hz line (5-7 dB).

### ice_tinkle.wav (17.4 s, peak -4.5 dBFS)
Source: https://freesound.org/people/AugustSandberg/sounds/677716/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 6.50 | 6.69 | -6.8 | 3168 |
| 2 | 6.77 | 7.27 | -4.5 | 3015 |
| 3 | 10.06 | 10.18 | -9.2 | 4631 |
| 4 | 10.45 | 11.39 | -8.5 | 3976 |
| 5 | 12.13 | 12.46 | -9.6 | 4388 |
| 6 | 14.04 | 15.17 | -10.3 | 2220 |

Events detected in total: 21. Problems: none detected. Small icicle pieces clinking, some larger cracks.

### ice_tinkle2.wav (13.7 s, peak -5.1 dBFS)
Source: https://freesound.org/people/RMSound/sounds/264420/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.02 | 2.74 | -5.3 | 12791 |
| 2 | 3.82 | 5.26 | -8.2 | 9612 |
| 3 | 7.74 | 10.00 | -5.4 | 11527 |
| 4 | 10.61 | 13.70 | -5.1 | 11479 |

Events detected in total: 7. Problems: line 7 dB above neighbours at 120 Hz (60 Hz family); digital silence 3.0-3.5 s, 7.0-7.5 s, 10.0-10.5 s. Four bright events separated by edited digital silence. Mild 120 Hz hum under the events (5-10 dB): a high-pass at 200 Hz removes it without touching the tinkle.

### lift.wav (35.0 s, peak -2.4 dBFS)
Source: https://freesound.org/people/zaphod1984/sounds/186731/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.03 | 1.90 | -2.5 | 244 |
| 2 | 2.17 | 2.60 | -2.4 | 321 |
| 3 | 3.28 | 3.38 | -8.1 | 133 |
| 4 | 4.91 | 4.97 | -6.9 | 156 |
| 5 | 30.18 | 30.88 | -7.9 | 257 |
| 6 | 32.68 | 34.99 | -7.3 | 1588 |

Events detected in total: 10. Problems: line 17 dB above neighbours at 50 Hz (50 Hz family). Old freight elevator: door and latch hits at the start and end, steady motor run in between. The 50 Hz line comes from the motor (20 dB during the run at 8-28 s, 7 dB before it).

### lift2.wav (41.5 s, peak 0.0 dBFS)
Source: https://bigsoundbank.com/elevator-6-floors-s1712.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.50 | 2.54 | -10.8 | 821 |
| 2 | 2.94 | 5.36 | -5.8 | 550 |
| 3 | 7.20 | 9.33 | -18.0 | 297 |
| 4 | 22.14 | 22.78 | -16.5 | 607 |
| 5 | 34.55 | 37.09 | 0.0 | 871 |
| 6 | 37.53 | 41.44 | -14.1 | 1055 |

Events detected in total: 17. Problems: line 19 dB above neighbours at 100 Hz (50 Hz family). Small elevator: door clatter at the start and end, quiet ride. The 100 Hz line belongs to the door/motor events (26 dB at 2.9-5.4 s, 15 dB at 34.5-37 s, under 4 dB during the ride). The end clatter reaches 0 dBFS near 36 s (no clip run of 3+ samples).

### snow_steps.wav (30.5 s, peak -6.6 dBFS)
Source: https://freesound.org/people/tosha73/sounds/496244/

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.01 | 1.34 | -16.0 | 1868 |
| 2 | 1.70 | 2.33 | -15.7 | 2067 |
| 3 | 10.53 | 11.01 | -6.6 | 1339 |
| 4 | 12.42 | 12.97 | -14.1 | 1085 |
| 5 | 15.35 | 16.44 | -16.6 | 1586 |
| 6 | 20.83 | 22.57 | -14.3 | 2101 |

Events detected in total: 43. Problems: none detected. Real footsteps in deep snow, steady pace.

### snow_steps2.wav (30.4 s, peak -4.9 dBFS)
Source: https://bigsoundbank.com/steps-in-the-snow-3-s3363.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 10.29 | 10.67 | -7.1 | 431 |
| 2 | 16.64 | 17.16 | -6.9 | 406 |
| 3 | 17.34 | 18.08 | -4.9 | 399 |
| 4 | 20.04 | 20.10 | -6.4 | 419 |
| 5 | 20.34 | 21.00 | -6.7 | 436 |
| 6 | 21.23 | 21.60 | -5.1 | 401 |

Events detected in total: 48. Problems: none detected. Foley technique (studio), very clean.

### thunder.wav (41.6 s, peak -3.6 dBFS)
Source: https://bigsoundbank.com/thunder-8-s3181.html

| # | start s | end s | peak dBFS | centroid Hz |
|---|---|---|---|---|
| 1 | 0.01 | 7.32 | -3.6 | 146 |
| 2 | 7.89 | 11.59 | -12.0 | 129 |
| 3 | 12.97 | 14.72 | -10.8 | 123 |
| 4 | 15.61 | 21.98 | -8.5 | 133 |
| 5 | 22.68 | 25.53 | -18.9 | 128 |
| 6 | 26.30 | 28.44 | -17.6 | 112 |

Events detected in total: 7. Problems: none detected. No rain. One long roll from 0 to about 31 s; the events are the peals inside it. Mono, content below ~4 kHz.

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

