set -eu
node compile.js
node inspect.js
sh verify.sh
shasum -a256 -c evidence/input.sha
node station-test.js
node meter.js
node audit.js
