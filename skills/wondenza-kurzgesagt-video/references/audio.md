# Sound: Openverse only

The full rule is `docs/13-openverse-audio.md`. Earlier films synthesised their sound in code; that is no longer
allowed, so don't copy the sound from any film older than the Sun film's v3.

## The rules

- Every music track and every sound effect comes from the Openverse Audio API:
  `https://api.openverse.org/v1/audio/?q=<words>&license=cc0,by` (no key; about 100 requests a minute and 1,000 a
  day).
- Never Claude's default audio: no synthesised score, no generated pops, whooshes, chimes, booms, sweeps or drones, no
  oscillators or generated noise anywhere in `music.py` or `sfx_cues.py`.
- Licences: CC0 or CC BY (any version). Never NC, ND, SA, a public-domain mark or anything else. Check the Openverse
  record and the source page.
- Allowed processing: trim, fade, gain, EQ, reverb, resampling (0.6-1.6x), reversing, layering, panning.
- The channel's end-card assets (the "Like and subscribe" clip and the card bed) are the user's own and stay.

## Choosing the music

- Take the mood from the treatment. A dark film gets dark music, a fun film light music, a wistful film wistful
  music. Never a generic uplifting cinematic or corporate bed.
- Search with mood words, for example:
  ```bash
  python tools/openverse.py search "wistful ambient" --music --min 120
  python tools/openverse.py search "tense drone" --min 60 --cc0
  ```
  Other searches that suit the channel: "soft piano", "dark ambient", "space ambient", "playful pizzicato", "music
  box lullaby", "warm acoustic guitar".
- Check each candidate: `python tools/openverse.py info <id>` (record and source-page licence), then
  `python tools/measure_audio.py --music --asr <id>` (loudness over time, the steadiest 75 s window, speech
  detection with a Whisper second opinion).
- Reject a track with vocals (check the tags, the description and the speech detection over the whole track), with no
  fade-in at the start you want, that is nearly mono or carries a hum, or whose loudness swings more than the film
  can use.
- Read the music ledger in `docs/13-openverse-audio.md` (the newest copy, see `references/setup.md`) and never reuse a
  track listed there.
- If the story turns dark in the middle, a second, contrasting track can cover that stretch. The Sun film used "Tension
  Drones" by Vospi for its harsh middle, loudness-matched, with equal-power crossfades in and out.

## Choosing the sound effects

- Beds (ambiences) for every place: crickets, birdsong, cicadas, wind, a storm, waves, room tone, distant traffic
  low-passed under space shots. Take a steady window from inside the recording; don't loop.
- Hits are real Foley. The Sun film's set works as a pattern: mouth pops for pills, index-card flips for flipping
  pills, rope swishes for moves, wine-glass tings for title words and sparkles, a concert bass drum for big stops, a
  doorstop spring for bounces, glass taps for phone taps, a prize wheel for spinning down, a door latch for things
  locking, a cymbal swell into reveals.
- Reject anything tagged or described as synthesised, generated or made from oscillators. `measure_audio.py` flags
  such words.

## Fetching and cutting

- List the picks in `tools/openverse_picks.json`:
  `[{"name": "crickets", "id": "<openverse id>", "kind": "sfx", "use": "evening crickets bed (hook)"}, ...]`, with
  `"kind": "music"` for music.
- `python tools/openverse.py fetch` checks each licence three ways (the record's code, its licence URL, the source
  page), refuses any pick that fails, converts the files to `audio/rec/<name>.wav`, and writes `audio/rec/CREDITS.md`
  and `CREDITS-DESCRIPTION.txt`. If the source page shows a newer CC BY version than Openverse, the credit uses the
  page's version.
- `cd audio && python analyse_rec.py --segments` writes the measured cut points (bed windows and hit events) to
  `audio/rec/SEGMENTS.md`. Cut at those points, not at guesses.
- Before delivery, remove the picks you didn't use and run `fetch` again, so the credits list only what the film uses.

## The cue sheet (`audio/sfx_cues.py`)

- Every cue uses the same word-time formula as the picture: `at(scene, word, n)` (and `cues.w(word, n)`,
  `cues.s(scene)`).
- Helpers in the starter: `seg(name, a0, a1, ...)` cuts a recording (fades, `hp`/`lp`, `peak`, `rate`, `rev`);
  `hit(x, t, gain_db, ...)` places it; `bed(name, offset, t0, t1, rms, ...)` lays an ambience window; `pill(...)`,
  `flip(...)`, `whoosh(...)`, `cymbal(...)`, `boom(...)`, `ding(...)` build the hits from the recordings;
  `inspace(x, "space", seed)` adds reverb.
- Every pill and title word gets a sound. A big event gets 2-4 layered sounds. Leave real silence before big moments.
  Pan effects with the picture. Add nothing new after the last word.
- Read `audio/sfx_cues.log` (each cue with its time and label) against the shot list.

## The music edit (`audio/music.py`)

Film time `t` plays the track from a chosen source start plus `t`. Dip the bed on a key word (the Sun film: -6 dB on
"never"), crossfade with equal power between tracks, and fade out over about 1.5 s before the end card. The edits are
logged in `audio/music_cues.log`.

## The mix (`audio/mix.py`)

- Run it as `cd audio && python mix.py > mix.log` and read every line of `mix.log`.
- Targets: a -14.0 LUFS sum with a -1.8 dBFS sample peak; music 8.4 dB under the voice while it speaks (accept
  8.1-8.7); effects 11-13 dB under. The knobs are `MUSIC_LUFS`, `MUSIC_DUCK_DB`, `SFX_LUFS` and `AMB_DUCK_DB`. The Sun
  film used -19.6, 4.0, -23.3 and 4.0.
- Then `python tools/scene_levels.py`: the voice must be at least 6 dB over effects plus music (above 150 Hz, while
  speaking) in every scene. It exits with an error if a scene fails.
- You can't listen. Report the measured numbers and ask the user to check the mix on headphones and a phone speaker.

## Credits and the ledger

- `description.txt`: the music (title, creator, link, licence with its URL), every CC BY effect the same way, and the
  CC0 effects (credited as a courtesy; condense them to creator names if the description nears YouTube's 5,000
  characters), then "All audio via Openverse (openverse.org)."
- `audio/SOUND-CREDITS.md`, copied to `stems/SOUND-CREDITS.md`: every track and recording with what it is used for,
  its source, licence and Openverse id.
- Add the film's music tracks to the ledger in `docs/13-openverse-audio.md` (newest first: film, track, creator,
  licence, link, Openverse id) and commit it with the film.
