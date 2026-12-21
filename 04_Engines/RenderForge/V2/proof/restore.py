import hashlib,json
from pathlib import Path
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
root=Path('proof/final-restore')
read=lambda p:json.loads((root/p).read_text())
assert sha('RenderForge-V2.zip')==(root/'archive.sha256').read_text().split()[0]
hashes=[(root/(k+'.sha256')).read_text().split()[0] for k in ['cold','warm']]
assert hashes[0]==hashes[1]==sha('Continuity.html')
out={'archive':sha('RenderForge-V2.zip'),'app':hashes[0],'measurement':'Lower-priority two-thread clean restore on the same host during the 1080p endurance test. Offline packages already present. Timings apply to this run only.'}
for k in ['cold','warm']:
 c=read('Continuity-'+k+'-compile.json')
 assert c['output']==hashes[0]
 times=[row['ms'] for row in c['steps'] if row['stage'].startswith('GI-')]
 out[k]=dict(shellSeconds=float((root/(k+'.log')).read_text().split('real ')[1].split()[0]),compilerMilliseconds=c['ms'],hits=sum(s['hit'] for s in c['steps']),steps=len(c['steps']),closedAndOpenStageMS=times)
assert out['cold']['hits']==0 and out['warm']['hits']==out['cold']['steps']
for k in ['Continuity','Juniper-preview']:
 c=read(k+'-smoke.json')
 assert not c['bad'] and len(c['poses'])>=10 and all(s==0 for _,s in c['poses']) and not c['barrier'] and c['mirrors']
 out[k]=dict(hash=c['hash'],params=c['params'],poses=len(c['poses']),blocked=c['bad'],assemblies=c['assemblies'])
Path('proof/restore.json').write_text(json.dumps(out,indent=2))
