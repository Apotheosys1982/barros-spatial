#!/bin/sh
set -eu
cd "$(dirname "$0")"
d="${REF_HOME:-/tmp/solace9-ref}"
if [ ! -x "$d/venv/bin/python" ]; then ./bootstrap.sh; fi
WIDTH=${WIDTH:-640} HEIGHT=${HEIGHT:-360} node export.mjs "$@"
"$d/venv/bin/python" trace.py --stratified --spp "${SPP:-49}"
"$d/venv/bin/python" zones.py
