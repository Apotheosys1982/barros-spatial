set -eu
for i; do
 test -s proof/$i-frame.json || bash src/py src/board.py $i
 test -s lab/atlas/$i.glb || node src/runtime.mjs $i
done
node src/still.mjs "$@"
node src/sheet.cjs "$@"
node src/map.mjs "$@"
node src/look.cjs "$@"
