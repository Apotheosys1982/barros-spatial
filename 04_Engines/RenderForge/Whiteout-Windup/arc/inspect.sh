set -eu
node arc/studio.mjs
for i in rest carry load back rise peak pass empty leave turn roll drop low end normal;do cat arc/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=400:-2,tile=3x5' -q:v 2 -frames:v 1 proof/study.jpg
