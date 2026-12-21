set -eu
python3 inventory.py
(cd ../Whiteout-Kinetic && python3 - <<'PY'
import hashlib,json,pathlib
for n,h in json.load(open('scope.json'))['pinned'].items():
 assert hashlib.sha256(pathlib.Path(n).read_bytes()).hexdigest()==h,n
print('Kinetic unchanged')
PY
)
for i in ridge kinetic power;do python3 ../../../09_Verification/art_gate.py "$i/art.json" --through 5; done
