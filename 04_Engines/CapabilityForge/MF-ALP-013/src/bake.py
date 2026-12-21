import bpy as b,json
from pathlib import Path as P
b.ops.wm.open_mainfile(filepath=str(P('assets/Canonical.blend').resolve()))
sc=b.context.scene
rig=b.data.objects['SupernovaFemale001']
joints=json.load(open('lab/src/skeleton.json'))
key=b.data.objects['rider'].data.shape_keys.key_blocks['Compression']
exec(open('src/export.py').read())
exec(open('src/save.py').read())
deliver('SupernovaFemale001',True)
