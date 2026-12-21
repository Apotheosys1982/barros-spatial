#!/bin/bash
set -eu
for j in {1..230};do
 for file in archive/*.glb; do
  test -s "$file" || continue
  i=$(basename "$file" .glb)
  test ! -e "masters/$i.glb" || continue
  date -u; memory_pressure -Q; sysctl vm.swapusage
  /usr/bin/time -l node src/decode.mjs "$i"
  /usr/bin/time -l node src/reduce.mjs "$i"
  cp "local/small/$i.glb" "masters/$i.glb"
  test -s "masters/$i.glb" && rm "local/decoded/$i.glb"
  memory_pressure -Q; sysctl vm.swapusage
 done
 test $(ls masters/*.glb|wc -l) -ge 12 && break
 sleep 15
done
