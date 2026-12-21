#!/bin/sh
set -eu
clang++ -std=c++17 -O3 -ffp-contract=off bake.cpp -o bake
/usr/bin/time -l ./bake "$(node -p "require('./scene.json').lights.length")" "$1" "$2" 4 "$3"
