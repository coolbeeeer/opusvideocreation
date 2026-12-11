#!/usr/bin/env bash
# Seek-safety check: snapshot film times in a shuffled order (each snapshot seeks straight to its time) and compare
# each with the same frame of the rendered MP4. A scene that depends on playing through earlier frames would differ.
#   review/seek_check.sh renders/dizzy-clean.mp4 > review/seek-check.txt
set -euo pipefail
cd "$(dirname "$0")/.."
MP4="${1:-renders/dizzy-clean.mp4}"
FPS=60
TIMES="66.1,12.3,47.9,3.3,58.0,30.2,71.7,20.5,40.6,54.4,36.8,9.4,76.9"
FF="${HYPERFRAMES_FFMPEG_PATH:-ffmpeg}"
./dev.sh "$TIMES" seek-check > /dev/null
min=999
for png in .snaps/seek-check/frame-*-at-*.png; do
  t=$(basename "$png" | sed -E 's/.*-at-([0-9.]+)s\.png/\1/')
  n=$(python3 -c "print(round($t * $FPS))")
  ss=$(python3 -c "print(($n - 0.5) / $FPS)")
  "$FF" -v error -y -ss "$ss" -i "$MP4" -frames:v 1 /tmp/seek-mp4.png
  p=$("$FF" -hide_banner -i "$png" -i /tmp/seek-mp4.png -lavfi "[0:v]format=rgb24[a];[1:v]format=rgb24[b];[a][b]psnr" -f null - 2>&1 | sed -nE 's/.*average:([0-9.]+|inf).*/\1/p')
  printf "seek %5.1f s (snapshot order shuffled) vs MP4 frame %d: PSNR %5s dB\n" "$t" "$n" "$p"
  min=$(python3 -c "p='$p'; print(min($min, 99 if p=='inf' else float(p)))")
done
verdict=$(python3 -c "print('SEEK-SAFE' if $min >= 30 else 'CHECK')")
echo "min PSNR $min dB -> $verdict"
