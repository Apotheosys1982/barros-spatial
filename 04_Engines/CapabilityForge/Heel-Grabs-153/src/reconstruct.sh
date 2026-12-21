set -eu
function job { python3 -B src/jobs.py "$@"; }
for round in {1..45};do
 if [ ! -f proof/S02.intent ] && grep -q '"success"' proof/???.json; then job start S02;fi
 for i in M01 M02 S01 S02;do
  if [ -f proof/$i.json ] && [ ! -s archive/$i.glb ]; then
   if ! grep -q '"success"' proof/$i.json;then job poll $i;fi
   if grep -q '"success"' proof/$i.json; then
    if [ ! -f proof/$i-glb.intent ]; then job start $i-glb;fi
    job poll $i-glb
    if grep -q '"success"' proof/$i-glb.json;then job download $i-glb;fi
   fi
  fi
 done
 if [ "$(find archive -name '*.glb'|wc -l)" -ge 4 ];then exit;fi
 sleep 18
done
