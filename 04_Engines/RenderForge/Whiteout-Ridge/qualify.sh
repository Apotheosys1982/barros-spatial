set -eu
mkdir -p proof/phone
sh pressure.sh >> proof/pressure.log
node shots.mjs > proof/newshots.log
node run.mjs --challenge > proof/challenge.log
/usr/bin/time -l node run.mjs --film > proof/movie.log 2>&1
node audio.mjs
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of json WHITEOUT.mp4 > proof/film.json
sh pressure.sh >> proof/pressure.log
/usr/bin/time -l node perf.mjs frames 20 > proof/final-perf.log 2>&1
sh pressure.sh >> proof/pressure.log
