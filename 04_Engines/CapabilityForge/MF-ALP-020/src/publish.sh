#!/bin/bash
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$HOME/Library/Application Support/BARROS/ALPINE-Netlify"
netlify deploy --prod --no-build --site d0a41123-cd35-45d2-9eee-6a830257bb1f --dir "$root/web" --message "ALPINE • Supernova Edition | 1.2.6 • Faster tuck, responsive tricks and persistent watermark" --json >"$root/proof/deploy.json"
