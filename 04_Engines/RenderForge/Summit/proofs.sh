#!/bin/sh
set -eu
for f in Aether Walk;do
 ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,nb_read_frames,duration "$f.mp4" > "evidence/$f.txt"
 ffmpeg -loglevel error -y -i "$f.mp4" -vf 'fps=1/2,scale=320:-1,tile=4x4' -frames:v 1 "evidence/$f.jpg"
done
ffmpeg -loglevel error -y -pattern_type glob -i 'evidence/objects/*.jpg' -vf 'scale=360:288,tile=4x5' -frames:v 1 evidence/catalog.jpg
for f in front scope summit suite;do
 ffmpeg -loglevel error -y -i "evidence/old-$f.jpg" -i "evidence/$f.jpg" -filter_complex 'vstack=inputs=2' -frames:v 1 "evidence/compare-$f.jpg"
done
