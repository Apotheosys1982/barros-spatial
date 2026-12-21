#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node tools/controls.mjs
if [ -x ../../CapabilityForge/BlenderForge/blend.sh ]; then
  ../../CapabilityForge/BlenderForge/blend.sh "$PWD/tools/blender.py"
else
  "${BLENDER:-blender}" --background --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python "$PWD/tools/blender.py"
fi
node tools/exchange.mjs
