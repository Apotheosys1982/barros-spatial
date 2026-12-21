#!/bin/bash
# Local archive only. No Tripo calls.
set -eu
mkdir -p local/decoded local/small masters
for i in M01 S01 M02 S02;do
 test -s "archive/$i.glb"
 test -L "masters/$i.glb" || ln -s "../local/decoded/$i.glb" "masters/$i.glb"
 bash src/prepare.sh "$i"
 bash src/py src/deck.py "$i"
 if [[ $i == *01 ]];then cp "lab/atlas/$i.glb" "local/small/$i.glb";fi
done
bash src/refit.sh
