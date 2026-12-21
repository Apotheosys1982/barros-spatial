#!/bin/bash
set -eu
for angle in hero rear toe tail;do
 ffmpeg -loglevel error -y -i proof/base-$angle.jpg -i proof/volume-$angle.jpg -i proof/triple-$angle.jpg -i proof/pair-$angle.jpg -filter_complex "[0][1][2][3]hstack=inputs=4,scale=1440:288" -frames:v 1 -q:v 2 local/$angle.jpg
done
