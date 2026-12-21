#!/bin/sh
set -eu
node check.js
node export.js
shasum -a 256 -c proof/input.sha
node verify.js
node walk.js
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration,nb_frames -of json Walk.mp4 >proof/video.json
ffmpeg -loglevel error -y -i Walk.mp4 -vf 'fps=1/2,scale=270:-1,tile=4x5' proof/film.jpg
