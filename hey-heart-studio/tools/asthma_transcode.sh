#!/bin/bash
# Transcode the asthma video's generated clips into the app's formats: 1280x720 24 fps h264 (.mp4) and VP9 (.webm), no audio,
# plus a poster (.jpg) at 0.1 s. Usage: tools/asthma_transcode.sh <folder of source clips> <output folder, e.g. scenes>
# The source clips are named hello.mp4, home.mp4, ..., spacerA.mp4, spacerB.mp4, againA.mp4, againB.mp4 (1928x1072, about 5 s).
set -e
SRC=${1:?folder of source clips}; O=${2:?output folder}
for n in hello home tubes flare signs reliever spacerA spacerB puff againA againB help helpers play bye triggers plan checkup; do
  src=$SRC/$n.mp4; dst=a-$(echo $n | tr 'A-Z' 'a-z')
  T=""; [ $n = spacerA ] && T="-t 3.9"      # the puffer tips over after about 4 s
  ffmpeg -v error -y -i "$src" $T -an -vf "scale=1290:720,crop=1280:720,fps=24" -c:v libx264 -crf 23 -preset slow -pix_fmt yuv420p -movflags +faststart "$O/$dst.mp4"
  ffmpeg -v error -y -i "$O/$dst.mp4" -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 4 -an "$O/$dst.webm"
  ffmpeg -v error -y -ss 0.1 -i "$O/$dst.mp4" -frames:v 1 -q:v 3 "$O/$dst.jpg"
  echo "$dst $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$O/$dst.mp4")"
done
