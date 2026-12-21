#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
stage(){
 if test ! -e "$HOME/Desktop/$2";then cp -n "$1" "$HOME/Desktop/$2";fi
 cmp "$1" "$HOME/Desktop/$2"
}
stage proof/Weddle-Comparison.mp4 ALPINE-Weddle-Comparison.mp4
stage proof/Weddle-Phone.mp4 ALPINE-Weddle-Phone.mp4
stage lab/ALPINE.html ALPINE-Weddle-Lab.html
stage masters/Three.glb ALPINE-Weddle-Three.glb
