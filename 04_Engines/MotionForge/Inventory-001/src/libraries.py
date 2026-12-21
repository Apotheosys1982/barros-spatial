import json,struct
from pathlib import Path
packs={}
names=set()
for path in sorted(Path('local').rglob('UAL*glb')):
    blob=path.read_bytes()
    assert blob[:4]==b'glTF' and blob[16:20]==b'JSON'
    d=json.loads(blob[20:20+struct.unpack('<I',blob[12:16])[0]])
    clips={a['name']:max(d['accessors'][s['input']]['max'][0] for s in a['samplers']) for a in d['animations']}
    assert len(clips)==len(d['animations'])==43
    packs[path.name]=clips
    if '_RM' not in path.name:
        names.update(clips)
    else:
        assert clips.keys()==packs[path.name.replace('_RM','')].keys()
assert len(packs)==4 and len(names)==85
Path('proof/libraries.json').write_text(json.dumps(dict(names=len(names),durationsSeconds=packs),indent=2))
