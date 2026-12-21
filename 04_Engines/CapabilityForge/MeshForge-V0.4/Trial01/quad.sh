#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
python3 -c "import json;d=json.load(open('Trial01/proof/p2.json'));assert d['status']=='success' and d['model_version']=='P-v4.0-20261209'"
if ! test -e local/trial/p2-fbx.intent; then python3 -u Trial01/studio.py p2-fbx submit; fi
python3 -u Trial01/studio.py p2-fbx poll
python3 -u Trial01/studio.py p2-fbx download
../BlenderForge/local/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 4 --python-exit-code 1 -P Trial01/quad.py >Trial01/inspection/quad.log 2>&1
cat Trial01/inspection/quad.json
