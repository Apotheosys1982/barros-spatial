"""Verify four transport files and preserve originals using exclusive creation."""
import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re
from zipfile import ZipFile

ASSET = 'SF-CHAR-001'
NAMES = ('Mishellxy.glb', 'Mishellxy.usdz', 'Mishellxy.fbx', 'Mishellxy(1).glb', 'Mishellxy(1).fbx')

def digest(data):
    return hashlib.sha256(data).hexdigest()

def import_sources(paths, destination):
    archive = BytesIO()
    transport = []
    expected = None
    for i, path in enumerate(paths, 1):
        data = path.read_bytes()
        with ZipFile(BytesIO(data)) as package:
            note = package.read('REASSEMBLE.txt').decode('utf8')
            match = re.search(r'Original archive SHA256: ([0-9a-f]{64})', note)
            if not match or (expected and expected != match.group(1)):
                raise ValueError(f'Assembly checksum mismatch in {path.name}')
            expected = match.group(1)
            archive.write(package.read(f'SpatialForge.part{i:02}'))
        transport.append({'name': path.name.removeprefix('1-'), 'sha256':digest(data)})
    if digest(archive.getbuffer()) != expected:
        raise ValueError('Reassembled archive failed SHA-256')
    original_dir=destination/'originals'
    original_dir.mkdir(parents=True,exist_ok=True)
    originals = []
    with ZipFile(archive) as package:
        for name in NAMES:
            source = package.read(name)
            target = original_dir/name
            if target.exists():
                if digest(target.read_bytes()) != digest(source):
                    raise ValueError(f'Existing source differs from transport: {target}')
            else:
                with target.open('xb') as stream:
                    stream.write(source)
                target.chmod(0o444)
            originals.append({'name':name,'bytes':len(source),'sha256':digest(source)})
    receipt={'asset':ASSET,'archive_sha256':expected,'transport':transport,'originals':originals}
    manifest=destination/'source-manifest.json'
    if manifest.exists() and json.loads(manifest.read_text())!=receipt:
        raise ValueError('Existing source manifest differs')
    if not manifest.exists():
        manifest.write_text(json.dumps(receipt,indent=2)+'\n')
    print(f'Verified {len(originals)} originals against {expected}')

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('parts',type=Path,nargs=4,help='Parts 1 through 4, in order')
    cli.add_argument('--destination',type=Path,
      default=Path(__file__).resolve().parents[3]/'07_AssetLibrary/Mishellxy')
    args=cli.parse_args()
    import_sources(args.parts,args.destination)
