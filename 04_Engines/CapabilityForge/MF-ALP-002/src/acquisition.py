from pathlib import Path
import json,datetime,re,hashlib
def read(s):return json.loads(Path(s).read_text())
def digest(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def save(p,v):Path(p).write_text(json.dumps(v,indent=2)+'\n')
def time(s):return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
log={}
for name in ('body jacket pants helmet goggles boot binding glove').split():
 t=read('proof/'+name+'.json')
 e=read('proof/'+name+'-glb.json')
 p=read('proof/'+name+'-request.json')
 assert e['status']==t['status']=='success' and t['model_version']==p['model_version']=='v3.5-20261108'
 assert p['texture'] and p['pbr'] and p['delight']
 assert p['texture_quality']==p['geometry_quality']=='detailed'
 assert read('proof/'+name+'-glb-request.json')['source_model_id']==t['model_ids'][0]
 log[name]=dict(id=t['task_id'],method=t['task_type'],returnedVersion=t['model_version'],crops=['front','back','left','right'] if name=='body' else [name],studioEstimate=70,elapsedSeconds=(time(t['finish_time'])-time(t['create_time'])).total_seconds(),exportSeconds=(time(e['finish_time'])-time(e['create_time'])).total_seconds(),master='archive/'+name+'.glb')
assert len(set(j['id'] for j in log.values()))==8
save('proof/credits.json',dict(order='MF-ALP-002',provider='Tripo Studio Pro, Codex MCP via OAuth',observedBalance=[3040,2830,2480],basis='Studio credit display at start, after first three submissions and after all eight. 70 per task is an allocation based on the detailed HD quote and observed aggregate. Individual billing lines unavailable.',quotedTotal=560,observedDebit=560,additionalPurchases=0,boardCredit=0,jobs=log))
print([(k,t['elapsedSeconds']) for k,t in log.items()])
cat=read('local/catalog.json')
save('proof/catalog.json',{k:cat[k]['inputSchema']['properties']['model_version'] for k in ['tripo_multiview_to_model','tripo_image_to_model']})
perf={}
for file in Path('local/logs').glob('*'):
 text=file.read_text(errors='replace')
 wall=re.search(r'([0-9.]+) real ',text)
 rss=re.search(r'(\d+)  maximum resident set size',text)
 if wall and rss:perf[file.name]=dict(wallSec=float(wall[1]),peakRSSBytes=int(rss[1]))
save('proof/processing.json',perf)
print(perf.get('assembly'))
save('proof/assembly-notes.json',[line[line.index('RuntimeWarning:'):] if 'RuntimeWarning:' in line else line for line in Path('local/logs/assembly').read_text().splitlines() if 'RuntimeWarning:' in line or line.startswith(('source ','seams ','bounds '))])
manifest=read('manifest.json')
for row in [*manifest['assets'].values(),*manifest['sources'].values()]:assert digest(row['file'])==row['sha256']
manifest['assets']['deck-registered']={'file':'crops/deck-registered.png','source':'C','derivedFrom':'deck','sha256':digest('crops/deck-registered.png'),'width':96,'height':360,'orientation':'longitudinal with original tip at top','purpose':'Derived deck texture, rectified only'}
manifest['jobs']=log
manifest['transforms']={'deck':'src/print.cjs and src/base.py','paired':'src/gear.py','trimmedBase':'src/base.py','sourceMaps':'proof/source-textures.json'}
save('Assets.json',manifest)
