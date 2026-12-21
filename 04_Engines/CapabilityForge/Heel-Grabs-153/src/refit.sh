set -eu
for i in M01 S01; do cp -c local/small/$i.glb lab/atlas/$i.glb;done
bash src/py src/align.py
bash src/py src/fit.py
node src/sim.mjs
node src/build.mjs
node src/inspect.mjs
