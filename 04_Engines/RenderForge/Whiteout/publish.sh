set -eu
dist=../../../10_Releases/Whiteout-Netlify-v1
node web.mjs "$dist/public"
(
 cd "$dist"
 cp deploy.json first-deploy.json
 shasum -a 256 public/* > SHA256SUMS
 netlify deploy --site 6d6b77d2-6e48-480b-af61-d419f825fe6a --prod --dir "$PWD/public" --no-build --json --message "WHITEOUT · full play surface and in-world relay lights" > deploy-new.json
 mv deploy-new.json deploy.json
)
url=https://barros-whiteout.netlify.app/
node standalone.mjs "$url" > proof/live-standalone.log 2>&1
node phone.mjs "$url" >proof/live.log 2>&1
tail -4 proof/live.log
