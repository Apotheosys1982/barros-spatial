#!/bin/bash
set -e
cd "$(dirname "$0")/.."
python3 src/receipt.py
echo '04_Engines/CapabilityForge/MF-ALP-010/scope.json' > ../../../00_MissionControl/latest-scope
(cd ../../..; ./scope) >proof/scope-check.txt || test $? = 2
tail -8 proof/scope-check.txt
