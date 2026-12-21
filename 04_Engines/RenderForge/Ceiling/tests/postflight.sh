#!/bin/sh
set -eu
shasum -a 256 -c proof/freeze.sha
node tests/trim.mjs
python3 tests/metadata.py
for name in house rooms garden; do
 python3 art_gate.py "$name.json" --through 2 > "proof/art-$name.json"
done
(cd .. && shasum -a 256 -c Ceiling/proof/baseline.sha >Ceiling/proof/preservation.log)
cp proof/baseline.sha proof/immutable.sha
python3 - <<'PY'
from pathlib import Path as P
import json,hashlib
d=json.load(open('../V2/BLACKBOX.json'))
print(d.keys())
assert sum(l.endswith(': OK') for l in P('proof/preservation.log').read_text().splitlines())==704
PY
python3 - <<'PY'
from pathlib import Path as P
import hashlib,json
f=P('../V2')
doc=json.load(open(f/'BLACKBOX.json'))
result={k:hashlib.sha256((f/k).read_bytes()).hexdigest()==v for k,v in doc['hashes'].items()}
assert len(result)==207 and all(result.values())
P('proof/receipt-recheck.json').write_text(json.dumps(result,indent=2))
PY
