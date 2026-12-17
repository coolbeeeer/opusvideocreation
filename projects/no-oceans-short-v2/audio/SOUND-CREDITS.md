# Sound credits: "What If the World Had No Oceans?" (v2 rebuild)

All audio via Openverse (openverse.org). Every track and effect is a cut from a real recording found through the
Openverse Audio API; nothing is synthesised. Full measurement record in `audio/rec/SEGMENTS.md`; cue sheet in
`audio/sfx_cues.py`, music edit in `audio/music.py`, mix in `audio/mix.py` / `mix.log`.

## Music (CC BY 3.0)

| track | creator | licence | link | Openverse id | use |
|---|---|---|---|---|---|
| "Plathe (Beatless Ambient Mix)" | POA | CC BY 3.0 | https://www.jamendo.com/track/596719 | 2aaad52a-b164-4331-8f5c-c98ec62e131a | main bed, whole film (best 75 s window, source 2.0-79.9 s) |
| "Z Asmut - flashbacks" | Z Asmut | CC BY 3.0 | https://www.jamendo.com/track/1192228 | e97cf314-dd46-4ac3-a33b-1940484ee329 | tension bed, the dry middle (film 28.93-63.84 s, source 54.0 s) |

Why these fit: a wistful, dreamy beatless ambient for a film about losing something beautiful, turning dark and
droning in the middle while the planet dries out. Neither track was used in any earlier Wondenza film; v1's
"Ocean Dream" by Windpearl and "Dark Space" by CAIMO1 were explicitly not reused.

## Sound effects (all CC0 1.0, Freesound, credited as a courtesy)

| recording | creator | link | Openverse id | use |
|---|---|---|---|---|
| "Zen Ocean Waves,Ocean Waves Ambience.mp3" | INNORECORDS | https://freesound.org/people/INNORECORDS/sounds/456899 | b09fd453-95ae-4604-aab2-3b7c5cfb6b95 | waves bed (hook, share) |
| "Underwater (small river).mp3" | melarancida | https://freesound.org/people/melarancida/sounds/48408 | 00f4549f-7eff-4ff5-9975-516491615a34 | underwater bed (oxygen) |
| "wind light desert day steady eerie with crickets.flac" | kyles | https://freesound.org/people/kyles/sounds/454361 | e0d49a28-0b35-46b0-93d1-69f2fe4721f1 | desert wind bed (heat, desert, cities) |
| "Birds In Spring (Scotland)" | BurghRecords | https://freesound.org/people/BurghRecords/sounds/463903 | 0e2335ff-d7fe-41d2-976b-4f3207392955 | birds bed (hook, rain, myth) |
| "Crickets Night 2" | PhilllChabbb | https://freesound.org/people/PhilllChabbb/sounds/245834 | 965e8643-f8b4-40c1-8a81-b0c7a0eae0ec | crickets bed (share) |
| "Seagulls / gaviotas clean wildtrack.WAV" | Soojay | https://freesound.org/people/Soojay/sounds/462462 | 7ac521af-c86b-421e-976c-8d8b0c19824a | seagulls bed (cities) |
| "Deep rumbling drone" | xkeril | https://freesound.org/people/xkeril/sounds/632682 | d0d65bf5-3b3b-47df-87e7-f031bc7ea2f9 | space rumble bed (cover, dryearth) |
| "mouth pops - dry.flac" | cbenci | https://freesound.org/people/cbenci/sounds/325584 | 080184af-88e9-4d29-8fc2-6212846e23c2 | pill and title pops (16 cues) |
| "Index Card Flips (handle business paper mvmt) 02.wav" | cmorris035 | https://freesound.org/people/cmorris035/sounds/319154 | c0b5598e-5a45-418a-8deb-7ee7623e5eb3 | thermometer flips (heat) |
| "Deep Whoosh #1" | Kinoton | https://freesound.org/people/Kinoton/sounds/351256 | eab8a6e2-0ac8-4615-9e0d-ebde30523783 | drain, vapour, lungs, cuts, paper plane (6 cues) |
| "Wine glass tinkles" | jhumbucker | https://freesound.org/people/jhumbucker/sounds/193823 | 84fa6302-2d09-4487-8baa-012b69d2fbf7 | glass chords and glints |
| "Cymbal Swell 2.wav" | rubberduckie | https://freesound.org/people/rubberduckie/sounds/219835 | 2956bf5f-1a25-4432-85e7-248e0cd27cd2 | swells into the drain and the dry planet |
| "peal of thunder - distant" | bastipictures | https://freesound.org/people/bastipictures/sounds/243782 | 98cfdeed-ade3-4a49-89f5-e919d8f4e9ab | thunder on "wild", low rumble on "gone" |

## Mix (measured, `audio/mix.log` + `tools/scene_levels.py`)

- Sum -14.0 LUFS, peak -1.8 dBFS; voice -17.5 LUFS.
- Music 8.5 dB under the voice while speaking (target 8.1-8.7); SFX 11.1 dB under (target 11-13).
- Scene levels: all 10 scenes pass, voice at least 6 dB over effects plus music above 150 Hz (minimum margin
  6.1 dB in the desert scene, 7.1 dB in heat).
- 42 labelled cues; nothing after the last word (75.62 s).
