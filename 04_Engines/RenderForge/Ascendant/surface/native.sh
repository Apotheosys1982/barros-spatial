set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
cp native/* "$dir/"
(cd "$dir" && npm ci --ignore-scripts --offline --no-audit --no-fund && node compile.mjs)
cmp native/ridge.wasm "$dir/ridge.wasm"
echo 'Isolated WASM regeneration matched'
