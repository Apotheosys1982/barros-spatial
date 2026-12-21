set -eu
cd evidence
ffmpeg -loglevel error -y -pattern_type glob -i 'objects/*.jpg' -vf 'scale=400:320,tile=4x5:padding=3:color=black' -frames:v 1 -q:v 2 collection.jpg
for item in west south stone; do
 ffmpeg -loglevel error -y -i "$item-off.jpg" -i "$item-on.jpg" -filter_complex 'hstack,scale=1600:-1' -frames:v 1 -q:v 2 "$item-pair.jpg"
done
ffmpeg -loglevel error -y -i west-pair.jpg -i south-pair.jpg -i stone-pair.jpg -filter_complex 'vstack=inputs=3' -frames:v 1 -q:v 2 optics.jpg
