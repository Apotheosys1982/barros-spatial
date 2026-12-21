set -eu
node run.mjs --film > proof/film.log 2>&1
node audio.mjs > proof/audio.log
mv WHITEOUT.mp4 Campaign.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of json Campaign.mp4 > proof/video.json
cat proof/video.json
