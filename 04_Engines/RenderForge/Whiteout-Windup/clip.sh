set -eu
node cycle.mjs >proof/cycle.log
node audio.mjs --dry --clip
ffmpeg -loglevel error -y -framerate 30 -i .tmp/clip-%03d.jpg -f s16le -ar 44100 -ac 1 -i .tmp/clip.raw -frames:v 109 -c:v libx264 -crf 17 -threads 2 -pix_fmt yuv420p -c:a aac -movflags +faststart proof/Kinetic-cycle.mp4
