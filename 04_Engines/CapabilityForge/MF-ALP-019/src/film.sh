set -eu
node src/movie.mjs
ffmpeg -v error -y -i local/Expert.mp4 -f s16le -ar 48000 -ac 1 -i local/run.raw -c:v copy -c:a aac -b:a 160k -movflags +faststart proof/ALPINE-Expert.mp4
ffmpeg -v error -xerror -i proof/ALPINE-Expert.mp4 -f null -
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of json proof/ALPINE-Expert.mp4 > proof/movie.json
cp -cn proof/ALPINE-Expert.mp4 ~/Downloads/ALPINE-Expert.mp4
