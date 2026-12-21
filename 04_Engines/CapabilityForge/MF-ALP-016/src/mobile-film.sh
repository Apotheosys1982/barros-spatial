set -eu
ffmpeg -v error -y -i proof/ALPINE-Expert.mp4 -c:v h264_videotoolbox -b:v 5200k -pix_fmt yuv420p -c:a copy -movflags faststart local/share.mp4
ffmpeg -v error -xerror -i local/share.mp4 -vf 'fps=1/3,scale=238:134,tile=4x6' -frames:v 1 -q:v 3 -y /tmp/alpine14/reel.jpg
cmp proof/ALPINE-Expert.mp4 ~/Downloads/ALPINE-Expert.mp4 && cp local/share.mp4 ~/Downloads/ALPINE-Expert.mp4
