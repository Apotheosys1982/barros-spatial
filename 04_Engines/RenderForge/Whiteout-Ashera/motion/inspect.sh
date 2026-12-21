set -eu
node motion/studio.mjs
for i in cell reach near turn open close fist reset returning away pulse pass follow finish settle;do cat motion/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=380:-2,tile=3x5' -frames:v 1 proof/motion.jpg
