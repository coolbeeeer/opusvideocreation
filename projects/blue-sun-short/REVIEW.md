# Review: What If the Sun Was Blue?

## Carried over from earlier reviews

- Voice: the channel's explainer voice from the start (Fish 1d866ca2, s2.1-pro-free, pace 0.85), not the Flat 6
  horror voice.
- People: the channel's character rig (`RO.person`, the "you" and "friend" looks), not simplified figures.
- Sound: Openverse recordings only (CC0 or CC BY), never synthesised, never Claude's default audio, no track already
  in the music ledger.
- The visual bar: subjects fill the frame, three depth layers, visible light, texture, motion everywhere; the measured
  gate is mean flat area at most 52 %, no second over 65 % flat, median motion at least 1.0.
- Local-VM adaptation: `fish_clips.py` uses the registered custom.fish-audio connection's surrogate instead of
  `FISH_AUDIO_API_KEY` from the environment (the key is not in the environment on this VM). The raw key is never
  read or printed.

## Script

- "About 5,500 degrees" and "over 10,000 degrees": the Sun's photosphere is about 5,500 C (NASA); blue stars run
  over 10,000 K, Rigel about 12,100 K.
- "Nine times brighter" and "30 times stronger" UV are the same-size-star swap figures from the What If treatment;
  a real blue giant is far brighter because it is also far bigger (Rigel about 120,000x). The film does not claim
  otherwise.
- "The comics say": the Superman blue-sun beat is framed as comics lore, not science.
- Line 11 of the approved script, "Like and subscribe", is spoken by the locked end-card clip, not recorded by
  Fish, matching the earlier films. `film.json` holds lines 1-10.

## Pass 1: snapshots of each scene before rendering

