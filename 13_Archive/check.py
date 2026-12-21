"""Offline verification of catalog integrity and the recovery selection rules."""
from pathlib import Path
import hashlib,json,os,sys,subprocess
from records import records,read,HERE
from restore import safe
def check(test,hint):
    if not test:raise ValueError(hint)
def validate(m,seal):
    allparts=m['assets']
    byhash={h for part in allparts for h in part['members']}
    check(len(byhash)==seal['distinct'] and byhash=={x[1] for x in m['files'].values()},'blob coverage')
    check(len({a['id'] for a in allparts})==len(allparts)==seal['assets'],'part IDs')
    check(sum(a['size'] for a in allparts)==seal['downloaded'],'wire size')
    check(len(m['files'])==seal['files'] and sum(x[0] for x in m['files'].values())==seal['logical_bytes'],'file count or size')
    for k in [*m['files'],*m['dirs'],*m['links']]:
        safe(k)
        check(not any(str(p) in m['links'] for p in Path(k).parents),'link prefix '+k)
    for k,t in m['links'].items():
        check(not os.path.isabs(t) and not os.path.normpath(os.path.join(os.path.dirname(k),t)).startswith('../'),'link '+k)
    for entry in read('retention')['removed']:
        n,h,_=m['files'][entry['path']]
        check(entry['sha256']==h and n==entry['size'] and [a['name'] for a in allparts if h in a['members']]==entry['parts'],entry['path'])
    count=sum(1 for r in records(m) if r['RemoteLocation'] and len(r)>=15)
    check(count==len(m['files']),'record coverage')
    for key,project in read('productions').items():
        for example in project['examples']:check(example in m['files'],example)
        for profile in ['production','development','research']:
            subprocess.run([HERE.parent/'barros','hydrate',key,'--profile',profile,'--plan'],check=True,stdout=subprocess.DEVNULL)
    print('Verified',count,'asset references and',len(read('productions'))*3,'selection plans.')
if __name__=='__main__':
    raw=(HERE/'manifest.json').read_bytes()
    seal=read('full-recovery')
    check(hashlib.sha256(raw).hexdigest()==seal['manifest_sha256'],'manifest SHA-256')
    validate(json.loads(raw),seal)
