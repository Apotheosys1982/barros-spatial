set -eu
node run.mjs --film
node audio.mjs
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of json WHITEOUT.mp4 > proof/film.json
cat proof/film.json
