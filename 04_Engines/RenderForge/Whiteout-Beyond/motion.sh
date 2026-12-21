set -eu
node motion.mjs
node audio.mjs --dry --motion
ffmpeg -loglevel error -y -framerate 60 -i .tmp/flow-%03d.jpg -f s16le -ar 44100 -ac 1 -i .tmp/motion.raw -frames:v 300 -c:v libx264 -crf 16 -threads 2 -pix_fmt yuv420p -c:a aac -movflags +faststart Motion.mp4
ffmpeg -loglevel error -y -framerate 20 -i .tmp/flow-%03d.jpg -frames:v 300 -c:v libx264 -crf 16 -threads 2 -pix_fmt yuv420p -movflags +faststart Slow.mp4
