# Research and script

## Research

- Use solid sources: NASA or ESA pages, peer-reviewed papers (arXiv is fine for physics), university and government
  health pages (NIH StatPearls, NHS), Esri or USGS for maps. Find two independent sources for any surprising number.
- List the claims with their sources before writing lines. Keep a "not claimed" list of things you leave out on
  purpose (the mosquito film left out blood type).
- Hedge in the line itself when the science hedges: "almost no spin", "many plants", "might be one", "likely". Put a
  question mark on an unconfirmed label (TIDALLY LOCKED?).
- On-screen text never just repeats the voice and never credits the wrong person.

## Treatment (the top of `SCRIPT.md`)

- Three candidate structures, then the one you chose and why.
- A logline and an arc: setup, a turn ("But..."), an ending. One subject, one goal, one turn.
- The ending restages or inverts the opening image. It is never a spoken recap.
- The colour rule in one sentence ("the Sun's warm light is the accent; the night side is indigo").
- The music mood in one line. It drives the Openverse search.

## Writing the lines

- One line is one idea and usually one scene. Short sentences: every sentence start is a free sync point.
- **Line 1 is the hook.** Where the script allows, it is also the title: the question itself ("What if the Sun never
  set?", "Could we live inside a hollowed-out asteroid?"). The title is on screen from frame 0 and lights word by
  word as it is spoken, so line 1's captions are skipped (`"caption_skip_lines": [1]`). Hold the opening shot to the
  first natural beat (about 3 s) instead of cutting after 1 s.
- Talk to "you". Give the character feelings and reactions. Put one joke or surprise in each beat.
- Debunk a famous myth or movie mistake where one exists (the asteroid film: "forget the movies: real asteroids are
  about a million kilometres apart").
- Give every line a picture verb. If you can't draw the verb, rewrite the line.
- The last line is the share line, tied to the topic: "Send this to the friend who never wants the day to end." If
  the user asks for a plug for a long video, match the wording to the upload date ("out now" only once it is live).
- British spelling (metres, colour, towards). Avoid characters Nunito lacks: write "~" instead of "≈", and use Latin
  letters instead of Greek ones.
- Length: with the channel voice and the usual pauses, a film runs about 2.5-2.7 words per second, so 150 words make
  about 60 s and 200 words about 75 s. The end card adds 1-1.7 s. Cut lines rather than speeding anything up.
- Pauses (`pause`, seconds after a line, default 0.45): about 0.45 inside a thought, 0.8-0.9 after a punchline, at a
  topic change and before a reveal.

## `SCRIPT.md` layout

```markdown
# <Title> (script and accuracy notes)
## Treatment
## Lines and shots
| Scene | Line | Words | What the picture shows |
|---|---|---|---|
| hook | 1 | "What if the Sun never set?" | The title lights word by word over a sunset; our character watches from a hill. The Sun stops dead on "never" and bobs back up; their brows go up on "set". |
## Accuracy notes (with sources)
```

For each shot, say what moves on which word, and name each label (pill) with its trigger word.

## `film.json`

```json
{
  "title": "What If the Sun Never Set?",
  "width": 1080, "height": 1920, "fps": 30,
  "film": "auto", "open": 0.3, "tail": 2.2,
  "voice": "fish", "lang": "en-gb",
  "fish_model": "1d866ca2766944489ae05da868809c15", "fish_engine": "s2.1-pro-free",
  "speed": 0.85, "max_speed": 0.85,
  "captions": true, "caption_skip_lines": [1],
  "sources": { "<claim>": "<citation with URL>" },
  "lines": [
    { "text": "What if the Sun never set?" },
    { "text": "Half the world would get endless day, and the other half, endless night.", "pause": 0.8 }
  ],
  "scenes": [ { "id": "hook", "lines": [1], "mood": "dusk" }, { "id": "turn", "lines": [2], "mood": "space" } ]
}
```

- `film: "auto"` makes the film open + speech + pauses + tail long. A number fixes the length, but clips are never
  stretched to fit it.
- `open` is when line 1 starts; `tail` is the film time after the last word. Keep `tail` at 2.1 s or more, because
  the end-card crossfade needs 2 s of film after the last word.
- `lines[].say` (optional) is the spoken form, when it must differ from the caption text.
- `scenes[].id` must match `compositions/<id>.html`. Each scene after the first starts halfway through the pause
  before its first line. `mood` is a note for you; no code reads it.
- `title_hold_s` (optional, default 0) delays the end card for an end title.

## Showing the script

Send the numbered lines, the word count and the estimated length, one sentence per scene on what the picture shows,
the music mood, and the sources. Ask for approval and wait. Apply requested changes literally.
