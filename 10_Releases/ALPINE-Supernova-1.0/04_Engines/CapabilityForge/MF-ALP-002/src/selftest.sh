#!/bin/bash
set -eu
root=$PWD
sandbox=$(mktemp -d "$root/local/replay.XXXXXX")
printf '%s\n' "$sandbox" >local/replay-path
export BLENDER="${BLENDER:-$root/../BlenderForge/local/Blender.app/Contents/MacOS/Blender}"
cd "$sandbox"
mkdir -p lab/control proof
for name in node_modules inputs archive components crops src;do ln -s "$root/$name" "$name";done
for name in tools references src package.json;do ln -s "$root/lab/$name" "lab/$name";done
cp "$root"/lab/control/{A,B,C}.glb lab/control/
bash src/offline.sh
python3 - "$root" <<'PY'
import json,sys
from pathlib import Path
def compare(file):
 a,b=(json.loads((p/file).read_text()) for p in [Path('.'),Path(sys.argv[1])])
 return a,b
a,b=compare('proof/geometry.json')
data={}
for name in ['lab/control/D.glb','masters/Supernova-Motion.glb','masters/Snowboard.glb']:
 v,w=a[name],b[name]
 for k in ('triangles','skeletons','maps','parts','animations'):assert v[k]==w[k],(name,k)
 data[name]={'equalGeometryCountsAndMaterials':True,'exactBytes':v['sha256']==w['sha256']}
a,b=compare('lab/proof/skin.json')
for k in ('bones','triangles','primitives','vertices'):assert a[k]==b[k]
data['skinError']=a['bindError']
data['exchangeError']=compare('lab/proof/exchange.json')[0]['../masters/Supernova-Motion.glb']['peakMarkerM']
data['sourceMaps']=compare('proof/reopen.json')[0]['verifiedPackedSources']
data['standaloneExact']=Path('lab/ALPINE.html').read_bytes()==(Path(sys.argv[1])/'lab/ALPINE.html').read_bytes()
data['standaloneSize']=Path('lab/ALPINE.html').stat().st_size
Path(sys.argv[1]+'/proof/replay.json').write_text(json.dumps(data,indent=2))
PY
