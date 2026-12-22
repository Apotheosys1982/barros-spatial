#!/bin/bash
set -euo pipefail
# Run in a scratch checkout. No timed benchmark here.
node build.mjs
node tools/test.mjs
python3 -B tools/schema.py
for file in integrity free-axes qualify-hands contact pads hand-ui check study-ui plates-integrity whole-film;do node tools/$file.mjs;done
ffprobe -v error -show_entries stream=width,height,duration,nb_frames,r_frame_rate -of json proof/integrity/Movement.mp4 >proof/integrity/video.json
python3 -B tools/integrity-gate.py
