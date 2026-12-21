set -eu
node phone.mjs > proof/phone-check.log
node test.mjs > proof/desktop-check.log
node run.mjs --phone > proof/phone-route.log
node run.mjs --challenge > proof/checkpoint.log
node standalone.mjs >proof/fullscreen.log
dest=../../../10_Releases/Whiteout-Netlify-Burst
mkdir -p "$dest/public"
echo '.netlify/' > "$dest/.gitignore"
node web.mjs "$dest/public"
(cd "$dest" && shasum -a 256 public/* > SHA256SUMS)
