set -eu
cd evidence
ffmpeg -loglevel error -y -pattern_type glob -i 'objects/*.jpg' -vf 'scale=400:320,tile=4x5:padding=3:color=black' -frames:v 1 -q:v 2 collection.jpg
for item in west south stone; do
 ffmpeg -loglevel error -y -i "$item-off.jpg" -i "$item-on.jpg" -filter_complex 'hstack,scale=1600:-1' -frames:v 1 -q:v 2 "$item-pair.jpg"
done
ffmpeg -loglevel error -y -i west-pair.jpg -i south-pair.jpg -i stone-pair.jpg -filter_complex 'vstack=inputs=3' -frames:v 1 -q:v 2 optics.jpg
ffmpeg -loglevel error -y -framerate 24 -i tracking/%03d.jpg -pix_fmt yuv420p -c:v libx264 -crf 16 -movflags +faststart Glazing.mp4
ffprobe -v error -count_frames -show_entries stream=nb_read_frames,width,height,duration Glazing.mp4 > tracking.txt
ffmpeg -loglevel error -y -i Glazing.mp4 -vf 'fps=2,scale=320:-1,tile=2x4' -frames:v 1 tracking.jpg
