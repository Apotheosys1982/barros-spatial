set -eu
node grip/studio.mjs
for i in cell reach drop drive turn open energy close reset returning pulse arc pass empty raised;do cat grip/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=380:-2,tile=3x5' -frames:v 1 proof/ashera.jpg
