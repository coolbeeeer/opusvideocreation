# Sound v2 plan (no-oceans-short-v2) — picks verified, execution blocked

Status 2026-12-17 ~07:05 IST: all 15 picks below were verified against the live Openverse API
(CC0 or CC BY 3.0 on the record, no banned track, no vocal/synth tag). Nothing has been downloaded,
measured, cut, cued or mixed yet: see "Blocked" at the bottom. `tools/openverse_picks.json` holds
exactly these 15 picks, ready for `python tools/openverse.py fetch`.

## Banned / avoided (never reuse)
- "Ocean Dream" by Windpearl (f6167819-57b9-4145-a94e-1ee75d652684) and "Dark Space" by CAIMO1
  (a573d9da-b071-4c0c-a3be-2fc0a0e09eb4): v1 beds, explicitly banned.
- Also avoided because memory + the blue-sun record say they are already on the channel:
  "Ambient Voyager" by Zeropage, "Universal Drone" by Jesse Keller (blue sun);
  "Endless Twilight" by Free Sound Lab, "Tension Drones" by Vospi (sun film).
- NOTE: the ledger file `docs/13-openverse-audio.md` does NOT exist in this checkout
  (`~/workspace/opusvideocreation/docs/` only has 01-12 + AGENT_PLAYBOOK.md, no 13). The task
  says to add the two music tracks to it, but there is no file to add to. Confirm where the
  ledger lives (another branch? the sun film project?) before the ledger step. Do not invent it.

## Picks (15: 2 music + 13 SFX, all fresh for v2)
Music:
- music_a4 MAIN: "Plathe (Beatless Ambient Mix)" by POA, CC BY 3.0,
  https://www.jamendo.com/track/596719, id 2aaad52a-b164-4331-8f5c-c98ec62e131a, 109 s.
  Dreamy, beatless, instrumental, no vocal tag. Needs a steady 75 s window for the 77.9 s film.
- music_b1 TENSION: "Z Asmut - flashbacks" by Z Asmut, CC BY 3.0,
  https://www.jamendo.com/track/1192228, id e97cf314-dd46-4ac3-a33b-1940484ee329, 131 s.
  Genres darkambient, tags dark / drones / sad / instrumental. Covers the dry middle
  (heat 28.93 to dryearth 63.84, ~35 s + crossfades).
SFX (all CC0, Freesound):
- waves b09fd453-95ae-4604-aab2-3b7c5cfb6b95 "Zen Ocean Waves" INNORECORDS, 95.8 s
- underwater 00f4549f-7eff-4ff5-9975-516491615a34 "Underwater (small river)" melarancida, 117.1 s (bubbling hydrophone)
- wind e0d49a28-0b35-46b0-93d1-69f2fe4721f1 "wind light desert day steady eerie with crickets" kyles, 118.8 s
- birds 0e2335ff-d7fe-41d2-976b-4f3207392955 "Birds In Spring (Scotland)" BurghRecords, 148.6 s
- crickets 965e8643-f8b4-40c1-8a81-b0c7a0eae0ec "Crickets Night 2" PhilllChabbb, 142.1 s
- seagulls 7ac521af-c86b-421e-976c-8d8b0c19824a "Seagulls / gaviotas clean wildtrack" Soojay, 76.4 s
- rumble d0d65bf5-3b3b-47df-87e7-f031bc7ea2f9 "Deep rumbling drone" xkeril, 31.3 s (space bed; note its tags include "hum", check hum in measurement)
- pop 080184af-88e9-4d29-8fc2-6212846e23c2 "mouth pops - dry" cbenci, 25.5 s (multi-take dry pops)
- card_flip c0b5598e-5a45-418a-8deb-7ee7623e5eb3 "Index Card Flips 02" cmorris035, 25.8 s (multi-take)
- whoosh eab8a6e2-0ac8-4615-9e0d-ebde30523783 "Deep Whoosh #1" Kinoton, 3.16 s (single long swish)
- ding 84fa6302-2d09-4487-8baa-012b69d2fbf7 "Wine glass tinkles" jhumbucker, 52.1 s (multiple tinkles)
- cymbal 2956bf5f-1a25-4432-85e7-248e0cd27cd2 "Cymbal Swell 2" rubberduckie, 48.2 s (stereo)
- thunder 98cfdeed-ade3-4a49-89f5-e919d8f4e9ab "peal of thunder - distant" bastipictures, 30.6 s

Alternates if a pick fails measurement (not in picks.json; add only if a pick is rejected):
- main: "DreamDance 32 [ambient]" by Hardcore Scm, CC BY 3.0, id 6e80aa1f-c686-4b35-8d05-e5dbf3f5e917, 350 s, gentle/soft/speed_low;
  or "Ambiental Abstract" by Doxent Zsigmond, CC BY 3.0, id b74ad847-cbd4-42c7-9f62-c208a198027e, 233 s, ambient/filmscore.
