set -eu
for i in 170 172 174 175 178 181 182 183 184 185 186 188;do cat .tmp/flow-$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=385:-2,tile=3x4:padding=3:color=0x091221' -q:v 2 -frames:v 1 proof/windup.jpg
