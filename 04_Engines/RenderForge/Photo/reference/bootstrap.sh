#!/bin/sh
set -eu
cd "$(dirname "$0")"
v="${REF_HOME:-.scratch}/venv"
mkdir -p "$(dirname "$v")"
uv venv --no-cache --allow-existing --python 3.12 "$v"
uv pip install --python "$v/bin/python" --no-cache --only-binary :all: -r req.txt
"$v/bin/python" -c 'import mitsuba as mi;mi.set_variant("scalar_rgb");print(mi.__version__)'
