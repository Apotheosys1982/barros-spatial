set -e
node src/movie.mjs run
ffmpeg -v error -y -i local/run.mp4 -f s16le -ar 48000 -ac 1 -i local/run.raw -c:v copy -c:a aac -b:a 160k -movflags +faststart proof/ALPINE-Versus.mp4
node src/movie.mjs female
node src/movie.mjs male
ffmpeg -v error -y -i local/female.mp4 -i local/male.mp4 -filter_complex hstack=inputs=2 -c:v libx264 -threads 3 -preset veryfast -crf 17 -pix_fmt yuv420p -movflags +faststart proof/ALPINE-Flips.mp4
