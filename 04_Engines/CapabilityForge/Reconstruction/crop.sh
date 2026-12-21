#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p input
src=../../PerceptualForge/ALPINE/references/turnaround.jpg
echo "002cbed5985946e026802812d4114bee506b3952a07984f92cda03ee09c31419  $src"|shasum -a 256 -c -
crop_view(){
  ffmpeg -v error -y -threads 1 -i "$src" -vf "format=rgb24,crop=$2:264:$3:507:exact=1" -frames:v 1 -map_metadata -1 "input/$1.png"
}
crop_view front 138 18
crop_view left 112 166
crop_view rear 134 292
crop_view oblique 138 429
shasum -a 256 input/*.png >proof/crops.sha256
# Local mask to avoid forwarding art to any third-party background remover.
ffmpeg -v error -y -i input/front.png -vf "format=rgba,colorkey=0xffffff:0.135:0.14" -map_metadata -1 -frames:v 1 input/front-cutout.png
shasum -a 256 input/*.png >proof/crops.sha256
