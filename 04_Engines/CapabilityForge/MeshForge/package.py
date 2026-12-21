"""Create the local-only archive. Omit binaries for development tools, weights, caches and remote pilots."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from hashlib import file_digest
import json,os
root=Path(__file__).resolve().parent
os.chdir(root)
eng=root.parents[1]
out=root/'MeshForge-V0.1.zip'
src=set()
def add(path):
    path=Path(path)
    if path.is_symlink():raise ValueError(path)
    path=path.resolve(strict=True)
    assert path.is_relative_to(eng)
    assert not {'node_modules','local','.git','__pycache__'} & set(path.parts)
    assert path.suffix not in ['.zip','.ckpt','.safetensors','.pyc','.blend1']
    src.add(path)
doc=json.loads(Path('scope.json').read_text())
for name,digest in doc['pinned'].items():
    with open(name,'rb') as f:assert file_digest(f,'sha256').hexdigest()==digest,name
    add(name)
for name in ['scope.json','proof/scope-check.txt','proof/scope-review.txt','.gitignore']:add(name)
for name in ['acquire.sh','blender.sha256','blend.sh']:add('../BlenderForge/'+name)
for name in ['input','requirements.in','requirements.lock','crop.sh','qualify.py','bridge.py','server.py','proof/crops.sha256','.gitignore']:
    p=Path('../Reconstruction')/name
    if p.is_dir():
        for x in p.glob('*.png'):add(x)
    else:add(p)
base=Path('../../PerceptualForge/ALPINE')
for name in ['src','references','control']:
    for p in (base/name).iterdir():
        if p.is_file() and not p.name.startswith('.'):add(p)
for name in ['ALPINE.html','package.json','package-lock.json','THREE-LICENSE.txt','proof/mesh.json','proof/skin-hash.txt','proof/rebuild.log','proof/baseline.sha256','proof/run-1280-901.json','tools/skin.mjs','tools/browser.mjs','tools/record.mjs','tools/bench.mjs','tools/build.mjs','tools/check.mjs']:
    add(base/name)
with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=3) as z:
    z.writestr('START.md','Open CapabilityForge/MeshForge/README.md. Use CapabilityForge/MeshForge/trial/ALPINE.html to play the neural rider study. The PerceptualForge directory contains the earlier baseline required for rebuilding. This package is for local study only.\n')
    for p in sorted(src):
        z.write(p,p.relative_to(eng),compress_type=ZIP_STORED if p.suffix in ['.mp4','.jpg','.png'] else ZIP_DEFLATED)
with ZipFile(out) as z:
    assert z.testzip() is None
    print(len(z.namelist()),'verified entries',out.stat().st_size,'bytes')
