#!/bin/zsh
set -eu
cd "${0:A:h}"
folder=$1
mkdir -p "$folder"
(memory_pressure -Q;sysctl vm.swapusage) >"proof/$folder-pressure.txt"
/usr/bin/time -l ./blend.sh recipes/qualify.py "$folder" >"proof/$folder-blender.log" 2>&1
/usr/bin/time -l ../../ScultaForge/node_modules/.bin/sculta eval --strict --scene --json --out "$folder/sculta.glb" recipes/sofa.sculta >"$folder/sculta.json" 2>"proof/$folder-sculta.log"
(memory_pressure -Q;sysctl vm.swapusage) >>"proof/$folder-pressure.txt"
