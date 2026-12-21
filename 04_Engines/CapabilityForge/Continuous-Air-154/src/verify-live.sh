set -eu
curl -fsSL --retry 2 'https://alpine-supernova.netlify.app/?pad=154' > local/live.html
grep -q "$(basename web/alpine-*.js)" local/live.html
node src/mobile-pad.mjs live
