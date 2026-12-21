#!/bin/bash
set -eu
stage="${1:?master or p2}"
cd "$(dirname "$0")/.."
case "$stage" in master) ver=v3.5-20261108;;p2) ver=P-v4.0-20261209;;*)exit 1;;esac
python3 -c 'import sys,json; d=json.load(open("Trial01/proof/"+sys.argv[1]+".json")); assert d["status"]=="success" and d.get("model_version")==sys.argv[2],d' "$stage" "$ver"
run(){ python3 -u Trial01/studio.py "$stage-glb" "$1"; }
if ! test -e "local/trial/$stage-glb.intent"; then run submit; fi
run poll
run download
