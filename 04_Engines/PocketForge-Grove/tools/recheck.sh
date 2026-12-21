#!/bin/sh
set -ue
run(){
 echo "$(date '+%T') $1"
 node "tools/$1.mjs" >"evidence/$1-final.log" 2>&1 || { tail -17 "evidence/$1-final.log"|cut -c1-240; exit 1; }
 tail -6 "evidence/$1-final.log" | cut -c1-180
}
run regression
run editor-test
run release-bench
python3 tools/results.py
node tools/map-tests.mjs
run first
run repro
