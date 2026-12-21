#!/bin/sh
set -eu
python3 tools/status.py
python3 tools/register.py
python3 tools/coverage.py
python3 tools/register.py
python3 tools/examine.py >evidence/issues.log
if test -x ../../scope;then
 ../../scope >evidence/alerts.log || test $? -eq 2
else
 python3 tools/scope.py scope.json >evidence/alerts.log || test $? -eq 2
fi
tail -5 evidence/alerts.log
