set -eu
node src/film.mjs Run
ffmpeg -loglevel error -y -i local/Run.mp4 -f s16le -ar 48000 -ac 1 -i local/score.pcm -c:v copy -c:a aac -b:a 128k -movflags +faststart proof/PoseAtlas.mp4
ffmpeg -loglevel error -y -i proof/PoseAtlas.mp4 -vf scale=800:600 -c:v libx264 -threads 3 -crf 22 -preset fast -c:a copy -movflags +faststart proof/PoseAtlas-Phone.mp4
