set -eu
node src/air-movie.mjs
ffmpeg -v error -y -i local/Big-Air.mp4 -f s16le -ar 48000 -ac 1 -i local/run.raw -c:v copy -c:a aac -b:a 160k -movflags +faststart proof/ALPINE-Big-Air.mp4
ffmpeg -v error -xerror -i proof/ALPINE-Big-Air.mp4 -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of json proof/ALPINE-Big-Air.mp4 > proof/movie.json
cp -cn proof/ALPINE-Big-Air.mp4 ~/Downloads/ALPINE-Big-Air.mp4
