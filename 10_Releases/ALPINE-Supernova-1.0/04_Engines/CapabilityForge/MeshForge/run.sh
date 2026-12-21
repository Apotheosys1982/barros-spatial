#!/bin/sh
set -eu
cd "$(dirname "$0")"
view=${1:-rear}
case "$view" in front|left|rear|oblique) ;; *) exit 64;; esac
mkdir -p results/"$view"
out=results/"$view"
if [ -e "$out/Supernova.glb" ];then echo "Archive $out before re-running.";exit 1;fi
(date -u;sysctl vm.swapusage;memory_pressure -Q) >"$out/memory.log"
/usr/bin/time -l local/venv/bin/python -u reconstruct.py "$view" >"$out/log" 2>&1 &
pid=$!
while kill -0 $pid 2>/dev/null; do
  child=$(pgrep -P $pid -f reconstruct.py |head -1 || true)
  if [ -n "$child" ]; then
    rss=$(ps -p "$child" -o rss= |tr -d ' ')
    (date -u;echo "RSS_KiB $rss";sysctl vm.swapusage;memory_pressure -Q) >> "$out/memory.log"
    if [ "${rss:-0}" -gt 4300000 ]; then echo 'RSS limit reached' >> "$out/memory.log";kill -TERM "$child";fi
  fi
  sleep 2
done
wait $pid || { head -24 "$out/log"; exit 1; }
cat "$out/metrics.json"
