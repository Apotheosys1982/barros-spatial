#!/bin/sh
set -eu
node compile.js
node inspect.js >evidence/screen.log 2>&1
node station-test.js >evidence/station.log 2>&1
node audit.js >evidence/run.log 2>&1
node reference.js >evidence/reference-render.log 2>&1
node compare.js
sh verify.sh >evidence/verify.log 2>&1
cp evidence/route.json evidence/tour-current.json
node meter.js >evidence/meter.log
node reflect-test.js >evidence/reflect.log 2>&1
node verify-review.js >evidence/review.log 2>&1
node check-seat.js >evidence/move.log 2>&1
node film.js --walk >evidence/walk.log 2>&1
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration Walk.mp4 >evidence/walk.txt
ffmpeg -loglevel error -y -i Walk.mp4 -vf 'fps=1/2,scale=192:-1,tile=4x4' -frames:v 1 evidence/route.jpg
sysctl vm.swapusage >>evidence/load.log
shasum -a 256 Aether.html
