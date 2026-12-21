set -eu
node power/studio.mjs
for i in pull pulse arc drive pass follow finish settle cell reach near reset;do cat power/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=430:-2,tile=3x4' -frames:v 1 proof/stages.jpg
