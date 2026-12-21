#!/bin/sh
set -eu
cd "$(dirname "$0")"
node cadence.cjs >proof/cadence.log 2>&1
../BlenderForge/blend.sh "$PWD/inspect_rig.py" >proof/inspection.log 2>&1
../Reconstruction/local/venv/bin/python test_mcp.py rear front paired rigged >proof/mcp-retest.log 2>&1
sh acquire.sh >proof/download-verified.txt
(date -u;pmset -g batt;pmset -g therm;sysctl vm.swapusage;memory_pressure -Q;df -h .) >proof/postflight.txt
