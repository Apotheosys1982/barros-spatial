#!/bin/sh
set -eu
here=$(cd "$(dirname "$0")" && pwd)
src=$(python3 -c 'import pathlib,sys;print(pathlib.Path(sys.argv[1]).resolve(strict=True))' "$1")
"$here/../BlenderForge/blend.sh" "$here/inspect_glb.py" "$src" | python3 -c 'import sys,json;report=next(json.loads(s[11:]) for s in sys.stdin if s.startswith("INSPECTION ")); print(json.dumps(report, indent=2))'
