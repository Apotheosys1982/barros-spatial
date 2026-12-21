set -eu
node src/films.mjs
ffmpeg -hide_banner -loglevel error -y -i proof/Carve-female.mp4 -i proof/Carve-male.mp4 -filter_complex '[0:v][1:v]vstack=inputs=2[v]' -map '[v]' -map 0:a -c:v libx264 -threads 3 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a copy -movflags +faststart proof/Finish-Comparison.mp4
ffmpeg -v error -xerror -i proof/Finish-Comparison.mp4 -f null -
for f in proof/*.mp4;do ffprobe -v error -show_entries stream=codec_name,width,height,duration -of json "$f" > "${f%.mp4}-streams.json";done
