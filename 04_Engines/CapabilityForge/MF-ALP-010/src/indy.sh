set -eu
until [ "$(find proof -name '???.intent' | wc -l)" -ge 11 ] && [ "$(grep -l '"status": "success"' proof/???.json | wc -l)" -ge 9 ];do sleep 22;done
for task in I01 I01-glb;do
 if ! test -f proof/$task.intent;then python3 src/jobs.py start "$task"; fi
 if ! test -f proof/$task.json;then python3 src/jobs.py recover "$task";fi
 for cycle in {1..45};do
  if grep -q '"success"' proof/$task.json;then break;fi
  sleep 22
  python3 src/jobs.py poll "$task"
 done
 grep -q '"success"' proof/$task.json
done
if ! test -s archive/I01.glb;then python3 src/jobs.py download I01-glb;fi
