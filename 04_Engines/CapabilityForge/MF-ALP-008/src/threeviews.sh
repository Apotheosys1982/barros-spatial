#!/bin/bash
set -eu
python3 ../../../09_Verification/art_gate.py art.json --through 2
for k in triple triple-glb;do
 if [ ! -f "proof/$k.intent" ];then python3 src/threeviews.py start "$k";fi
 if [ ! -f "proof/$k.json" ];then python3 src/threeviews.py recover "$k";fi
 for i in {1..38};do
  if grep -q '"success"' "proof/$k.json";then break;fi
  if grep -Eq '"(fail|expire|cancel)"' "proof/$k.json";then exit 1;fi
  sleep 16
  python3 src/threeviews.py poll "$k"
 done
 grep -q '"success"' "proof/$k.json"
done
if [ ! -f archive/triple.glb ];then python3 src/threeviews.py download triple-glb;fi
