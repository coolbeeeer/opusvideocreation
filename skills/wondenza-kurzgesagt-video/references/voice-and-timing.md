# Voice and word times

The narration is the clock. Every picture event, label and sound is keyed to a measured word time, so a re-recorded
line re-times the whole film when the scripts run again.

## The voice (never change it without asking)

- `film.json`: `"fish_model": "1d866ca2766944489ae05da868809c15"`, `"fish_engine": "s2.1-pro-free"`, `"speed": 0.85`,
  `"max_speed": 0.85`.
- `fish_clips.py` posts each line to `https://api.fish.audio/v1/tts` with `reference_id` = `fish_model`, the `model`
  header = `fish_engine`, latency `balanced`, format `wav`, language `en` and `prosody.speed` = `speed`. It reads
  `FISH_AUDIO_API_KEY` from the environment and retries on 429 and 5xx errors.
- Not `ef9c79b62ef34530bf452c0e50e3c260` on `s3-pro-free`: that is the Flat 6 horror series voice only. The rogue
  planet film was re-recorded after it used that voice by mistake.

## Steps

```bash
python fish_clips.py          # records every line that has no clip yet -> clips/01.wav, 02.wav, ...
python fish_clips.py 5 7      # records lines 5 and 7 again
python vo.py --clips clips    # trims silence, lays the lines out with their pauses -> assets/vo_raw.wav, vo_timing.json
python align.py               # faster-whisper on each line -> assets/vo_words.json; prints matched and fixed counts
python build.py               # assets/timing.js and timing.json, captions.srt, index.html, scene durations
```

- `vo.py` prints the film length. Check it against the length rule now, and cut lines before building scenes if the
  film is too long.
- Never time-stretch or speed up a clip. The picture follows the voice, never the other way round.
- Delete old clips before recording a new script: `fish_clips.py` skips lines that already have a clip.

## When the voice or the word times are wrong

- **A mispronounced word:** add `"say"` to that line with a spelling the voice reads correctly. Captions keep `text`.
- **Whisper mishears a word:** use a written form it hears correctly (the cringe film wrote "rem" instead of
  "R.E.M.").
- **Wrong intonation** (a rising "lucky?" that should fall): record several takes of the line and keep the read whose
  pitch contour and Whisper punctuation match the meaning.
- **A word after a pause is squeezed into about 20 ms**, so its caption and cues come late. Check `vo_words.json` for
  very short words and for the first word after each pause. Read the real start and end off the waveform's energy
  and add them to the `FIX` table in `align.py` as `(line, word): (start, end)`, in seconds from the start of that
  line. Then run `align.py` and `build.py` again.
- **The wrong occurrence:** `at("but")` finds the first "but" at or after the scene start; use `at("but", 2)` for the
  next one. `K.t` throws if a word isn't in the narration, which catches script and scene mismatches early.
- Lead visual cues 0.05-0.15 s before their word. Slightly early reads as anticipation; late reads as lag.

## After any voice change

Run `align.py` and `build.py`, then the sound (`audio/sfx_cues.py`, `music.py`, `mix.py`) and `build.py` again.
Snapshot every scene again, because a different reading moves everything.
