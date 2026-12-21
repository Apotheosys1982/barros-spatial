set -eu
mkdir -p proof/phone
node build.mjs
node gesture-test.mjs
node wreck-test.mjs
node phone.mjs
node guide-check.mjs
node standalone.mjs
node test.mjs
node collision-test.mjs
node kinetic-test.mjs
node run.mjs --phone
node run.mjs --challenge
node run.mjs
node perf.mjs matched 12
node perf.mjs sustained 65
node run.mjs --pace
sh film.sh
