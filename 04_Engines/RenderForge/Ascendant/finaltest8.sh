set -e
node meter.js >surface/solo.log
node blackbox8.js >surface/blackbox.log 2>&1
node film.js --walk >surface/walk.log 2>&1
ffprobe -v error -show_entries stream=width,height,duration,nb_frames,r_frame_rate -of json Walk.mp4 >evidence/video.json
