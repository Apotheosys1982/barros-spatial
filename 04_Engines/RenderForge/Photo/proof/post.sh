#!/bin/sh
set -eu
python3 /tmp/rf12report.py
node tests/review.mjs >proof/viewer.log 2>&1
(cd ../Ceiling && python3 receipt11.py --check) >proof/previous.log
shasum -a 256 -c proof/references.sha >proof/photos.log
python3 source.py
python3 tests/restore12.py >proof/rehydrate.log 2>&1
sh proof/launcher.sh >proof/launcher.log 2>&1
python3 seal.py
python3 seal.py --check
