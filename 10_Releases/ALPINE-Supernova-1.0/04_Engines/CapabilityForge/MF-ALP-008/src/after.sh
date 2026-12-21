#!/bin/bash
set -e
while ! grep -q '"metrics"' ../MF-ALP-007/lab/proof/run-1280-900.json;do sleep 2;done
bash src/inspect.sh
cd ../MF-ALP-007
python3 src/media.py
(cd lab; node tools/landscape.mjs)
bash src/verify.sh
