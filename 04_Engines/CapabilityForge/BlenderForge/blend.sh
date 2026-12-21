#!/bin/zsh
set -eu
cd "${0:A:h}"
export BLENDER_USER_CONFIG="$PWD/local/config"
export BLENDER_USER_SCRIPTS="$PWD/local/scripts"
export BLENDER_USER_DATAFILES="$PWD/local/data"
mkdir -p "$BLENDER_USER_CONFIG" "$BLENDER_USER_SCRIPTS" "$BLENDER_USER_DATAFILES"
exec ./local/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec -t 4 --python-exit-code 1 --python "$1" -- "${@:2}"