| Scene | Problem | Fix |
|---|---|---|
| hook | Fine. Title lights word by word; Sun flickers blue on "blue". Middle band of sky is empty but rays and birds carry it. | None. |
| temp | Fine. Pill flips 5,500 to OVER 10,000 DEGREES, thermometer climbs orange to red. Pill sits on the Sun disc, readable. | None. |
| swap | Blue Sun read nearly white (disc #eaf2ff). | Deepened blue Sun in kit-blue.js: disc #cfe0ff, ring #5f86ff, c1 #8aa8ff, c2 #2c44a0. Verified v2: clearly blue. |
| uv | Life bar visible as a full purple stripe from frame 0, before the timer pill appears. | Bar group opacity 0 until the timer starts (tUnder-0.66), then in. Verified v2. |
| heat | Character's hands raised from frame 0 (constant hand targets), before "white". | Hands interpolate with the shield ramp: down at rest, raised on "white". Verified v2. |
| myth | Cape rendered as a big dark-blue egg behind the hero (bulging sides, s 1.0). "You" hands raised from frame 0. Rays converged from the top-right corner. | Cape path redrawn as a flared cape (narrow neck, wide hem), scale 0.64 at (800,1386). "You" hands interpolate with the burnt ramp. Rays moved to the Sun (540,380). Verified v2. |
| supernova | Life bar sat drained (dark stripe) for the rest of the scene after draining. Flash stayed at full white-grey after the burst. | Bar fades out after draining (tYoung+1.2 to +1.8). Flash alpha decays to 0.25 after the peak. Verified v2. |
| glad | Fine. Restages the hook: gold Sun, smiling character. | None. |
| share | Plane vanished after landing; parasol at s 0.55 sat at shoulder height and read as wings. | Plane stays visible at the landing point (800,1300) after the flight. Parasol raised to s 1.15 at (880,1560), reads as a beach parasol. Verified v2. |
| (all) | Blue Sun disc and ring deepened (see swap). | kit-blue.js. |

## Checks

| Finding | Fix |
|---|---|
| `hyperframes lint`: 0 errors, 0 warnings | |
| `hyperframes check` (9 samples, before sound): 0 errors, layout 0 issues, motion 0, contrast 17/17 WCAG AA | Only warning is film_silent (no audio yet, expected; sound is phase 4). |
| `hyperframes check --samples=150` after sound: **passed**, 0 errors, 0 warnings | Two findings on the way: the LIVES FAST, DIES YOUNG pill ran 8 px past the right safe-zone edge (shrunk 62 to 56); the Google Fonts css2 failed three times in a row in headless Chrome (ERR_TUNNEL_CONNECTION_FAILED) while curl reached it fine, so the fonts are self-hosted now (`assets/fonts/`, byte-identical to Google's variable-font files). |
| `tools/scene_levels.py`: ALL SCENES PASS (minimum 8.7 dB, needed 6.0) | Voice over sfx + music while speaking; lowest is heat at 8.7 dB. |

## Sound

- Music: "Ambient Voyager" by Zeropage (CC BY 3.0, Jamendo 20231, Openverse id 297e676f-18e5-478c-9a39-e707f56eb5be),
  main bed from source 135.0 s; "Universal Drone" by Jesse Keller (CC BY 3.0, Jamendo 1540842, Openverse id
  5fea823c-494c-4e10-8df1-3ca1c36e9024), tension bed for uv+heat (17.3-37.9 s) and supernova (48.0-57.6 s), each segment
  from source 125.0 s, level-matched +9.9 dB. Dip 6 dB on "blue", crossfades 0.8/1.0 s, fade-out 1.5 s.
- SFX: 12 CC0 Freesound recordings, 41 labelled cues (`audio/sfx_cues.log`): mouth pops for every title word and
  pill, card flips for the thermometer and timer, a deep whoosh for the swap and the plane, thunder for the supernova,
  clock ticks for the timer, wine-glass dings, a cymbal swell, birds, boil and fire beds, rumble, crickets.
- Mix (`audio/mix.py`, MUSIC_LUFS -23.0 after the first mix put music only 5.0 dB under the voice): sum -14.0 LUFS,
  music 8.3 dB under the voice while speaking, sfx 11.3 dB under, beds 6.5 dB under.

## Render v1: the visual gate failed

`verify_render.py` RESULT PASS (1080x1920, 30 fps, 2196 frames, -14 LUFS, audio vs stems 0.0 ms, no black stretches).
`frame_stats.py`: **mean flat 68.4%, 33 seconds over 70% flat, median motion 0.23** (gate: at most 52%, no second over
65%, at least 1.0). The contact sheet showed the film was correct in content; the skies were empty gradients and the
camera barely moved. Per-second worst: uv 82-84% flat, heat 70-83%, share 69-72%, swap 64-72%.

## Texture pass (v1 to v2): flat 68.4% to about 56% on snapshots

- Every day scene: rays 14/16 to 24, 4 clouds in the middle band (y 900-1250), a tree line on the mid-hill line,
  3-4 birds, meadow 70/90 to 130, motes 24 to 48, frame grass denser, camera push roughly doubled.
- uv: beams 16 to 36, violet clouds, 5 birds, 3 more trees, motes 60, a violet glare sun cropped by the top edge,
  then white hard-edged shafts (`BLUE.shafts`, new in kit-blue.js) and 2 low clouds.
- heat: smoke clouds, sea foam lines rolling across the water, boil bubbles 30 to 60, smoke 32, shimmer 20; white
  wash capped at 0.55 so the bleaching beat does not blow out a whole second.
- myth: rays widened (span 70 to 140), blue clouds, birds, trees.
- supernova: stars 1.2 to 3.5, a shockwave ring rolling out after the flash, flash decay floor 0.25 to 0.12.
- share: 48 twinkling dusk stars, a crescent moon, 3 dusk clouds, fireflies (motes 60, rmax 6).
- One bug found by the snapshots: `BLUE.shafts` used `D2R`, which is defined in kit-sun.js but not in kit-blue.js,
  so temp/swap/uv/heat rendered as bare gradients (100% flat) and myth as a lone gold sun. Fixed by defining
  `D2R` in kit-blue.js; verified with `node --check` and re-snapshotted.

## Motion pass (v2 to v4): median motion 0.64 to 1.06

v2 cleared flat (mean 48.1%, worst second 61.1%) but median motion was only 0.64. The camera push-in and pan were
roughly doubled again in every scene (uv and myth to +0.20/+0.24 zoom with 60-80 px pan), ray spin raised (0.7-1.0),
cloud drift 30 to 45 px/s, birds 150 to 200 px/s, and blue rays added around the supernova star with a breathing sun.
v3 median motion was 0.99 (36 of 73 seconds at or over 1.0); a final nudge to the uv/myth/supernova/share/temp/swap
cameras pushed v4 to **1.06**. v4: mean flat 48.1%, no second over 65% (worst 61.1%), median motion 1.06. Contact sheet
and cut frames checked: temp to swap continuity holds, myth to supernova cut is clean, end card frames verified.

## Render v5 (current): the last-word fix

Whisper ended the last word "minute" at 70.70 s; waveform energy above -40 dB runs to 70.85 s, so the end-card hold
was 0.18 s short of the 0.5 s pattern. Added `(10, "minute", 1): (6.01, 6.37)` to `align.py` FIX, re-ran align and
build; timing.json now ends the word at 70.88 s. v5 is otherwise the same picture as v4: verify RESULT PASS, mean
flat 48.1%, worst second 61.1%, median motion 1.06.

## Final with end card

`finish.py` on v5: total 74.38 s (film 73.2 s + end card), last word ends 70.88, hold 70.88, crossfade 71.38-72.88,
"Like and subscribe" at 73.08. Assembly -13.87 LUFS, peak -1.40 dBFS; `correct_master` -0.13 dB gave -14.03 LUFS but
true peak -1.47 dBFS (its 0.79 limiter overshoots on true peak), so the same assembly was re-mastered with
`alimiter limit=0.75`, volume -0.13 dB: **-14.1 LUFS, true peak -2.1 dBFS**. End-card frame at 73.2 s verified: eye
logo, "Wondenza", "Like & Subscribe". Stems exported to `~/workspace/deliverables/blue-sun/stems/` (voice -14.3 LUFS,
sfx -23.0, music -25.4; stems sum to the MP4 soundtrack to -23.7 dB, MP4 audio 10 ms late from the end-card encodes).

## Open checks

- I can't listen to audio; the sound needs a listen on headphones and a phone speaker.
- Minor framing notes, no re-render: at the very end of temp the thermometer is half-cropped at the right edge by
  the camera push-in (fully visible through most of the scene); at the very end of myth the hero sits tight against
  the right edge for the same reason.
