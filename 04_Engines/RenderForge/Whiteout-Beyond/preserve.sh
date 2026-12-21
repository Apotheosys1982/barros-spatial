set -eu
python3 inventory.py
(cd ../Whiteout-Kinetic && python3 - <<'PY'
import hashlib,json,pathlib
for n,h in json.load(open('scope.json'))['pinned'].items():
 assert hashlib.sha256(pathlib.Path(n).read_bytes()).hexdigest()==h,n
print('Kinetic unchanged')
PY
)
for i in ridge kinetic power grip follow arc ice;do python3 ../../../09_Verification/art_gate.py "$i/art.json" --through 5; done
python3 - <<'PY'
import hashlib,json,pathlib
root=pathlib.Path('../Whiteout-Flow')
for f,h in json.loads((root/'scope.json').read_text())['pinned'].items():
 assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
print("Flow pins match")
PY
python3 - <<'END'
import hashlib,json,pathlib
root=pathlib.Path('../Whiteout-Ashera')
for f,h in json.loads((root/'scope.json').read_text())['pinned'].items():
 assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
print('Ashera pins match')
END
python3 - <<'END'
import hashlib,json,pathlib
root=pathlib.Path('../Whiteout-Arc')
for f,h in json.loads((root/'scope.json').read_text())['pinned'].items():
 assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
print('Arc pins match')
END
python3 - <<'END'
import hashlib,json,pathlib
root=pathlib.Path('../Whiteout-Windup')
for f,h in json.loads((root/'scope.json').read_text())['pinned'].items():
 assert hashlib.sha256((root/f).read_bytes()).hexdigest()==h,f
print('Windup pins match')
END
