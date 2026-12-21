"""Expand the compact, content-addressed manifest without a second catalog."""
import json,shlex
from pathlib import Path
from collections import defaultdict
from restore import REPO
HERE=Path(__file__).parent
def read(k):return json.loads((HERE/(k+'.json')).read_text())
def under(k,p):return p==k or k.startswith(p+'/')
def records(m,prefix=''):
    packages=defaultdict(list)
    for a in m['assets']:
        for h in set(a['members']):
            packages[h].append(dict(url='https://api.github.com/repos/'+REPO+'/releases/assets/'+str(a['id']),
                name=a['name'],digest=a['digest']))
    productions=read('productions')
    caps=read('capabilities')
    paths=defaultdict(list)
    for name,c in caps.items():
        for root in c.get('roots',[]):paths[root].append(name)
    owners=defaultdict(list)
    for name,project in productions.items():
        for root in set([project['production'],project['history'],*project['roots']]):owners[root].append(name)
    licenses=read('licenses')
    terms=defaultdict(list)
    for group,items in licenses.items():
        if isinstance(items,list):
            for file in items:
                if isinstance(file,str):terms[str(Path(file).parent)].append(file)
    removed={v['path'] for v in read('retention')['removed']} if (HERE/'retention.json').is_file() else set()
    canonical={}
    for k,(n,h,mode) in m['files'].items():
        canonical.setdefault(h,k)
        if prefix and not under(k,prefix.rstrip('/')):continue
        p=Path(k)
        chain=[k]+[str(t) for t in p.parents]
        def nearest(lookup,default):
            return next((lookup[q] for q in chain if q in lookup),default)
        engine=nearest(paths,['Unassigned'])
        family=nearest(owners,['alpine'] if 'alpine' in k.lower() else ['Shared or unassigned'])
        historical=any(t in p.parts for t in ('proof','archive','14_Recovery','09_Verification','05_Experiments','12_BlackBox','evidence'))
        tier='Historical research' if historical else ('Release' if '10_Releases' in p.parts else 'Production and working source')
        if not packages.get(h):raise ValueError('No remote package for '+k)
        yield dict(AssetID='sha256:'+h,CapabilityOwner=engine,ProductionOwner=family,
            AssetType=p.suffix.lower()[1:] or 'extensionless',OriginalPath=k,CanonicalPath=canonical[h],
            SHA256=h,SizeBytes=n,Mode=oct(mode),SourceProvenance='BS-REPOSITORY-001 / '+k,
            License={'policy':'Private recovery only. Confirm terms before reuse.','nearby_notices':nearest(terms,[])},
            StorageTier=tier,RemoteLocation=packages[h],RequiredDependencies=['13_Archive/dependencies.json',*['./barros catalog '+f for f in family if f in productions]],
            RehydrationProcedure='./barros hydrate --prefix '+shlex.quote(k)+' --to "$RECOVERY/new"',
            VerificationStatus='SHA-256 checked after release download',
            LocalRetentionStatus='Removed with approval' if k in removed else 'Retained at migration, no deletion authorized')
