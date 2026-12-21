#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
bash src/blender inspect-tripo >local/inspect.log 2>&1
(cd lab; node tools/standalone.mjs)
bash src/contact-sheet.sh
