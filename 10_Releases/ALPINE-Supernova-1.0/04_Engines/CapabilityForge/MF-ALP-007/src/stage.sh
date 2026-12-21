#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -loglevel error -y -i proof/ALPINE-Cinema.mp4 -vf scale=960:540 -vcodec libx264 -threads 2 -preset fast -crf 21 -maxrate 1770k -bufsize 2400k -acodec aac -b:a 128k -movflags +faststart proof/ALPINE-Cinema-Phone.mp4
for f in proof/ALPINE-Cinema*.mp4; do
 ffmpeg -loglevel error -xerror -i "$f" -f null -
 ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames:format=size -of json "$f" > "${f%.mp4}.json"
done
for f in lab/ALPINE.html proof/ALPINE-Cinema*.mp4;do
 name=$(basename "$f")
 if [[ "$name" == ALPINE.html ]]; then name=ALPINE-Cinema.html; fi
 if [[ ! -e "$HOME/Desktop/$name" ]]; then cp -n "$f" "$HOME/Desktop/$name";fi
 cmp "$f" "$HOME/Desktop/$name"
done
