#!/bin/sh
set -eu
node compile.js
node export.js
c++ -O3 -std=c++17 bake.cpp -o .tracer
shasum -a 256 geometry.bin > proof/input.sha
time ./.tracer "$(node -p 'require("./proof/geometry.json").lights.length')" "${1:-128}" 4 4 field.raw
node compile.js
