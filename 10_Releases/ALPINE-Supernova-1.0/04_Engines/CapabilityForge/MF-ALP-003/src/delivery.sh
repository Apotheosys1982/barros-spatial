#!/bin/bash
set -eo pipefail
out="$HOME/Desktop"
# Keep the full-size Chrome capture. A second H.264 copy is easier to share.
ffmpeg -v error -y -i lab/proof/Movement.mp4 -c:v libx264 -preset fast -crf 22 -threads 3 -pix_fmt yuv420p -c:a copy -movflags +faststart proof/Timberline.mp4
ffmpeg -v error -y -ss 1.2 -t 3.0 -i lab/proof/Movement.mp4 -vf 'setpts=3*PTS,fps=30' -an -c:v libx264 -threads 3 -crf 19 -pix_fmt yuv420p -movflags +faststart proof/Jump.mp4
for v in Timberline Jump; do
 ffmpeg -nostdin -xerror -v error -i "proof/$v.mp4" -f null -
 ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of json "proof/$v.mp4" >"proof/$v.json"
done
for item in lab/ALPINE.html proof/Timberline.mp4 proof/Jump.mp4;do
 dest="$out/ALPINE — Timberline.${item##*.}"
 if [[ $item = proof/Jump.mp4 ]];then dest="$out/ALPINE — Jump Slow Motion.mp4";fi
 cp -n "$item" "$dest";cmp "$item" "$dest"
done
