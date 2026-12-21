#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
nice -n 15 ../../../CapabilityForge/BlenderForge/blend.sh "$PWD/tools/supernova.py"
