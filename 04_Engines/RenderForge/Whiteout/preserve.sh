set -eu
(cd ../Photo && python3 -B seal.py --check)
(cd ../Ceiling && python3 -B receipt11.py --check)
(cd ../../../10_Releases/Arroyo-Netlify-v1 && shasum -a 256 -c SHA256SUMS)
(cd ../../../10_Releases/FG-FIDELITY-004 && shasum -a 256 -c SHA256SUMS)
python3 -B - <<'PY'
import json,hashlib
from pathlib import Path
for path,digest in [('../V2/Continuity.html',json.load(open('../V2/BLACKBOX.json'))['hashes']['Continuity.html']),('../Ascendant/Aether.html',json.load(open('../Ascendant/evidence/blackbox8.json'))['build'])]:
 h=hashlib.sha256(Path(path).read_bytes()).hexdigest()
 assert h==digest,path
 print(path,h,'OK')
PY
for manifest in art.json pulse/art.json frost/art.json; do python3 -B ../../../09_Verification/art_gate.py "$manifest" --through 5; done
