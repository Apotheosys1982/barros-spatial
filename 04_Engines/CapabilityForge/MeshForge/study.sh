#!/bin/sh
set -eu
cd "$(dirname "$0")"
sh run.sh "$1"
../BlenderForge/blend.sh "$PWD/import_candidate.py" "$PWD/results/$1/Supernova.glb" >"results/$1/blender.log" 2>&1
cat "results/$1/import.json"
