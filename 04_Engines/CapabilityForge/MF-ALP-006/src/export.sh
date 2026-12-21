#!/bin/bash
set -eu
ffmpeg -v error -y -i lab/proof/Movement.mp4 -vf 'fps=30,scale=960:540:flags=lanczos' -c:v libx264 -threads 3 -preset fast -crf 22 -maxrate 1800k -bufsize 2700k -pix_fmt yuv420p -profile:v main -level 3.1 -c:a aac -b:a 96k -movflags +faststart proof/Switchback.mp4
ffmpeg -xerror -v error -i proof/Switchback.mp4 -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of json proof/Switchback.mp4 >proof/Switchback.json
