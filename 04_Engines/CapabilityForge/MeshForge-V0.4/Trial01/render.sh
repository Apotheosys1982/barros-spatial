#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
p=$1
/usr/bin/time -l ../BlenderForge/local/Blender.app/Contents/MacOS/Blender -b --factory-startup -t 4 --python-exit-code 1 -P Trial01/inspect.py -- "$p" "${2:-0}" >"Trial01/inspection/$(basename "$p").log" 2>&1
