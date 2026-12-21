#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
bash src/py src/check_solver.py >proof/solver.txt
bash src/py src/metrics.py >proof/summary.txt
python3 ../../../09_Verification/art_gate.py ../MF-ALP-008/art.json --through 5 >proof/authority.txt
python3 src/receipt.py
echo '04_Engines/CapabilityForge/MF-ALP-011/scope.json' >../../../00_MissionControl/latest-scope
(cd ../../..; ./scope) >proof/scope-check.txt || test $? = 2
tail -10 proof/scope-check.txt
