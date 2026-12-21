#!/bin/sh
set -e
python3 proof/revision.py
node compile.js
/tmp/solace-audit9/bin/python reference/recheck.py
/tmp/solace-audit9/bin/python reference/zones.py >proof/regions.log
python3 -c "import json; print([ (k, v['latest'],v['ref']) for k,v in json.load(open('reference/zones.json')).items()])"
