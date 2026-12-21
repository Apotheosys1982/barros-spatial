set -eu
for i in 080 082 085 087 089 090 091 092 094 096 100 104; do cat .tmp/flow-$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'crop=540:460:350:80,scale=350:-2,tile=3x4' -q:v 2 -frames:v 1 proof/glove-review.jpg
for i in 082 090 098;do cat .tmp/flow-$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'crop=460:400:348:140,scale=390:-2,tile=3x1:padding=3:color=0x091221' -q:v 2 -frames:v 1 proof/palm-strip.jpg
for i in 048 082 098 179 190 202;do cat .tmp/flow-$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=576:270,tile=2x3:padding=3:color=0x091221' -q:v 2 -frames:v 1 proof/overview.jpg
for i in 187 190 194 202;do cat .tmp/flow-$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=550:-2,tile=2x2:padding=3:color=0x091221' -q:v 2 -frames:v 1 proof/throw-strip.jpg
