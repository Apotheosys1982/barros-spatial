#!/bin/bash
set -eu
for n in {1..80};do
 if [ -s "archive/$1.glb" ]; then
  sleep 1
  node src/decode.mjs "$1"
  ~/Documents/BARROS-SONIC/PhraseGenesis/.venv-basic-pitch/bin/python src/section.py "$1" > "local/$1.txt"
  node src/reduce.mjs "$1"
  break
 fi
 sleep 5
done
