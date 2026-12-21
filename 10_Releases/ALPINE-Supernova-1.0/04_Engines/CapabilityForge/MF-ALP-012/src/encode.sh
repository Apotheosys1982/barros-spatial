set -e
ffmpeg -loglevel error -y -i local/master.mp4 -frames:v 1 -q:v 2 web/summit.jpg
ffmpeg -loglevel error -y -i local/master.mp4 -an -vf scale=1280:720 -c:v libx264 -threads 4 -preset medium -pix_fmt yuv420p -crf 24 -maxrate 2700k -bufsize 3500k -movflags +faststart web/descent.mp4
