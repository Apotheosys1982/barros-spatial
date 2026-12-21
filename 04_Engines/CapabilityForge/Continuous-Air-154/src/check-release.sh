set -eu
node src/sim.mjs
node src/build.mjs
node src/heels-test.mjs
node src/inspect.mjs
node src/hair-test.mjs
node src/mobile-pad.mjs web
node src/regression.mjs
echo verified
