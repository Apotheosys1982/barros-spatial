#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p results proof
../MeshForge/local/venv/bin/python input.py
../MeshForge/local/venv/bin/python ../MeshForge/stage_sf3d.py
test ! -e results/Supernova.glb
out="proof/sf3d-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$out"
(date -u; sysctl vm.swapusage; memory_pressure -Q) >"$out/pressure.log"
/usr/bin/time -l ../MeshForge/local/venv/bin/python -u execute.py >"$out/attempt.log" 2>&1 &
timer=$!
while kill -0 "$timer" 2>/dev/null; do
  child=$(pgrep -P "$timer" -f execute.py |head -1 || :)
  if [ -n "$child" ]; then
    rss=$(ps -o rss= -p "$child" |tr -d ' ')
    free=$(memory_pressure -Q |awk '/free percentage/{print $NF+0}')
    (date -u; echo "RSS_KiB $rss available_pct $free"; sysctl vm.swapusage) >>"$out/pressure.log"
    if [ "${rss:-0}" -gt 5200000 ] || [ "${free:-0}" -lt 12 ]; then
      echo 'Stopped by pressure guard' >>"$out/pressure.log"
      kill -TERM "$child" || :
    fi
  fi
  sleep 1
done
status=0
wait "$timer" || status=$?
(date -u; sysctl vm.swapusage; memory_pressure -Q) >>"$out/pressure.log"
cat "$out/attempt.log"
exit "$status"