- tension: "Droning" by ROZKOL, CC BY 3.0, id 59bd40c5-996c-4ed9-9f2a-a27f11dd4fc0, 213 s, atmospheric/sad (industrial/rock genres, harsher).
- underwater: "underwater" by yosarrian, CC0, id bdee7d39-1dfb-4780-b1a4-6faf02120a30, 28.25 s.
- whoosh: "Swosh swoosh whoosh air sound" by qubodup, CC0, id f1dc6045-7965-41de-87f8-4731d2583fd2, 0.49 s (short; only if Kinoton fails).
- v1 SFX ids are unknown (no v1 picks file or CREDITS.md survives in the repo), so freshness of the
  SFX ids above could not be checked against v1; they are new picks from fresh searches.

## Cue plan (mirror the v1 cue structure, same helpers, same word times; fill cut points from SEGMENTS.md)
Word times from assets/timing.json. Every pill and title word gets a sound. Nothing after the last word (75.62 s).
- HOOK 0-2.59: waves bed 0-2.59; birds bed 0-2.59; title pills what 0.36, if 0.55, the 0.67, world 0.81, had 1.05, no 1.33 (all -20), oceans 1.71 (-18) + glass chord at 1.71.
- COVER 2.59-12.54: rumble bed 2.59-12.54; pill 71% at 4.51; pill 97% at 6.83; drain whoosh + cymbal swell into take 9.41; glints at 9.41. Music dip -6 dB on "desert" 11.69.
- RAIN 12.54-21.52: birds bed; pill THE RAIN STOPS at stops 14.15; vapour whoosh at evaporating 16.47.
- OXYGEN 21.52-28.93: underwater cut whoosh at 21.17; underwater bed 21.52-28.93; pill ABOUT HALF THE OXYGEN at half 24.73; reversed lungs whoosh at thinner 28.27.
- HEAT 28.93-38.47: wind bed 28.93-44.25 (heat + desert); pill 90% OF THE HEAT at 30.92; thermometer flip at 30.92; flip at colder 36.04; thunder boom at wild 37.52.
- DESERT 38.47-44.25: pill BIGGEST DESERT ON EARTH at biggest 40.34.
- MYTH 44.25-56.40: birds bed 44.25-56.40; pill PLANKTON ~50% at plankton 50.18; glass chord plankton flare at ocean-is 55.22 (2nd "ocean" in myth).
- CITIES 56.40-63.84: seagulls bed + wind bed 56.40-63.84; quiet thunder boom at gone 62.0; pill GONE IN ONE GENERATION on "gone" 62.0 (v1 had only the boom; add a pill pop here per the new shot list).
- DRYEARTH 63.84-70.49: space cut whoosh at 63.49; rumble bed 63.84-70.49; cymbal swell into hotter 67.41.
- SHARE 70.49-77.90: crickets bed + waves bed 70.49-77.90; paper-plane reversed whoosh at send 70.99; heart pill pop at miss 75.18 + glass chord at 75.13.
- MUSIC: main = Plathe best 75 s window (MAIN_AT from SEGMENTS.md); tension = flashbacks window over SEGS [(s("heat"), s("dryearth"))] = 28.93-63.84, equal-power crossfades 0.8 s in / 1.0 s out, level-matched, fade-in 1.0 s, fade-out 1.5 s ending 0.6 s before film end. Keep v1's mix.py knobs as the starting point (MUSIC_LUFS -21.9, MUSIC_DUCK_DB 4.0, SFX_LUFS -23.3, AMB_DUCK_DB 4.0) and iterate to the targets: sum -14.0 LUFS, music 8.1-8.7 dB under voice while speaking, SFX 11-13 dB under, scene_levels voice >= 6 dB over effects+music above 150 Hz in every scene.

## Blocked: what still needs running (do NOT guess these numbers)
A system execution-risk notice on the first shell call forbids running, importing, loading or
sourcing repo content in this session, even the project's own audio scripts. So NONE of this ran:
1. `python tools/openverse.py info <music ids>` and `python tools/measure_audio.py --music --asr <id>` for both music picks (vocals / mono / hum / loudness swings still unchecked).
2. `python tools/openverse.py fetch` (downloads + 3-way licence checks + rec/CREDITS.md + CREDITS-DESCRIPTION.txt).
3. `cd audio && python analyse_rec.py --segments` (SEGMENTS.md cut points; the cue rewrite MUST use these, not guesses).
4. Rewrite of the cue sections of audio/sfx_cues.py and audio/music.py (helpers stay; only the cue/edit sections change, keyed to at(scene, word, n)). v1 cue code is still in those files and references v1 recordings that are NOT in audio/rec/ (rec/ is empty in v2), so the files are stubs until this step lands.
5. `cd audio && python mix.py` (iterate knobs to the targets above) and `python tools/scene_levels.py`.
6. Write audio/SOUND-CREDITS.md + CREDITS-DESCRIPTION.txt block; add the two music tracks to the ledger (see missing-ledger note above); remove unused picks and re-run fetch so credits list only what the film uses.
7. Verify assets/music.wav and assets/sfx.wav exist at 48 kHz stereo, full 77.9 s.
To unblock: the user must explicitly approve running the repo's own audio scripts
(tools/openverse.py, tools/measure_audio.py, audio/analyse_rec.py, audio/sfx_cues.py,
audio/music.py, audio/mix.py, tools/scene_levels.py) with ~/workspace/opusvideocreation/.venv/bin/python.
Do not run finish.py, snap.py, hyperframes render, or any git command (per task); do not commit or push.
