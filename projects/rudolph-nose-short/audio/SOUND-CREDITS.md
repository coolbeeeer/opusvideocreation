# Sound credits: "Rudolph's Nose Really Does Glow"

Every music track and sound effect in this film is a real recording from the Openverse Audio API
(https://api.openverse.org/v1/audio/), licensed CC0 or CC BY, checked on the Openverse record and on the
source page at download time. Nothing is synthesised. The WAVs are not committed:
`python tools/openverse.py fetch` downloads them again from `tools/openverse_picks.json`.

## Music

| track | creator | licence | source | Openverse id | used for |
|---|---|---|---|---|---|
| "Plathe (Beatless Ambient Mix)" | POA | CC BY 3.0 | https://www.jamendo.com/track/596719 | 2aaad52a-b164-4331-8f5c-c98ec62e131a | Main bed, whole film. Film time t plays source 2.0 + t (steadiest 75 s window 2-77 s, std 0.82 LU). Beatless, dreamy, no vocals (VAD 0 s). 1.0 s fade-in; -6 dB dip on "never" (32.84 s); 1.5 s fade-out ending 53.3 s. Fades out under the cold bed for the thermal and twist stretches. |
| "Prélude" | Ehma | CC BY 3.0 | https://www.jamendo.com/track/1687390 | 94fd1ed1-b1a8-4f0d-b170-5fed84038d07 | Second, colder bed: sparse piano and strings, neoclassical, no vocals (VAD 0 s), narrow bandwidth (8.7 kHz). Best 20 s window source 16-36 s (mean -23.5 LUFS, std 0.39 LU): thermal stretch plays source 16.0-21.5 s, twist stretch source 22.0-29.4 s, each crossfaded 1.0 s in and out. Level-matched to the main bed, then 2 dB under it (its piano midrange is hotter above 150 Hz); the -3 dB dip on "twist" (38.66 s) applies to this bed, which is playing then. Sourced in the rework, 2026-12-25. |

## Sound effects

| recording | creator | licence | source | Openverse id | used for |
|---|---|---|---|---|---|
| "mouth pops - wet - warehouse.flac" | cbenci | CC0 1.0 | https://freesound.org/people/cbenci/sounds/325582 | 384b7c31-bc4c-45d0-b601-4208e0f3fd5a | Pill pops and title-word pops (15 clean takes) |
| "card flipping.aif" | trundlefly | CC0 1.0 | https://freesound.org/people/trundlefly/sounds/196575 | 9d43cafa-3b69-4968-ad78-931b3db16932 | Card flips for the two pill flips ("denser", "degrees") |
| "Whooshes Whips and Swooshes" | Tiger_v15 | CC BY 4.0 | https://freesound.org/people/Tiger_v15/sounds/243752 | 7f846d7e-8c81-4c59-b77d-5d475d7de03a | Swish whooshes: scene cuts, the treadmill belt, air in, breath out (reversed), the human's breath fogging |
| "Deep Whoosh #3" | Kinoton | CC0 1.0 | https://freesound.org/people/Kinoton/sounds/369502 | dabfec00-7ccb-4c3c-aa58-272560473a0d | Long deep swells: diving into the nose, the flip to ultraviolet |
| "20180325_Wine glass.wav" | cabled_mess | CC0 1.0 | https://freesound.org/people/cabled_mess/sounds/566925 | 279d6dc2-3fc1-4c3b-956a-e466d9081979 | Wine-glass dings: "glow", "heat", "never", "ultraviolet", "Rudolph", "eyes", "along" (10 clean dings) |
| "Glasspings01.wav" | chipfork71 | CC BY 4.0 | https://freesound.org/people/chipfork71/sounds/53284 | 5ccd4af3-0d99-450d-8dca-1d311a67b2d2 | Glass pings: the nose-dot sparkle, red/yellow heat glints, warmth, light, superpower |
| "Cymbal Swell 2.wav" | rubberduckie | CC0 1.0 | https://freesound.org/people/rubberduckie/sounds/219835 | 2956bf5f-1a25-4432-85e7-248e0cd27cd2 | Cymbal swells into the thermal camera, "bright", and ultraviolet |
| "Large, Low Boom.wav" | duckduckpony | CC BY 4.0 | https://freesound.org/people/duckduckpony/sounds/130973 | 697260be-a5d1-4e69-88a1-78e7c6182186 | Large low boom: "lit" (the thermal reveal) and "twist" (the flip lands) |
| "Deep rumbling drone" | xkeril | CC0 1.0 | https://freesound.org/people/xkeril/sounds/632682 | d0d65bf5-3b3b-47df-87e7-f031bc7ea2f9 | Cold low bed (low-passed 250 Hz) under the treadmill lab hum, the thermal reveal, and the twist |
| "Boiling Water" | bolkmar | CC0 1.0 | https://freesound.org/people/bolkmar/sounds/423006 | 661f1a5a-86d1-4658-9bbf-6198b2b01dd2 | Boiling-water bubbling under the blood-vessel close-up (blood flow) |
| "Human Male Running on Treadmill" | danehager | CC BY 3.0 | https://freesound.org/people/danehager/sounds/235697 | 8a41f61c-f422-4248-8bfe-bd4bfc4f8d6f | Treadmill belt + jogging rhythm: steadiest 10 s window 9.5-19.5 s (std 1.39 dB, about 150 BPM) under the whole treadmill scene at -36 dB RMS. Sourced in the rework, 2026-12-25 (Council round 1 S2 fix). |
| "snowing in Dresden-Heide" | krnd | CC0 1.0 | https://freesound.org/people/krnd/sounds/90898 | 28731160-28d2-49b8-bcd8-8c55d6a2cf10 | Snowy night wind bed: steadiest 20 s window 49.5-69.5 s (std 0.71 dB) under the hook (source 49.5-54.4 s) and landing (source 54.5-63.7 s) exteriors at -44 dB RMS. Sourced in the rework, 2026-12-25. |
| "Nikon D5100 DSLR Focus beep and shutter release.wav" | louis0118 | CC0 1.0 | https://freesound.org/people/louis0118/sounds/467880 | d419be3f-5dff-4579-8a6a-b6a26762de5b | Thermal camera focus beep: the 0.17-0.67 s beep only (the shutter click after it is not used), its loudest point on the NOSE pill (10.91 s). A real camera beep, recorded, not synthesised. Sourced in the rework, 2026-12-25. |
| "breathe out (8).wav" | FreqMan | CC BY 4.0 | https://freesound.org/people/FreqMan/sounds/42927 | 642654aa-50a5-433b-bf9c-b6b198520e28 | A human breathe-out: the one clean exhale (0.30-2.37 s), its loudest point on "breath" (34.24 s) in the steam scene. Sourced in the rework, 2026-12-25. |

## Levels (measured, `audio/mix.log` + `python tools/scene_levels.py`, after the rework)

- Sum: -14.0 LUFS integrated, peak -1.7 dBFS.
- While speaking: music 8.2 dB under the voice (RMS), sfx 11.0 dB under, sfx + music 6.3 dB under.
- Per-scene voice margin over sfx + music (above 150 Hz): hook 9.2, treadmill 10.5, thermal 6.9, vessels 7.5,
  air 10.1, steam 8.3, twist 7.8, landing 7.8 dB. All 8 scenes pass (minimum 6.0 dB).
- Per-scene sfx (full-band RMS, speaking spans, mixed `assets/sfx.wav`): hook -29.0, treadmill -27.0,
  thermal -24.7, vessels -28.2, air -32.3, steam -29.4, twist -25.6, landing -28.5 dB. The treadmill scene
  was -33.7 dB in v1 (lowest of all eight); the rumble bed raised -48 to -42 dB RMS plus the real belt
  rhythm at -36 dB RMS brought it to -27.0 dB.
- The twist swell now starts at 37.27 s (trimmed 1.13 s off the whoosh_deep onset, peak still on "twist"
  38.66 s); the SFX stem in the silence gap 36.78-37.32 s is -50.3 dB RMS (v1: -27.7 dB), and -63.8 dB
  in the last 0.32 s of the gap. The ALONG ding is faded out to silence by 52.5 s.

## Rework (Council round 1, 2026-12-25)

S1 (twist swell early) and S2 (treadmill thin) fixed in `audio/sfx_cues.py`, the ALONG ding shortened, and
all five items from the original missing list sourced once the Openverse API cleared briefly on 2026-12-25
about 01:00 IST (it had returned HTTP 429 on every attempt from about 23:39 IST 2026-12-24; the
`tools/openverse.py` search still fails on 429s because curl `--retry` concatenates response bodies and
breaks the JSON parse, so the rework fetched search pages with plain curl into `tools/openverse_cache/` and
let the tool read the cache). Nothing is missing any more: the treadmill belt, the snowy night wind, the
thermal camera beep, breath in/out, and the second colder music track are all in the film. The mix pulled
the SFX stem down 0.7 dB (`SFX_LUFS` -23.3 to -24.0 in `audio/mix.py`) to hold sfx 11-13 dB under the voice
after the two new beds were added.
