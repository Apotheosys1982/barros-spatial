#!/bin/sh
set -eu
python3 confirm.py >evidence/confirmed.log
python3 progress.py
../../../scope >evidence/reminder.txt || test "$?" -eq 2
digest=$(tail -1 evidence/reminder.txt | awk '{print $NF}')
../../../scope --review "$digest" >evidence/ack.txt || test "$?" -eq 1
tail -17 evidence/ack.txt
python3 bundle.py build
sh clean.sh >/tmp/zenith-clean-final.log 2>&1
python3 bundle.py
shasum -a 256 -c evidence/SHA256 >/tmp/zenith-final-check
python3 record.py
(cd ../../.. && python3 lab.py validate receipt 09_Verification/receipts/RF-SCOPE-007.json)
