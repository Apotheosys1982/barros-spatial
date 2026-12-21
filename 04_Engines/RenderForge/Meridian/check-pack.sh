#!/bin/sh
set -eu
python3 package-local.py >evidence/archive.log
shasum -a 256 -c evidence/SHA256
for f in Meridian-*.zip; do unzip -tq "$f"; done
tmp=$(mktemp -d)
unzip -q Meridian-Source.zip -d "$tmp"
(
 cd "$tmp"
 npm ci --ignore-scripts --offline
 node compile.js
)
cmp "$tmp/Aether.html" Aether.html
echo "Isolated rebuild matched $tmp"
python3 record.py
(cd ../../.. && python3 lab.py validate receipt 09_Verification/receipts/RF-ART-005.json)
