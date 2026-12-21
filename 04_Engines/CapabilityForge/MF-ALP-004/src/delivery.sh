#!/bin/bash
set -eu
ffmpeg -v error -y -i lab/proof/Movement.mp4 -vf 'fps=30,scale=960:540:flags=lanczos' -c:v libx264 -threads 3 -preset fast -crf 23 -maxrate 1550k -bufsize 2300k -pix_fmt yuv420p -profile:v main -level 3.1 -c:a aac -b:a 96k -movflags +faststart proof/Kestrel.mp4
# Edit points are specific to this recorded run.
ffmpeg -v error -y -i lab/proof/Movement.mp4 -filter_complex "[0:v]trim=start=5.72:end=8.92,setpts=2.5*(PTS-STARTPTS)[a];[0:v]trim=start=21.6:end=25.10,setpts=2.5*(PTS-STARTPTS)[b];[a][b]concat=n=2:v=1:a=0,fps=24,crop=720:472:280:170[v]" -map '[v]' -an -c:v libx264 -threads 3 -preset fast -crf 20 -maxrate 2600k -bufsize 4200k -pix_fmt yuv420p -profile:v main -level 3.1 -movflags +faststart proof/Air.mp4
for f in proof/{Air,Kestrel}.mp4;do
 ffmpeg -xerror -v error -i "$f" -f null -
 ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of json "$f" > "$f.json"
done
