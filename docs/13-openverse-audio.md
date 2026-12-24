# 13 · Audio rule: Openverse only (every Wondenza film, from 2026-12-15)

This rule replaces the synthesised sound and score described in `docs/05-audio.md` for every Wondenza film. The cue
sheet method, word-timed cues and the mix checks in that doc still apply; the sound sources do not.

All music and all sound effects come from the **Openverse Audio API**: `https://api.openverse.org/v1/audio/?q=YOUR_SEARCH`
(no key needed; about 100 requests a minute and 1,000 a day). Search with words that match the film's mood, for example
`?q=soft+piano` for a calm bed, `?q=rain` for rain, `?q=tense+drone` for a dark scene. Add `&license=cc0,by` to every
search.

## Rules

- **Never use Claude's default audio.** No synthesised score, no code-generated pops, whooshes, chimes, booms, sweeps
  or drones: no oscillators and no generated noise anywhere in `music.py` or `sfx_cues.py`. Every sound is a cut from
  an Openverse recording. Processing a recording is fine (trim, fade, gain, EQ, reverb, resampling 0.6-1.6x,
  reversing, layering, panning).
- **Match the music to the film.** A dark film gets dark music, a fun film gets light music, a wistful film gets
  wistful music. No generic uplifting cinematic or corporate bed on everything. Pick by the track's tags,
  description and measurements (instrumental only: check the tags and run speech detection over the whole track),
  and say in the README why it fits.
- **Real recorded sound effects.** Field recordings and Foley from Openverse (mostly Freesound). Even UI-type sounds
  are real: mouth or cork pops, real card flips, a rope or stick swish, glass tings, a real bass drum. Reject anything
  tagged or described as synthesised, generated or made from oscillators.
- **Licences: CC0 or CC BY only** (any version). Never NC, ND, SA, a public-domain mark or anything else. Check each
  item on its Openverse record (`license`, `license_url`) and on the source page itself (Freesound's licence link,
  Wikimedia Commons' metadata). If the source page shows a newer CC BY version than Openverse, credit the page's
  version.
- **Credit.** Put the track name, creator, source link and licence in the video description for every CC BY item
  (CC0 items too, as a courtesy). Deliver it as `description.txt` next to the final video, under YouTube's
  5,000-character limit.
- **Levels.** Music bed about **8.4 dB under the voice** while the narration speaks (RMS; accept 8.1-8.7). Sound
  effects 11-13 dB under the voice. Voice at least 6 dB over sfx + music in every scene. Final loudness **-14 LUFS**
  integrated, sample peak -1.8 dBFS.
- **Report the exact tracks.** In the reply that delivers a film, name every music track (title, creator, licence,
  link, Openverse id) so it can be checked against the last film, and add it to the ledger below. Don't reuse a
  music track that is already in the ledger unless the user asks for it.
- The channel's locked end-card assets (the "Like and subscribe" clip and the card bed in `tools/wondenza-audio/assets/`)
  are the user's own and stay as they are.

## Tools (in `projects/sun-never-set-short/`, branch `sun-never-set-short`)

- `tools/openverse.py search "<words>" [--music|--sfx] [--min S] [--max S] [--source freesound] [--pages N] [--cc0]`
  lists results that pass the licence filter.
- `tools/openverse.py info <id> ...` prints the record and checks the licence on the record and on the source page.
- `tools/openverse.py fetch` downloads every pick in `tools/openverse_picks.json` into `audio/rec/`, refuses any that
  fail a licence check, and writes `audio/rec/CREDITS.md` and `CREDITS-DESCRIPTION.txt` (the description's credit
  block).
- `tools/measure_audio.py` measures candidates: LUFS, loudness range, loudness over time, onsets, speech detection, and
  words in the tags that break the rules.
- `audio/analyse_rec.py --segments` writes the measured cut points (`audio/rec/SEGMENTS.md`).

## Music ledger (newest first)

| film | track | creator | licence | link | Openverse id |
|---|---|---|---|---|---|
| Rudolph's Nose Really Does Glow (rudolph-nose-short) | Prélude (cold bed, thermal + twist stretches) | Ehma | CC BY 3.0 | https://www.jamendo.com/track/1687390 | 94fd1ed1-b1a8-4f0d-b170-5fed84038d07 |
| Rudolph's Nose Really Does Glow (rudolph-nose-short) | Plathe (Beatless Ambient Mix) (main bed) | POA | CC BY 3.0 | https://www.jamendo.com/track/596719 | 2aaad52a-b164-4331-8f5c-c98ec62e131a |
| What If You Could See Like a Bee? (bee-vision-short) | Lemon Scented (Lemony Fresh Ambient Mix) (main bed) | POA | CC BY 3.0 | https://www.jamendo.com/track/596714 | 8f67cbe0-572d-43ff-9b3a-cdd82d98cf16 |
| What If You Could See Like a Bee? (bee-vision-short) | Z Asmut- flashbacks (dark bed, shrimp myth beat) | Z Asmut | CC BY 3.0 | https://www.jamendo.com/track/1192228 | e97cf314-dd46-4ac3-a33b-1940484ee329 |
| What If the Sun Never Set? (sun-never-set-short) | Endless Twilight (main bed) | Free Sound Lab | CC BY 3.0 | https://www.jamendo.com/track/1927505 | 06128af5-9689-4990-a236-e609d2a7788e |
| What If the Sun Never Set? (sun-never-set-short) | Tension Drones (13 s, the harsh middle) | Vospi | CC0 1.0 | https://freesound.org/people/Vospi/sounds/368146 | 05cac72c-78c6-4f8d-88c3-bdb86ddc4124 |
| earlier films | synthesised scores made in code (no longer allowed) | | | | |

## SFX picks, Rudolph rework (2026-12-25, newest first)

Sourced once the Openverse API cleared briefly on 2026-12-25 about 01:00 IST, after returning HTTP 429 on
every attempt from about 23:39 IST 2026-12-24. Full credits in the film's `audio/SOUND-CREDITS.md`.

| recording | creator | licence | link | Openverse id | used for |
|---|---|---|---|---|---|
| "Human Male Running on Treadmill" | danehager | CC BY 3.0 | https://freesound.org/people/danehager/sounds/235697 | 8a41f61c-f422-4248-8bfe-bd4bfc4f8d6f | Treadmill belt + jogging rhythm |
| "snowing in Dresden-Heide" | krnd | CC0 1.0 | https://freesound.org/people/krnd/sounds/90898 | 28731160-28d2-49b8-bcd8-8c55d6a2cf10 | Snowy night wind bed, hook + landing |
| "Nikon D5100 DSLR Focus beep and shutter release.wav" | louis0118 | CC0 1.0 | https://freesound.org/people/louis0118/sounds/467880 | d419be3f-5dff-4579-8a6a-b6a26762de5b | Thermal camera focus beep on NOSE |
| "breathe out (8).wav" | FreqMan | CC BY 4.0 | https://freesound.org/people/FreqMan/sounds/42927 | 642654aa-50a5-433b-bf9c-b6b198520e28 | Human breathe-out on "breath" |
