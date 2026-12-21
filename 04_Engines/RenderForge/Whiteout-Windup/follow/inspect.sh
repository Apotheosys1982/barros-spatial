set -eu
node follow/studio.mjs
for i in cell open reset pulse arc drive pass empty leave follow raised relax finish settle normal;do cat follow/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=380:-2,tile=3x5' -frames:v 1 proof/follow.jpg
