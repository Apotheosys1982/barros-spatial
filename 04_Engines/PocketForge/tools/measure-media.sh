#!/bin/sh
set -eu
for name in Journey Workshop;do
 ffprobe -v error -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,duration,nb_frames:format=size,duration -of json "evidence/$name.mp4" > "evidence/$name-media.json"
done
ffmpeg -v info -i evidence/Journey.mp4 -map 0:a:0 -af volumedetect -f null - 2>&1 |grep -E 'mean_volume|max_volume' >evidence/audio.txt
