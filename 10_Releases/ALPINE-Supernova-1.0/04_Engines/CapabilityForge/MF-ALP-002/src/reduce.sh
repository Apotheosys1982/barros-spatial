#!/bin/bash
set -eu
for key in "$@";do
 until ! pgrep -x Blender >/dev/null; do sleep 3;done
 /usr/bin/time -l node src/reduce.mjs "$key" >local/logs/"$key"-reduce 2>&1 || { head -c 500 local/logs/"$key"-reduce;exit 1; }
 cat proof/"$key"-reduce.json
done
