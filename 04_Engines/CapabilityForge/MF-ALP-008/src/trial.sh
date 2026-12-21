#!/bin/bash
set -eu
python3 ../../../09_Verification/art_gate.py art.json --through 2
for k in weddle weddle-glb;do
 if [ ! -f "proof/$k.intent" ];then python3 src/jobs.py start "$k";fi
 if [ ! -f "proof/$k.json" ];then python3 src/jobs.py recover "$k";fi
 for i in {1..38};do
  if grep -q '"success"' "proof/$k.json";then break;fi
  if grep -Eq '"(fail|expire|cancel)"' "proof/$k.json";then exit 1;fi
  sleep 16
  python3 src/jobs.py poll "$k"
 done
 grep -q '"success"' "proof/$k.json"
done
if [ ! -f archive/weddle.glb ];then python3 src/jobs.py download weddle-glb;fi
