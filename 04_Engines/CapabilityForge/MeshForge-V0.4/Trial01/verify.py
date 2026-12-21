"""Run offline after inspection. Never contacts Studio."""
import json,hashlib,subprocess,base64,re
from pathlib import Path
def read(path):return json.loads(Path(path).read_text())
def sha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
for p in [Path('../MeshForge'),Path('../MeshForge-V0.2')]:
 for f,h in read(p/'scope.json')['pinned'].items():assert sha(p/f)==h,f
subprocess.run(['shasum','-a','256','-c','Trial01/proof/lock'],check=True)
subprocess.run(['shasum','-a','256','-c','../Trial01/proof/inputs.sha256'],cwd='references',check=True)
for name,version in [('master','v3.5-20261108'),('p2','P-v4.0-20261209')]:
 t=read('Trial01/proof/'+name+'.json')
 assert t['status']=='success' and t['model_version']==version
 assert read('Trial01/proof/'+name+'-request.json')['model_version']==version
 if name=='p2':assert read('Trial01/proof/p2-request.json')['source_model_id']==read('Trial01/proof/master.json')['model_ids'][0]
 for fmt in (['glb','fbx'] if name=='p2' else ['glb']):
  f='Trial01/proof/'+name+'-'+fmt
  assert read(f+'.json')['status']=='success' and read(f+'-request.json')['source_model_id']==t['model_ids'][0]
 m=read('Trial01/inspection/'+name+'.json')
 assert m['sha256']==sha('Trial01/archive/'+name+'.glb')
 assert m['skins']==0 and len(m['maps'])>=1
 b=read('Trial01/inspection/'+name+'-import.json')
 assert all(x['finite'] and x['uv']>0 for x in b['meshes'])
 assert sum(x['faces'] for x in b['meshes'])==m['triangles']
assert sha('../MeshForge/results/paired/Supernova.glb')==read('Trial01/inspection/Supernova.json')['sha256']
html=Path('Trial01/Supernova - Trial 01.html').read_text()
images=re.findall('data:image/png;base64,([A-Za-z0-9+/=]+)',html)
assert len(images)==18 and all(base64.b64decode(x,validate=True)[:8]==b'\x89PNG\r\n\x1a\n' for x in images)
subprocess.run(['node','--check'],input=html.split('<script>')[1].split('</script>')[0],text=True,check=True)
print('PASS • sources, archived baselines, task versions, lineage, GLB checksums, imported meshes and 18 comparison assets')
