set -eu
base="$PWD"
tmpdir=$(mktemp -d)
echo "Clean room $tmpdir"
unzip -q WHITEOUT-source.zip -d "$tmpdir"
cd "$tmpdir"
node -v
npm -v
npm ci --offline --no-audit --no-fund
mv assets/field.bin original-field
node build.mjs
cmp original-field assets/field.bin
cmp WHITEOUT.html "$base/WHITEOUT.html"
shasum -a 256 WHITEOUT.html assets/field.bin
node run.mjs > clean-route.log
tail -1 clean-route.log
echo 'Clean field and single-file build identical. Mission completed offline.'
cd "$base"
python3 -c 'import shutil,sys;shutil.rmtree(sys.argv[1])' "$tmpdir"
