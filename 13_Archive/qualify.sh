#!/bin/sh
# Run from an independently acquired public checkout on an approved recovery host.
set -eu
cd "$(dirname "$0")/.."
: "${RECOVERY:?Set RECOVERY to a fresh directory on approved external or remote storage}"
case "$RECOVERY" in /*) ;; *) echo 'Use an absolute recovery path' >&2; exit 2;; esac
test ! -e "$RECOVERY"
upstream=$(GIT_TERMINAL_PROMPT=0 git -c credential.helper= ls-remote https://github.com/Apotheosys1982/barros-spatial.git refs/heads/main)
test "$(git rev-parse HEAD)" = "$(printf '%s' "$upstream" | cut -f1)"
git diff --exit-code --quiet HEAD
./barros doctor
python3 -B 13_Archive/check.py
mkdir "$RECOVERY"
for project in alpine salt-hall; do
    dir="$RECOVERY/$project"
    ./barros hydrate "$project" --profile development --plan
    ./barros hydrate "$project" --profile development --to "$dir"
    ./barros verify "$project" --profile development --workspace "$dir"
    ./barros build "$project" --workspace "$dir" --install
done
python3 -B - "$RECOVERY" <<'PY'
import hashlib,json,sys
from pathlib import Path
d=Path(sys.argv[1])
m=json.loads(Path('13_Archive/manifest.json').read_text())
base='04_Engines/CapabilityForge/Continuous-Air-154'
reports={}
for name in ['continuity','overlap','pad-trials','heel-trials']:
    p=d/'alpine'/base/'proof'/(name+'.json')
    reports[name]=hashlib.sha256(p.read_bytes()).hexdigest()
for k,(n,h,mode) in m['files'].items():
    if k.startswith(base+'/web/'):project='alpine'
    elif k.endswith(('LightForge/dist/Micro.html','LightForge/dist/Fidelity.html')):project='salt-hall'
    else:continue
    p=d/project/k
    with p.open('rb') as f:
        if hashlib.file_digest(f,'sha256').hexdigest()!=h:raise ValueError('Inspect rebuild difference '+k)
    reports[k]=h
(d/'verification.json').write_text(json.dumps(reports,indent=2))
print('Verified emitted ALPINE files and Salt Hall pages. Human visual inspection remains separate.')
PY
