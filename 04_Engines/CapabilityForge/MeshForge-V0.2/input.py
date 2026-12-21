"""A source record is required. A high pixel count alone does not establish provenance."""
import json,hashlib
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def validate():
    record=root/'originals/rear.json'
    if not record.is_file():raise SystemExit('Missing original Mission Control artwork and rear view provenance. No screenshot fallback.')
    item=json.loads(record.read_text())
    if item.get('source')!='Mission Control original' or item.get('view')!='rear':
        raise SystemExit('A verified rear view from the original export is required.')
    old=root.parent/'MeshForge'
    blocked={sha(p) for p in [old/'front.png',old/'rear.png',*list((old.parent/'Reconstruction/input').glob('*.png')),*list((old/'../../PerceptualForge/ALPINE/references').glob('*.jpg'))]}
    for name in ('original','masked'):
        p=(record.parent/item[name]).resolve(strict=True)
        if not p.is_relative_to(record.parent) or sha(p) in blocked or sha(p)!=item[name+'SHA256']:
            raise SystemExit('Rejected legacy screenshot, external path or altered artwork.')
        with Image.open(p) as im:
            if name=='masked' and (im.mode!='RGBA' or im.getextrema()[3]!=(0,255) or im.format!='PNG'):
                raise SystemExit('Isolate the full rider on transparent pixels in a lossless PNG.')
            print(name,im.size,sha(p))
    return p
if __name__=='__main__':validate()
