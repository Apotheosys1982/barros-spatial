set -e
node src/test.mjs | head -12
node src/build.mjs
node src/inspect.mjs && node src/panels.cjs
