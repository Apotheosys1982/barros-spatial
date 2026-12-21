#!/bin/sh
set -eu
mkdir -p evidence/move
shasum -a 256 -c evidence/input.sha
node inspect.js
node check-seat.js >evidence/move.log 2>&1
ffmpeg -v error -y -framerate 30 -i evidence/move/%03d.jpg -pix_fmt yuv420p -c:v libx264 -crf 15 -movflags +faststart Passage.mp4
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration Passage.mp4 >evidence/pass.txt
node audit.js >evidence/run.log 2>&1
node reference.js >evidence/reference-render.log 2>&1
node compare.js
sh verify.sh >evidence/verify.log 2>&1
node meter.js >evidence/meter.log
node film.js --walk >evidence/walk.log 2>&1
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration Walk.mp4 >evidence/walk.txt
ffmpeg -loglevel error -y -i Walk.mp4 -vf 'fps=1/2,scale=192:-1,tile=4x4' -frames:v 1 evidence/route.jpg
sysctl vm.swapusage >> evidence/load.log
