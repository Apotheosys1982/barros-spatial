set -eu
bash src/blender master >local/master.log 2>&1
node src/rig.mjs
node src/study.mjs
node src/inspect.mjs
