# TEMPLATE — self-review

Fill in per film. Two passes, then the Video Council (5/5), then the user's eye.

## Pass 1: snapshots of each scene before rendering

Sheets in `review/` (`<scene>-v1.jpg` is the first look, `-v2` the fixed one).
`./dev.sh 1.0,2.5,4.0 <name>` tiles snapshots of those film times into `review/<name>.jpg`.

| Scene | Problem | Fix |
|---|---|---|
| hook | (example) The tag sat on the caption line | Moved up, inside the safe area |

Checker (`npx hyperframes@0.9.56 check`): expect 0 errors, 0 warnings. Record every finding
and fix here, including safe-area findings (Shorts, Reels and TikTok have different safe areas).

## Pass 2: frames taken from the rendered MP4

| Check | Before | Fix | After |
|---|---|---|---|
| frame_stats: seconds over 70% flat | | | |
| Seek order: 10 frames from the MP4 against fresh seeks | | | |
| Cut frames | | | Clean |

Measurements: `review/verify-<version>.txt`, `review/frame-stats-<version>.txt`.
