set -eu
node tools/build.mjs
mkdir -p evidence
for t in wildwood-checks house-and-ride-checks cat-behavior-checks climb-and-ramp-checks park-checks ride-surface-checks tag-score-checks versus-checks; do
 node tools/$t.mjs >evidence/$t.log 2>&1
done
node src/sports-check.js >evidence/kitten-tests.log
node tools/party-bounce-test.mjs >evidence/deck.log
node tools/soak.mjs
node tools/portals.mjs
node tools/benchmark-rec.mjs phone
node tools/benchmark-rec.mjs
